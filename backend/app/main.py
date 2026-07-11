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
from backend.api import health, auth, dashboard, incidents, assets, upload, vulnerabilities, anomaly
from backend.websocket import events
app = FastAPI(title="SentinelAI API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

for r in [health.router, auth.router, dashboard.router, incidents.router,
          assets.router, upload.router, vulnerabilities.router, anomaly.router, events.router]:
    app.include_router(r)