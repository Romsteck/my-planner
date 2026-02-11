use axum::extract::{Path, State};
use axum::Json;
use sqlx::SqlitePool;

use crate::errors::AppError;
use crate::models::project::*;

pub async fn list_projects(
    State(pool): State<SqlitePool>,
) -> Result<Json<Vec<Project>>, AppError> {
    let projects = sqlx::query_as::<_, Project>(
        "SELECT * FROM projects WHERE archived = 0 OR archived IS NULL ORDER BY name ASC",
    )
    .fetch_all(&pool)
    .await?;
    Ok(Json(projects))
}

pub async fn create_project(
    State(pool): State<SqlitePool>,
    Json(input): Json<CreateProject>,
) -> Result<Json<Project>, AppError> {
    let color = input.color.unwrap_or_else(|| "#6366f1".into());
    let icon = input.icon.unwrap_or_else(|| "folder".into());

    let result = sqlx::query(
        "INSERT INTO projects (name, color, icon, archived, created_at, updated_at)
         VALUES (?1, ?2, ?3, 0, datetime('now'), datetime('now'))",
    )
    .bind(&input.name)
    .bind(&color)
    .bind(&icon)
    .execute(&pool)
    .await?;

    let id = result.last_insert_rowid();
    let project = sqlx::query_as::<_, Project>("SELECT * FROM projects WHERE id = ?1")
        .bind(id)
        .fetch_one(&pool)
        .await?;

    Ok(Json(project))
}

pub async fn update_project(
    State(pool): State<SqlitePool>,
    Path(id): Path<i64>,
    Json(input): Json<UpdateProject>,
) -> Result<Json<Project>, AppError> {
    let mut sets: Vec<String> = Vec::new();
    let mut binds: Vec<String> = Vec::new();

    if let Some(v) = &input.name {
        binds.push(v.clone());
        sets.push(format!("name = ?{}", binds.len()));
    }
    if let Some(v) = &input.color {
        binds.push(v.clone());
        sets.push(format!("color = ?{}", binds.len()));
    }
    if let Some(v) = &input.icon {
        binds.push(v.clone());
        sets.push(format!("icon = ?{}", binds.len()));
    }
    if let Some(v) = input.archived {
        binds.push(if v { "1".into() } else { "0".into() });
        sets.push(format!("archived = ?{}", binds.len()));
    }

    if sets.is_empty() {
        return Err(AppError::BadRequest("No fields to update".into()));
    }

    sets.push("updated_at = datetime('now')".into());
    binds.push(id.to_string());
    let id_idx = binds.len();

    let sql = format!(
        "UPDATE projects SET {} WHERE id = ?{}",
        sets.join(", "),
        id_idx
    );

    let mut q = sqlx::query(&sql);
    for b in &binds {
        q = q.bind(b);
    }
    let result = q.execute(&pool).await?;

    if result.rows_affected() == 0 {
        return Err(AppError::NotFound);
    }

    let project = sqlx::query_as::<_, Project>("SELECT * FROM projects WHERE id = ?1")
        .bind(id)
        .fetch_one(&pool)
        .await?;

    Ok(Json(project))
}

pub async fn delete_project(
    State(pool): State<SqlitePool>,
    Path(id): Path<i64>,
) -> Result<Json<serde_json::Value>, AppError> {
    // Set tasks project_id to NULL
    sqlx::query("UPDATE tasks SET project_id = NULL WHERE project_id = ?1")
        .bind(id)
        .execute(&pool)
        .await?;

    let result = sqlx::query("DELETE FROM projects WHERE id = ?1")
        .bind(id)
        .execute(&pool)
        .await?;

    if result.rows_affected() == 0 {
        return Err(AppError::NotFound);
    }
    Ok(Json(serde_json::json!({ "deleted": true })))
}
