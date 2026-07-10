import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

import pandas as pd, numpy as np, joblib
from pathlib import Path
from sklearn.preprocessing import StandardScaler

RAW_DIR  = Path("datasets/raw/CICIDS2017")
FEAT_DIR = Path("datasets/features")
MDL_DIR  = Path("models/behavior")
for d in [FEAT_DIR, MDL_DIR]: d.mkdir(parents=True, exist_ok=True)

def preprocess():
    csvs = list(RAW_DIR.glob("*.csv"))
    if not csvs:
        print("No CICIDS CSVs — generating synthetic data...")
        _synthetic()
        return
    df = pd.concat([pd.read_csv(f, low_memory=False) for f in csvs], ignore_index=True)
    df.columns = df.columns.str.strip()
    df = df.replace([np.inf, -np.inf], np.nan).dropna()
    y = (df["Label"] != "BENIGN").astype(int)
    X = df.drop(columns=["Label"]).select_dtypes(include=[np.number])
    scaler = StandardScaler().fit(X[y == 0])
    joblib.dump(scaler, MDL_DIR / "scaler.pkl")
    joblib.dump(list(X.columns), MDL_DIR / "feature_columns.pkl")
    pd.DataFrame(scaler.transform(X), columns=X.columns).to_csv(FEAT_DIR / "features.csv", index=False)
    y.to_csv(FEAT_DIR / "labels.csv", index=False)
    print(f"Done. Normal: {(y==0).sum()} Attack: {(y==1).sum()}")

def _synthetic():
    np.random.seed(42)
    n, f = 5500, 20
    cols = [f"feat_{i}" for i in range(f)]
    X_n = np.random.normal(0, 1, (5000, f))
    X_a = np.random.normal(3, 1.5, (500, f))
    X = np.vstack([X_n, X_a])
    y = np.array([0]*5000 + [1]*500)
    scaler = StandardScaler().fit(X_n)
    joblib.dump(scaler, MDL_DIR / "scaler.pkl")
    joblib.dump(cols, MDL_DIR / "feature_columns.pkl")
    pd.DataFrame(scaler.transform(X), columns=cols).to_csv(FEAT_DIR / "features.csv", index=False)
    pd.Series(y, name="label").to_csv(FEAT_DIR / "labels.csv", index=False)
    print("Synthetic: 5000 normal + 500 attack")

if __name__ == "__main__": preprocess()
