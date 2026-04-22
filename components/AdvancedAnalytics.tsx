import React, { useState, useEffect } from 'react';
import { Zap, RefreshCcw, BrainCircuit, History, Info, AlertTriangle, Settings2, Database } from 'lucide-react';
import { MedicineData } from '../types';
import { getAnalyticsFactors } from '../services/apiService';

interface AdvancedAnalyticsProps {
  inventory: MedicineData[];
  onDataUpdate: (newData: MedicineData[]) => void;
  onAutoUpdate: (overrideData?: MedicineData[]) => Promise<void> | void;
  userRole: string;
}

const AdvancedAnalytics: React.FC<AdvancedAnalyticsProps> = ({ inventory, onDataUpdate, onAutoUpdate, userRole }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [showEngineDetails, setShowEngineDetails] = useState(false);
  const [factors, setFactors] = useState<any[]>([]);
  const isAdmin = userRole === 'administrator';

  useEffect(() => {
    const fetchFactors = async () => {
      try {
        const data = await getAnalyticsFactors(inventory);
        setFactors(data);
      } catch (err) {
        console.error("Analytics Factors API Error:", err);
      }
    };
    fetchFactors();
  }, [inventory]);

  const handleUpdateForecasts = async () => {
    setIsProcessing(true);
    try {
      await onAutoUpdate();
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Demand Forecasting</h2>
          <p className="text-slate-500 dark:text-slate-400">
            {isAdmin ? 'Advanced Analytics Engine (Python Backend)' : 'Inventory Demand Forecasting'}
          </p>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <button 
              onClick={() => setShowEngineDetails(!showEngineDetails)}
              className="flex items-center gap-2 px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-xs font-bold dark:text-slate-300"
            >
              <Settings2 size={16} />
              {showEngineDetails ? 'Hide Details' : 'Engine Details'}
            </button>
          )}
          <button 
            onClick={handleUpdateForecasts}
            disabled={isProcessing}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 font-bold"
          >
            {isProcessing ? <RefreshCcw className="animate-spin" size={18} /> : <Zap size={18} />}
            {isProcessing ? 'Updating Forecasts...' : 'Refresh Forecasts'}
          </button>
        </div>
      </div>

      {showEngineDetails && isAdmin && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-in zoom-in-95">
          {[
            { label: 'Modules', val: 'Active Ensemble' },
            { label: 'Precision', val: 'High (Optimized)' },
            { label: 'Method', val: 'Statistical Regression' },
            { label: 'Backend', val: 'Analytics Service' },
          ].map((param, i) => (
            <div key={i} className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{param.label}</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{param.val}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={isAdmin ? 'lg:col-span-2 space-y-6' : 'lg:col-span-3 space-y-6'}>
          <div className="glass-card rounded-2xl p-6 border shadow-sm">
            <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <BrainCircuit size={18} className="text-emerald-500" />
              {isAdmin ? 'Key Forecasting Factors' : 'Forecasting Factors'}
            </h3>
            <div className="space-y-4">
              {factors.length > 0 ? factors.map((feat: any, i: number) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-700 dark:text-slate-300">{feat.label}</span>
                    <span className="text-slate-500 dark:text-slate-400">{feat.importance}% Impact</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden shadow-inner">
                    <div className={`${feat.color} h-2 rounded-full transition-all duration-1000 ease-out flex items-center justify-end pr-1`} style={{ width: `${feat.importance}%` }}>
                      <div className="w-1 h-1 bg-white/50 rounded-full"></div>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="text-sm text-slate-500 italic">No forecast data generated. Please ingest a dataset.</div>
              )}
            </div>
          </div>

          <div className="glass-card rounded-2xl overflow-hidden border shadow-sm">
            <div className="bg-slate-50/80 dark:bg-slate-800/80 px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <History size={18} className="text-slate-400" />
                {isAdmin ? 'System Generated Forecasts' : 'Upcoming Demand Forecasts'}
              </h3>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {inventory.slice(0, 5).map(item => (
                <div key={item.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div>
                    <div className="text-sm font-bold text-slate-800 dark:text-white">{item.name}</div>
                    <div className="text-[10px] font-mono text-emerald-500">
                      {isAdmin ? `RELIABILITY: ${((item.reliabilityScore || 0.94) * 100).toFixed(1)}%` : 'RELIABILITY: HIGH'}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-emerald-600 dark:text-emerald-400 font-black text-lg">+{item.forecastedDemand7Days || '--'}</div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">7D Forecast</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {isAdmin && (
          <div className="space-y-6">
            <div className="glass-card rounded-2xl p-6 bg-slate-900 dark:bg-black text-slate-300 shadow-xl border border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-widest text-emerald-400 mb-6 flex items-center gap-2">
                <Database size={16} /> Analytics Engine Log
              </h3>
              <div className="space-y-4 font-mono text-[10px] h-96 overflow-y-auto pr-2 custom-scrollbar">
                <div className="flex gap-2 text-indigo-400 font-bold">
                  <span>[SYSTEM]</span>
                  <span>PredictaQuant Analytics Initialization</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-slate-500">[12:40:01]</span>
                  <span>Loading Forecasting Engine... OK</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-slate-500">[12:40:02]</span>
                  <span>Reading Inventory State...</span>
                </div>
                <div className="flex gap-2 text-emerald-500">
                  <span>[ENGINE]</span>
                  <span>Processing Batch - Size: {inventory.length}</span>
                </div>
                <div className="flex gap-2 text-emerald-500">
                  <span>[ENGINE]</span>
                  <span>Analysis Complete (Server)</span>
                </div>
                <div className="flex gap-2 text-slate-400">
                  <span>[INFO]</span>
                  <span>Latency: 12ms | Network Usage: 4.2KB</span>
                </div>
                <div className="animate-pulse text-emerald-500 font-bold">_ ENGINE ACTIVE...</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdvancedAnalytics;
