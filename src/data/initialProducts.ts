import { Product } from '../types';

export const initialProducts: Product[] = [
  {
    id: 'prod_pandan_01',
    shopifyId: 'gid://shopify/Product/847291001',
    title: 'Signature Pandan Coconut Chiffon Cake',
    handle: 'signature-pandan-coconut-chiffon-cake',
    description: 'Baked fresh daily using 100% fresh screwpine pandan leaf extraction paired with organic coconut cream. Cloud-soft structure with subtle natural sweetness and crisp toasted coconut flakes.',
    flavor: 'Pandan',
    price: 32.00,
    compareAtPrice: 36.00,
    images: [
      '/src/assets/images/chiffon_pandan_hero_1785989359744.jpg',
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=800&q=80'
    ],
    inventoryQuantity: 7,
    inStock: true,
    lowStockThreshold: 5,
    variants: [
      { id: 'var_p1_6in', title: '6-inch Whole Cake (4-6 pax)', price: 32.00, compareAtPrice: 36.00, sku: 'PANDAN-6IN', inventoryQuantity: 4 },
      { id: 'var_p1_8in', title: '8-inch Whole Cake (8-10 pax)', price: 48.00, compareAtPrice: 52.00, sku: 'PANDAN-8IN', inventoryQuantity: 2 },
      { id: 'var_p1_slice', title: 'Individual Slice Box', price: 7.50, sku: 'PANDAN-SLC', inventoryQuantity: 12 }
    ],
    tags: ['Best Seller', 'Fresh Pandan', 'Dairy-Free Option', 'Artisanal'],
    allergens: ['Eggs', 'Wheat/Gluten'],
    sku: 'PANDAN-SIG-01',
    lastSyncedAt: new Date().toISOString(),
    averageRating: 4.9,
    reviewCount: 38,
    featured: true
  },
  {
    id: 'prod_earlgrey_02',
    shopifyId: 'gid://shopify/Product/847291002',
    title: 'Earl Grey Lavender Chiffon Cake',
    handle: 'earl-grey-lavender-chiffon-cake',
    description: 'Infused with premium TWG French Earl Grey tea leaves and subtle French lavender notes. Lightly dusted with tea spec sugar and served with whipped Earl Grey tea cream.',
    flavor: 'Earl Grey',
    price: 34.00,
    compareAtPrice: 38.00,
    images: [
      '/src/assets/images/chiffon_earl_grey_1785989371528.jpg',
      'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=800&q=80'
    ],
    inventoryQuantity: 4,
    inStock: true,
    lowStockThreshold: 5,
    variants: [
      { id: 'var_p2_6in', title: '6-inch Whole Cake (4-6 pax)', price: 34.00, sku: 'EG-6IN', inventoryQuantity: 2 },
      { id: 'var_p2_8in', title: '8-inch Whole Cake (8-10 pax)', price: 50.00, sku: 'EG-8IN', inventoryQuantity: 1 },
      { id: 'var_p2_slice', title: 'Individual Slice Box', price: 8.00, sku: 'EG-SLC', inventoryQuantity: 5 }
    ],
    tags: ['Customer Favorite', 'Floral Tea', 'Low Sugar'],
    allergens: ['Eggs', 'Wheat/Gluten', 'Dairy'],
    sku: 'EARLGREY-LAV-02',
    lastSyncedAt: new Date().toISOString(),
    averageRating: 4.8,
    reviewCount: 29,
    featured: true
  },
  {
    id: 'prod_matcha_03',
    shopifyId: 'gid://shopify/Product/847291003',
    title: 'Uji Matcha Yuzu Chiffon Cake',
    handle: 'uji-matcha-yuzu-chiffon-cake',
    description: 'Ceremonial grade Uji Matcha from Kyoto blended into an airy chiffon structure with tangy Japanese Yuzu citrus curd droplets.',
    flavor: 'Matcha Yuzu',
    price: 36.00,
    images: [
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=800&q=80'
    ],
    inventoryQuantity: 10,
    inStock: true,
    lowStockThreshold: 4,
    variants: [
      { id: 'var_p3_6in', title: '6-inch Whole Cake (4-6 pax)', price: 36.00, sku: 'MATCHA-6IN', inventoryQuantity: 6 },
      { id: 'var_p3_8in', title: '8-inch Whole Cake (8-10 pax)', price: 54.00, sku: 'MATCHA-8IN', inventoryQuantity: 4 }
    ],
    tags: ['Ceremonial Matcha', 'Japanese Yuzu', 'Organic'],
    allergens: ['Eggs', 'Wheat/Gluten'],
    sku: 'MATCHA-YUZU-03',
    lastSyncedAt: new Date().toISOString(),
    averageRating: 5.0,
    reviewCount: 42,
    featured: true
  },
  {
    id: 'prod_chocolate_04',
    shopifyId: 'gid://shopify/Product/847291004',
    title: '70% Belgian Dark Chocolate Chiffon',
    handle: 'belgian-dark-chocolate-chiffon',
    description: 'Rich, fluffy chiffon crafted with Callebaut 70% dark chocolate and Dutch cocoa powder. Includes dark chocolate shavings and cocoa nib crunch.',
    flavor: 'Belgian Chocolate',
    price: 35.00,
    images: [
      'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80'
    ],
    inventoryQuantity: 3,
    inStock: true,
    lowStockThreshold: 5,
    variants: [
      { id: 'var_p4_6in', title: '6-inch Whole Cake (4-6 pax)', price: 35.00, sku: 'CHOC-6IN', inventoryQuantity: 2 },
      { id: 'var_p4_8in', title: '8-inch Whole Cake (8-10 pax)', price: 52.00, sku: 'CHOC-8IN', inventoryQuantity: 1 }
    ],
    tags: ['Decadent', 'Dark Chocolate', 'Kids Choice'],
    allergens: ['Eggs', 'Wheat/Gluten', 'Dairy'],
    sku: 'CHOCO-BELG-04',
    lastSyncedAt: new Date().toISOString(),
    averageRating: 4.9,
    reviewCount: 31,
    featured: false
  },
  {
    id: 'prod_hojicha_05',
    shopifyId: 'gid://shopify/Product/847291005',
    title: 'Hojicha Roasted Tea & Caramel Chiffon',
    handle: 'hojicha-roasted-tea-caramel-chiffon',
    description: 'Slow-roasted green tea chiffon cake with warm nutty aroma, accompanied by housemade salted gula melaka caramel glaze.',
    flavor: 'Hojicha',
    price: 33.00,
    images: [
      'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=800&q=80'
    ],
    inventoryQuantity: 8,
    inStock: true,
    lowStockThreshold: 3,
    variants: [
      { id: 'var_p5_6in', title: '6-inch Whole Cake (4-6 pax)', price: 33.00, sku: 'HOJI-6IN', inventoryQuantity: 5 },
      { id: 'var_p5_8in', title: '8-inch Whole Cake (8-10 pax)', price: 49.00, sku: 'HOJI-8IN', inventoryQuantity: 3 }
    ],
    tags: ['Kyoto Tea', 'Salted Caramel', 'Aromatic'],
    allergens: ['Eggs', 'Wheat/Gluten'],
    sku: 'HOJICHA-CARAMEL-05',
    lastSyncedAt: new Date().toISOString(),
    averageRating: 4.7,
    reviewCount: 19,
    featured: false
  },
  {
    id: 'prod_berry_06',
    shopifyId: 'gid://shopify/Product/847291006',
    title: 'Wild Berry Vanilla Cloud Chiffon',
    handle: 'wild-berry-vanilla-cloud-chiffon',
    description: 'Madagascar bourbon vanilla bean chiffon layered with fresh strawberry, raspberry & blueberry compote filling.',
    flavor: 'Berry Vanilla',
    price: 38.00,
    compareAtPrice: 42.00,
    images: [
      'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800&q=80'
    ],
    inventoryQuantity: 6,
    inStock: true,
    lowStockThreshold: 4,
    variants: [
      { id: 'var_p6_6in', title: '6-inch Whole Cake (4-6 pax)', price: 38.00, sku: 'BERRY-6IN', inventoryQuantity: 4 },
      { id: 'var_p6_8in', title: '8-inch Whole Cake (8-10 pax)', price: 56.00, sku: 'BERRY-8IN', inventoryQuantity: 2 }
    ],
    tags: ['Fresh Berries', 'Vanilla Bean', 'Celebration'],
    allergens: ['Eggs', 'Wheat/Gluten', 'Dairy'],
    sku: 'BERRY-VANILLA-06',
    lastSyncedAt: new Date().toISOString(),
    averageRating: 4.9,
    reviewCount: 24,
    featured: true
  },
  {
    id: 'prod_citrus_07',
    shopifyId: 'gid://shopify/Product/847291007',
    title: 'Sunkist Citrus Orange Honey Chiffon',
    handle: 'sunkist-citrus-orange-honey-chiffon',
    description: 'Zesty Sunkist orange zest chiffon infused with pure wildflower honey. Incredibly light and refreshing teatime favorite.',
    flavor: 'Citrus Orange',
    price: 30.00,
    images: [
      'https://images.unsplash.com/photo-1517427294546-5aa121f68e8a?auto=format&fit=crop&w=800&q=80'
    ],
    inventoryQuantity: 2,
    inStock: true,
    lowStockThreshold: 5,
    variants: [
      { id: 'var_p7_6in', title: '6-inch Whole Cake (4-6 pax)', price: 30.00, sku: 'CITRUS-6IN', inventoryQuantity: 2 }
    ],
    tags: ['Zesty Citrus', 'Wildflower Honey', 'Low Fat'],
    allergens: ['Eggs', 'Wheat/Gluten'],
    sku: 'CITRUS-HONEY-07',
    lastSyncedAt: new Date().toISOString(),
    averageRating: 4.6,
    reviewCount: 15,
    featured: false
  },
  {
    id: 'prod_espresso_08',
    shopifyId: 'gid://shopify/Product/847291008',
    title: 'Espresso Hazelnut Praline Chiffon',
    handle: 'espresso-hazelnut-praline-chiffon',
    description: 'Arabica double-shot espresso chiffon cake folded with toasted Piedmont hazelnut crunch and mocha cream drizzle.',
    flavor: 'Espresso Hazelnut',
    price: 35.00,
    images: [
      'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80'
    ],
    inventoryQuantity: 9,
    inStock: true,
    lowStockThreshold: 4,
    variants: [
      { id: 'var_p8_6in', title: '6-inch Whole Cake (4-6 pax)', price: 35.00, sku: 'ESPR-6IN', inventoryQuantity: 5 },
      { id: 'var_p8_8in', title: '8-inch Whole Cake (8-10 pax)', price: 52.00, sku: 'ESPR-8IN', inventoryQuantity: 4 }
    ],
    tags: ['Arabica Coffee', 'Crunchy Praline', 'Adults Favorite'],
    allergens: ['Eggs', 'Wheat/Gluten', 'Tree Nuts', 'Dairy'],
    sku: 'ESPRESSO-HAZEL-08',
    lastSyncedAt: new Date().toISOString(),
    averageRating: 4.8,
    reviewCount: 22,
    featured: false
  }
];
