import React, { useState } from 'react';
import { Star, MessageSquarePlus, ThumbsUp, Check, Image as ImageIcon, Search, Filter, Sparkles, Heart } from 'lucide-react';
import { Review } from '../types';

interface MainReviewsSectionProps {
  reviews: Review[];
  summary: {
    averageRating: number;
    totalCount: number;
    distribution: Record<number, number>;
  };
  onAddReview: (reviewData: {
    productId: string | null;
    authorName: string;
    rating: number;
    title: string;
    comment: string;
    purchasedItem?: string;
    imageUrl?: string;
  }) => Promise<void>;
  onHelpfulVote: (reviewId: string) => void;
}

export const MainReviewsSection: React.FC<MainReviewsSectionProps> = ({
  reviews,
  summary,
  onAddReview,
  onHelpfulVote
}) => {
  const [showReviewModal, setShowReviewModal] = useState<boolean>(false);
  const [selectedStarFilter, setSelectedStarFilter] = useState<number | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Form state
  const [authorName, setAuthorName] = useState<string>('');
  const [rating, setRating] = useState<number>(5);
  const [title, setTitle] = useState<string>('');
  const [comment, setComment] = useState<string>('');
  const [purchasedItem, setPurchasedItem] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Filter logic
  const filteredReviews = reviews.filter(rev => {
    const matchesStar = selectedStarFilter === 'all' || rev.rating === selectedStarFilter;
    const matchesQuery = !searchQuery.trim() ||
      rev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rev.comment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rev.authorName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStar && matchesQuery;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !title.trim() || !comment.trim()) return;

    setIsSubmitting(true);
    try {
      await onAddReview({
        productId: null, // Main page store review
        authorName,
        rating,
        title,
        comment,
        purchasedItem: purchasedItem || 'Custom Chiffon Order',
        imageUrl: imageUrl || undefined
      });
      setSuccessMsg('Thank you! Your store review has been published.');
      setAuthorName('');
      setTitle('');
      setComment('');
      setPurchasedItem('');
      setImageUrl('');
      setShowReviewModal(false);
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err) {
      console.error('Failed to submit main store review:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="bg-[#fff0f3] text-[#4a2831] py-16 px-4 sm:px-6 lg:px-8 border-t border-[#f3d3dc]">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#fde8ee] border border-[#f2bdca] text-[#b85271] text-xs font-sans uppercase font-bold tracking-widest">
            <Sparkles className="w-3.5 h-3.5 text-[#b85271]" />
            <span>Storewide Bakery Reviews</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#83384f]">
            What Our Customers Say
          </h2>
          <p className="text-[#8a4e5d] text-sm font-sans leading-relaxed">
            Read authentic reviews left by customers across all products and store orders. Leave your own review to share your cake experience!
          </p>
        </div>

        {/* Rating Metrics & Breakdown Box */}
        <div className="bg-white rounded-[32px] border border-[#f3d3dc] p-6 sm:p-8 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Rating Big Number */}
          <div className="lg:col-span-4 text-center lg:text-left space-y-3 lg:border-r border-[#f3d3dc] lg:pr-8">
            <div className="text-5xl sm:text-6xl font-serif font-bold text-[#83384f] flex items-baseline justify-center lg:justify-start gap-2">
              <span>{summary.averageRating}</span>
              <span className="text-[#8a4e5d] text-2xl font-sans font-normal">/ 5.0</span>
            </div>
            
            <div className="flex items-center justify-center lg:justify-start gap-1">
              {[1, 2, 3, 4, 5].map(star => (
                <Star key={star} className="w-5 h-5 text-[#b85271] fill-[#b85271]" />
              ))}
            </div>

            <p className="text-[#8a4e5d] text-xs font-sans font-medium">
              Based on <strong className="text-[#4a2831] font-bold">{summary.totalCount}</strong> verified customer reviews
            </p>

            <button
              onClick={() => setShowReviewModal(true)}
              className="mt-4 w-full py-3 px-5 rounded-full bg-[#d66880] hover:bg-[#c2546c] text-white font-sans font-bold text-xs uppercase tracking-widest transition shadow-xs flex items-center justify-center gap-2"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>Write a Store Review</span>
            </button>
          </div>

          {/* Rating Bars Breakdown */}
          <div className="lg:col-span-8 space-y-2.5">
            {[5, 4, 3, 2, 1].map(starNum => {
              const count = summary.distribution[starNum] || 0;
              const percentage = summary.totalCount > 0 ? Math.round((count / summary.totalCount) * 100) : 0;
              return (
                <div key={starNum} className="flex items-center gap-3 text-xs font-sans">
                  <div className="flex items-center gap-1 w-16 shrink-0 font-semibold text-[#83384f]">
                    <span>{starNum}</span>
                    <Star className="w-3.5 h-3.5 text-[#b85271] fill-[#b85271]" />
                  </div>
                  <div className="flex-1 h-3 rounded-full bg-[#fde8ee] overflow-hidden border border-[#f2bdca]">
                    <div
                      className="h-full bg-[#b85271] transition-all duration-500 rounded-full"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <span className="w-12 text-right text-[#8a4e5d] font-medium">{count} ({percentage}%)</span>
                </div>
              );
            })}
          </div>

        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#f3d3dc]">
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
            <span className="text-xs text-[#8a4e5d] font-sans font-bold uppercase tracking-wider mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-[#b85271]" /> Filter:
            </span>
            <button
              onClick={() => setSelectedStarFilter('all')}
              className={`px-4 py-2 rounded-full text-xs font-sans uppercase tracking-wider transition ${
                selectedStarFilter === 'all'
                  ? 'bg-[#d66880] text-white font-bold shadow-xs'
                  : 'bg-[#fde8ee] text-[#83384f] border border-[#f2bdca] hover:bg-[#f8d7e0]'
              }`}
            >
              All Stars ({summary.totalCount})
            </button>
            {[5, 4, 3].map(stars => (
              <button
                key={stars}
                onClick={() => setSelectedStarFilter(stars)}
                className={`px-4 py-2 rounded-full text-xs font-sans uppercase tracking-wider transition flex items-center gap-1 ${
                  selectedStarFilter === stars
                    ? 'bg-[#d66880] text-white font-bold shadow-xs'
                    : 'bg-[#fde8ee] text-[#83384f] border border-[#f2bdca] hover:bg-[#f8d7e0]'
                }`}
              >
                <span>{stars} Stars</span>
              </button>
            ))}
          </div>

          {/* Search Reviews */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#b85271]" />
            <input
              type="text"
              placeholder="Search store reviews..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-white text-[#4a2831] placeholder-[#c492a0] text-xs font-sans pl-9 pr-3 py-2.5 rounded-full border border-[#f3d3dc] focus:outline-none focus:border-[#d66880]"
            />
          </div>
        </div>

        {successMsg && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-sans font-medium flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Reviews Grid */}
        {filteredReviews.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-[32px] border border-[#f3d3dc] p-8 space-y-3">
            <Star className="w-10 h-10 text-[#b85271]/30 mx-auto" />
            <p className="text-[#4a2831] font-serif font-semibold text-sm">No reviews found matching your search filter.</p>
            <button
              onClick={() => { setSelectedStarFilter('all'); setSearchQuery(''); }}
              className="text-[#b85271] text-xs font-sans hover:underline"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReviews.map(review => (
              <div
                key={review.id}
                className="bg-white rounded-[24px] p-6 border border-[#f3d3dc] hover:border-[#f2bdca] transition shadow-xs flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${star <= review.rating ? 'text-[#b85271] fill-[#b85271]' : 'text-[#f2bdca]'}`}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] text-[#8a4e5d] font-sans">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h4 className="font-serif font-bold text-[#83384f] text-base leading-snug">
                    "{review.title}"
                  </h4>

                  <p className="text-[#8a4e5d] font-sans text-xs leading-relaxed">
                    {review.comment}
                  </p>

                  {review.imageUrl && (
                    <div className="w-full h-36 rounded-[16px] overflow-hidden border border-[#f3d3dc] mt-2">
                      <img src={review.imageUrl} alt="Customer photo" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-[#f3d3dc] flex items-center justify-between text-xs font-sans">
                  <div>
                    <div className="font-serif font-bold text-[#4a2831]">{review.authorName}</div>
                    <div className="text-[10px] text-[#b85271] font-semibold mt-0.5">
                      ✓ Verified Buyer ({review.purchasedItem || 'Bakery Customer'})
                    </div>
                  </div>

                  <button
                    onClick={() => onHelpfulVote(review.id)}
                    className="flex items-center gap-1.5 text-[#b85271] hover:text-[#83384f] transition"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>{review.helpfulCount}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Write Store Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[#4a2831]/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#fff5f7] border border-[#f3d3dc] w-full max-w-lg rounded-[32px] p-6 sm:p-8 shadow-2xl space-y-5 text-[#4a2831] relative">
            <div className="flex items-center justify-between border-b border-[#f3d3dc] pb-3">
              <h3 className="text-lg font-serif font-bold text-[#83384f]">
                Write Main Store Review
              </h3>
              <button
                onClick={() => setShowReviewModal(false)}
                className="w-8 h-8 rounded-full bg-[#fde8ee] text-[#83384f] hover:bg-[#f8d7e0] flex items-center justify-center transition border border-[#f2bdca]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-sans text-[#8a4e5d] mb-1">Your Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Evelyn Tan"
                  value={authorName}
                  onChange={e => setAuthorName(e.target.value)}
                  className="w-full bg-white text-[#4a2831] text-xs font-sans px-3.5 py-2.5 rounded-full border border-[#f3d3dc] focus:outline-none focus:border-[#d66880]"
                />
              </div>

              <div>
                <label className="block text-xs font-sans text-[#8a4e5d] mb-1">Star Rating *</label>
                <div className="flex items-center gap-2 pt-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 transition hover:scale-110"
                    >
                      <Star className={`w-6 h-6 ${star <= rating ? 'text-[#b85271] fill-[#b85271]' : 'text-[#f2bdca]'}`} />
                    </button>
                  ))}
                  <span className="ml-2 font-bold text-[#b85271] text-xs font-sans">{rating} / 5 Stars</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-sans text-[#8a4e5d] mb-1">Review Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pure cloud perfection!"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-white text-[#4a2831] text-xs font-sans px-3.5 py-2.5 rounded-full border border-[#f3d3dc] focus:outline-none focus:border-[#d66880]"
                />
              </div>

              <div>
                <label className="block text-xs font-sans text-[#8a4e5d] mb-1">Flavors Tried / Ordered *</label>
                <input
                  type="text"
                  placeholder="e.g. Pandan Coconut & Earl Grey Lavender"
                  value={purchasedItem}
                  onChange={e => setPurchasedItem(e.target.value)}
                  className="w-full bg-white text-[#4a2831] text-xs font-sans px-3.5 py-2.5 rounded-full border border-[#f3d3dc] focus:outline-none focus:border-[#d66880]"
                />
              </div>

              <div>
                <label className="block text-xs font-sans text-[#8a4e5d] mb-1">Your Review *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Tell others about the softness, aroma, delivery speed, and overall satisfaction..."
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  className="w-full bg-white text-[#4a2831] text-xs font-sans p-3.5 rounded-2xl border border-[#f3d3dc] focus:outline-none focus:border-[#d66880]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#f3d3dc]">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="px-4 py-2.5 rounded-full bg-[#fde8ee] text-[#83384f] text-xs font-sans font-medium hover:bg-[#f8d7e0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-full bg-[#d66880] hover:bg-[#c2546c] text-white font-sans font-bold text-xs uppercase tracking-widest transition shadow-xs"
                >
                  {isSubmitting ? 'Publishing...' : 'Submit Store Review'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </section>
  );
};
