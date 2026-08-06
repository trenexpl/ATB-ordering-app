import React, { useEffect, useState } from 'react';
import { Activity, ShoppingBag, RefreshCw, X } from 'lucide-react';
import { InventoryEvent } from '../types';

interface LiveInventoryTickerProps {
  events: InventoryEvent[];
}

export const LiveInventoryTicker: React.FC<LiveInventoryTickerProps> = ({ events }) => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible || events.length === 0) return null;

  const latestEvent = events[0];

  return (
    <div className="fixed bottom-4 left-4 z-40 max-w-sm bg-white/95 backdrop-blur-md text-[#424231] border border-[#e8e2d6] rounded-full px-4 py-3 shadow-lg flex items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-full bg-[#f0ede4] border border-[#d9d0c1] flex items-center justify-center text-[#8c7851] shrink-0">
          <Activity className="w-4 h-4 animate-pulse" />
        </div>
        <div>
          <div className="flex items-center gap-1.5 font-sans text-[11px] text-[#8c7851]">
            <span className="font-bold uppercase tracking-wider">{latestEvent.type === 'sale' ? '⚡ Real-Time Stock Change' : '🔄 Shopify Inventory Sync'}</span>
          </div>
          <p className="text-[#706d5c] font-sans truncate max-w-[200px]">
            {latestEvent.productTitle}: <strong className="text-[#5a5a40] font-bold">{latestEvent.newQuantity} left</strong>
          </p>
        </div>
      </div>

      <button
        onClick={() => setIsVisible(false)}
        className="text-[#706d5c] hover:text-[#424231] p-1 rounded-full hover:bg-[#f0ede4]"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
