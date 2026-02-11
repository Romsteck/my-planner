use serde::{Deserialize, Serialize};
use sqlx::FromRow;

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct DailyPlan {
    pub id: i64,
    pub date: String,
    pub focus_goal: Option<String>,
    pub available_hours: Option<f64>,
    pub completed: Option<bool>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Deserialize)]
pub struct UpsertDailyPlan {
    pub focus_goal: Option<String>,
    pub available_hours: Option<f64>,
    pub completed: Option<bool>,
}
