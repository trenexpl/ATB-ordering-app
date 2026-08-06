import { Review } from '../types';

export const initialReviews: Review[] = [
  // Main Store Reviews (productId: null)
  {
    id: 'rev_main_01',
    productId: null,
    authorName: 'Evelyn Tan',
    rating: 5,
    title: 'The fluffiest chiffon cakes in the city!',
    comment: 'I ordered the Pandan Coconut and Earl Grey for my daughter\'s birthday party. Every single guest asked where I bought them from. They melt in your mouth and aren\'t overly sweet at all.',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    verifiedBuyer: true,
    purchasedItem: 'Signature Pandan & Earl Grey 8-inch',
    helpfulCount: 24,
    imageUrl: '/src/assets/images/chiffon_pandan_hero_1785989359744.jpg'
  },
  {
    id: 'rev_main_02',
    productId: null,
    authorName: 'Marcus Lim',
    rating: 5,
    title: 'Super fast Shopify live inventory integration!',
    comment: 'Love how easy it was to order and see exactly how many 8-inch cakes were left in stock real-time before coming to pick up. The packaging was immaculate as well.',
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    verifiedBuyer: true,
    purchasedItem: 'Matcha Yuzu 6-inch',
    helpfulCount: 18
  },
  {
    id: 'rev_main_03',
    productId: null,
    authorName: 'Sophia Chen',
    rating: 5,
    title: 'Subtle sweetness, incredible aroma',
    comment: 'If you dislike heavy fondant or greasy buttercream, these chiffon cakes are your ultimate dream. Very airy and cloud-like.',
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    verifiedBuyer: true,
    purchasedItem: 'Wild Berry Vanilla Cloud',
    helpfulCount: 15
  },

  // Product Specific Reviews (Signature Pandan Coconut)
  {
    id: 'rev_pandan_01',
    productId: 'prod_pandan_01',
    authorName: 'Clara Wong',
    rating: 5,
    title: 'Authentic pandan aroma & perfect bounce',
    comment: 'You can really tell they extract fresh pandan juice instead of artificial flavorings! The coconut flakes on top add a delightful crunch. 10/10 recommend.',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    verifiedBuyer: true,
    purchasedItem: '8-inch Whole Cake',
    helpfulCount: 12,
    imageUrl: '/src/assets/images/chiffon_pandan_hero_1785989359744.jpg'
  },
  {
    id: 'rev_pandan_02',
    productId: 'prod_pandan_01',
    authorName: 'David K.',
    rating: 5,
    title: 'Grandmother approved!',
    comment: 'Bought this for my grandma who is very picky with her pandan cake. She loved the soft featherweight texture and natural sweetness.',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    verifiedBuyer: true,
    purchasedItem: '6-inch Whole Cake',
    helpfulCount: 9
  },

  // Product Specific Reviews (Earl Grey Lavender)
  {
    id: 'rev_eg_01',
    productId: 'prod_earlgrey_02',
    authorName: 'Hannah Roberts',
    rating: 5,
    title: 'Fragrant and elegant tea cake',
    comment: 'The lavender note is very refined and not soapy at all. Paired perfectly with hot Earl Grey tea during Sunday afternoon tea.',
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    verifiedBuyer: true,
    purchasedItem: '6-inch Whole Cake',
    helpfulCount: 14,
    imageUrl: '/src/assets/images/chiffon_earl_grey_1785989371528.jpg'
  },

  // Product Specific Reviews (Matcha Yuzu)
  {
    id: 'rev_matcha_01',
    productId: 'prod_matcha_03',
    authorName: 'Kenji Sato',
    rating: 5,
    title: 'Premium Uji matcha depth with bright yuzu',
    comment: 'The bitterness of ceremonial matcha is balanced so nicely with the fragrant citrus burst of yuzu. Truly top notch pastry quality.',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    verifiedBuyer: true,
    purchasedItem: '6-inch Whole Cake',
    helpfulCount: 8
  }
];
