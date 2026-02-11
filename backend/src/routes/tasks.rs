use axum::extract::{Path, Query, State};
use axum::Json;
use sqlx::SqlitePool;

use crate::errors::AppError;
use crate::models::task::*;

pub async fn list_tasks(
    State(pool): State<SqlitePool>,
    Query(filters): Query<TaskFilters>,
) -> Result<Json<Vec<Task>>, AppError> {
    let mut query = String::from("SELECT * FROM tasks WHERE 1=1");
    let mut binds: Vec<String> = Vec::new();

    if let Some(status) = &filters.status {
        query.push_str(&format!(" AND status = ?{}", binds.len() + 1));
        binds.push(status.clone());
    }
    if let Some(date) = &filters.date {
        query.push_str(&format!(" AND due_date = ?{}", binds.len() + 1));
        binds.push(date.clone());
    }
    if let Some(date_from) = &filters.date_from {
        query.push_str(&format!(" AND due_date >= ?{}", binds.len() + 1));
        binds.push(date_from.clone());
    }
    if let Some(date_to) = &filters.date_to {
        query.push_str(&format!(" AND due_date <= ?{}", binds.len() + 1));
        binds.push(date_to.clone());
    }
    if let Some(inbox) = filters.inbox {
        query.push_str(&format!(
            " AND is_inbox = ?{}",
            binds.len() + 1
        ));
        binds.push(if inbox { "1".into() } else { "0".into() });
    }
    if let Some(pid) = filters.project_id {
        query.push_str(&format!(" AND project_id = ?{}", binds.len() + 1));
        binds.push(pid.to_string());
    }

    query.push_str(" ORDER BY position ASC, created_at DESC");

    let mut q = sqlx::query_as::<_, Task>(&query);
    for b in &binds {
        q = q.bind(b);
    }
    let tasks = q.fetch_all(&pool).await?;
    Ok(Json(tasks))
}

pub async fn get_today_tasks(
    State(pool): State<SqlitePool>,
) -> Result<Json<Vec<Task>>, AppError> {
    let today = chrono::Local::now().format("%Y-%m-%d").to_string();
    let tasks = sqlx::query_as::<_, Task>(
        "SELECT DISTINCT t.* FROM tasks t
         LEFT JOIN time_blocks tb ON tb.task_id = t.id
         WHERE (t.due_date = ?1 OR tb.date = ?1)
         AND t.status != 'done' AND t.status != 'cancelled'
         ORDER BY t.position ASC",
    )
    .bind(&today)
    .fetch_all(&pool)
    .await?;
    Ok(Json(tasks))
}

pub async fn get_inbox_tasks(
    State(pool): State<SqlitePool>,
) -> Result<Json<Vec<Task>>, AppError> {
    let tasks = sqlx::query_as::<_, Task>(
        "SELECT * FROM tasks WHERE is_inbox = 1 AND status != 'done' AND status != 'cancelled'
         ORDER BY position ASC, created_at DESC",
    )
    .fetch_all(&pool)
    .await?;
    Ok(Json(tasks))
}

pub async fn create_task(
    State(pool): State<SqlitePool>,
    Json(input): Json<CreateTask>,
) -> Result<Json<Task>, AppError> {
    let status = input.status.unwrap_or_else(|| "todo".into());
    let priority = input.priority.unwrap_or_else(|| "none".into());
    let duration = input.duration_min.unwrap_or(30);
    let is_inbox = input.is_inbox.unwrap_or(true);
    let position = input.position.unwrap_or(0);

    // Insert the task
    let result = sqlx::query(
        "INSERT INTO tasks (title, description, status, priority, due_date, due_time,
         duration_min, is_inbox, project_id, recurrence, position, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, datetime('now'), datetime('now'))",
    )
    .bind(&input.title)
    .bind(&input.description)
    .bind(&status)
    .bind(&priority)
    .bind(&input.due_date)
    .bind(&input.due_time)
    .bind(duration)
    .bind(is_inbox)
    .bind(input.project_id)
    .bind(&input.recurrence)
    .bind(position)
    .execute(&pool)
    .await?;

    let id = result.last_insert_rowid();

    // Fetch the created task
    let task = sqlx::query_as::<_, Task>("SELECT * FROM tasks WHERE id = ?1")
        .bind(id)
        .fetch_one(&pool)
        .await?;

    Ok(Json(task))
}

