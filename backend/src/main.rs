mod errors;
mod models;
mod routes;

use axum::http::{header, StatusCode, Uri};
use axum::response::IntoResponse;
use axum::routing::{delete, get, post, put};
use axum::Router;
use sqlx::sqlite::SqlitePoolOptions;
use std::sync::Arc;
use tower_http::cors::CorsLayer;
use tower_http::services::ServeDir;
use tracing_subscriber::EnvFilter;

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::try_from_default_env().unwrap_or_else(|_| "info".into()))
        .init();

    let db_path = std::env::var("DATABASE_URL")
        .unwrap_or_else(|_| "sqlite:/root/workspace/.dataverse/app.db".into());

    let pool = SqlitePoolOptions::new()
        .max_connections(5)
        .connect(&db_path)
        .await
        .expect("Failed to connect to database");

    // Enable WAL mode for better concurrent reads
    sqlx::query("PRAGMA journal_mode=WAL")
        .execute(&pool)
        .await
        .ok();

    // API routes
    let api = Router::new()
        // Tasks
        .route("/tasks", get(routes::tasks::list_tasks))
        .route("/tasks", post(routes::tasks::create_task))
        .route("/tasks/today", get(routes::tasks::get_today_tasks))
        .route("/tasks/inbox", get(routes::tasks::get_inbox_tasks))
        .route("/tasks/reorder", put(routes::tasks::reorder_tasks))
        .route("/tasks/:id", put(routes::tasks::update_task))
        .route("/tasks/:id", delete(routes::tasks::delete_task))
        .route("/tasks/:id/complete", put(routes::tasks::complete_task))
        // Projects
        .route("/projects", get(routes::projects::list_projects))
        .route("/projects", post(routes::projects::create_project))
        .route("/projects/:id", put(routes::projects::update_project))
        .route("/projects/:id", delete(routes::projects::delete_project))
        // Time blocks
        .route("/time-blocks", get(routes::time_blocks::list_time_blocks))
        .route("/time-blocks", post(routes::time_blocks::create_time_block))
        .route("/time-blocks/:id", put(routes::time_blocks::update_time_block))
        .route("/time-blocks/:id", delete(routes::time_blocks::delete_time_block))
        // Daily plans
        .route("/daily-plans/:date", get(routes::daily_plans::get_daily_plan))
        .route("/daily-plans/:date", put(routes::daily_plans::upsert_daily_plan))
        .with_state(pool);

    // Static file serving for frontend (production)
    let static_dir = std::env::var("STATIC_DIR")
        .unwrap_or_else(|_| "/root/workspace/frontend/dist".into());

    // Pre-load index.html for SPA fallback
    let index_html = Arc::new(
        std::fs::read_to_string(format!("{}/index.html", static_dir))
            .unwrap_or_else(|_| "<h1>Frontend not built — run npm run build</h1>".into()),
    );

    // SPA fallback handler: serves index.html with 200 for client-side routes
    let index_for_fallback = index_html.clone();
    let fallback_handler = move |_uri: Uri| {
        let html = index_for_fallback.clone();
        async move {
            (
                StatusCode::OK,
                [(header::CONTENT_TYPE, "text/html; charset=utf-8")],
                (*html).clone(),
            )
                .into_response()
        }
    };

    let app = Router::new()
        .nest("/api", api)
        .nest_service("/assets", ServeDir::new(format!("{}/assets", static_dir)))
        .route_service("/vite.svg", tower_http::services::ServeFile::new(format!("{}/vite.svg", static_dir)))
        .fallback(get(fallback_handler))
        .layer(CorsLayer::permissive());

    let port = std::env::var("PORT").unwrap_or_else(|_| "3000".into());
    let addr = format!("0.0.0.0:{}", port);
    tracing::info!("Dayflow API running on {}", addr);

    let listener = tokio::net::TcpListener::bind(&addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
