import React, { useState, useEffect } from 'react';
import { X, Star, ShoppingBag, AlertTriangle, Check, RefreshCw, ThumbsUp, Sparkles, MessageSquarePlus, Image as ImageIcon } from 'lucide-react';
import { Product, CakeVariant, Review } from '../types';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variant: CakeVariant, quantity: number, customMessage?: string) => void;
  onAddReview: (reviewData: {
    productId: string;
    authorName: string;
    rating: number;
    title: string;
    comment: string;
    purchasedItem?: string;
    imageUrl?: string;
  }) => Promise<void>;
  onHelpfulVote: (reviewId: string) => void;
  allReviews: Review[];
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onAddReview,
  onHelpfulVote,
  allReviews
}) => {
  if (!product) return null;

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants[0]?.id || ''
  );
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [customMessage, setCustomMessage] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'details' | 'reviews'>('details');

  // Review Form State
  const [showReviewForm, setShowReviewForm] = useState<boolean>(false);
  const [authorName, setAuthorName] = useState<string>('');
  const [rating, setRating] = useState<number>(5);
  const [reviewTitle, setReviewTitle] = useState<string>('');
  const [reviewComment, setReviewComment] = useState<string>('');
  const [reviewImageUrl, setReviewImageUrl] = useState<string>('');
  const [isSubmittingReview, setIsSubmittingReview] = useState<boolean>(false);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState<string>('');

  const currentVariant = product.variants.find(v => v.id === selectedVariantId) || product.variants[0];
  const productReviews = allReviews.filter(r => r.productId === product.id);

  const isLowStock = product.inventoryQuantity > 0 && product.inventoryQuantity <= product.lowStockThreshold;
  const isOutOfStock = product.inventoryQuantity <= 0;

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !reviewTitle.trim() || !reviewComment.trim()) return;

    setIsSubmittingReview(true);
    try {
      await onAddReview({
        productId: product.id,
        authorName,
        rating,
        title: reviewTitle,
        comment: reviewComment,
        purchasedItem: currentVariant?.title || 'Chiffon Cake',
        imageUrl: reviewImageUrl || undefined
      });
      setReviewSuccessMsg('Your review has been published! Thank you for sharing.');
      setAuthorName('');
      setReviewTitle('');
      setReviewComment('');
      setReviewImageUrl('');
      setShowReviewForm(false);
      setTimeout(() => setReviewSuccessMsg(''), 5000);
    } catch (err) {
      console.error('Failed to submit review:', err);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#424231]/40 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
      <div className="bg-[#fdfaf6] border border-[#e8e2d6] w-full max-w-4xl rounded-[32px] shadow-2xl text-[#424231] overflow-hidden relative max-h-[90vh] flex flex-col">
        
        {/* Header bar */}
        <div className="px-6 py-4 border-b border-[#e8e2d6] flex items-center justify-between bg-[#fdfaf6]/90 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <span className="text-xs font-sans font-semibold bg-[#f0ede4] text-[#8c7851] border border-[#d9d0c1] px-3 py-1 rounded-full uppercase tracking-wider">
              SKU: {product.sku}
            </span>
            <span className="text-xs text-emerald-600 font-sans font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Shopify Inventory Live
            </span>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#f0ede4] hover:bg-[#e8e2d6] text-[#5a5a40] flex items-center justify-center transition border border-[#d9d0c1]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scroll Body */}
        <div className="overflow-y-auto p-6 space-y-8 flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Left Column: Image Gallery */}
            <div className="space-y-4">
              <div className="aspect-[4/3] bg-[#f9f7f2] rounded-[24px] overflow-hidden border border-[#e8e2d6] relative shadow-inner">
                <img
                  src={product.images[activeImageIndex] || product.images[0]}
                  alt={product.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />

                {/* Live Stock Overlay */}
                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#e8e2d6] text-xs font-semibold flex items-center gap-2">
                  {isOutOfStock ? (
                    <span className="text-[#a85555]">Sold Out in Store</span>
                  ) : isLowStock ? (
                    <span className="text-[#8c7851] flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Only {product.inventoryQuantity} Remaining!
                    </span>
                  ) : (
                    <span className="text-[#5a5a40]">
                      {product.inventoryQuantity} Available in Stock
                    </span>
                  )}
                </div>
              </div>

              {/* Thumbnails */}
              {product.images.length > 1 && (
                <div className="flex items-center gap-3 overflow-x-auto pb-1">
                  {product.images.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-20 h-16 rounded-[16px] overflow-hidden border-2 transition ${
                        activeImageIndex === idx ? 'border-[#5a5a40] scale-105' : 'border-[#e8e2d6] opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={imgUrl} alt="Thumbnail" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* Allergens & Tags */}
              <div className="bg-[#f5f2ed] p-4 rounded-[20px] border border-[#e8e2d6] space-y-2">
                <h4 className="text-xs font-sans font-bold uppercase text-[#8c7851] tracking-widest">Highlights & Allergens</h4>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  {product.tags.map((t, i) => (
                    <span key={i} className="bg-white text-[#8c7851] border border-[#d9d0c1] px-2.5 py-0.5 rounded-full font-sans text-[11px]">
                      {t}
                    </span>
                  ))}
                  {product.allergens.map((a, i) => (
                    <span key={i} className="bg-[#e8e2d6] text-[#424231] px-2.5 py-0.5 rounded-full text-[11px] font-sans">
                      Contains: {a}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Title, Variant, Custom Message & Cart */}
            <div className="space-y-6 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-sans font-bold uppercase tracking-widest text-[#8c7851] bg-[#f0ede4] px-2.5 py-0.5 rounded-full border border-[#d9d0c1]">
                    {product.flavor} Chiffon
                  </span>
                  <div className="flex items-center gap-1 text-[#8c7851] text-xs">
                    <Star className="w-4 h-4 fill-[#8c7851]" />
                    <span className="font-bold text-sm text-[#424231] font-sans">{product.averageRating}</span>
                    <span className="text-[#706d5c] font-sans">({productReviews.length} reviews)</span>
                  </div>
                </div>

                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#5a5a40] leading-tight">
                  {product.title}
                </h2>

                <p className="text-[#706d5c] text-sm font-sans leading-relaxed">
                  {product.description}
                </p>

                {/* Price Display */}
                <div className="flex items-baseline gap-3 pt-2">
                  <span className="text-3xl font-sans font-bold text-[#5a5a40]">
                    ${currentVariant.price.toFixed(2)}
                  </span>
                  {currentVariant.compareAtPrice && currentVariant.compareAtPrice > currentVariant.price && (
                    <span className="text-sm text-[#a39a82] line-through font-sans">
                      ${currentVariant.compareAtPrice.toFixed(2)}
                    </span>
                  )}
                </div>

                {/* Variant Selector */}
                <div className="space-y-2 pt-2">
                  <label className="block text-xs font-sans font-bold uppercase tracking-wider text-[#8c7851]">
                    Choose Portion / Size:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {product.variants.map(variant => (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`p-3 rounded-2xl text-left border transition text-xs flex flex-col justify-between ${
                          selectedVariantId === variant.id
                            ? 'bg-[#5a5a40] border-[#5a5a40] text-white font-medium shadow-xs'
                            : 'bg-white border-[#e8e2d6] text-[#424231] hover:bg-[#f5f2ed]'
                        }`}
                      >
                        <span className="font-semibold">{variant.title}</span>
                        <span className={`mt-1 font-bold ${selectedVariantId === variant.id ? 'text-white' : 'text-[#8c7851]'}`}>${variant.price.toFixed(2)}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Birthday / Ribbon Message */}
                <div className="space-y-1.5 pt-2">
                  <label className="block text-xs font-sans font-medium text-[#706d5c] flex items-center justify-between">
                    <span>Custom Cake Ribbon Note (Optional):</span>
                    <span className="text-[10px] text-[#8c7851] uppercase font-bold tracking-wider">Complimentary</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Happy Birthday Sarah! 🎂"
                    value={customMessage}
                    onChange={e => setCustomMessage(e.target.value)}
                    maxLength={60}
                    className="w-full bg-white text-[#424231] placeholder-[#a39a82] text-xs font-sans px-3.5 py-2.5 rounded-full border border-[#e8e2d6] focus:outline-none focus:border-[#5a5a40]"
                  />
                </div>
              </div>

              {/* Quantity & Add to Cart Action */}
              <div className="pt-4 border-t border-[#e8e2d6] space-y-3">
                <div className="flex items-center gap-4">
                  <div className="flex items-center bg-white rounded-full border border-[#e8e2d6]">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3.5 py-2 text-[#5a5a40] hover:text-[#4a4a35] font-bold"
                    >
                      -
                    </button>
                    <span className="px-3 py-2 text-[#424231] font-semibold text-sm font-sans">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(Math.min(product.inventoryQuantity, quantity + 1))}
                      className="px-3.5 py-2 text-[#5a5a40] hover:text-[#4a4a35] font-bold"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      onAddToCart(product, currentVariant, quantity, customMessage);
                      onClose();
                    }}
                    disabled={isOutOfStock}
                    className={`flex-1 py-3 px-6 rounded-full font-sans uppercase tracking-widest font-bold text-xs transition flex items-center justify-center gap-2 shadow-sm ${
                      isOutOfStock
                        ? 'bg-[#e8e2d6] text-[#a39a82] border border-[#d9d0c1] cursor-not-allowed'
                        : 'bg-[#5a5a40] hover:bg-[#4a4a35] text-white'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>{isOutOfStock ? 'Sold Out' : `Add ${quantity} to Order • $${(currentVariant.price * quantity).toFixed(2)}`}</span>
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* Section Divider with Tabs for Reviews */}
          <div className="border-t border-[#e8e2d6] pt-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-serif font-bold text-[#5a5a40] flex items-center gap-2">
                  <Star className="w-5 h-5 text-[#8c7851] fill-[#8c7851]" />
                  <span>Customer Reviews for {product.title}</span>
                </h3>
                <p className="text-xs text-[#706d5c] font-sans mt-1">
                  Real feedback from verified bakery patrons.
                </p>
              </div>

              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="px-4 py-2 rounded-full bg-[#f0ede4] hover:bg-[#e8e2d6] text-[#5a5a40] border border-[#d9d0c1] text-xs font-sans font-bold uppercase tracking-wider transition flex items-center gap-2"
              >
                <MessageSquarePlus className="w-4 h-4" />
                <span>{showReviewForm ? 'Cancel Review' : 'Write Review'}</span>
              </button>
            </div>

            {reviewSuccessMsg && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-sans font-medium flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>{reviewSuccessMsg}</span>
              </div>
            )}

            {/* Inline Review Form */}
            {showReviewForm && (
              <form onSubmit={handleReviewSubmit} className="bg-white p-5 rounded-[24px] border border-[#e8e2d6] space-y-4">
                <h4 className="text-sm font-serif font-semibold text-[#5a5a40]">Write a Review for {product.title}</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-sans text-[#706d5c] mb-1">Your Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Jessica Chen"
                      value={authorName}
                      onChange={e => setAuthorName(e.target.value)}
                      className="w-full bg-[#fdfaf6] text-[#424231] text-xs font-sans px-3.5 py-2.5 rounded-full border border-[#e8e2d6] focus:outline-none focus:border-[#5a5a40]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-sans text-[#706d5c] mb-1">Rating *</label>
                    <div className="flex items-center gap-1.5 pt-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="p-1 transition hover:scale-110"
                        >
                          <Star className={`w-5 h-5 ${star <= rating ? 'text-[#8c7851] fill-[#8c7851]' : 'text-[#d9d0c1]'}`} />
                        </button>
                      ))}
                      <span className="ml-2 text-xs font-bold text-[#8c7851] font-sans">{rating} Stars</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-sans text-[#706d5c] mb-1">Headline *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Incredibly soft, light as air!"
                    value={reviewTitle}
                    onChange={e => setReviewTitle(e.target.value)}
                    className="w-full bg-[#fdfaf6] text-[#424231] text-xs font-sans px-3.5 py-2.5 rounded-full border border-[#e8e2d6] focus:outline-none focus:border-[#5a5a40]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-sans text-[#706d5c] mb-1">Detailed Review *</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Describe the texture, flavor notes, sweetness level, and presentation..."
                    value={reviewComment}
                    onChange={e => setReviewComment(e.target.value)}
                    className="w-full bg-[#fdfaf6] text-[#424231] text-xs font-sans p-3 rounded-2xl border border-[#e8e2d6] focus:outline-none focus:border-[#5a5a40]"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowReviewForm(false)}
                    className="px-4 py-2 rounded-full bg-[#f0ede4] text-[#5a5a40] text-xs font-sans uppercase font-medium hover:bg-[#e8e2d6]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="px-5 py-2 rounded-full bg-[#5a5a40] hover:bg-[#4a4a35] text-white font-sans uppercase tracking-widest font-bold text-xs transition shadow-xs"
                  >
                    {isSubmittingReview ? 'Publishing...' : 'Publish Review'}
                  </button>
                </div>
              </form>
            )}

            {/* Product Reviews List */}
            {productReviews.length === 0 ? (
              <div className="text-center py-8 bg-white rounded-[24px] border border-[#e8e2d6] p-6 space-y-2">
                <Star className="w-8 h-8 text-[#8c7851]/40 mx-auto" />
                <p className="text-[#424231] font-serif font-semibold text-sm">Be the first to review {product.title}!</p>
                <p className="text-[#706d5c] font-sans text-xs">Share your experience with fellow chiffon lovers.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {productReviews.map(review => (
                  <div key={review.id} className="bg-white p-5 rounded-[24px] border border-[#e8e2d6] space-y-3 shadow-xs">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-serif font-bold text-[#424231] text-sm">{review.authorName}</span>
                          {review.verifiedBuyer && (
                            <span className="bg-[#f0ede4] text-[#8c7851] border border-[#d9d0c1] text-[10px] px-2 py-0.5 rounded-full font-sans font-medium uppercase tracking-wider">
                              Verified Buyer
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#706d5c] font-sans">
                          Purchased: {review.purchasedItem || 'Chiffon Cake'} • {new Date(review.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map(star => (
                          <Star
                            key={star}
                            className={`w-3.5 h-3.5 ${star <= review.rating ? 'text-[#8c7851] fill-[#8c7851]' : 'text-[#d9d0c1]'}`}
                          />
                        ))}
                      </div>
                    </div>

                    <h5 className="font-serif font-bold text-[#5a5a40] text-sm">{review.title}</h5>
                    <p className="text-[#706d5c] font-sans text-xs leading-relaxed">{review.comment}</p>

                    <div className="flex items-center justify-between pt-2 border-t border-[#e8e2d6] text-xs font-sans">
                      <span className="text-[#a39a82] text-[11px]">Helpful review?</span>
                      <button
                        onClick={() => onHelpfulVote(review.id)}
                        className="flex items-center gap-1.5 text-[#8c7851] hover:text-[#5a5a40] transition"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>({review.helpfulCount})</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};
