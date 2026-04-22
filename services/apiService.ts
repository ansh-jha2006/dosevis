
import { MedicineData } from "../types";

// Use relative path for the integrated Express backend proxy to handle CORS safely
const API_BASE = "/api";

export const checkBackendHealth = async () => {
  try {
    const res = await fetch(`${API_BASE}/health`, {
      mode: 'cors',
      headers: { 'Accept': 'application/json' }
    });
    if (!res.ok) {
      console.warn("Backend health check failed with status:", res.status);
      return { status: "offline" };
    }
    return await res.json();
  } catch (err) {
    console.error("Backend unreachable at:", API_BASE, err);
    return { status: "offline" };
  }
};

export const uploadInventoryFile = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await fetch(`${API_BASE}/upload`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.detail || `Upload failed (Status ${res.status})`);
    }
    return await res.json();
  } catch (err: any) {
    console.error("Upload API Error:", err);
    throw err;
  }
};

export const getForecastsFromBackend = async (data: MedicineData[]) => {
  try {
    const res = await fetch(`${API_BASE}/forecast`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.detail || `Forecasting failed (Status ${res.status})`);
    }
    return await res.json();
  } catch (err: any) {
    console.error("Forecasting API Error:", err);
    throw err;
  }
};

export const getDashboardMetrics = async (data: MedicineData[]) => {
  const res = await fetch(`${API_BASE}/dashboard-metrics`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  return await res.json();
};

export const getAnalyticsFactors = async (data: MedicineData[]) => {
  const res = await fetch(`${API_BASE}/analytics-factors`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  return await res.json();
};

export const getCapacityAdvisor = async (size: number, inventory: MedicineData[]) => {
  const res = await fetch(`${API_BASE}/capacity-advisor`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ size, inventory }) });
  return await res.json();
};

export const getSettings = async () => {
  const res = await fetch(`${API_BASE}/settings`);
  return await res.json();
};

export const saveSettingsConfig = async (settings: any) => {
  const res = await fetch(`${API_BASE}/settings`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
  return await res.json();
};

