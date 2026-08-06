import React, { useState } from 'react';
import { X, RefreshCw, CheckCircle2, Store, Key, Sliders, Upload, FileJson, AlertCircle, Sparkles } from 'lucide-react';
import { ShopifyConfig, Product } from '../types';

interface ShopifySyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  shopifyConfig: ShopifyConfig;
  onUpdateConfig: (config: Partial<ShopifyConfig>) => Promise<void>;
  onTriggerSync: () => Promise<void>;
  onImportJson: (jsonProducts: any[]) => Promise<void>;
  isSyncing: boolean;
  lastSyncMsg: string;
}

export const ShopifySyncModal: React.FC<ShopifySyncModalProps> = ({
  isOpen,
  onClose,
  shopifyConfig,
  onUpdateConfig,
  onTriggerSync,
  onImportJson,
  isSyncing,
  lastSyncMsg
}) => {
  if (!isOpen) return null;

  const [shopDomain, setShopDomain] = useState<string>(shopifyConfig.shopDomain || '');
  const [accessToken, setAccessToken] = useState<string>(shopifyConfig.accessToken || '');
  const [autoSyncInterval, setAutoSyncInterval] = useState<number>(shopifyConfig.autoSyncInterval || 15000);
  const [syncEnabled, setSyncEnabled] = useState<boolean>(shopifyConfig.syncEnabled ?? true);
  
  const [activeTab, setActiveTab] = useState<'credentials' | 'import_json'>('credentials');
  const [jsonInput, setJsonInput] = useState<string>('');
  const [importStatusMsg, setImportStatusMsg] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onUpdateConfig({
        shopDomain: shopDomain.trim(),
        accessToken: accessToken.trim(),
        autoSyncInterval: Number(autoSyncInterval),
        syncEnabled
      });
      await onTriggerSync();
    } catch (err) {
      console.error('Error saving shopify config:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleJsonSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setImportStatusMsg('');
    try {
      const parsed = JSON.parse(jsonInput);
      const items = Array.isArray(parsed) ? parsed : (parsed.products || [parsed]);
      await onImportJson(items);
      setImportStatusMsg(`Successfully imported ${items.length} products!`);
      setJsonInput('');
    } catch (err) {
      setImportStatusMsg('Invalid JSON format. Please ensure valid JSON array or object.');
    }
  };

  const handleLoadSampleJson = () => {
    const sample = [
      {
        title: "Matcha Salted Cream Chiffon",
        handle: "matcha-salted-cream-chiffon",
        flavor: "Matcha Yuzu",
        price: 36.00,
        inventoryQuantity: 12,
        tags: ["Kyoto Matcha", "New Arrival"],
        allergens: ["Eggs", "Wheat/Gluten"]
      },
      {
        title: "Lavender Honey Cloud Chiffon",
        handle: "lavender-honey-cloud-chiffon",
        flavor: "Earl Grey",
        price: 33.00,
        inventoryQuantity: 8,
        tags: ["Floral", "Low Sugar"]
      }
    ];
    setJsonInput(JSON.stringify(sample, null, 2));
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#424231]/40 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
      <div className="bg-[#fdfaf6] border border-[#e8e2d6] w-full max-w-2xl rounded-[32px] shadow-2xl text-[#424231] overflow-hidden relative max-h-[90vh] flex flex-col">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-[#e8e2d6] flex items-center justify-between bg-[#fdfaf6]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#f0ede4] border border-[#d9d0c1] flex items-center justify-center text-[#8c7851]">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-xl text-[#5a5a40]">
                Shopify Auto-Import & Real-time Sync
              </h3>
              <p className="text-xs text-[#706d5c] font-sans">
                Connect live Shopify Storefront API or Import Feed
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#f0ede4] hover:bg-[#e8e2d6] text-[#5a5a40] flex items-center justify-center transition border border-[#d9d0c1]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-[#e8e2d6] bg-[#f0ede4] px-6 pt-3 gap-3 text-xs font-sans font-bold">
          <button
            onClick={() => setActiveTab('credentials')}
            className={`pb-3 border-b-2 transition flex items-center gap-2 ${
              activeTab === 'credentials'
                ? 'border-[#8c7851] text-[#5a5a40] font-bold'
                : 'border-transparent text-[#706d5c] hover:text-[#424231]'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>Shopify Store API Connection</span>
          </button>

          <button
            onClick={() => setActiveTab('import_json')}
            className={`pb-3 border-b-2 transition flex items-center gap-2 ${
              activeTab === 'import_json'
                ? 'border-[#8c7851] text-[#5a5a40] font-bold'
                : 'border-transparent text-[#706d5c] hover:text-[#424231]'
            }`}
          >
            <FileJson className="w-3.5 h-3.5" />
            <span>Import Product Catalog JSON</span>
          </button>
        </div>

        {/* Modal Scroll Body */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1">
          
          {/* Status Box */}
          <div className="bg-white p-4 rounded-[24px] border border-[#e8e2d6] space-y-2 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-sans uppercase font-bold text-[#706d5c] flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${isSyncing ? 'bg-[#8c7851] animate-ping' : 'bg-emerald-500'}`}></span>
                Sync Engine Status: <strong className="text-emerald-700">{shopifyConfig.status.toUpperCase()}</strong>
              </span>

              <button
                onClick={onTriggerSync}
                disabled={isSyncing}
                className="text-xs text-[#8c7851] hover:text-[#5a5a40] font-sans font-bold flex items-center gap-1 bg-[#f0ede4] px-3 py-1.5 rounded-full border border-[#d9d0c1] transition"
              >
                <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
              </button>
            </div>

            {lastSyncMsg && (
              <p className="text-xs text-[#706d5c] font-sans bg-[#fdfaf6] p-3 rounded-2xl border border-[#e8e2d6]">
                {lastSyncMsg}
              </p>
            )}
          </div>

          {activeTab === 'credentials' ? (
            /* Credentials Form */
            <form onSubmit={handleSaveConfig} className="space-y-4">
              
              <div className="space-y-3 bg-white p-5 rounded-[24px] border border-[#e8e2d6] shadow-xs">
                <h4 className="text-xs font-sans uppercase font-bold text-[#8c7851] tracking-wider flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5" />
                  <span>Shopify Storefront API Credentials</span>
                </h4>

                <div>
                  <label className="block text-xs font-sans text-[#706d5c] mb-1">
                    Shopify Myshopify Domain *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. chiffon-atelier.myshopify.com"
                    value={shopDomain}
                    onChange={e => setShopDomain(e.target.value)}
                    className="w-full bg-[#fdfaf6] text-[#424231] text-xs font-sans px-3.5 py-2.5 rounded-full border border-[#e8e2d6] focus:outline-none focus:border-[#5a5a40]"
                  />
                  <span className="text-[10px] text-[#706d5c] font-sans mt-1 block">
                    Enter your Shopify store domain or leave default for demo mode.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-sans text-[#706d5c] mb-1">
                    Shopify Storefront API Access Token (Optional)
                  </label>
                  <input
                    type="password"
                    placeholder="shpat_xxxxxxxxxxxxxxxxxxxxxxxx"
                    value={accessToken}
                    onChange={e => setAccessToken(e.target.value)}
                    className="w-full bg-[#fdfaf6] text-[#424231] text-xs font-sans px-3.5 py-2.5 rounded-full border border-[#e8e2d6] focus:outline-none focus:border-[#5a5a40]"
                  />
                  <span className="text-[10px] text-[#706d5c] font-sans mt-1 block">
                    Generate in your Shopify Admin -&gt; Apps -&gt; Storefront API.
                  </span>
                </div>
              </div>

              {/* Sync Interval Settings */}
              <div className="space-y-3 bg-white p-5 rounded-[24px] border border-[#e8e2d6] shadow-xs">
                <h4 className="text-xs font-sans uppercase font-bold text-[#8c7851] tracking-wider flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Real-Time Inventory & Price Sync Settings</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-sans text-[#706d5c] mb-1">Auto-Sync Frequency</label>
                    <select
                      value={autoSyncInterval}
                      onChange={e => setAutoSyncInterval(Number(e.target.value))}
                      className="w-full bg-[#fdfaf6] text-[#424231] text-xs font-sans px-3 py-2.5 rounded-full border border-[#e8e2d6] focus:outline-none focus:border-[#5a5a40]"
                    >
                      <option value={5000}>Every 5 Seconds (High Frequency)</option>
                      <option value={15000}>Every 15 Seconds (Default)</option>
                      <option value={30000}>Every 30 Seconds</option>
                      <option value={60000}>Every 1 Minute</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-sans text-[#706d5c] mb-1">Enable Automatic Polling</label>
                    <div className="flex items-center gap-3 pt-1.5">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={syncEnabled}
                          onChange={e => setSyncEnabled(e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-[#d9d0c1] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-[#e8e2d6] after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#5a5a40]"></div>
                      </label>
                      <span className="text-xs font-sans text-[#424231]">
                        {syncEnabled ? 'Active Auto-Sync' : 'Paused'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-full bg-[#f0ede4] text-[#5a5a40] text-xs font-sans font-medium hover:bg-[#e8e2d6]"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-full bg-[#5a5a40] hover:bg-[#4a4a35] text-white font-sans font-bold text-xs uppercase tracking-widest transition shadow-xs"
                >
                  {isSaving ? 'Saving & Syncing...' : 'Save & Import Shopify Products'}
                </button>
              </div>

            </form>
          ) : (
            /* JSON Feed Import Tab */
            <form onSubmit={handleJsonSubmit} className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#706d5c] font-sans">
                  Paste raw JSON array of chiffon cake products exported from Shopify or a custom feed.
                </p>
                <button
                  type="button"
                  onClick={handleLoadSampleJson}
                  className="text-xs text-[#8c7851] hover:underline flex items-center gap-1 font-sans font-bold"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#8c7851]" />
                  <span>Load Sample JSON</span>
                </button>
              </div>

              <textarea
                rows={10}
                required
                placeholder='[ { "title": "Pandan Chiffon", "price": 32.00, "inventoryQuantity": 10 } ]'
                value={jsonInput}
                onChange={e => setJsonInput(e.target.value)}
                className="w-full bg-white text-[#424231] font-mono text-xs p-3.5 rounded-2xl border border-[#e8e2d6] focus:outline-none focus:border-[#5a5a40]"
              />

              {importStatusMsg && (
                <p className="text-xs font-sans p-3 rounded-2xl bg-white border border-[#e8e2d6] text-[#8c7851]">
                  {importStatusMsg}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-full bg-[#f0ede4] text-[#5a5a40] text-xs font-sans font-medium hover:bg-[#e8e2d6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#5a5a40] hover:bg-[#4a4a35] text-white font-sans font-bold text-xs uppercase tracking-widest transition shadow-xs"
                >
                  Import Products into Store
                </button>
              </div>
            </form>
          )}

        </div>

      </div>
    </div>
  );
};
