# from fastapi import FastAPI
# from fastapi.middleware.cors import CORSMiddleware
# from backend.core.config import settings
# from backend.api import health, auth

# app = FastAPI(title="SentiLix", version="1.0.0")

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=[settings.FRONTEND_URL],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# app.include_router(health.router)


from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import websocket
from backend.core.config import settings
from backend.api import (
    health,
    auth,
    dashboard,
    incidents,
    assets,
    upload,
    vulnerabilities,
    anomaly,
    mitre,
    copilot,
    simulator,
    reports,
)
from backend.websocket import events


app = FastAPI(title="SentinelAI API", version="1.0.0")

# 🧼 Sanitize origins dynamically to guarantee trailing-slash issues don't block the cookie
raw_origins = [
    settings.FRONTEND_URL,
    "http://localhost:5173",  # Vite default
    "http://localhost:3000",  # CRA default
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
]

# Strip trailing slashes out of any URLs coming from your config variables
cors_origins = [url.rstrip("/") for url in raw_origins if url]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,    # Sanitized origin host string list
    allow_credentials=True,        # Mandatory for HttpOnly cookies
    allow_methods=["*"],
    allow_headers=["*"],
)

for r in [
    health.router,
    auth.router,
    dashboard.router,
    incidents.router,
    assets.router,
    upload.router,
    vulnerabilities.router,
    anomaly.router,
    events.router,
    mitre.router,
    copilot.router,
    simulator.router,
    reports.router,
]:
    app.include_router(r)