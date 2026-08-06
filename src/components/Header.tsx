import React from 'react';
import { ShoppingBag, RefreshCw, Star, Cake, Sparkles, SlidersHorizontal, Store } from 'lucide-react';
import { ShopifyConfig } from '../types';

interface HeaderProps {
  cartItemCount: number;
  onOpenCart: () => void;
  onOpenShopifyModal: () => void;
  onOpenMainReviews: () => void;
  shopifyConfig: ShopifyConfig;
  isSyncing: boolean;
  activeTab: 'shop' | 'reviews';
  setActiveTab: (tab: 'shop' | 'reviews') => void;
}

export const Header: React.FC<HeaderProps> = ({
  cartItemCount,
  onOpenCart,
  onOpenShopifyModal,
  onOpenMainReviews,
  shopifyConfig,
  isSyncing,
  activeTab,
  setActiveTab
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#fdfaf6]/95 backdrop-blur-md text-[#424231] border-b border-[#e8e2d6] shadow-xs">
      {/* Top Banner Notice for Real-time Sync */}
      <div className="bg-[#f0ede4] text-[#5a5a40] text-xs py-2 px-4 text-center border-b border-[#e8e2d6] flex items-center justify-center gap-2">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
        </span>
        <span className="font-sans">
          <strong>Shopify Live Sync Active:</strong> Auto-imported from{' '}
          <span className="font-mono text-[#8c7851] underline font-semibold">{shopifyConfig.shopDomain}</span>
        </span>
        <button
          onClick={onOpenShopifyModal}
          className="ml-2 text-[11px] font-sans font-medium bg-[#e8e2d6] hover:bg-[#d9d0c1] text-[#5a5a40] px-2.5 py-0.5 rounded-full border border-[#d9d0c1] transition flex items-center gap-1 uppercase tracking-wider"
        >
          <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin text-[#8c7851]' : ''}`} />
          <span>Sync Settings</span>
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('shop')}>
          <div className="w-11 h-11 rounded-full bg-[#5a5a40] flex items-center justify-center text-white shadow-sm transition hover:scale-105">
            <Cake className="w-6 h-6 stroke-[2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif text-2xl font-bold tracking-tight text-[#5a5a40]">Chiffon & Co.</span>
              <span className="text-[10px] font-sans font-bold tracking-widest bg-[#f0ede4] text-[#8c7851] px-2 py-0.5 rounded-full border border-[#d9d0c1] uppercase">
                Shopify Live
              </span>
            </div>
            <p className="text-xs text-[#8c7851] tracking-wide font-sans font-medium">Artisanal Bakery • Est. 2021</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 bg-[#f5f2ed] p-1.5 rounded-full border border-[#e8e2d6]">
          <button
            onClick={() => setActiveTab('shop')}
            className={`px-5 py-2 rounded-full text-xs font-sans uppercase tracking-widest transition flex items-center gap-2 font-semibold ${
              activeTab === 'shop'
                ? 'bg-[#5a5a40] text-white shadow-xs'
                : 'text-[#5a5a40] hover:bg-[#e8e2d6]'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Shop</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('reviews');
              onOpenMainReviews();
            }}
            className={`px-5 py-2 rounded-full text-xs font-sans uppercase tracking-widest transition flex items-center gap-2 font-semibold ${
              activeTab === 'reviews'
                ? 'bg-[#5a5a40] text-white shadow-xs'
                : 'text-[#5a5a40] hover:bg-[#e8e2d6]'
            }`}
          >
            <Star className="w-4 h-4 fill-[#8c7851]/20" />
            <span>Reviews</span>
          </button>
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {/* Shopify Auto Sync Trigger */}
          <button
            onClick={onOpenShopifyModal}
            className="flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-sans font-semibold uppercase tracking-wider bg-[#f5f2ed] hover:bg-[#e8e2d6] text-[#5a5a40] border border-[#d9d0c1] transition"
            title="Shopify Auto Import & Real-time Inventory Sync"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-[#8c7851]' : 'text-[#706d5c]'}`} />
            <span className="hidden sm:inline">Shopify Sync</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse sm:hidden"></span>
          </button>

          {/* Cart Drawer Trigger */}
          <button
            onClick={onOpenCart}
            className="relative flex items-center gap-2 px-5 py-2 rounded-full bg-[#5a5a40] hover:bg-[#4a4a35] text-white font-sans uppercase tracking-widest font-semibold text-xs transition shadow-sm active:scale-95"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            {cartItemCount > 0 && (
              <span className="ml-1 bg-[#8c7851] text-white font-bold text-[10px] px-2 py-0.5 rounded-full border border-white/30">
                {cartItemCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
