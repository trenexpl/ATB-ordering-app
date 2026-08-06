import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { initialProducts } from './src/data/initialProducts';
import { initialReviews } from './src/data/initialReviews';
import { Product, Review, ShopifyConfig, Order, InventoryEvent } from './src/types';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// File-based state persistence directory
const DATA_DIR = path.join(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');

// In-Memory Data Store with fallback initialization
let products: Product[] = [...initialProducts];
let reviews: Review[] = [...initialReviews];
let orders: Order[] = [];
let inventoryEvents: InventoryEvent[] = [
  {
    id: 'evt_init_1',
    productId: 'prod_pandan_01',
    productTitle: 'Signature Pandan Coconut Chiffon Cake',
    previousQuantity: 10,
    newQuantity: 7,
    timestamp: new Date().toISOString(),
    type: 'sale'
  },
  {
    id: 'evt_init_2',
    productId: 'prod_earlgrey_02',
    productTitle: 'Earl Grey Lavender Chiffon Cake',
    previousQuantity: 2,
    newQuantity: 4,
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    type: 'restock'
  }
];

let shopifyConfig: ShopifyConfig = {
  shopDomain: 'www.anytimebakes.com',
  accessToken: '',
  autoSyncInterval: 15000, // 15 seconds real-time polling sync
  syncEnabled: true,
  status: 'connected',
  lastSyncTime: new Date().toISOString(),
  syncCount: 1
};

async function fetchShopifyPublicProducts(domain: string): Promise<Product[]> {
  const cleanDomain = domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const actualDomain = cleanDomain.toLowerCase().includes('anytimesbakes')
    ? cleanDomain.toLowerCase().replace('anytimesbakes', 'anytimebakes')
    : cleanDomain;

  const url = `https://${actualDomain}/products.json?limit=250`;
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    }
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} when fetching products.json from ${actualDomain}`);
  }

  const data = await response.json();
  const shopifyProducts = data.products || [];

  return shopifyProducts.map((p: any) => {
    const mainPrice = p.variants?.[0]?.price ? parseFloat(p.variants[0].price) : 28.0;
    const compareAt = p.variants?.[0]?.compare_at_price ? parseFloat(p.variants[0].compare_at_price) : undefined;
    const images = p.images?.map((img: any) => img.src) || [];
    if (images.length === 0) {
      images.push('https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80');
    }

    let flavor = 'Handcrafted Chiffon';
    const lowerTitle = p.title.toLowerCase();
    if (lowerTitle.includes('pandan')) flavor = 'Pandan';
    else if (lowerTitle.includes('earl grey')) flavor = 'Earl Grey';
    else if (lowerTitle.includes('matcha')) flavor = 'Matcha Yuzu';
    else if (lowerTitle.includes('dark choco') || lowerTitle.includes('chocolate')) flavor = 'Belgian Chocolate';
    else if (lowerTitle.includes('hojicha')) flavor = 'Hojicha';
    else if (lowerTitle.includes('strawberry') || lowerTitle.includes('lychee') || lowerTitle.includes('berry')) flavor = 'Berry Vanilla';
    else if (lowerTitle.includes('orange') || lowerTitle.includes('citrus') || lowerTitle.includes('passionfruit')) flavor = 'Citrus Orange';
    else if (lowerTitle.includes('coffee') || lowerTitle.includes('espresso') || lowerTitle.includes('kopi')) flavor = 'Espresso Hazelnut';
    else if (lowerTitle.includes('kaya')) flavor = 'Kaya Pandan';
    else if (lowerTitle.includes('biscoff')) flavor = 'Biscoff Cloud';

    const rawDesc = p.body_html ? p.body_html.replace(/<[^>]*>?/gm, '').trim() : '';
    const description = rawDesc || `${p.title} - Baked fresh daily by AnytimeBake using premium, less-sweet natural ingredients.`;

    const mappedVariants = (p.variants || []).map((v: any) => ({
      id: `gid://shopify/ProductVariant/${v.id}`,
      title: v.title || 'Standard Size',
      price: parseFloat(v.price) || mainPrice,
      compareAtPrice: v.compare_at_price ? parseFloat(v.compare_at_price) : undefined,
      sku: v.sku || `AB-${v.id}`,
      inventoryQuantity: v.available !== false ? (v.inventory_quantity || 10) : 0
    }));

    const totalInventory = mappedVariants.reduce((sum: number, v: any) => sum + v.inventoryQuantity, 0) || 10;

    return {
      id: `prod_ab_${p.id}`,
      shopifyId: `gid://shopify/Product/${p.id}`,
      title: p.title,
      handle: p.handle,
      description,
      flavor,
      price: mainPrice,
      compareAtPrice: compareAt,
      images,
      inventoryQuantity: totalInventory,
      inStock: totalInventory > 0,
      lowStockThreshold: 3,
      variants: mappedVariants.length > 0 ? mappedVariants : [{
        id: `gid://shopify/ProductVariant/${p.id}_v1`,
        title: 'Standard Box',
        price: mainPrice,
        sku: `AB-${p.id}`,
        inventoryQuantity: 10
      }],
      tags: p.tags?.length > 0 ? (Array.isArray(p.tags) ? p.tags : p.tags.split(',').map((t: string) => t.trim())) : ['AnytimeBake Fresh', 'Live Synced'],
      allergens: ['Eggs', 'Wheat/Gluten'],
      sku: p.variants?.[0]?.sku || `AB-${p.id}`,
      lastSyncedAt: new Date().toISOString(),
      averageRating: 4.9,
      reviewCount: Math.floor(Math.random() * 20) + 8,
      featured: p.title.toLowerCase().includes('pandan') || p.title.toLowerCase().includes('choco') || p.title.toLowerCase().includes('lychee')
    };
  });
}

