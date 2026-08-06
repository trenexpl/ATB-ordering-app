import React from 'react';
import { Search, Sparkles, Filter, RefreshCw, CheckCircle2, ShieldCheck, HeartHandshake } from 'lucide-react';
import { CakeFlavor, ShopifyConfig } from '../types';

interface HeroSectionProps {
  selectedFlavor: CakeFlavor | 'All';
  setSelectedFlavor: (flavor: CakeFlavor | 'All') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  shopifyConfig: ShopifyConfig;
  isSyncing: boolean;
  onTriggerSync: () => void;
  totalProductsCount: number;
}

const FLAVORS: (CakeFlavor | 'All')[] = [
  'All',
  'Pandan',
  'Earl Grey',
  'Matcha Yuzu',
  'Belgian Chocolate',
  'Hojicha',
  'Berry Vanilla',
  'Citrus Orange',
  'Espresso Hazelnut'
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  selectedFlavor,
  setSelectedFlavor,
  searchQuery,
  setSearchQuery,
  shopifyConfig,
  isSyncing,
  onTriggerSync,
  totalProductsCount
}) => {
  return (
    <section className="relative overflow-hidden bg-[#fceef1] text-[#4a2831] pt-10 pb-12 px-4 sm:px-6 lg:px-8 border-b border-[#f3d3dc]">
      <div className="max-w-7xl mx-auto relative z-10 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Main Hero Copy */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#fde8ee] border border-[#f2bdca] text-[#b85271] text-xs font-sans uppercase font-bold tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-[#b85271]" />
              <span>Anytimebakes Bakery • Shopify Live Integration</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-[#83384f] leading-tight tracking-tight">
              Fresh Daily <span className="italic font-serif text-[#d66880]">Chiffons & Bakes</span>
            </h1>

            <p className="text-[#8a4e5d] text-base sm:text-lg max-w-2xl font-sans leading-relaxed">
              Explore our delicate, featherweight chiffon collection baked fresh daily. Direct real-time sync with Anytimebakes Shopify catalog and live store inventory.
            </p>

            {/* Value Props Row */}
            <div className="grid grid-cols-3 gap-3 pt-2 max-w-xl text-xs sm:text-sm">
              <div className="flex items-center gap-2 bg-white p-3 rounded-2xl border border-[#f3d3dc] text-[#4a2831] shadow-xs">
                <CheckCircle2 className="w-4 h-4 text-[#d66880] shrink-0" />
                <span className="font-sans font-medium text-xs">100% Premium Flours</span>
              </div>
              <div className="flex items-center gap-2 bg-white p-3 rounded-2xl border border-[#f3d3dc] text-[#4a2831] shadow-xs">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-sans font-medium text-xs">Live Stock Sync</span>
              </div>
              <div className="flex items-center gap-2 bg-white p-3 rounded-2xl border border-[#f3d3dc] text-[#4a2831] shadow-xs">
                <HeartHandshake className="w-4 h-4 text-[#d66880] shrink-0" />
                <span className="font-sans font-medium text-xs">Verified Reviews</span>
              </div>
            </div>
          </div>

          {/* Shopify Real-Time Sync Dashboard Card */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-[32px] p-6 border border-[#f3d3dc] shadow-sm space-y-4 relative">
              <div className="flex items-center justify-between border-b border-[#f3d3dc] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                  <span className="text-xs font-sans font-bold uppercase tracking-wider text-[#b85271]">
                    Shopify Integration Status
                  </span>
                </div>
                <span className="text-[10px] font-sans font-bold uppercase tracking-widest text-[#83384f] bg-[#fde8ee] px-2.5 py-1 rounded-full border border-[#f2bdca]">
                  {shopifyConfig.status === 'connected' ? 'Connected Store' : 'Demo Auto-Sync'}
                </span>
              </div>

              <div className="space-y-3 font-sans text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-[#8a4e5d]">Store Domain:</span>
                  <span className="font-mono text-[#83384f] font-semibold">{shopifyConfig.shopDomain}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#8a4e5d]">Auto-Imported Items:</span>
                  <span className="font-semibold text-emerald-600">{totalProductsCount} items live</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#8a4e5d]">Sync Frequency:</span>
                  <span className="text-[#4a2831] font-mono">Every {shopifyConfig.autoSyncInterval / 1000}s</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#8a4e5d]">Last Synced:</span>
                  <span className="text-[#b85271] font-mono text-[11px]">
                    {shopifyConfig.lastSyncTime ? new Date(shopifyConfig.lastSyncTime).toLocaleTimeString() : 'Just now'}
                  </span>
                </div>
              </div>

              <button
                onClick={onTriggerSync}
                disabled={isSyncing}
                className="w-full mt-2 py-3 px-4 rounded-full bg-[#d66880] hover:bg-[#c2546c] text-white font-sans font-semibold text-xs tracking-widest uppercase transition shadow-xs flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Importing Store Products...' : 'Force Shopify Re-Sync Now'}</span>
              </button>
            </div>
          </div>

        </div>

        {/* Search & Flavor Filters */}
        <div className="pt-6 border-t border-[#f3d3dc] space-y-4">
          <div className="flex flex-col md:flex-row items-center gap-4 justify-between">
            {/* Search input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#b85271]" />
              <input
                type="text"
                placeholder="Search cake flavor or ingredients..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-white text-[#4a2831] placeholder-[#c492a0] text-xs font-sans pl-10 pr-4 py-3 rounded-full border border-[#f3d3dc] focus:outline-none focus:border-[#d66880] transition shadow-xs"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#b85271] hover:text-[#4a2831] text-xs font-sans"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Flavor Pill Buttons */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
              {FLAVORS.map(flavor => (
                <button
                  key={flavor}
                  onClick={() => setSelectedFlavor(flavor)}
                  className={`px-4 py-2 rounded-full text-xs font-sans uppercase tracking-wider whitespace-nowrap transition border font-medium ${
                    selectedFlavor === flavor
                      ? 'bg-[#d66880] text-white border-[#d66880] font-bold shadow-xs'
                      : 'bg-[#fde8ee] text-[#83384f] border-[#f2bdca] hover:bg-[#f8d7e0]'
                  }`}
                >
                  {flavor}
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
