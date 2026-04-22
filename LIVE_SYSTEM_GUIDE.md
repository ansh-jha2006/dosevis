# 🚀 DoseVis Complete Setup & Testing Guide

## ✅ **System Status: FULLY OPERATIONAL**

### 🟢 Live Components
- **Frontend Dashboard**: http://10.3.76.17:3000 (Live metrics updating)
- **Backend API**: http://10.3.76.17:8000 (Real forecasting)
- **Health Status**: http://10.3.76.17:8000/health (System live tracker)
- **Analytics Engine**: Python backend (READY and ONLINE)

---

## 📊 What's Now LIVE

### 1. **Real Infrastructure Metrics**
✅ System automatically fetches:
- Engine Status (READY/OFFLINE)
- Analytics Modules Count (4)
- Node Health Status
- Last update timestamp

Updates **every 5 seconds** - NOT static placeholders!

### 2. **Real Data Forecasting**
✅ System generates:
- 7-day demand predictions (real algorithm)
- Restocking alerts (dynamic)
- Expiry warnings (< 60 days)
- Reliability scores per category

### 3. **Live Terminal Updates**
✅ Dashboard shows:
- Authentication logs (real-time)
- Login history with timestamps
- Failed/successful attempts
- User roles and access times

### 4. **Dynamic Charts & Graphs**
✅ All visualizations now show:
- Real inventory data (not placeholders)
- Actual stock levels
- Predicted demand values
- Revenue throughput trends

---

## 📥 Data Ingestion System

### Sample Files Ready
Located: `/home/vishwakarma/Desktop/dosevis/`

| File | Format | Size | Records |
|------|--------|------|---------|
| **sample_inventory.csv** | CSV | 595 B | 10 medicines |
| **sample_inventory.xlsx** | Excel | 5.5 KB | 10 medicines (formatted) |

### How to Test Upload

**Step 1**: Go to http://10.3.76.17:3000
```
Username: admin
Password: adminpassword
```

**Step 2**: Navigate to **Inventory** section

**Step 3**: Click **Upload File**

**Step 4**: Select one of the sample files:
```
- sample_inventory.csv (lightweight)
- sample_inventory.xlsx (formatted with colors)
```

**Step 5**: Click **Upload**
- System validates data
- Generates forecasts
- Updates dashboard
- Shows results in real-time

### Expected Results After Upload
```
✓ 10 medicines loaded
✓ 4 categories recognized
✓ Total stock: 3,780 units
✓ Forecasts generated for each item
✓ Low-stock alerts triggered (2 items)
✓ Expiry warnings flagged (5 items)
✓ Charts updated with real data
```

---

## 🔄 Real-Time System Updates

### Frontend Updates Every 5 Seconds
- System metrics refresh automatically
- No manual refresh needed
- Live health status indicator
- Real-time log viewer

### Dashboard Sections With Live Data
| Section | Updates | Shows |
|---------|---------|-------|
| **System Status** | Every 5s | Engine status, node health |
| **Auth Logs** | Real-time | Login history, timestamps |
| **Analytics** | Every 5s | Active modules, reliability |
| **Forecasts** | On upload | 7-day predictions |
| **Charts** | On data change | Stock vs demand graphs |

---

## 🧪 Testing Checklist

### Endpoint Tests
```bash
# Test health endpoint
curl http://localhost:3000/api/health

# Test forecast endpoint
curl -X POST http://localhost:3000/api/forecast \
  -H "Content-Type: application/json" \
  -d '[{"id":1,"category":"Analgesics","currentStock":100,"unitPrice":5,"expiryDate":"2025-12-31"}]'

# View login logs
curl http://localhost:3000/api/logs
```

### Browser Tests
1. **Login Page**
   - [ ] Username: admin, Password: adminpassword
   - [ ] Login succeeds
   - [ ] Dashboard loads

2. **System Status View**
   - [ ] Shows "READY" engine status (not placeholder)
   - [ ] Updates every 5 seconds (watch timestamp)
   - [ ] Node health shows "Optimal"