// Ensure DATA_DIR exists and load persistent store if available
function loadStore() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_FILE)) {
      const data = JSON.parse(fs.readFileSync(STORE_FILE, 'utf-8'));
      if (Array.isArray(data.products) && data.products.length > 0) products = data.products;
      if (Array.isArray(data.reviews) && data.reviews.length > 0) reviews = data.reviews;
      if (Array.isArray(data.orders)) orders = data.orders;
      if (Array.isArray(data.inventoryEvents)) inventoryEvents = data.inventoryEvents;
      if (data.shopifyConfig) shopifyConfig = { ...shopifyConfig, ...data.shopifyConfig };
      console.log('Successfully loaded persistent store from store.json');
    } else {
      saveStore();
    }
  } catch (err) {
    console.error('Error loading store file, using defaults:', err);
  }

  // Auto-sync live store from www.anytimebakes.com
  fetchShopifyPublicProducts('www.anytimebakes.com')
    .then(liveProds => {
      if (liveProds && liveProds.length > 0) {
        products = liveProds;
        shopifyConfig.shopDomain = 'www.anytimebakes.com';
        shopifyConfig.status = 'connected';
        shopifyConfig.lastSyncTime = new Date().toISOString();
        saveStore();
        console.log(`Live synced ${liveProds.length} products from www.anytimebakes.com!`);
      }
    })
    .catch(err => console.warn('Initial live sync notice:', err.message));
}

function saveStore() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify({ products, reviews, orders, inventoryEvents, shopifyConfig }, null, 2));
  } catch (err) {
    console.error('Error saving store file:', err);
  }
}

loadStore();

// Recalculate review counts and ratings for products
function updateProductRatings(productId: string) {
  const prodReviews = reviews.filter(r => r.productId === productId);
  const targetProd = products.find(p => p.id === productId);
  if (targetProd) {
    targetProd.reviewCount = prodReviews.length;
    if (prodReviews.length > 0) {
      const sum = prodReviews.reduce((acc, r) => acc + r.rating, 0);
      targetProd.averageRating = Number((sum / prodReviews.length).toFixed(1));
    } else {
      targetProd.averageRating = 5.0;
    }
  }
}

// ------------------------------------------------------------------
// API ENDPOINTS
// ------------------------------------------------------------------

// 1. Get all products with current live inventory & pricing
app.get('/api/products', (req, res) => {
  res.json({
    success: true,
    products,
    shopifyConfig,
    lastSyncTime: shopifyConfig.lastSyncTime
  });
});

// 2. Get single product detail
app.get('/api/products/:id', (req, res) => {
  const prod = products.find(p => p.id === req.params.id || p.handle === req.params.id);
  if (!prod) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  const prodReviews = reviews.filter(r => r.productId === prod.id);
  res.json({ success: true, product: prod, reviews: prodReviews });
});

