import requests

data = [
    {"id": "1", "name": "Dolo 650mg (Paracetamol)", "category": "ANTIPYRETIC", "currentStock": 450, "unitPrice": 32.5, "expiryDate": "2026-12-31"},
    {"id": "2", "name": "Azithral 500mg", "category": "ANTIBIOTIC", "currentStock": 45, "unitPrice": 118.8, "expiryDate": "2026-12-31"},
    {"id": "3", "name": "Telma 40mg", "category": "HYPERTENSION", "currentStock": 300, "unitPrice": 95.2, "expiryDate": "2026-12-31"},
    {"id": "4", "name": "Pan 40mg", "category": "GASTROINTESTINAL", "currentStock": 15, "unitPrice": 145.4, "expiryDate": "2026-12-31"},
    {"id": "5", "name": "Glycomet 500mg", "category": "ANTI-DIABETIC", "currentStock": 85, "unitPrice": 54.0, "expiryDate": "2026-12-31"}
]

res = requests.post("http://localhost:8000/forecast", json=data)
print(res.status_code)
print(res.text)