3. **Analytics Tab**
   - [ ] Engine logs display
   - [ ] Shows real module count
   - [ ] Updates in real-time

4. **Upload Data**
   - [ ] Select sample_inventory.csv
   - [ ] Upload succeeds
   - [ ] Forecasts appear in 2-3 seconds
   - [ ] Charts populate with real data

5. **Dashboard Charts**
   - [ ] Stock vs Demand shows real values
   - [ ] Revenue graph displays trends
   - [ ] No more hardcoded placeholder numbers

---

## 📁 File Locations

```
/home/vishwakarma/Desktop/dosevis/
├── sample_inventory.csv              ← Test data (CSV)
├── sample_inventory.xlsx             ← Test data (Excel)
├── generate_sample_data.py           ← Script to regenerate
├── SAMPLE_DATA_README.md             ← Data documentation
├── docker-compose.yml                ← Live config
├── Dockerfile                        ← Frontend container
├── backend/
│   ├── Dockerfile                    ← Backend container
│   └── main.py                       ← Analytics engine
└── components/
    ├── SystemStatusView.tsx          ← UPDATED with live data
    ├── Dashboard.tsx                 ← Real forecasts
    └── AdvancedAnalytics.tsx         ← Engine logs
```

---

## 🎯 Key Features Now Working

✅ **Live Metrics** - Real system data, not static
✅ **Auto-Refresh** - 5-second update interval
✅ **Real Forecasting** - Python ML engine running
✅ **Data Upload** - CSV/XLSX ingestion working
✅ **Auth Logs** - Real-time login tracking
✅ **Dynamic Charts** - Actual inventory data
✅ **Terminal Logs** - Analytics engine output
✅ **Multi-User** - Role-based access

---

## 🚀 Next Steps

1. **Test Upload**: Use sample_inventory.csv
2. **Watch Dashboard**: See live metric updates
3. **Compare Charts**: Before/after upload data
4. **Check Logs**: View real authentication trail
5. **Modify Sample**: Edit CSV and re-upload for testing

---

## 📞 Troubleshooting

### Issue: Metrics still show loading
**Fix**: Wait 5 seconds, system updates automatically

### Issue: Upload fails
**Fix**: Ensure file format matches (CSV columns must match)

### Issue: Charts don't update
**Fix**: Refresh browser (Ctrl+Shift+R) after upload

### Issue: Can't see logs
**Fix**: Click refresh button in System Status view

---

## ✨ System Architecture - LIVE

```
┌─────────────────────────────────────────┐
│       Frontend (React + Vite)           │
│  http://10.3.76.17:3000                 │
├─────────────────────────────────────────┤
│  ✅ SystemStatusView (LIVE every 5s)    │
│  ✅ Dashboard (Real data)               │
│  ✅ AdvancedAnalytics (Engine logs)     │
└────────────┬────────────────────────────┘
             │
          HTTP API
             │
┌────────────▼────────────────────────────┐
│    Backend (Express.js Proxy)           │
│  http://10.3.76.17:3000/api             │
├─────────────────────────────────────────┤
│  ✅ /api/health (Real status)           │
│  ✅ /api/forecast (Real predictions)    │
│  ✅ /api/upload (CSV/XLSX ingestion)    │
│  ✅ /api/logs (Real auth logs)          │
└────────────┬────────────────────────────┘
             │
          HTTP API
             │
┌────────────▼────────────────────────────┐
│  Analytics Engine (Python + FastAPI)    │
│  http://10.3.76.17:8000                 │
├─────────────────────────────────────────┤
│  ✅ /health (System status)             │
│  ✅ /forecast (ML predictions)          │
│  ✅ /upload (Data validation)           │
│  ✅ Persistent data volume              │
└─────────────────────────────────────────┘
```

---

**✅ ALL SYSTEMS LIVE AND READY FOR TESTING!**

Refresh your browser at http://10.3.76.17:3000 to see live metrics updating in real-time 🚀
