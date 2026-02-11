use axum::extract::{Path, State};
use axum::Json;
use sqlx::SqlitePool;

use crate::errors::AppError;
use crate::models::daily_plan::*;

pub async fn get_daily_plan(
    State(pool): State<SqlitePool>,
    Path(date): Path<String>,
) -> Result<Json<Option<DailyPlan>>, AppError> {
    let plan = sqlx::query_as::<_, DailyPlan>(
        "SELECT * FROM daily_plans WHERE date = ?1",
    )
    .bind(&date)
    .fetch_optional(&pool)
    .await?;
    Ok(Json(plan))
}

pub async fn upsert_daily_plan(
    State(pool): State<SqlitePool>,
    Path(date): Path<String>,
    Json(input): Json<UpsertDailyPlan>,
) -> Result<Json<DailyPlan>, AppError> {
    let focus_goal = input.focus_goal.unwrap_or_default();
    let available_hours = input.available_hours.unwrap_or(8.0);
    let completed = input.completed.unwrap_or(false);

    // Check if a plan already exists for this date
    let existing = sqlx::query_as::<_, DailyPlan>(
        "SELECT * FROM daily_plans WHERE date = ?1",
    )
    .bind(&date)
    .fetch_optional(&pool)
    .await?;

    if let Some(existing) = existing {
        // Update existing plan
        sqlx::query(
            "UPDATE daily_plans SET focus_goal = ?1, available_hours = ?2, completed = ?3, updated_at = datetime('now') WHERE id = ?4",
        )
        .bind(&focus_goal)
        .bind(available_hours)
        .bind(completed)
        .bind(existing.id)
        .execute(&pool)
        .await?;

        // Fetch updated record
        let plan = sqlx::query_as::<_, DailyPlan>(
            "SELECT * FROM daily_plans WHERE id = ?1",
        )
        .bind(existing.id)
        .fetch_one(&pool)
        .await?;

        Ok(Json(plan))
    } else {
        // Insert new plan
        sqlx::query(
            "INSERT INTO daily_plans (date, focus_goal, available_hours, completed, created_at, updated_at)
             VALUES (?1, ?2, ?3, ?4, datetime('now'), datetime('now'))",
        )
        .bind(&date)
        .bind(&focus_goal)
        .bind(available_hours)
        .bind(completed)
        .execute(&pool)
        .await?;

        // Fetch the inserted record
        let plan = sqlx::query_as::<_, DailyPlan>(
            "SELECT * FROM daily_plans WHERE date = ?1",
        )
        .bind(&date)
        .fetch_one(&pool)
        .await?;

        Ok(Json(plan))
    }
}
