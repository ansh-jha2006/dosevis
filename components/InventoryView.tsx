
import React, { useState, useRef } from 'react';
import { Search, Download, Filter, FileSpreadsheet, AlertTriangle, CheckCircle2, X, UploadCloud, FileJson, Table, Loader2 } from 'lucide-react';
import { MedicineData } from '../types';
import { uploadInventoryFile } from '../services/apiService';

interface InventoryViewProps {
  inventory: MedicineData[];
  setInventory: (data: MedicineData[]) => void;
  onShowNotification: (msg: string) => void;
  onAutoUpdate: (overrideData?: MedicineData[]) => Promise<void> | void;
}

const InventoryView: React.FC<InventoryViewProps> = ({ inventory, setInventory, onShowNotification, onAutoUpdate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showUpload, setShowUpload] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadPhase, setUploadPhase] = useState('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = inventory.filter(m => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDownloadTemplate = () => {
    const headers = "medicine_name,category,current_stock,min_threshold,unit_price,expiry_date\n";
    const sample = "Paracetamol,Analgesics,120,50,15.5,2026-12-31\nAmoxicillin,Antibiotics,80,30,45.0,2025-06-15";
    const blob = new Blob([headers + sample], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', 'inventory_template.csv');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setUploadPhase('Extracting Data...');
    try {
      // Artificial delay so user can see extraction phase
      await new Promise(r => setTimeout(r, 600));
      const result = await uploadInventoryFile(file);
      
      setUploadPhase('Training Forecast Model...');
      // Artificial delay so user can feel the ML model training
      await new Promise(r => setTimeout(r, 1200));

      // Transform backend preview to MedicineData structure
      const newData: MedicineData[] = result.preview.map((item: any, idx: number) => ({
        id: (idx + 1).toString(), // Use idx instead of inventory.length to reset IDs
        name: item.medicine_name || item.name || 'New Item',
        category: item.category || 'General',
        currentStock: parseInt(item.current_stock || item.stock || '0'),
        minThreshold: parseInt(item.min_threshold || item.threshold || '50'),
        expiryDate: item.expiry_date || item.expiry || new Date().toISOString(),
        batchNumber: `BAT-${Math.floor(Math.random() * 9000) + 1000}`,
        unitPrice: parseFloat(item.unit_price || item.price || '0'),
      }));

      // REPLACE inventory instead of appending (clears placeholder data)
      setInventory(newData);
      setUploadPhase('Generating Predictions...');
      
      // Artificial delay so users see the progress bar leap to 90%
      await new Promise(r => setTimeout(r, 800));
      
      onShowNotification(`✓ Successfully ingested ${result.row_count} medicines. Generating forecasts...`);
      await onAutoUpdate(newData); 
      
      // Linger at 100% just for a split second before vanishing
      await new Promise(r => setTimeout(r, 400));
      setShowUpload(false);
    } catch (err) {
      console.error("Upload failed:", err);
      onShowNotification("System Error: Could not process file format.");
    } finally {
      setIsProcessing(false);
      setTimeout(() => setUploadPhase('idle'), 500);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Inventory Ledger</h2>
          <p className="text-slate-500 dark:text-slate-400">Enterprise stock management with integrated analytics.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-xs font-bold dark:text-slate-200">
            <Download size={14} /> Export
          </button>
          <button 
            onClick={() => setShowUpload(true)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-emerald-600 text-white rounded-xl hover:bg-slate-800 dark:hover:bg-emerald-700 transition-colors text-xs font-bold shadow-lg"
          >
            <FileSpreadsheet size={14} /> Ingest .xlsx / .csv
          </button>
        </div>
      </div>

      <div className="glass-card rounded-2xl shadow-sm overflow-hidden border border-slate-200 dark:border-slate-800">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search Indian brands or generics..." 
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-sm dark:text-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 dark:bg-slate-800/50">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Name</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Type</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Stock</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Forecast</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest text-right">Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((item) => {
                const isLow = item.currentStock < item.minThreshold;
                return (
                  <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">{item.name}</div>
                        <div className="text-[9px] text-slate-400 font-mono mt-0.5 uppercase tracking-tighter">BATCH: {item.batchNumber}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-md text-[10px] font-black uppercase tracking-wide">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className={`font-black text-sm ${isLow ? 'text-rose-600' : 'text-slate-900 dark:text-slate-200'}`}>{item.currentStock}</span>
                        {isLow && <AlertTriangle size={12} className="text-rose-500" />}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs font-black text-emerald-600">
                      {item.forecastedDemand7Days ? `+${item.forecastedDemand7Days}` : '--'}
                    </td>
                    <td className="px-6 py-4 text-right font-black text-slate-900 dark:text-slate-100">
                      ₹{item.unitPrice.toFixed(1)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showUpload && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setShowUpload(false)} />
          <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-2xl animate-in zoom-in-95 border border-slate-200 dark:border-slate-800">
            <button onClick={() => setShowUpload(false)} className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 transition-colors">
              <X size={24} />
            </button>
            <h3 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white mb-2">Ingest Business Data</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">Support for standardized .xlsx and .csv reports.</p>
            
            <div className="flex gap-3 mb-6">
              <button 
                onClick={handleDownloadTemplate}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-xs font-bold dark:text-slate-300"
              >
                <Download size={16} /> Download Template
              </button>
            </div>

            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              className="hidden" 
              accept=".csv,.xlsx" 
            />

            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-8 md:p-12 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer mb-6"
            >
              {isProcessing ? (
                <>
                  <Loader2 size={48} className="text-emerald-500 animate-spin mb-4" />
                  <p className="text-emerald-600 dark:text-emerald-400 font-bold text-lg mb-1 animate-pulse">{uploadPhase}</p>
                  <div className="w-48 h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 animate-[pulse_1s_ease-in-out_infinite]" style={{ width: uploadPhase === 'Training Forecast Model...' ? '60%' : uploadPhase === 'Generating Predictions...' ? '90%' : '30%' }}></div>
                  </div>
                </>
              ) : (
                <>
                  <UploadCloud size={48} className="text-slate-300 mb-4" />
                  <p className="text-base font-black text-slate-600 dark:text-slate-300">Click to Browse Data Files</p>
                  <p className="text-xs text-slate-400 mt-2 uppercase tracking-widest font-bold">Excel (.xlsx) or CSV</p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryView;
