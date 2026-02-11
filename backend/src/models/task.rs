use serde::{Deserialize, Serialize};
use sqlx::FromRow;

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct Task {
    pub id: i64,
    pub title: String,
    pub description: Option<String>,
    pub status: String,
    pub priority: String,
    pub due_date: Option<String>,
    pub due_time: Option<String>,
    pub duration_min: Option<i64>,
    pub is_inbox: Option<bool>,
    pub project_id: Option<i64>,
    pub recurrence: Option<String>,
    pub position: Option<i64>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Deserialize)]
pub struct CreateTask {
    pub title: String,
    pub description: Option<String>,
    pub status: Option<String>,
    pub priority: Option<String>,
    pub due_date: Option<String>,
    pub due_time: Option<String>,
    pub duration_min: Option<i64>,
    pub is_inbox: Option<bool>,
    pub project_id: Option<i64>,
    pub recurrence: Option<String>,
    pub position: Option<i64>,
}

#[derive(Debug, Deserialize)]
pub struct UpdateTask {
    pub title: Option<String>,
    pub description: Option<String>,
    pub status: Option<String>,
    pub priority: Option<String>,
    pub due_date: Option<String>,
    pub due_time: Option<String>,
    pub duration_min: Option<i64>,
    pub is_inbox: Option<bool>,
    pub project_id: Option<i64>,
    pub recurrence: Option<String>,
    pub position: Option<i64>,
}

#[derive(Debug, Deserialize)]
pub struct TaskFilters {
    pub status: Option<String>,
    pub date: Option<String>,
    pub date_from: Option<String>,
    pub date_to: Option<String>,
    pub inbox: Option<bool>,
    pub project_id: Option<i64>,
}

#[derive(Debug, Deserialize)]
pub struct ReorderRequest {
    pub tasks: Vec<ReorderItem>,
}

#[derive(Debug, Deserialize)]
pub struct ReorderItem {
    pub id: i64,
    pub position: i64,
}