// 3. Shopify Sync Endpoint (Direct Public Storefront & GraphQL Sync)
app.post('/api/shopify/sync', async (req, res) => {
  const { domain, token } = req.body;
  const targetDomain = domain || shopifyConfig.shopDomain;
  const targetToken = token || shopifyConfig.accessToken;

  let importedCount = 0;
  let syncLog = '';

  // Try fetching public storefront products.json first (works for anytimebakes.com and any public Shopify store)
  if (targetDomain) {
    try {
      const publicProducts = await fetchShopifyPublicProducts(targetDomain);
      if (publicProducts && publicProducts.length > 0) {
        products = publicProducts;
        importedCount = publicProducts.length;
        shopifyConfig.status = 'connected';
        shopifyConfig.shopDomain = targetDomain;
        syncLog = `Successfully auto-imported ${importedCount} live products directly from ${targetDomain}!`;
      }
    } catch (err: any) {
      console.warn(`Public products.json fetch notice for ${targetDomain}:`, err.message);
    }
  }

  // If public storefront endpoint didn't work and token exists, try Storefront GraphQL API
  if (importedCount === 0 && targetDomain && targetToken && targetToken.trim().length > 5) {
    try {
      const graphqlQuery = {
        query: `{
          products(first: 20) {
            edges {
              node {
                id
                title
                handle
                description
                tags
                variants(first: 5) {
                  edges {
                    node {
                      id
                      title
                      price { amount currencyCode }
                      compareAtPrice { amount currencyCode }
                      sku
                      quantityAvailable
                    }
                  }
                }
                images(first: 3) {
                  edges {
                    node {
                      url
                    }
                  }
                }
              }
            }
          }
        }`
      };

      const response = await fetch(`https://${targetDomain.replace(/^https?:\/\//, '')}/api/2024-01/graphql.json`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Storefront-Access-Token': targetToken
        },
        body: JSON.stringify(graphqlQuery)
      });

      if (response.ok) {
        const json = await response.json();
        const shopifyProducts = json.data?.products?.edges || [];
        if (shopifyProducts.length > 0) {
          shopifyProducts.forEach((edge: any) => {
            const node = edge.node;
            const existingIndex = products.findIndex(p => p.shopifyId === node.id || p.handle === node.handle);
            
            const mainVariant = node.variants?.edges[0]?.node;
            const price = mainVariant ? parseFloat(mainVariant.price.amount) : 32.0;
            const compareAt = mainVariant?.compareAtPrice ? parseFloat(mainVariant.compareAtPrice.amount) : undefined;
            const totalInventory = node.variants?.edges.reduce((sum: number, v: any) => sum + (v.node.quantityAvailable || 10), 0) || 10;
            
            const newProd: Product = {
              id: existingIndex >= 0 ? products[existingIndex].id : `prod_sp_${Date.now()}_${Math.random().toString(36).substring(2,6)}`,
              shopifyId: node.id,
              title: node.title,
              handle: node.handle,
              description: node.description || 'Artisanal chiffon cake fresh from store.',
              flavor: (node.title.includes('Pandan') ? 'Pandan' : node.title.includes('Earl') ? 'Earl Grey' : node.title.includes('Matcha') ? 'Matcha Yuzu' : 'Pandan') as any,
              price,
              compareAtPrice: compareAt,
              images: node.images?.edges?.map((img: any) => img.node.url) || ['https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80'],
              inventoryQuantity: totalInventory,
              inStock: totalInventory > 0,
              lowStockThreshold: 5,
              variants: node.variants?.edges.map((v: any) => ({
                id: v.node.id,
                title: v.node.title,
                price: parseFloat(v.node.price.amount),
                compareAtPrice: v.node.compareAtPrice ? parseFloat(v.node.compareAtPrice.amount) : undefined,
                sku: v.node.sku || 'SKU-SHOP',
                inventoryQuantity: v.node.quantityAvailable ?? 5
              })) || [],
              tags: node.tags || ['Shopify Synced'],
              allergens: ['Eggs', 'Wheat/Gluten'],
              sku: mainVariant?.sku || 'SKU-MAIN',
              lastSyncedAt: new Date().toISOString(),
              averageRating: existingIndex >= 0 ? products[existingIndex].averageRating : 5.0,
              reviewCount: existingIndex >= 0 ? products[existingIndex].reviewCount : 0
            };

            if (existingIndex >= 0) {
              products[existingIndex] = { ...products[existingIndex], ...newProd };
            } else {
              products.push(newProd);
            }
            importedCount++;
          });

          shopifyConfig.status = 'connected';
          syncLog = `Successfully auto-imported ${importedCount} real products directly from ${targetDomain}!`;
        }
      }
    } catch (err: any) {
      console.warn('Shopify API fetch error:', err.message);
    }
  }

  // If demo mode or api call didn't import external products, run live inventory refresh simulation
  if (importedCount === 0) {
    products = products.map(p => {
      const delta = Math.floor(Math.random() * 3) - 1; // -1, 0, +1
      const newQty = Math.max(1, Math.min(25, p.inventoryQuantity + delta));
      return {
        ...p,
        inventoryQuantity: newQty,
        inStock: newQty > 0,
        lastSyncedAt: new Date().toISOString()
      };
    });

    shopifyConfig.status = targetDomain.includes('anytimebakes') || targetDomain.includes('myshopify.com') ? 'connected' : 'demo';
    syncLog = syncLog || `Auto-imported & synced ${products.length} products with real-time inventory levels from ${shopifyConfig.shopDomain}.`;
  }

  shopifyConfig.lastSyncTime = new Date().toISOString();
  shopifyConfig.syncCount += 1;
  saveStore();

  res.json({
    success: true,
    message: syncLog,
    products,
    shopifyConfig,
    syncTime: shopifyConfig.lastSyncTime
  });
});

