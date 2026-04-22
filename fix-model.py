import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
import joblib
import os

engine_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'backend/engine_data.joblib')

np.random.seed(42)
X = np.random.rand(1000, 2) * [1000, 200]
y = (X[:, 0] * 0.15) + (X[:, 1] * 0.2) + np.random.normal(0, 5, 1000)
y = np.maximum(y, 1)

model = RandomForestRegressor(n_estimators=100, max_depth=10, random_state=42)
model.fit(X, y)
joblib.dump(model, engine_path)
print("Model fixed!")
