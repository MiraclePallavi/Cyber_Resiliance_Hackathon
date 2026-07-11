import asyncio
from typing import List, Dict, Any
from fastapi import WebSocket, WebSocketDisconnect

class ConnectionManager:
    def __init__(self):
        # Stores active connections as a list.
        # Efficient for global SOC dashboard broadcasts.
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        """Accepts an incoming WebSocket connection and adds it to the active pool."""
        await websocket.accept()
        self.active_connections.append(websocket)
        print(f"[WebSocket] New connection established. Active clients: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        """Removes a disconnected WebSocket from the active pool."""
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            print(f"[WebSocket] Connection closed. Active clients: {len(self.active_connections)}")

    async def send_personal_message(self, message: Dict[str, Any], websocket: WebSocket):
        """Sends a direct message to a specific connection (e.g., targeted threat alerts)."""
        try:
            await websocket.send_json(message)
        except Exception:
            # Handle broken socket connections gracefully
            self.disconnect(websocket)

    async def broadcast(self, message: Dict[str, Any]):
        """
        Broadcasts security events or incident updates concurrently to all connected clients.
        Uses asyncio.gather to ensure slow or hanging clients don't block the entire queue.
        """
        if not self.active_connections:
            return

        # Create tasks for all active connections to run them concurrently
        tasks = [self._safe_send(websocket, message) for websocket in self.active_connections]
        await asyncio.gather(*tasks)

    async def _safe_send(self, websocket: WebSocket, message: Dict[str, Any]):
        """Helper method to ensure a single failed write doesn't break the entire broadcast loop."""
        try:
            await websocket.send_json(message)
        except Exception:
            self.disconnect(websocket)


websocket_manager = ConnectionManager()