import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { MainReviewsSection } from './components/MainReviewsSection';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ShopifySyncModal } from './components/ShopifySyncModal';
import { LiveInventoryTicker } from './components/LiveInventoryTicker';
import { Product, Review, ShopifyConfig, CartItem, Order, OrderCustomerInfo, CakeFlavor, InventoryEvent } from './types';
import { Heart, Sparkles, RefreshCw, Cake } from 'lucide-react';

export default function App() {
  // Main Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [mainReviewSummary, setMainReviewSummary] = useState({
    averageRating: 4.9,
    totalCount: 0,
    distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  });
  const [inventoryEvents, setInventoryEvents] = useState<InventoryEvent[]>([]);

  // Shopify Config State
  const [shopifyConfig, setShopifyConfig] = useState<ShopifyConfig>({
    shopDomain: 'chiffon-atelier.myshopify.com',
    accessToken: '',
    autoSyncInterval: 15000,
    syncEnabled: true,
    status: 'demo',
    lastSyncTime: new Date().toISOString(),
    syncCount: 14
  });

  // UI State Controls
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncMsg, setLastSyncMsg] = useState<string>('');
  const [selectedFlavor, setSelectedFlavor] = useState<CakeFlavor | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'shop' | 'reviews'>('shop');

  // Cart & Order State
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [deliveryMethod, setDeliveryMethod] = useState<'pickup' | 'delivery'>('delivery');
  const [deliveryDate, setDeliveryDate] = useState<string>(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );

  // Modals
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isShopifyModalOpen, setIsShopifyModalOpen] = useState<boolean>(false);

  // 1. Initial Load Products & Reviews from Express Backend
  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
        if (data.shopifyConfig) setShopifyConfig(data.shopifyConfig);
      }
    } catch (err) {
      console.error('Failed to fetch products:', err);
    }
  }, []);

  const fetchReviews = useCallback(async () => {
    try {
      const res = await fetch('/api/reviews');
      if (res.ok) {
        const data = await res.json();
        setReviews(data.reviews || []);
        if (data.summary) setMainReviewSummary(data.summary);
      }
    } catch (err) {
      console.error('Failed to fetch reviews:', err);
    }
  }, []);

  const fetchTicker = useCallback(async () => {
    try {
      const res = await fetch('/api/inventory/ticker');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.events)) setInventoryEvents(data.events);
      }
    } catch (err) {
      console.error('Failed to fetch ticker:', err);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchReviews();
    fetchTicker();
  }, [fetchProducts, fetchReviews, fetchTicker]);

  // 2. Real-time Shopify Inventory & Price Auto-Sync Timer
  const triggerShopifySync = useCallback(async () => {
    setIsSyncing(true);
    try {
      const res = await fetch('/api/shopify/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain: shopifyConfig.shopDomain,
          token: shopifyConfig.accessToken
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.products) setProducts(data.products);
        if (data.shopifyConfig) setShopifyConfig(data.shopifyConfig);
        setLastSyncMsg(data.message || 'Real-time inventory and pricing synced.');
        fetchTicker();
      }
    } catch (err: any) {
      console.error('Auto sync error:', err);
    } finally {
      setIsSyncing(false);
    }
  }, [shopifyConfig.shopDomain, shopifyConfig.accessToken, fetchTicker]);

  useEffect(() => {
    if (!shopifyConfig.syncEnabled) return;
    const interval = setInterval(() => {
      triggerShopifySync();
    }, shopifyConfig.autoSyncInterval || 15000);

    return () => clearInterval(interval);
  }, [shopifyConfig.syncEnabled, shopifyConfig.autoSyncInterval, triggerShopifySync]);

  // Cart Operations
  const handleAddToCart = (product: Product, variant: any, quantity: number, customMessage?: string) => {
    setCartItems(prev => {
      const cartItemId = `${product.id}_${variant.id}_${customMessage || ''}`;
      const existing = prev.find(item => item.id === cartItemId);
      if (existing) {
        return prev.map(item =>
          item.id === cartItemId
            ? { ...item, quantity: Math.min(product.inventoryQuantity, item.quantity + quantity) }
            : item
        );
      } else {
        return [
          ...prev,
          {
            id: cartItemId,
            product,
            variant,
            quantity,
            customMessage
          }
        ];
      }
    });
    setIsCartOpen(true);
  };

  const handleUpdateCartQuantity = (cartItemId: string, newQty: number) => {
    if (newQty <= 0) {
      setCartItems(prev => prev.filter(item => item.id !== cartItemId));
    } else {
      setCartItems(prev =>
        prev.map(item => (item.id === cartItemId ? { ...item, quantity: newQty } : item))
      );
    }
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCartItems(prev => prev.filter(item => item.id !== cartItemId));
  };

  // Review Operations
  const handleAddReview = async (reviewData: {
    productId: string | null;
    authorName: string;
    rating: number;
    title: string;
    comment: string;
    purchasedItem?: string;
    imageUrl?: string;
  }) => {
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reviewData)
    });
    if (res.ok) {
      const data = await res.json();
      fetchReviews();
      fetchProducts(); // Refresh aggregate product rating
    }
  };

  const handleHelpfulVote = async (reviewId: string) => {
    const res = await fetch(`/api/reviews/${reviewId}/helpful`, { method: 'POST' });
    if (res.ok) {
      fetchReviews();
    }
  };

  // Order Placement (Deduct stock)
  const handlePlaceOrder = async (customerInfo: OrderCustomerInfo): Promise<Order | null> => {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: cartItems,
        customerInfo
      })
    });

    if (res.ok) {
      const data = await res.json();
      if (data.updatedProducts) setProducts(data.updatedProducts);
      fetchTicker();
      return data.order;
    } else {
      const err = await res.json();
      alert(err.message || 'Failed to place order.');
      return null;
    }
  };

  // Update Shopify Settings
  const handleUpdateShopifyConfig = async (configUpdate: Partial<ShopifyConfig>) => {
    const res = await fetch('/api/shopify/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(configUpdate)
    });
    if (res.ok) {
      const data = await res.json();
      setShopifyConfig(data.shopifyConfig);
    }
  };

  // Bulk JSON Import
  const handleImportJson = async (customProducts: any[]) => {
    const res = await fetch('/api/shopify/import-json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ products: customProducts })
    });
    if (res.ok) {
      const data = await res.json();
      if (data.products) setProducts(data.products);
      setLastSyncMsg(data.message);
    }
  };

  // Filtered Products
  const filteredProducts = products.filter(p => {
    const matchesFlavor = selectedFlavor === 'All' || p.flavor === selectedFlavor;
    const matchesSearch = !searchQuery.trim() ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesFlavor && matchesSearch;
  });

  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#fdfaf6] text-[#424231] flex flex-col font-sans selection:bg-[#5a5a40] selection:text-white">
      
      {/* Header Bar */}
      <Header
        cartItemCount={cartItemCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenShopifyModal={() => setIsShopifyModalOpen(true)}
        onOpenMainReviews={() => setActiveTab('reviews')}
        shopifyConfig={shopifyConfig}
        isSyncing={isSyncing}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Content Body */}
      <main className="flex-1">
        {activeTab === 'shop' ? (
          <>
            {/* Hero & Filters */}
            <HeroSection
              selectedFlavor={selectedFlavor}
              setSelectedFlavor={setSelectedFlavor}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              shopifyConfig={shopifyConfig}
              isSyncing={isSyncing}
              onTriggerSync={triggerShopifySync}
              totalProductsCount={products.length}
            />

            {/* Chiffon Cake Catalog Section */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#e8e2d6] pb-4">
                <div>
                  <h2 className="text-2xl font-serif font-bold text-[#5a5a40] flex items-center gap-2">
                    <Cake className="w-6 h-6 text-[#8c7851]" />
                    <span>Fresh Baked Chiffon Collection</span>
                  </h2>
                  <p className="text-xs text-[#706d5c] mt-1 font-sans">
                    Showing {filteredProducts.length} cake option(s) • Live inventory updated every {shopifyConfig.autoSyncInterval / 1000}s
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#5a5a40] font-sans font-bold bg-[#f0ede4] px-3.5 py-1.5 rounded-full border border-[#d9d0c1]">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>Shopify Storefront API Active</span>
                </div>
              </div>

              {/* Product Cards Grid */}
              {filteredProducts.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-[24px] border border-[#e8e2d6] p-8 space-y-4 shadow-xs">
                  <Cake className="w-12 h-12 text-[#8c7851] mx-auto" />
                  <h3 className="text-lg font-serif font-semibold text-[#5a5a40]">
                    No chiffon cakes found
                  </h3>
                  <p className="text-xs text-[#706d5c] max-w-sm mx-auto font-sans">
                    Try adjusting your flavor filter or search terms. You can also re-sync with your Shopify store.
                  </p>
                  <button
                    onClick={() => { setSelectedFlavor('All'); setSearchQuery(''); }}
                    className="px-5 py-2.5 bg-[#5a5a40] text-white font-sans font-bold text-xs uppercase tracking-widest rounded-full hover:bg-[#4a4a35] transition shadow-xs"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredProducts.map(product => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onSelectProduct={prod => setSelectedProduct(prod)}
                      onAddToCart={(prod, variant, qty) => handleAddToCart(prod, variant, qty)}
                      onOpenReviewModal={prod => setSelectedProduct(prod)}
                    />
                  ))}
                </div>
              )}

            </section>

            {/* Embedded Main Reviews Highlights on Shop Page */}
            <MainReviewsSection
              reviews={reviews}
              summary={mainReviewSummary}
              onAddReview={handleAddReview}
              onHelpfulVote={handleHelpfulVote}
            />
          </>
        ) : (
          /* Dedicated Store Reviews Tab */
          <MainReviewsSection
            reviews={reviews}
            summary={mainReviewSummary}
            onAddReview={handleAddReview}
            onHelpfulVote={handleHelpfulVote}
          />
        )}
      </main>

      {/* Floating Ticker */}
      <LiveInventoryTicker events={inventoryEvents} />

      {/* Footer */}
      <footer className="bg-[#f0ede4] border-t border-[#e8e2d6] text-[#706d5c] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs font-sans">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#5a5a40] text-white flex items-center justify-center font-bold">
              C
            </div>
            <div>
              <p className="font-serif font-bold text-[#5a5a40] text-sm">Chiffon & Co. Bakery Atelier</p>
              <p className="text-[#706d5c]">Real-Time Shopify Store Integration & Ordering System</p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-[#706d5c]">
            <span>Shopify Storefront API Connected</span>
            <span>•</span>
            <span>100% Real-time Inventory Sync</span>
            <span>•</span>
            <span>Customer Verified Reviews</span>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onAddReview={handleAddReview}
        onHelpfulVote={handleHelpfulVote}
        allReviews={reviews}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
        deliveryMethod={deliveryMethod}
        setDeliveryMethod={setDeliveryMethod}
        deliveryDate={deliveryDate}
        setDeliveryDate={setDeliveryDate}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        deliveryMethod={deliveryMethod}
        deliveryDate={deliveryDate}
        onPlaceOrder={handlePlaceOrder}
        onClearCart={() => setCartItems([])}
      />

      <ShopifySyncModal
        isOpen={isShopifyModalOpen}
        onClose={() => setIsShopifyModalOpen(false)}
        shopifyConfig={shopifyConfig}
        onUpdateConfig={handleUpdateShopifyConfig}
        onTriggerSync={triggerShopifySync}
        onImportJson={handleImportJson}
        isSyncing={isSyncing}
        lastSyncMsg={lastSyncMsg}
      />

    </div>
  );
}
