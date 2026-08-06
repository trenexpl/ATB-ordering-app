import React, { useState } from 'react';
import { Star, ShoppingBag, Eye, CheckCircle, AlertTriangle, RefreshCcw } from 'lucide-react';
import { Product, CakeVariant } from '../types';

interface ProductCardProps {
  product: Product;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, variant: CakeVariant, quantity: number) => void;
  onOpenReviewModal: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelectProduct,
  onAddToCart,
  onOpenReviewModal
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants[0]?.id || ''
  );

  const currentVariant = product.variants.find(v => v.id === selectedVariantId) || product.variants[0] || {
    id: `var_${product.id}`,
    title: '6-inch Whole Cake',
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    sku: product.sku,
    inventoryQuantity: product.inventoryQuantity
  };

  const isLowStock = product.inventoryQuantity > 0 && product.inventoryQuantity <= product.lowStockThreshold;
  const isOutOfStock = product.inventoryQuantity <= 0;

  return (
    <div className="bg-white rounded-[32px] border border-[#f3d3dc] hover:border-[#f0bdca] transition-all duration-300 shadow-xs flex flex-col overflow-hidden group p-4 space-y-4">
      {/* Product Image & Badges Container */}
      <div className="relative aspect-square bg-[#fff0f3] rounded-[24px] overflow-hidden cursor-pointer flex items-center justify-center" onClick={() => onSelectProduct(product)}>
        <img
          src={product.images[0]}
          alt={product.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80';
          }}
        />

        {/* Live Inventory Badge */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
          {isOutOfStock ? (
            <span className="bg-[#a84458] text-white text-[9px] px-2.5 py-1 rounded-full uppercase font-sans tracking-widest font-semibold flex items-center gap-1 shadow-xs">
              Sold Out
            </span>
          ) : isLowStock ? (
            <span className="bg-[#b85271] text-white text-[9px] px-2.5 py-1 rounded-full uppercase font-sans tracking-widest font-semibold flex items-center gap-1 shadow-xs">
              <AlertTriangle className="w-3 h-3 text-white" />
              Low Stock: {product.inventoryQuantity}
            </span>
          ) : (
            <span className="bg-[#d66880] text-white text-[9px] px-2.5 py-1 rounded-full uppercase font-sans tracking-widest font-semibold flex items-center gap-1 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-pink-200 animate-pulse"></span>
              {product.inventoryQuantity} In Stock
            </span>
          )}
        </div>

        {/* Tags */}
        <div className="absolute top-3 right-3 z-10 flex flex-col items-end gap-1">
          {product.tags.slice(0, 1).map((tag, idx) => (
            <span
              key={idx}
              className="bg-[#fde8ee] text-[#b85271] font-sans font-bold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-[#f2bdca]"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Quick View Overlay Button */}
        <div className="absolute inset-0 bg-[#4a2831]/25 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center p-4">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelectProduct(product);
            }}
            className="bg-white hover:bg-[#fde8ee] text-[#83384f] font-sans uppercase tracking-widest font-bold text-xs px-4 py-2.5 rounded-full shadow-md flex items-center gap-2 transform translate-y-2 group-hover:translate-y-0 transition-transform"
          >
            <Eye className="w-4 h-4" />
            <span>Details</span>
          </button>
        </div>
      </div>

      {/* Card Content */}
      <div className="flex-1 flex flex-col justify-between space-y-3">
        <div>
          {/* Flavor & Rating Bar */}
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-[#b85271] font-sans font-semibold text-[10px] uppercase tracking-wider">{product.flavor} Chiffon</span>
            
            <button
              onClick={() => onOpenReviewModal(product)}
              className="flex items-center gap-1 text-[#b85271] hover:text-[#83384f] transition"
              title="Click to view product reviews"
            >
              <Star className="w-3.5 h-3.5 fill-[#b85271] text-[#b85271]" />
              <span className="font-bold text-[#4a2831] font-sans text-xs">{product.averageRating}</span>
              <span className="text-[#b85271] font-sans text-[11px]">({product.reviewCount})</span>
            </button>
          </div>

          {/* Title */}
          <h3
            onClick={() => onSelectProduct(product)}
            className="text-lg font-serif font-bold text-[#4a2831] hover:text-[#d66880] transition cursor-pointer leading-snug line-clamp-1"
          >
            {product.title}
          </h3>

          <p className="text-[#8a4e5d] font-sans text-xs line-clamp-2 mt-1 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Variant Selector & Price */}
        <div className="space-y-2.5 pt-2 border-t border-[#f3d3dc]">
          {product.variants.length > 1 && (
            <div>
              <select
                value={selectedVariantId}
                onChange={e => setSelectedVariantId(e.target.value)}
                className="w-full bg-[#fff9fa] text-[#4a2831] text-xs font-sans rounded-xl px-2.5 py-1.5 border border-[#f3d3dc] focus:outline-none focus:border-[#d66880]"
              >
                {product.variants.map(variant => (
                  <option key={variant.id} value={variant.id}>
                    {variant.title} — ${variant.price.toFixed(2)}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold text-[#83384f] font-sans">
                ${currentVariant.price.toFixed(2)}
              </span>
              {currentVariant.compareAtPrice && currentVariant.compareAtPrice > currentVariant.price && (
                <span className="text-xs text-[#c492a0] line-through font-sans">
                  ${currentVariant.compareAtPrice.toFixed(2)}
                </span>
              )}
            </div>

            <span className="text-[10px] text-[#b85271] font-sans">
              Synced {new Date(product.lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          {/* Add to Cart & Reviews Action Bar */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={() => onSelectProduct(product)}
              className="w-full py-2.5 px-3 rounded-full bg-[#fde8ee] hover:bg-[#f8d7e0] text-[#83384f] text-[10px] font-sans font-semibold uppercase tracking-wider border border-[#f2bdca] transition flex items-center justify-center gap-1"
            >
              <Star className="w-3.5 h-3.5 text-[#b85271] fill-[#b85271]/20" />
              <span>Reviews</span>
            </button>

            <button
              onClick={() => onAddToCart(product, currentVariant, 1)}
              disabled={isOutOfStock}
              className={`w-full py-2.5 px-3 rounded-full text-[10px] font-sans font-semibold uppercase tracking-wider transition flex items-center justify-center gap-1 ${
                isOutOfStock
                  ? 'bg-[#f2d8e0] text-[#c08d9b] border border-[#ebd0d8] cursor-not-allowed'
                  : 'bg-[#d66880] hover:bg-[#c2546c] text-white shadow-xs'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{isOutOfStock ? 'Sold Out' : 'Add to Cart'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
