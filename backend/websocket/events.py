from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from backend.websocket.manager import websocket_manager

router = APIRouter(tags=["websocket"])

@router.websocket("/ws/alerts")
async def websocket_endpoint(websocket: WebSocket):
    """
    Exposes the public WebSocket connection endpoint for the React frontend.
    Removes the client gracefully upon browser refresh or tab closing.
    """
    await websocket_manager.connect(websocket)
    try:
        while True:
            # Keep the connection alive by listening for messages/pings from the client
            data = await websocket.receive_text()
            # Optional: handle incoming messages from frontend if needed
    except WebSocketDisconnect:
        websocket_manager.disconnect(websocket)
    except Exception as e:
        print(f"[WebSocket Error] Unexpected error: {str(e)}")
        websocket_manager.disconnect(websocket)