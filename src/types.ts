export type CakeFlavor = 
  | 'Pandan'
  | 'Earl Grey'
  | 'Matcha Yuzu'
  | 'Belgian Chocolate'
  | 'Hojicha'
  | 'Berry Vanilla'
  | 'Citrus Orange'
  | 'Espresso Hazelnut'
  | string;

export interface CakeVariant {
  id: string;
  title: string; // e.g., "6-inch Whole Cake (4-6 pax)", "8-inch Whole Cake (8-10 pax)", "Individual Slice"
  price: number;
  compareAtPrice?: number;
  sku: string;
  inventoryQuantity: number;
}

export interface Product {
  id: string;
  shopifyId?: string;
  title: string;
  handle: string;
  description: string;
  flavor: CakeFlavor;
  price: number;
  compareAtPrice?: number;
  images: string[];
  inventoryQuantity: number;
  inStock: boolean;
  lowStockThreshold: number;
  variants: CakeVariant[];
  tags: string[];
  allergens: string[];
  sku: string;
  lastSyncedAt: string;
  averageRating: number;
  reviewCount: number;
  featured?: boolean;
}

export interface Review {
  id: string;
  productId: string | null; // null or 'main' for main store reviews; product ID for product reviews
  authorName: string;
  rating: number; // 1 - 5
  title: string;
  comment: string;
  createdAt: string;
  verifiedBuyer: boolean;
  purchasedItem?: string;
  helpfulCount: number;
  imageUrl?: string;
}

export interface ShopifyConfig {
  shopDomain: string;
  accessToken: string;
  autoSyncInterval: number; // in milliseconds
  syncEnabled: boolean;
  status: 'connected' | 'syncing' | 'disconnected' | 'demo';
  lastSyncTime: string | null;
  syncCount: number;
}

export interface CartItem {
  id: string;
  product: Product;
  variant: CakeVariant;
  quantity: number;
  customMessage?: string;
}

export interface OrderCustomerInfo {
  name: string;
  email: string;
  phone: string;
  address: string;
  deliveryMethod: 'pickup' | 'delivery';
  deliveryDate: string;
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  items: CartItem[];
  totalAmount: number;
  customerInfo: OrderCustomerInfo;
  status: 'confirmed' | 'baking' | 'ready' | 'delivered';
  createdAt: string;
}

export interface InventoryEvent {
  id: string;
  productId: string;
  productTitle: string;
  previousQuantity: number;
  newQuantity: number;
  timestamp: string;
  type: 'sale' | 'restock' | 'shopify_sync' | 'manual_update';
}
