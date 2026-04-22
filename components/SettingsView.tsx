
import React, { useState } from 'react';
import { Save, User, Building, MapPin, Globe, BellRing, Loader2 } from 'lucide-react';
import { saveSettingsConfig } from '../services/apiService';

interface SettingsViewProps {
  shopSize: string;
  setShopSize: (val: string) => void;
  userRole: string;
}

const SettingsView: React.FC<SettingsViewProps> = ({ shopSize, setShopSize, userRole }) => {
  const isAdmin = userRole === 'administrator';
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveSettingsConfig({ shopSize, baseCurrency: "INR (₹) - Indian Rupee" });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">System Preferences</h2>
        <p className="text-slate-500">
          {isAdmin ? 'Global configuration for PredictaQuant node instances.' : 'View-only access to system preferences.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-1">
          <h3 className="font-bold text-slate-800">Pharmacy Profile</h3>
          <p className="text-xs text-slate-500">Public metadata and location identifiers.</p>
        </div>
        <div className="md:col-span-2 glass-card rounded-2xl p-6 border border-slate-200 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Shop Name</label>
                {!isAdmin && <span className="text-[8px] font-black text-amber-600 bg-amber-100 px-1.5 py-0.5 rounded uppercase tracking-tighter">Locked</span>}
              </div>
              <div className={`flex items-center border border-slate-200 rounded-xl px-3 py-2 ${isAdmin ? 'bg-slate-50' : 'bg-slate-100 opacity-75'}`}>
                <Building size={16} className="text-slate-400 mr-2" />
                <input 
                  type="text" 
                  defaultValue="Apollo Pharmacy #42" 
                  disabled={!isAdmin}
                  className="bg-transparent w-full text-sm font-medium focus:outline-none disabled:cursor-not-allowed" 
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Shop Size (Sq Ft)</label>
                {!isAdmin && <span className="text-[8px] font-black text-amber-600 bg-amber-100 px-1.5 py-0.5 rounded uppercase tracking-tighter">Locked</span>}
              </div>
              <div className={`flex items-center border border-slate-200 rounded-xl px-3 py-2 ${isAdmin ? 'bg-slate-50' : 'bg-slate-100 opacity-75'}`}>
                <MapPin size={16} className="text-slate-400 mr-2" />
                <input 
                  type="number" 
                  value={shopSize} 
                  onChange={(e) => setShopSize(e.target.value)}
                  disabled={!isAdmin}
                  className="bg-transparent w-full text-sm font-medium focus:outline-none disabled:cursor-not-allowed" 
                />
              </div>
            </div>
          </div>
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Base Currency</label>
              {!isAdmin && <span className="text-[8px] font-black text-amber-600 bg-amber-100 px-1.5 py-0.5 rounded uppercase tracking-tighter">Locked</span>}
            </div>
            <div className={`flex items-center border border-slate-200 rounded-xl px-3 py-2 ${isAdmin ? 'bg-slate-50' : 'bg-slate-100 opacity-75'}`}>
              <Globe size={16} className="text-slate-400 mr-2" />
              <select 
                disabled={!isAdmin}
                className="bg-transparent w-full text-sm font-medium focus:outline-none disabled:cursor-not-allowed"
              >
                <option>INR (₹) - Indian Rupee</option>
                <option>USD ($) - US Dollar</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-1">
          <h3 className="font-bold text-slate-800">System Notifications</h3>
          <p className="text-xs text-slate-500">Configure automated alert thresholds.</p>
        </div>
        <div className="md:col-span-2 glass-card rounded-2xl p-6 border border-slate-200 space-y-4">
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
            <div className="flex items-center gap-3">
              <BellRing size={18} className="text-emerald-500" />
              <span className="text-sm font-medium text-slate-700">Restock Forecast Alerts</span>
            </div>
            <div className={`w-10 h-5 rounded-full relative ${isAdmin ? 'bg-emerald-500 cursor-pointer' : 'bg-slate-300'}`}>
               <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full"></div>
            </div>
          </div>
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
            <div className="flex items-center gap-3">
              <BellRing size={18} className="text-rose-500" />
              <span className="text-sm font-medium text-slate-700">Expiry Critical Warnings (15d)</span>
            </div>
            <div className={`w-10 h-5 rounded-full relative ${isAdmin ? 'bg-emerald-500 cursor-pointer' : 'bg-slate-300'}`}>
               <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full"></div>
            </div>
          </div>
        </div>
      </div>

      {isAdmin && (
        <div className="flex justify-end pt-4 border-t border-slate-200">
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all shadow-xl disabled:opacity-50"
          >
            {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            {isSaving ? 'Saving...' : 'Save Configurations'}
          </button>
        </div>
      )}
    </div>
  );
};

export default SettingsView;
