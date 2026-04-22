import React, { useState, useEffect } from 'react';
import { Package, AlertCircle, Activity, TrendingUp, Cpu, Server, ShieldCheck } from 'lucide-react';
import StatCard from './StatCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import { MedicineData, SystemStatus } from '../types';
import { getDashboardMetrics } from '../services/apiService';

interface DashboardProps {
  inventory: MedicineData[];
  status: SystemStatus;
  userRole: string;
}

const Dashboard: React.FC<DashboardProps> = ({ inventory, status, userRole }) => {
  const lowStockCount = inventory.filter(m => m.currentStock < m.minThreshold).length;
  const criticalExpiry = inventory.filter(m => {
    const diff = new Date(m.expiryDate).getTime() - new Date().getTime();
    return diff < 1000 * 60 * 60 * 24 * 60; // 60 days
  }).length;

  const [chartData, setChartData] = useState<any[]>([]);
  const [salesTrend, setSalesTrend] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      setIsLoading(true);
      try {
        const data = await getDashboardMetrics(inventory);
        setChartData(data.chartData || []);
        setSalesTrend(data.salesTrend || []);
      } catch (err) {
        console.error("Dashboard API Error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMetrics();
  }, [inventory]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Welcome</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">
            {userRole === 'administrator' ? 'Analytics Node: IND-P042 • Forecasting Active' : 'Pharmacy Inventory Overview'}
          </p>
        </div>
        
        {userRole === 'administrator' && (
          <div className="flex flex-wrap gap-3">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-2 rounded-xl flex items-center gap-3 shadow-sm">
              <div className={`w-2 h-2 rounded-full animate-pulse ${status.dockerContainer === 'ONLINE' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              <span className="text-[10px] font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest flex items-center gap-2">
                <Server size={14} className="text-slate-400" />
                Docker: {status.dockerContainer}
              </span>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-2 rounded-xl flex items-center gap-3 shadow-sm">
              <div className={`w-2 h-2 rounded-full ${status.analyticsEngine === 'LOADED' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              <span className="text-[10px] font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest flex items-center gap-2">
                <Cpu size={14} className="text-slate-400" />
                Engine: {status.analyticsEngine}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <StatCard 
          title="Active SKUs" 
          value={inventory.length} 
          trend={inventory.length ? "↑ Live" : "0%"} 
          trendUp={true} 
          icon={Package} 
          color="bg-slate-800" 
        />
        <StatCard 
          title="Stock Alerts" 
          value={lowStockCount} 
          trend={lowStockCount > 0 ? "Action Req" : "0%"} 
          trendUp={false} 
          icon={AlertCircle} 
          color="bg-rose-600" 
        />
        <StatCard 
          title="Expiry Risks" 
          value={criticalExpiry} 
          icon={Activity} 
          color="bg-amber-500" 
        />
        {userRole === 'administrator' ? (
          <StatCard 
            title="Forecast Reliability" 
            value={inventory.length ? `${Math.round(inventory.reduce((a, b) => a + (b.reliabilityScore || 0), 0) / inventory.length * 100)}%` : '0%'} 
            trend={inventory.length ? "↑ Engine Active" : "0%"} 
            trendUp={true} 
            icon={ShieldCheck} 
            color="bg-emerald-600" 
          />
        ) : (
          <StatCard 
            title="System Health" 
            value="Optimal" 
            icon={ShieldCheck} 
            color="bg-emerald-600" 
          />
        )}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
          <h4 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
            <TrendingUp size={18} className="text-emerald-500" />
            Stock vs Forecasted Demand
          </h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.1)" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', background: '#0f172a', color: '#fff', fontSize: '12px' }}
                  cursor={{ fill: 'rgba(148, 163, 184, 0.05)' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="stock" fill="#475569" radius={[4, 4, 0, 0]} barSize={20} name="On-hand Stock" />
                <Bar dataKey="predicted" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} name="Forecast Demand" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
          <h4 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
            <Activity size={18} className="text-slate-500" />
            Revenue Throughput (₹)
          </h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.1)" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                   formatter={(value: any) => `₹${value}`}
                   contentStyle={{ borderRadius: '12px', border: 'none', background: '#0f172a', color: '#fff' }} 
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Line 
                  type="monotone" 
                  dataKey="sales" 
                  name="Forecasted Revenue Pattern"
                  stroke="#10b981" 
                  strokeWidth={3} 
                  dot={{ fill: '#10b981', r: 4 }} 
                  activeDot={{ r: 6, strokeWidth: 0 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
