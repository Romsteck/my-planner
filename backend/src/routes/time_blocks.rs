use axum::extract::{Path, Query, State};
use axum::Json;
use sqlx::SqlitePool;

use crate::errors::AppError;
use crate::models::time_block::*;

pub async fn list_time_blocks(
    State(pool): State<SqlitePool>,
    Query(filters): Query<TimeBlockFilters>,
) -> Result<Json<Vec<TimeBlock>>, AppError> {
    let blocks = if let Some(date) = &filters.date {
        sqlx::query_as::<_, TimeBlock>(
            "SELECT * FROM time_blocks WHERE date = ?1 ORDER BY start_time ASC",
        )
        .bind(date)
        .fetch_all(&pool)
        .await?
    } else {
        sqlx::query_as::<_, TimeBlock>("SELECT * FROM time_blocks ORDER BY date ASC, start_time ASC")
            .fetch_all(&pool)
            .await?
    };
    Ok(Json(blocks))
}

pub async fn create_time_block(
    State(pool): State<SqlitePool>,
    Json(input): Json<CreateTimeBlock>,
) -> Result<Json<TimeBlock>, AppError> {
    let result = sqlx::query(
        "INSERT INTO time_blocks (task_id, date, start_time, end_time, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, datetime('now'), datetime('now'))",
    )
    .bind(input.task_id)
    .bind(&input.date)
    .bind(&input.start_time)
    .bind(&input.end_time)
    .execute(&pool)
    .await?;

    let id = result.last_insert_rowid();

    // When a task gets a time block, it's no longer just in inbox
    sqlx::query("UPDATE tasks SET is_inbox = 0, due_date = ?1, updated_at = datetime('now') WHERE id = ?2 AND is_inbox = 1")
        .bind(&input.date)
        .bind(input.task_id)
        .execute(&pool)
        .await?;

    let block = sqlx::query_as::<_, TimeBlock>("SELECT * FROM time_blocks WHERE id = ?1")
        .bind(id)
        .fetch_one(&pool)
        .await?;

    Ok(Json(block))
}

pub async fn update_time_block(
    State(pool): State<SqlitePool>,
    Path(id): Path<i64>,
    Json(input): Json<UpdateTimeBlock>,
) -> Result<Json<TimeBlock>, AppError> {
    let mut sets: Vec<String> = Vec::new();
    let mut binds: Vec<String> = Vec::new();

    if let Some(v) = &input.start_time {
        binds.push(v.clone());
        sets.push(format!("start_time = ?{}", binds.len()));
    }
    if let Some(v) = &input.end_time {
        binds.push(v.clone());
        sets.push(format!("end_time = ?{}", binds.len()));
    }
    if let Some(v) = &input.date {
        binds.push(v.clone());
        sets.push(format!("date = ?{}", binds.len()));
    }

    if sets.is_empty() {
        return Err(AppError::BadRequest("No fields to update".into()));
    }

    sets.push("updated_at = datetime('now')".into());
    binds.push(id.to_string());
    let id_idx = binds.len();

    let sql = format!(
        "UPDATE time_blocks SET {} WHERE id = ?{}",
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

    let block = sqlx::query_as::<_, TimeBlock>("SELECT * FROM time_blocks WHERE id = ?1")
        .bind(id)
        .fetch_one(&pool)
        .await?;

    Ok(Json(block))
}

pub async fn delete_time_block(
    State(pool): State<SqlitePool>,
    Path(id): Path<i64>,
) -> Result<Json<serde_json::Value>, AppError> {
    let result = sqlx::query("DELETE FROM time_blocks WHERE id = ?1")
        .bind(id)
        .execute(&pool)
        .await?;

    if result.rows_affected() == 0 {
        return Err(AppError::NotFound);
    }
    Ok(Json(serde_json::json!({ "deleted": true })))
}