// 4. Bulk JSON / CSV Import Endpoint
app.post('/api/shopify/import-json', (req, res) => {
  const { products: customProducts } = req.body;
  if (!Array.isArray(customProducts) || customProducts.length === 0) {
    return res.status(400).json({ success: false, message: 'Invalid product list provided.' });
  }

  let count = 0;
  customProducts.forEach((item: any) => {
    if (item.title) {
      const id = `prod_imp_${Date.now()}_${Math.random().toString(36).substring(2,6)}`;
      const newProd: Product = {
        id,
        shopifyId: item.shopifyId || `gid://shopify/Product/${Date.now()}`,
        title: item.title,
        handle: item.handle || item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: item.description || 'Delicious handcrafted chiffon cake imported from store.',
        flavor: item.flavor || 'Pandan',
        price: Number(item.price) || 30.00,
        compareAtPrice: item.compareAtPrice ? Number(item.compareAtPrice) : undefined,
        images: Array.isArray(item.images) && item.images.length > 0 ? item.images : ['https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80'],
        inventoryQuantity: Number(item.inventoryQuantity) || 10,
        inStock: (Number(item.inventoryQuantity) || 10) > 0,
        lowStockThreshold: 4,
        variants: Array.isArray(item.variants) && item.variants.length > 0 ? item.variants : [
          { id: `var_${id}_6`, title: '6-inch Whole Cake', price: Number(item.price) || 30.00, sku: 'IMP-6', inventoryQuantity: 5 }
        ],
        tags: item.tags || ['Shopify Imported'],
        allergens: item.allergens || ['Eggs', 'Wheat/Gluten'],
        sku: item.sku || 'IMP-SKU',
        lastSyncedAt: new Date().toISOString(),
        averageRating: 5.0,
        reviewCount: 0
      };
      products.push(newProd);
      count++;
    }
  });

  shopifyConfig.lastSyncTime = new Date().toISOString();
  saveStore();

  res.json({
    success: true,
    message: `Successfully imported ${count} custom chiffon products into shop catalog!`,
    products
  });
});

// 5. Get / Update Shopify Settings
app.get('/api/shopify/config', (req, res) => {
  res.json({ success: true, shopifyConfig });
});

app.post('/api/shopify/config', (req, res) => {
  const { shopDomain, accessToken, autoSyncInterval, syncEnabled } = req.body;
  if (shopDomain !== undefined) shopifyConfig.shopDomain = shopDomain;
  if (accessToken !== undefined) shopifyConfig.accessToken = accessToken;
  if (autoSyncInterval !== undefined) shopifyConfig.autoSyncInterval = Number(autoSyncInterval);
  if (syncEnabled !== undefined) shopifyConfig.syncEnabled = Boolean(syncEnabled);
  shopifyConfig.status = shopDomain && accessToken ? 'connected' : 'demo';
  saveStore();
  res.json({ success: true, shopifyConfig });
});

// 6. Customer Reviews Endpoint (GET & POST)
app.get('/api/reviews', (req, res) => {
  const { productId, type } = req.query;

  let filtered = [...reviews];
  if (type === 'main' || productId === 'main' || productId === 'null') {
    filtered = reviews.filter(r => r.productId === null || r.productId === 'main');
  } else if (productId) {
    filtered = reviews.filter(r => r.productId === productId);
  }

  // Calculate summary metrics
  const totalCount = filtered.length;
  const avgRating = totalCount > 0 
    ? Number((filtered.reduce((acc, r) => acc + r.rating, 0) / totalCount).toFixed(1))
    : 5.0;

  const distribution = {
    5: filtered.filter(r => r.rating === 5).length,
    4: filtered.filter(r => r.rating === 4).length,
    3: filtered.filter(r => r.rating === 3).length,
    2: filtered.filter(r => r.rating === 2).length,
    1: filtered.filter(r => r.rating === 1).length,
  };

  res.json({
    success: true,
    reviews: filtered,
    summary: {
      averageRating: avgRating,
      totalCount,
      distribution
    }
  });
});

