import React, { useState, useEffect } from 'react';
import { AlertTriangle, Clock, ShieldAlert, Store, Rocket, CheckCircle } from 'lucide-react';
import { MedicineData, CapacityAnalysis } from '../types';
import { getCapacityAdvisor } from '../services/apiService';

interface AlertsViewProps {
  inventory: MedicineData[];
  globalShopSize: string;
}

const AlertsView: React.FC<AlertsViewProps> = ({ inventory, globalShopSize }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [capacityResult, setCapacityResult] = useState<CapacityAnalysis | null>(null);

  // Filter for medicines expiring within 60 days
  const today = new Date();
  const expiryWarnings = inventory.map(item => {
    const expiry = new Date(item.expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return { ...item, daysRemaining: diffDays };
  }).filter(item => item.daysRemaining <= 60 && item.daysRemaining >= 0)
    .sort((a, b) => a.daysRemaining - b.daysRemaining);

  // Filter for medicines running below minimum threshold
  const lowStockWarnings = inventory.filter(item => item.currentStock < item.minThreshold)
    .sort((a, b) => a.currentStock - b.currentStock);

  const handleRunCapacityAnalysis = async () => {
    setIsProcessing(true);
    try {
      const size = parseInt(globalShopSize);
      if (!isNaN(size)) {
        const result = await getCapacityAdvisor(size, inventory);
        setCapacityResult(result);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Auto-run analysis when component mounts
  useEffect(() => {
    handleRunCapacityAnalysis();
  }, [globalShopSize]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Alerts & System Warnings</h2>
          <p className="text-slate-500 dark:text-slate-400">Critical monitoring for Indian expiry risks and facility optimization.</p>
        </div>
        <div className="bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-500 rounded-full" />
          <span className="text-[10px] font-black text-slate-600 dark:text-slate-400 uppercase tracking-widest">System Monitor Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Restock Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="text-rose-500" size={20} />
            <h3 className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-sm">Actionable Restock (Low Stock)</h3>
          </div>
          
          <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm h-full max-h-96 overflow-y-auto custom-scrollbar">
            {lowStockWarnings.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {lowStockWarnings.map(item => (
                  <div key={item.id} className="p-5 flex items-center justify-between group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-rose-100 dark:bg-rose-900/30 text-rose-600">
                        <AlertTriangle size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white leading-tight">{item.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Min Threshold: {item.minThreshold}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-tighter bg-rose-600 text-white animate-pulse">
                        {item.currentStock} in Stock
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center flex flex-col items-center">
                <CheckCircle className="text-emerald-500 mb-2 opacity-20" size={48} />
                <p className="text-slate-400 font-medium">Stock levels are optimal.</p>
              </div>
            )}
          </div>
        </section>

        {/* Expiry Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="text-rose-500" size={20} />
            <h3 className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-sm">Critical Expiry Monitor (Next 60 Days)</h3>
          </div>
          
          <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            {expiryWarnings.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {expiryWarnings.map(item => {
                  const isCritical = item.daysRemaining <= 15;
                  return (
                    <div key={item.id} className="p-5 flex items-center justify-between group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isCritical ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-600' : 'bg-amber-100 dark:bg-amber-900/30 text-amber-600'}`}>
                          <ShieldAlert size={20} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white leading-tight">{item.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Expiry: {new Date(item.expiryDate).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-tighter ${isCritical ? 'bg-rose-600 text-white animate-pulse' : 'bg-amber-500 text-white'}`}>
                          {item.daysRemaining} Days Left
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-12 text-center flex flex-col items-center">
                <CheckCircle className="text-emerald-500 mb-2 opacity-20" size={48} />
                <p className="text-slate-400 font-medium">No immediate expiry threats detected.</p>
              </div>
            )}
          </div>
        </section>

        {/* Shop Size Model Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Store className="text-indigo-500" size={20} />
            <h3 className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-sm">Facility Capacity Advisor</h3>
          </div>

          <div className="glass-card rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm bg-gradient-to-br from-white to-indigo-50/30 dark:from-slate-900 dark:to-indigo-950/20">
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
              Our <span className="font-bold text-indigo-600 dark:text-indigo-400">Capacity Engine</span> analyzes limits and operational throughput for your <span className="font-bold text-slate-900 dark:text-white">{globalShopSize} Sq Ft</span> facility.
            </p>
            
            <div className="space-y-4">
              <button 
                onClick={handleRunCapacityAnalysis}
                disabled={isProcessing}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-xl font-bold transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isProcessing ? <Rocket className="animate-bounce" size={18} /> : <Rocket size={18} />}
                {isProcessing ? 'Analyzing Capacity...' : 'Run Capacity Analysis'}
              </button>

              {capacityResult && (
                <div className="mt-6 p-5 bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900/30 rounded-2xl shadow-inner space-y-4 animate-in zoom-in-95 duration-300">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-100/50 dark:border-indigo-800/30">
                      <p className="text-[10px] text-indigo-400 font-bold uppercase">Rec. SKU Cap</p>
                      <p className="text-xl font-black text-indigo-900 dark:text-indigo-300">{capacityResult.recommendedCapacity}</p>
                    </div>
                    <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-100/50 dark:border-emerald-800/30">
                      <p className="text-[10px] text-emerald-400 font-bold uppercase">Daily Patient Avg</p>
                      <p className="text-xl font-black text-emerald-900 dark:text-emerald-300">{capacityResult.throughputEstimate}</p>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase mb-3">Optimization Roadmap</p>
                    <ul className="space-y-2">
                      {capacityResult.optimizationTips.map((tip, i) => (
                        <li key={i} className="flex gap-3 text-xs text-slate-600 dark:text-slate-300 font-medium">
                          <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AlertsView;