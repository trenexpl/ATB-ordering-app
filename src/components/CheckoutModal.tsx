import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { X, CheckCircle2, ShoppingBag, CreditCard, ShieldCheck, MapPin, Calendar, Cake } from 'lucide-react';
import { CartItem, Order, OrderCustomerInfo } from '../types';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  deliveryMethod: 'pickup' | 'delivery';
  deliveryDate: string;
  onPlaceOrder: (customerInfo: OrderCustomerInfo) => Promise<Order | null>;
  onClearCart: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  deliveryMethod,
  deliveryDate,
  onPlaceOrder,
  onClearCart
}) => {
  if (!isOpen) return null;

  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'applepay' | 'pay_at_pickup'>('card');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.variant.price * item.quantity, 0);
  const deliveryFee = deliveryMethod === 'delivery' ? (subtotal > 80 ? 0 : 8.00) : 0;
  const total = subtotal + deliveryFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) return;

    setIsSubmitting(true);
    try {
      const order = await onPlaceOrder({
        name,
        email,
        phone,
        address: deliveryMethod === 'delivery' ? address : 'Store Pickup (Main Atelier)',
        deliveryMethod,
        deliveryDate: deliveryDate || new Date().toISOString().split('T')[0],
        notes
      });

      if (order) {
        setCompletedOrder(order);
        onClearCart();
        // Fire celebration confetti!
        try {
          confetti({
            particleCount: 120,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch (e) {
          // ignore if canvas-confetti fails
        }
      }
    } catch (err) {
      console.error('Checkout error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#4a2831]/40 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
      <div className="bg-[#fff5f7] border border-[#f3d3dc] w-full max-w-2xl rounded-[32px] shadow-2xl text-[#4a2831] overflow-hidden relative max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="p-6 border-b border-[#f3d3dc] flex items-center justify-between bg-[#fff5f7]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#fde8ee] border border-[#f2bdca] flex items-center justify-center text-[#b85271]">
              <Cake className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-xl text-[#83384f]">
                {completedOrder ? 'Order Confirmed!' : 'Complete Your Order'}
              </h3>
              <p className="text-xs text-[#8a4e5d] font-sans">
                {completedOrder ? `Order #${completedOrder.orderNumber}` : 'Real-Time Inventory Reserved'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#fde8ee] hover:bg-[#f8d7e0] text-[#83384f] flex items-center justify-center transition border border-[#f2bdca]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1">
          
          {completedOrder ? (
            /* Order Receipt View */
            <div className="text-center space-y-6 py-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full flex items-center justify-center mx-auto animate-bounce">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-2">
                <h4 className="text-2xl font-serif font-bold text-[#83384f]">
                  Thank You, {completedOrder.customerInfo.name}!
                </h4>
                <p className="text-[#8a4e5d] text-xs max-w-md mx-auto font-sans leading-relaxed">
                  Your order has been sent to our master bakers. Inventory levels have been updated in real-time across our Shopify store network.
                </p>
              </div>

              {/* Receipt Summary Card */}
              <div className="bg-white p-6 rounded-[24px] border border-[#f3d3dc] text-left space-y-4 max-w-md mx-auto text-xs font-sans shadow-xs">
                <div className="flex justify-between border-b border-[#f3d3dc] pb-2">
                  <span className="text-[#8a4e5d]">Order Number:</span>
                  <span className="font-bold text-[#b85271]">{completedOrder.orderNumber}</span>
                </div>

                <div className="flex justify-between border-b border-[#f3d3dc] pb-2">
                  <span className="text-[#8a4e5d]">Fulfillment Date:</span>
                  <span className="font-semibold text-[#4a2831]">{completedOrder.customerInfo.deliveryDate}</span>
                </div>

                <div className="flex justify-between border-b border-[#f3d3dc] pb-2">
                  <span className="text-[#8a4e5d]">Fulfillment Method:</span>
                  <span className="font-semibold text-[#4a2831] uppercase">{completedOrder.customerInfo.deliveryMethod}</span>
                </div>

                <div className="space-y-1.5 pt-1">
                  <span className="text-[#8a4e5d] font-medium block">Ordered Items:</span>
                  {completedOrder.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between text-[#4a2831]">
                      <span>{it.quantity}x {it.product.title} ({it.variant.title})</span>
                      <span className="font-bold text-[#b85271]">${(it.variant.price * it.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between pt-3 border-t border-[#f3d3dc] font-bold text-sm text-[#83384f]">
                  <span>Total Amount Paid:</span>
                  <span className="font-serif text-[#b85271] text-lg">${completedOrder.totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="px-8 py-3 rounded-full bg-[#d66880] hover:bg-[#c2546c] text-white font-sans font-bold text-xs uppercase tracking-widest transition shadow-xs"
              >
                Back to Bakery
              </button>
            </div>
          ) : (
            /* Checkout Form */
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Order Items Preview */}
              <div className="bg-white p-4 rounded-[20px] border border-[#f3d3dc] space-y-2 text-xs font-sans shadow-xs">
                <span className="uppercase text-[#b85271] font-bold tracking-wider block">Items in Order</span>
                {items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between py-1 border-b border-[#fde8ee] last:border-none">
                    <span className="text-[#4a2831]">
                      {item.quantity}x {item.product.title} <span className="text-[#b85271]">({item.variant.title})</span>
                    </span>
                    <span className="font-semibold text-[#4a2831]">${(item.variant.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              {/* Customer Info Fields */}
              <div className="space-y-4">
                <h4 className="text-sm font-serif font-bold text-[#83384f] border-b border-[#f3d3dc] pb-2">
                  1. Contact & Fulfillment Info
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-sans text-[#8a4e5d] mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sarah Jenkins"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="w-full bg-white text-[#4a2831] text-xs font-sans px-3.5 py-2.5 rounded-full border border-[#f3d3dc] focus:outline-none focus:border-[#d66880]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-sans text-[#8a4e5d] mb-1">Email Address (for Receipt) *</label>
                    <input
                      type="email"
                      required
                      placeholder="sarah@example.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full bg-white text-[#4a2831] text-xs font-sans px-3.5 py-2.5 rounded-full border border-[#f3d3dc] focus:outline-none focus:border-[#d66880]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-sans text-[#8a4e5d] mb-1">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="+1 (555) 019-2834"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      className="w-full bg-white text-[#4a2831] text-xs font-sans px-3.5 py-2.5 rounded-full border border-[#f3d3dc] focus:outline-none focus:border-[#d66880]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-sans text-[#8a4e5d] mb-1">Fulfillment Date</label>
                    <input
                      type="text"
                      disabled
                      value={deliveryDate || new Date().toISOString().split('T')[0]}
                      className="w-full bg-[#fceef1] text-[#8a4e5d] text-xs font-sans px-3.5 py-2.5 rounded-full border border-[#f2bdca] cursor-not-allowed"
                    />
                  </div>
                </div>

                {deliveryMethod === 'delivery' && (
                  <div>
                    <label className="block text-xs font-sans text-[#8a4e5d] mb-1">Delivery Address *</label>
                    <input
                      type="text"
                      required
                      placeholder="123 Orchard Road, Suite #04-12"
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                      className="w-full bg-white text-[#4a2831] text-xs font-sans px-3.5 py-2.5 rounded-full border border-[#f3d3dc] focus:outline-none focus:border-[#d66880]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-sans text-[#8a4e5d] mb-1">Baking / Handling Instructions (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Please box separately if possible."
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    className="w-full bg-white text-[#4a2831] text-xs font-sans px-3.5 py-2.5 rounded-full border border-[#f3d3dc] focus:outline-none focus:border-[#d66880]"
                  />
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-3">
                <h4 className="text-sm font-serif font-bold text-[#83384f] border-b border-[#f3d3dc] pb-2">
                  2. Payment Method
                </h4>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-3 rounded-full text-xs font-sans uppercase font-bold tracking-wider border flex flex-col items-center gap-1.5 transition ${
                      paymentMethod === 'card'
                        ? 'bg-[#d66880] border-[#d66880] text-white shadow-xs'
                        : 'bg-[#fde8ee] border-[#f2bdca] text-[#83384f] hover:bg-[#f8d7e0]'
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                    <span>Credit Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('applepay')}
                    className={`p-3 rounded-full text-xs font-sans uppercase font-bold tracking-wider border flex flex-col items-center gap-1.5 transition ${
                      paymentMethod === 'applepay'
                        ? 'bg-[#d66880] border-[#d66880] text-white shadow-xs'
                        : 'bg-[#fde8ee] border-[#f2bdca] text-[#83384f] hover:bg-[#f8d7e0]'
                    }`}
                  >
                    <ShieldCheck className="w-5 h-5" />
                    <span>Apple Pay</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('pay_at_pickup')}
                    className={`p-3 rounded-full text-xs font-sans uppercase font-bold tracking-wider border flex flex-col items-center gap-1.5 transition ${
                      paymentMethod === 'pay_at_pickup'
                        ? 'bg-[#d66880] border-[#d66880] text-white shadow-xs'
                        : 'bg-[#fde8ee] border-[#f2bdca] text-[#83384f] hover:bg-[#f8d7e0]'
                    }`}
                  >
                    <ShoppingBag className="w-5 h-5" />
                    <span>Pay at Pickup</span>
                  </button>
                </div>
              </div>

              {/* Total & Submit */}
              <div className="pt-4 border-t border-[#f3d3dc] flex items-center justify-between">
                <div>
                  <span className="text-xs font-sans text-[#8a4e5d] block">Total Due:</span>
                  <span className="text-2xl font-serif font-bold text-[#b85271]">${total.toFixed(2)}</span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-3.5 rounded-full bg-[#d66880] hover:bg-[#c2546c] text-white font-sans font-bold text-xs uppercase tracking-widest transition shadow-xs"
                >
                  {isSubmitting ? 'Deducting Stock & Placing Order...' : `Pay & Confirm Order • $${total.toFixed(2)}`}
                </button>
              </div>

            </form>
          )}

        </div>

      </div>
    </div>
  );
};
