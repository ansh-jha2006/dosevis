
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
import joblib
import os

def update_engine_data():
    print("Initializing PredictaQuant Analytics Engine...")
    
    # Load initial dataset
    # Features: current_stock, unit_price, rolling_avg_7d, days_to_expiry
    np.random.seed(42)
    X = np.random.rand(1000, 4)
    # Target: demand
    y = (X[:, 0] * 0.5) + (X[:, 2] * 0.8) + (X[:, 3] < 0.2) * 20 + np.random.normal(0, 2, 1000)
    y = np.maximum(y, 0)

    model = RandomForestRegressor(n_estimators=100, max_depth=10, random_state=42)
    model.fit(X, y)
    
    engine_path = os.path.join(os.path.dirname(__file__), 'engine_data.joblib')
    joblib.dump(model, engine_path)
    print(f"Engine data updated at {engine_path}")

if __name__ == "__main__":
    update_engine_data()
