
import { MedicineData, SystemStatus } from './types';

export const INITIAL_INVENTORY: MedicineData[] = [];

export const INITIAL_STATUS: SystemStatus = {
  dockerContainer: 'ONLINE',
  analyticsEngine: 'LOADED',
  uptime: '14d 2h 45m',
  apiLatency: '42ms',
};
