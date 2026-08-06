import React from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, Calendar, MapPin, Truck, Store, AlertCircle } from 'lucide-react';
import { CartItem } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (cartItemId: string, newQty: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onProceedToCheckout: () => void;
  deliveryMethod: 'pickup' | 'delivery';
  setDeliveryMethod: (method: 'pickup' | 'delivery') => void;
  deliveryDate: string;
  setDeliveryDate: (date: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  deliveryMethod,
  setDeliveryMethod,
  deliveryDate,
  setDeliveryDate
}) => {
  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.variant.price * item.quantity, 0);
  const deliveryFee = deliveryMethod === 'delivery' ? (subtotal > 80 ? 0 : 8.00) : 0;
  const total = subtotal + deliveryFee;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#4a2831]/40 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-md bg-[#fff5f7] border-l border-[#f3d3dc] h-full flex flex-col justify-between shadow-2xl text-[#4a2831]">
        
        {/* Drawer Header */}
        <div className="p-6 border-b border-[#f3d3dc] flex items-center justify-between bg-[#fceef1]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#fde8ee] border border-[#f2bdca] flex items-center justify-center text-[#b85271]">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-[#83384f]">Your Cake Basket</h3>
              <p className="text-xs text-[#8a4e5d] font-sans">{items.length} item(s) selected</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#fde8ee] hover:bg-[#f8d7e0] text-[#83384f] flex items-center justify-center transition border border-[#f2bdca]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Content */}
        {items.length === 0 ? (
          <div className="p-8 text-center flex-1 flex flex-col items-center justify-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#fde8ee] border border-[#f2bdca] flex items-center justify-center text-[#b85271]">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-serif font-semibold text-[#83384f]">Your basket is currently empty</h4>
            <p className="text-xs text-[#8a4e5d] max-w-xs font-sans leading-relaxed">
              Explore our freshly baked chiffon cakes and add your favorite flavors to order.
            </p>
            <button
              onClick={onClose}
              className="mt-2 px-6 py-3 rounded-full bg-[#d66880] hover:bg-[#c2546c] text-white font-sans font-bold text-xs uppercase tracking-widest transition shadow-xs"
            >
              Browse Chiffon Cakes
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            
            {/* Delivery / Pickup Selector */}
            <div className="bg-white p-4 rounded-[24px] border border-[#f3d3dc] space-y-3 shadow-xs">
              <span className="text-xs font-sans font-bold uppercase text-[#b85271] tracking-wider block">
                Fulfillment Method
              </span>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('pickup')}
                  className={`p-2.5 rounded-full text-xs font-sans uppercase font-bold tracking-wider flex items-center justify-center gap-2 border transition ${
                    deliveryMethod === 'pickup'
                      ? 'bg-[#d66880] border-[#d66880] text-white shadow-xs'
                      : 'bg-[#fde8ee] border-[#f2bdca] text-[#83384f] hover:bg-[#f8d7e0]'
                  }`}
                >
                  <Store className="w-4 h-4" />
                  <span>Store Pickup</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMethod('delivery')}
                  className={`p-2.5 rounded-full text-xs font-sans uppercase font-bold tracking-wider flex items-center justify-center gap-2 border transition ${
                    deliveryMethod === 'delivery'
                      ? 'bg-[#d66880] border-[#d66880] text-white shadow-xs'
                      : 'bg-[#fde8ee] border-[#f2bdca] text-[#83384f] hover:bg-[#f8d7e0]'
                  }`}
                >
                  <Truck className="w-4 h-4" />
                  <span>Local Delivery</span>
                </button>
              </div>

              {/* Delivery Date Picker */}
              <div className="space-y-1 pt-1">
                <label className="text-[11px] font-sans text-[#8a4e5d] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#b85271]" />
                  <span>Preferred {deliveryMethod === 'pickup' ? 'Pickup' : 'Delivery'} Date:</span>
                </label>
                <input
                  type="date"
                  value={deliveryDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={e => setDeliveryDate(e.target.value)}
                  className="w-full bg-[#fff9fa] text-[#4a2831] text-xs font-sans px-3.5 py-2 rounded-full border border-[#f3d3dc] focus:outline-none focus:border-[#d66880]"
                />
              </div>
            </div>

            {/* Cart Items List */}
            <div className="space-y-4">
              {items.map(item => (
                <div
                  key={item.id}
                  className="bg-white p-4 rounded-[20px] border border-[#f3d3dc] flex gap-4 relative group shadow-xs"
                >
                  <img
                    src={item.product.images[0]}
                    alt={item.product.title}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-[14px] object-cover border border-[#f3d3dc] shrink-0 bg-[#fff0f3]"
                  />

                  <div className="flex-1 space-y-1">
                    <div className="flex items-start justify-between pr-6">
                      <h5 className="font-serif font-bold text-[#83384f] text-sm leading-snug line-clamp-1">
                        {item.product.title}
                      </h5>
                    </div>

                    <p className="text-[11px] font-sans text-[#b85271] font-semibold">
                      {item.variant.title}
                    </p>

                    {item.customMessage && (
                      <p className="text-[10px] font-sans text-[#8a4e5d] italic bg-[#fde8ee] px-2 py-0.5 rounded-full border border-[#f2bdca] line-clamp-1">
                        Note: "{item.customMessage}"
                      </p>
                    )}

                    {/* Stock check alert */}
                    {item.quantity > item.product.inventoryQuantity && (
                      <div className="text-[10px] text-rose-600 font-semibold flex items-center gap-1 font-sans">
                        <AlertCircle className="w-3 h-3" />
                        <span>Only {item.product.inventoryQuantity} left in stock!</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center bg-[#fde8ee] rounded-full border border-[#f2bdca]">
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                          className="px-2.5 py-0.5 text-[#d66880] hover:text-[#c2546c] font-bold text-xs"
                        >
                          -
                        </button>
                        <span className="px-2 text-xs font-semibold text-[#4a2831] font-sans">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, Math.min(item.product.inventoryQuantity, item.quantity + 1))}
                          className="px-2.5 py-0.5 text-[#d66880] hover:text-[#c2546c] font-bold text-xs"
                        >
                          +
                        </button>
                      </div>

                      <span className="font-serif font-bold text-[#83384f] text-sm">
                        ${(item.variant.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => onRemoveItem(item.id)}
                    className="absolute top-3 right-3 text-[#c492a0] hover:text-rose-600 transition"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* Drawer Footer with Totals */}
        {items.length > 0 && (
          <div className="p-6 bg-white border-t border-[#f3d3dc] space-y-4">
            <div className="space-y-2 text-xs font-sans">
              <div className="flex justify-between text-[#8a4e5d]">
                <span>Subtotal:</span>
                <span className="font-medium text-[#4a2831]">${subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-[#8a4e5d]">
                <span>Fulfillment ({deliveryMethod}):</span>
                <span className="font-medium text-[#4a2831]">
                  {deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}
                </span>
              </div>

              <div className="flex justify-between text-sm font-bold pt-2 border-t border-[#f3d3dc] text-[#83384f]">
                <span>Estimated Total:</span>
                <span className="font-serif text-[#b85271] text-xl">${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={() => {
                onClose();
                onProceedToCheckout();
              }}
              className="w-full py-3.5 px-6 rounded-full bg-[#d66880] hover:bg-[#c2546c] text-white font-sans font-bold text-xs uppercase tracking-widest transition shadow-xs flex items-center justify-center gap-2"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
