
export interface MedicineData {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  minThreshold: number;
  expiryDate: string;
  batchNumber: string;
  unitPrice: number;
  // Preprocessed fields
  rollingAvg7Days?: number;
  rollingAvg30Days?: number;
  daysToExpiry?: number;
  forecastedDemand7Days?: number;
  forecastedDemand30Days?: number;
  reliabilityScore?: number;
}

export interface ForecastResult {
  medicineId: string;
  forecastedDemand: number;
  status: 'OPTIMAL' | 'UNDERSTOCK' | 'CRITICAL';
  reasoning: string;
}

export interface CapacityAnalysis {
  recommendedCapacity: number;
  throughputEstimate: string;
  optimizationTips: string[];
}

export interface Alert {
  id: string;
  type: 'RESTOCK' | 'EXPIRY' | 'DEMAND_SURGE';
  severity: 'low' | 'medium' | 'high';
  message: string;
  medicineName: string;
  timestamp: string;
}

export interface SystemStatus {
  dockerContainer: 'ONLINE' | 'OFFLINE' | 'STARTING';
  analyticsEngine: 'LOADED' | 'TRAINING' | 'IDLE' | 'ERROR';
  uptime: string;
  apiLatency: string;
}
