from fastapi import APIRouter, BackgroundTasks, HTTPException, status
from pydantic import BaseModel, Field
import pandas as pd
from typing import List, Dict, Any

# Import your actual predictor function and websocket/agent modules
from backend.ai.anomaly_detection.predictor import predict_anomalies
from backend.websocket.manager import websocket_manager
# from backend.ai.agents.orchestrator import run_incident_analysis_agent

router = APIRouter(prefix="/anomaly", tags=["anomaly"])

# 1. Define a structured payload that matches your network traffic data
class TrafficEvent(BaseModel):
    event_id: str = Field(..., description="Unique ID for the network event")
    timestamp: str
    source_ip: str
    destination_ip: str
    features: Dict[str, float] = Field(..., description="Extracted numerical features for the ML model")

class Payload(BaseModel):
    events: List[TrafficEvent]

# 2. The Background Task Worker
async def process_and_evaluate_events(events: List[TrafficEvent]):
    try:
        # Convert incoming JSON into the Pandas DataFrame your ML model expects
        df_data = []
        for event in events:
            row = {"event_id": event.event_id, **event.features}
            df_data.append(row)
        
        features_df = pd.DataFrame(df_data)
        
        # Run inference (Using your actual function from predictor.py)
        results_df = predict_anomalies(features_df)
        
        # 3. Handle anomalies (WebSockets + AI Agents)
        anomalies = results_df[results_df["is_anomaly"] == True]
        
        if not anomalies.empty:
            for _, row in anomalies.iterrows():
                alert_payload = {
                    "type": "NEW_ANOMALY",
                    "event_id": row["event_id"],
                    "anomaly_score": row["anomaly_score"]
                }
                
                # Push real-time alert to React Frontend
                await websocket_manager.broadcast(alert_payload)
                
                # Kick off LangGraph LLM Agent to explain the anomaly (MITRE mapping, RAG)
                # run_incident_analysis_agent(event_id=row["event_id"])
                
    except Exception as e:
        # Log this to your core logger
        print(f"Error processing anomaly batch: {e}")

# 4. The Async API Endpoint
@router.post("/analyze", status_code=status.HTTP_202_ACCEPTED)
async def analyze_traffic(payload: Payload, background_tasks: BackgroundTasks):
    """
    Ingests network traffic events, immediately returns 202 Accepted, 
    and processes AI anomaly detection in the background.
    """
    if not payload.events:
        raise HTTPException(status_code=400, detail="Event list cannot be empty")
        
    # Hand off the heavy lifting to the background worker
    background_tasks.add_task(process_and_evaluate_events, payload.events)
    
    return {
        "status": "processing",
        "message": f"Queued {len(payload.events)} events for AI analysis."
    }