pub async fn update_task(
    State(pool): State<SqlitePool>,
    Path(id): Path<i64>,
    Json(input): Json<UpdateTask>,
) -> Result<Json<Task>, AppError> {
    // Build dynamic update
    let mut sets: Vec<String> = Vec::new();
    let mut binds: Vec<String> = Vec::new();

    if let Some(v) = &input.title {
        binds.push(v.clone());
        sets.push(format!("title = ?{}", binds.len()));
    }
    if let Some(v) = &input.description {
        binds.push(v.clone());
        sets.push(format!("description = ?{}", binds.len()));
    }
    if let Some(v) = &input.status {
        binds.push(v.clone());
        sets.push(format!("status = ?{}", binds.len()));
    }
    if let Some(v) = &input.priority {
        binds.push(v.clone());
        sets.push(format!("priority = ?{}", binds.len()));
    }
    if let Some(v) = &input.due_date {
        binds.push(v.clone());
        sets.push(format!("due_date = ?{}", binds.len()));
    }
    if let Some(v) = &input.due_time {
        binds.push(v.clone());
        sets.push(format!("due_time = ?{}", binds.len()));
    }
    if let Some(v) = input.duration_min {
        binds.push(v.to_string());
        sets.push(format!("duration_min = ?{}", binds.len()));
    }
    if let Some(v) = input.is_inbox {
        binds.push(if v { "1".into() } else { "0".into() });
        sets.push(format!("is_inbox = ?{}", binds.len()));
    }
    if let Some(v) = input.project_id {
        binds.push(v.to_string());
        sets.push(format!("project_id = ?{}", binds.len()));
    }
    if let Some(v) = &input.recurrence {
        binds.push(v.clone());
        sets.push(format!("recurrence = ?{}", binds.len()));
    }
    if let Some(v) = input.position {
        binds.push(v.to_string());
        sets.push(format!("position = ?{}", binds.len()));
    }

    if sets.is_empty() {
        return Err(AppError::BadRequest("No fields to update".into()));
    }

    sets.push("updated_at = datetime('now')".into());
    binds.push(id.to_string());
    let id_idx = binds.len();

    let sql = format!(
        "UPDATE tasks SET {} WHERE id = ?{}",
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

    // Fetch updated task
    let task = sqlx::query_as::<_, Task>("SELECT * FROM tasks WHERE id = ?1")
        .bind(id)
        .fetch_one(&pool)
        .await?;

    Ok(Json(task))
}

pub async fn delete_task(
    State(pool): State<SqlitePool>,
    Path(id): Path<i64>,
) -> Result<Json<serde_json::Value>, AppError> {
    // Delete related time_blocks first
    sqlx::query("DELETE FROM time_blocks WHERE task_id = ?1")
        .bind(id)
        .execute(&pool)
        .await?;

    let result = sqlx::query("DELETE FROM tasks WHERE id = ?1")
        .bind(id)
        .execute(&pool)
        .await?;

    if result.rows_affected() == 0 {
        return Err(AppError::NotFound);
    }
    Ok(Json(serde_json::json!({ "deleted": true })))
}

pub async fn complete_task(
    State(pool): State<SqlitePool>,
    Path(id): Path<i64>,
) -> Result<Json<Task>, AppError> {
    // Fetch current task first (need recurrence info)
    let task = sqlx::query_as::<_, Task>("SELECT * FROM tasks WHERE id = ?1")
        .bind(id)
        .fetch_optional(&pool)
        .await?
        .ok_or(AppError::NotFound)?;

    // Mark as done
    sqlx::query("UPDATE tasks SET status = 'done', updated_at = datetime('now') WHERE id = ?1")
        .bind(id)
        .execute(&pool)
        .await?;

    // If task has recurrence, create next occurrence
    if let Some(ref rec_json) = task.recurrence {
        if !rec_json.is_empty() {
            if let Ok(rec) = serde_json::from_str::<serde_json::Value>(rec_json) {
                let rec_type = rec.get("type").and_then(|v| v.as_str()).unwrap_or("");
                let interval = rec.get("interval").and_then(|v| v.as_i64()).unwrap_or(1);

                let today = chrono::Local::now().naive_local().date();
                let next_date = match rec_type {
                    "daily" => Some(today + chrono::Duration::days(interval)),
                    "weekly" => Some(today + chrono::Duration::weeks(interval)),
                    "monthly" => {
                        today.checked_add_months(chrono::Months::new(interval as u32))
                    }
                    _ => None,
                };

                if let Some(next) = next_date {
                    let next_str = next.format("%Y-%m-%d").to_string();
                    sqlx::query(
                        "INSERT INTO tasks (title, description, status, priority, due_date, due_time,
                         duration_min, is_inbox, project_id, recurrence, position, created_at, updated_at)
                         VALUES (?1, ?2, 'todo', ?3, ?4, ?5, ?6, 0, ?7, ?8, ?9, datetime('now'), datetime('now'))"
                    )
                    .bind(&task.title)
                    .bind(&task.description)
                    .bind(&task.priority)
                    .bind(&next_str)
                    .bind(&task.due_time)
                    .bind(task.duration_min.unwrap_or(30))
                    .bind(task.project_id)
                    .bind(rec_json)
                    .bind(task.position.unwrap_or(0))
                    .execute(&pool)
                    .await?;
                }
            }
        }
    }

    // Fetch updated task
    let updated = sqlx::query_as::<_, Task>("SELECT * FROM tasks WHERE id = ?1")
        .bind(id)
        .fetch_one(&pool)
        .await?;

    Ok(Json(updated))
}

pub async fn reorder_tasks(
    State(pool): State<SqlitePool>,
    Json(input): Json<ReorderRequest>,
) -> Result<Json<serde_json::Value>, AppError> {
    for item in &input.tasks {
        sqlx::query("UPDATE tasks SET position = ?1, updated_at = datetime('now') WHERE id = ?2")
            .bind(item.position)
            .bind(item.id)
            .execute(&pool)
            .await?;
    }
    Ok(Json(serde_json::json!({ "reordered": true })))
}
