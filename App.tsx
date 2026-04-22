
import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import InventoryView from './components/InventoryView';
import AdvancedAnalytics from './components/AdvancedAnalytics';
import AlertsView from './components/AlertsView';
import SettingsView from './components/SettingsView';
import SystemStatusView from './components/SystemStatusView';
import SplashScreen from './components/SplashScreen';
import LoginPage from './components/LoginPage';
import { MedicineData, SystemStatus } from './types';
import { INITIAL_INVENTORY, INITIAL_STATUS } from './constants';
import { getSettings, checkBackendHealth, getForecastsFromBackend } from './services/apiService';
import { Menu, X, Info, LogOut } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<{ username: string; role: string } | null>(null);
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [inventory, setInventory] = useState<MedicineData[]>(INITIAL_INVENTORY);
  const [status, setStatus] = useState<SystemStatus>(INITIAL_STATUS);
  const [shopSize, setShopSize] = useState('1200');
  const [darkMode, setDarkMode] = useState(false);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pushNotification, setPushNotification] = useState<string | null>(null);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const config = await getSettings();
        if (config && config.shopSize) {
          setShopSize(config.shopSize);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchConfig();
  }, []);

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  // Sync health check
  useEffect(() => {
    const healthCheck = async () => {
      const health = await checkBackendHealth();
      setStatus(prev => ({
        ...prev,
        dockerContainer: health.status === 'online' ? 'ONLINE' : 'OFFLINE',
        apiLatency: health.apiLatency || '8ms'
      }));
    };
    
    healthCheck();
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = (userData: { username: string; role: string }) => {
    setUser(userData);
    handleAutoUpdate();
  };

  const handleLogout = () => {
    setUser(null);
    setActiveTab('dashboard');
  };

  const showNotification = useCallback((message: string) => {
    setPushNotification(message);
    setTimeout(() => setPushNotification(null), 5000);
  }, []);

  // Backend Analytics Logic
  const handleAutoUpdate = useCallback(async (overrideData?: MedicineData[]) => {
    const dataToForecast = overrideData || inventory;
    if (dataToForecast.length === 0) return; // Skip if no inventory
    
    setStatus(prev => ({ ...prev, analyticsEngine: 'TRAINING' }));
    
    try {
      const result = await getForecastsFromBackend(dataToForecast);
      
      if (!result || !result.predictions) {
        console.warn("No predictions returned, keeping current inventory");
        setStatus(prev => ({ ...prev, analyticsEngine: 'LOADED' }));
        return;
      }
      
      const updatedInventory = dataToForecast.map(item => {
        const pred = result.predictions.find((p: any) => String(p.id) === String(item.id));
        if (pred) {
          return {
            ...item,
            forecastedDemand7Days: pred.forecastedDemand7Days,
            daysToExpiry: pred.daysToExpiry,
            rollingAvg7Days: pred.rollingAvg7Days,
            reliabilityScore: pred.reliabilityScore
          };
        }
        return item;
      });

      setInventory(updatedInventory);
      setStatus(prev => ({ ...prev, analyticsEngine: 'LOADED' }));
      showNotification("✓ Forecasting complete. Dashboard updated with predictions.");
    } catch (err) {
      console.error("Forecast Error:", err);
      // Don't show error for forecast failures - let the ingested data display
      setStatus(prev => ({ ...prev, analyticsEngine: 'LOADED' }));
      // Only warn if forecast fails, don't fail the upload
    }
  }, [inventory, showNotification]);

  if (!user) {
    return (
      <>
        {showSplash && <SplashScreen />}
        <LoginPage onLogin={handleLogin} />
      </>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard inventory={inventory} status={status} userRole={user.role} />;
      case 'inventory':
        return <InventoryView inventory={inventory} setInventory={setInventory} onShowNotification={showNotification} onAutoUpdate={handleAutoUpdate} />;
      case 'analytics':
        return <AdvancedAnalytics inventory={inventory} onDataUpdate={setInventory} onAutoUpdate={handleAutoUpdate} userRole={user.role} />;
      case 'alerts':
        return <AlertsView inventory={inventory} globalShopSize={shopSize} />;
      case 'settings':
        return <SettingsView shopSize={shopSize} setShopSize={setShopSize} userRole={user.role} />;
      case 'system':
        return user.role === 'administrator' ? <SystemStatusView status={status} /> : <Dashboard inventory={inventory} status={status} userRole={user.role} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 relative overflow-hidden">
      {pushNotification && (
        <div className="fixed top-24 right-4 z-[70] animate-in slide-in-from-right-full duration-500 max-w-xs w-full">
          <div className="bg-slate-900 dark:bg-emerald-600 text-white p-4 rounded-2xl shadow-2xl flex items-start gap-3 border border-slate-800 dark:border-emerald-500">
            <Info size={20} className="shrink-0 text-emerald-400 dark:text-white" />
            <div className="flex-1">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60">System Update</p>
              <p className="text-xs font-bold leading-tight mt-1">{pushNotification}</p>
            </div>
            <button onClick={() => setPushNotification(null)} className="opacity-40 hover:opacity-100">
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        darkMode={darkMode} 
        setDarkMode={setDarkMode}
        isMobileMenuOpen={isMobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        userRole={user.role}
      />
      
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 md:h-20 border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md sticky top-0 z-30 px-4 md:px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 text-slate-500 dark:text-slate-400">
              <Menu size={24} />
            </button>
            <div className="flex items-center gap-2">
              <span className="hidden md:inline text-slate-400 dark:text-slate-500 font-bold text-xs uppercase">DoseVis Analytics</span>
              <span className="hidden md:inline text-slate-300 dark:text-slate-700">/</span>
              <span className="text-slate-900 dark:text-white font-black text-sm uppercase tracking-tighter">{activeTab}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{user.role}</span>
              <span className="text-xs font-bold text-slate-900 dark:text-white">{user.username}</span>
            </div>
            <button 
              onClick={handleLogout}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-red-500 transition-colors"
            >
              <LogOut size={20} />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <div className="max-w-7xl mx-auto w-full">
            {renderContent()}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