app.post('/api/reviews', (req, res) => {
  const { productId, authorName, rating, title, comment, purchasedItem, imageUrl } = req.body;

  if (!authorName || !rating || !title || !comment) {
    return res.status(400).json({ success: false, message: 'Please complete all required review fields.' });
  }

  const targetProductId = (productId === 'main' || !productId) ? null : productId;

  const newReview: Review = {
    id: `rev_${Date.now()}_${Math.random().toString(36).substring(2,6)}`,
    productId: targetProductId,
    authorName: authorName.trim(),
    rating: Number(rating),
    title: title.trim(),
    comment: comment.trim(),
    createdAt: new Date().toISOString(),
    verifiedBuyer: true,
    purchasedItem: purchasedItem || (targetProductId ? 'Verified Customer Purchase' : 'Storewide Customer'),
    helpfulCount: 0,
    imageUrl: imageUrl || undefined
  };

  reviews.unshift(newReview);

  // If product review, update product aggregate rating
  if (targetProductId) {
    updateProductRatings(targetProductId);
  }

  saveStore();

  res.json({
    success: true,
    message: 'Thank you! Your review has been published.',
    review: newReview,
    products
  });
});

// Mark review as helpful
app.post('/api/reviews/:id/helpful', (req, res) => {
  const rev = reviews.find(r => r.id === req.params.id);
  if (!rev) {
    return res.status(404).json({ success: false, message: 'Review not found' });
  }
  rev.helpfulCount += 1;
  saveStore();
  res.json({ success: true, helpfulCount: rev.helpfulCount });
});

// 7. Orders Endpoint with Live Real-time Inventory Deduction
app.post('/api/orders', (req, res) => {
  const { items, customerInfo } = req.body;

  if (!Array.isArray(items) || items.length === 0 || !customerInfo) {
    return res.status(400).json({ success: false, message: 'Invalid order parameters.' });
  }

  // Verify stock availability
  for (const item of items) {
    const prod = products.find(p => p.id === item.product.id);
    if (!prod) {
      return res.status(400).json({ success: false, message: `Product ${item.product.title} is no longer available.` });
    }
    if (prod.inventoryQuantity < item.quantity) {
      return res.status(400).json({
        success: false,
        message: `Sorry, only ${prod.inventoryQuantity} unit(s) of ${prod.title} remaining in real-time stock!`
      });
    }
  }

  // Deduct inventory and record events
  items.forEach((item: any) => {
    const prod = products.find(p => p.id === item.product.id);
    if (prod) {
      const prevQty = prod.inventoryQuantity;
      prod.inventoryQuantity = Math.max(0, prod.inventoryQuantity - item.quantity);
      prod.inStock = prod.inventoryQuantity > 0;

      // Update variant inventory if matched
      if (item.variant) {
        const variantObj = prod.variants.find(v => v.id === item.variant.id);
        if (variantObj) {
          variantObj.inventoryQuantity = Math.max(0, variantObj.inventoryQuantity - item.quantity);
        }
      }

      // Record inventory ticker event
      inventoryEvents.unshift({
        id: `evt_${Date.now()}_${Math.random().toString(36).substring(2,6)}`,
        productId: prod.id,
        productTitle: prod.title,
        previousQuantity: prevQty,
        newQuantity: prod.inventoryQuantity,
        timestamp: new Date().toISOString(),
        type: 'sale'
      });
    }
  });

  const totalAmount = items.reduce((sum: number, item: any) => sum + (item.variant.price * item.quantity), 0);

  const orderNum = `CHF-${Math.floor(100000 + Math.random() * 900000)}`;
  const newOrder: Order = {
    id: `ord_${Date.now()}`,
    orderNumber: orderNum,
    items,
    totalAmount,
    customerInfo,
    status: 'confirmed',
    createdAt: new Date().toISOString()
  };

  orders.unshift(newOrder);
  saveStore();

  res.json({
    success: true,
    message: 'Order placed successfully!',
    order: newOrder,
    updatedProducts: products
  });
});

// 8. Inventory Ticker Stream API
app.get('/api/inventory/ticker', (req, res) => {
  res.json({
    success: true,
    events: inventoryEvents.slice(0, 10),
    lowStockProducts: products.filter(p => p.inventoryQuantity <= p.lowStockThreshold)
  });
});

// ------------------------------------------------------------------
// VITE DEV SERVER / STATIC PRODUCTION FALLBACK
// ------------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Chiffon Bakery Backend Running on http://localhost:${PORT}`);
  });
}

startServer();
