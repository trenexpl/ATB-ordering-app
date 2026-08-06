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
    <section className="relative overflow-hidden bg-[#f5f2ed] text-[#424231] pt-10 pb-12 px-4 sm:px-6 lg:px-8 border-b border-[#e8e2d6]">
      <div className="max-w-7xl mx-auto relative z-10 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Main Hero Copy */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#f0ede4] border border-[#d9d0c1] text-[#8c7851] text-xs font-sans uppercase font-bold tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-[#8c7851]" />
              <span>Artisanal Bakery • Shopify Live Integration</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-[#5a5a40] leading-tight tracking-tight">
              Earl Grey & <span className="italic font-serif text-[#8c7851]">Lavender Cloud</span> Chiffon
            </h1>

            <p className="text-[#706d5c] text-base sm:text-lg max-w-2xl font-sans leading-relaxed">
              Explore our fresh daily baked chiffon collection. Direct real-time sync with our Shopify storefront inventory, natural juices, and featherweight textures.
            </p>

            {/* Value Props Row */}
            <div className="grid grid-cols-3 gap-3 pt-2 max-w-xl text-xs sm:text-sm">
              <div className="flex items-center gap-2 bg-white p-3 rounded-2xl border border-[#e8e2d6] text-[#424231] shadow-xs">
                <CheckCircle2 className="w-4 h-4 text-[#8c7851] shrink-0" />
                <span className="font-sans font-medium text-xs">100% Organic Flours</span>
              </div>
              <div className="flex items-center gap-2 bg-white p-3 rounded-2xl border border-[#e8e2d6] text-[#424231] shadow-xs">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-sans font-medium text-xs">Live Stock Sync</span>
              </div>
              <div className="flex items-center gap-2 bg-white p-3 rounded-2xl border border-[#e8e2d6] text-[#424231] shadow-xs">
                <HeartHandshake className="w-4 h-4 text-[#8c7851] shrink-0" />
                <span className="font-sans font-medium text-xs">Verified Reviews</span>
              </div>
            </div>
          </div>

          {/* Shopify Real-Time Sync Dashboard Card */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-[32px] p-6 border border-[#e8e2d6] shadow-sm space-y-4 relative">
              <div className="flex items-center justify-between border-b border-[#e8e2d6] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                  <span className="text-xs font-sans font-bold uppercase tracking-wider text-[#8c7851]">
                    Shopify Integration Status
                  </span>
                </div>
                <span className="text-[10px] font-sans font-bold uppercase tracking-widest text-[#5a5a40] bg-[#f0ede4] px-2.5 py-1 rounded-full border border-[#d9d0c1]">
                  {shopifyConfig.status === 'connected' ? 'Connected Store' : 'Demo Auto-Sync'}
                </span>
              </div>

              <div className="space-y-3 font-sans text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-[#706d5c]">Store Domain:</span>
                  <span className="font-mono text-[#5a5a40] font-semibold">{shopifyConfig.shopDomain}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#706d5c]">Auto-Imported Items:</span>
                  <span className="font-semibold text-emerald-600">{totalProductsCount} items live</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#706d5c]">Sync Frequency:</span>
                  <span className="text-[#424231] font-mono">Every {shopifyConfig.autoSyncInterval / 1000}s</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#706d5c]">Last Synced:</span>
                  <span className="text-[#8c7851] font-mono text-[11px]">
                    {shopifyConfig.lastSyncTime ? new Date(shopifyConfig.lastSyncTime).toLocaleTimeString() : 'Just now'}
                  </span>
                </div>
              </div>

              <button
                onClick={onTriggerSync}
                disabled={isSyncing}
                className="w-full mt-2 py-3 px-4 rounded-full bg-[#5a5a40] hover:bg-[#4a4a35] text-white font-sans font-semibold text-xs tracking-widest uppercase transition shadow-xs flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Importing Store Products...' : 'Force Shopify Re-Sync Now'}</span>
              </button>
            </div>
          </div>

        </div>

        {/* Search & Flavor Filters */}
        <div className="pt-6 border-t border-[#e8e2d6] space-y-4">
          <div className="flex flex-col md:flex-row items-center gap-4 justify-between">
            {/* Search input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#8c7851]" />
              <input
                type="text"
                placeholder="Search cake flavor or ingredients..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-white text-[#424231] placeholder-[#a39a82] text-xs font-sans pl-10 pr-4 py-3 rounded-full border border-[#e8e2d6] focus:outline-none focus:border-[#5a5a40] transition shadow-xs"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8c7851] hover:text-[#424231] text-xs font-sans"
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
                      ? 'bg-[#5a5a40] text-white border-[#5a5a40] font-bold shadow-xs'
                      : 'bg-[#f0ede4] text-[#5a5a40] border-[#d9d0c1] hover:bg-[#e8e2d6]'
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
