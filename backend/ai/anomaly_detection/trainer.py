import json
import logging
from pathlib import Path
import joblib
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler

# Internal framework imports
from backend.ai.config import MODELS_DIR
from backend.ai.feature_engineering.extractor import load_feature_config

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def train_isolation_forest(
    features_df: pd.DataFrame,
    *,
    output_dir: Path | None = None,
    config: dict | None = None,
) -> dict:
    """Train Isolation Forest + StandardScaler and persist artifacts safely."""
    output_dir = output_dir or MODELS_DIR
    output_dir.mkdir(parents=True, exist_ok=True)

    # 1. FIX: Handle the missing JSON file gracefully if it was deleted
    if config is None:
        try:
            config = load_feature_config()
        except Exception:
            logger.info("ℹ️ No existing feature_config.json found. Using default ML hyperparameters.")
            config = {"contamination": 0.05, "random_state": 42}

    # 2. Extract actual available columns from the dataset
    columns = list(features_df.columns)
    
    # 3. SPEED FIX: Downsample data if it's massive so your laptop doesn't freeze
    # Isolation Forest natively performs best on smaller random sub-samples!
    MAX_TRAINING_SAMPLES = 100000
    if len(features_df) > MAX_TRAINING_SAMPLES:
        logger.info(f"⚡ Downsampling dataset from {len(features_df)} to {MAX_TRAINING_SAMPLES} rows for hyper-fast training...")
        matrix = features_df.sample(n=MAX_TRAINING_SAMPLES, random_state=config.get("random_state", 42)).copy()
    else:
        matrix = features_df.copy()
    
    # 4. Fit the Scaler and Model
    logger.info("🌲 Fitting StandardScaler and training Isolation Forest...")
    scaler = StandardScaler()
    scaled = scaler.fit_transform(matrix)

    model = IsolationForest(
        n_estimators=100, # 100 trees is optimal and highly efficient
        contamination=config.get("contamination", 0.05),
        random_state=config.get("random_state", 42),
        n_jobs=-1,        # Use all CPU cores
    )
    model.fit(scaled)

    # 5. Save all new components cleanly
    logger.info(f"💾 Saving fresh model artifacts to {output_dir}...")
    joblib.dump(model, output_dir / "isolation_forest.pkl")
    joblib.dump(scaler, output_dir / "scaler.pkl")
    joblib.dump({"feature_columns": columns}, output_dir / "encoder.pkl")

    metadata = {
        **config,
        "training_samples": len(matrix),
        "feature_columns": columns, 
    }
    with open(output_dir / "feature_config.json", "w", encoding="utf-8") as handle:
        json.dump(metadata, handle, indent=2)

    logger.info("✅ Training Complete!")
    return {
        "model_path": str(output_dir / "isolation_forest.pkl"),
        "scaler_path": str(output_dir / "scaler.pkl"),
        "samples": len(matrix),
        "features": columns,
    }

if __name__ == "__main__":
    import sys
    # Assume your main block looks similar to this:
    logger.info("🚀 Starting Anomaly Detection Trainer...")
    
    # Simple check to find features file
    features_path = Path("datasets/features/features.csv")
    if not features_path.exists():
        logger.error(f"❌ Could not find dataset at {features_path}")
        sys.exit(1)
        
    logger.info("📊 Loading dataset into memory...")
    df = pd.read_csv(features_path)
    
    train_isolation_forest(df)