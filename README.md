# DoseVis - PredictaQuant Deployment Guide

This project is containerized using Docker and Docker Compose for easy deployment and scalability.

## Architecture
- **Frontend/Proxy**: Node.js (Express + Vite) - Port 3000
- **Analytics Backend**: Python (FastAPI) - Port 8000

## Prerequisites
- Docker installed
- Docker Compose installed

## Quick Start (Containerization)

### 1. Build and Start the Containers
Run the following command in the root directory:
```bash
docker-compose up --build
```

### 2. Access the Application
- **Web App**: [http://localhost:3000](http://localhost:3000)
- **Analytics API Docs (Swagger)**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Health Check**: [http://localhost:8000/health](http://localhost:8000/health)

## Streamlined Data Ingestion
1. Log in as an **Administrator**.
2. Go to **Inventory Ledger**.
3. Click **Ingest .xlsx / .csv**.
4. Use the **Download Template** button to get the correct format.
5. Upload your file; the backend uses fuzzy column matching to automatically map your data.

## Advanced Forecasting Engine
The system uses a sophisticated analytics approach:
- **Core Engine**: A regression-based model for demand forecasting.
- **Analytics Modules**: Category-specific logic (Antibiotics, Analgesics, Vitamins) that fine-tunes predictions based on SKU-specific seasonality.

## Local Development (Without Docker)
1. Install Python dependencies: `pip install -r backend/requirements.txt`
2. Install Node dependencies: `npm install`
3. Run both: `npm run dev`
