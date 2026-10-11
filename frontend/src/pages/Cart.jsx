import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaPlus, FaMinus, FaTrash, FaShoppingCart, FaTag, FaArrowRight, FaUtensils, FaMotorcycle, FaCheckCircle } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import EmptyState from '../components/EmptyState';
import { formatRupees } from '../utils/money';

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, getTotalPrice, clearCart } = useCart();
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');

  const subtotal = getTotalPrice();
  const deliveryFee = subtotal > 299 ? 0 : 35;
  const taxesAndCharges = Math.round(subtotal * 0.05); // 5% GST

  let discount = 0;
  if (appliedCoupon === 'FIRST50') {
    discount = Math.min(Math.round(subtotal * 0.5), 150);
  } else if (appliedCoupon === 'FOODIE20') {
    discount = Math.min(Math.round(subtotal * 0.2), 100);
  }

  const grandTotal = Math.max(0, subtotal - discount + deliveryFee + taxesAndCharges);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    setCouponError('');
    const code = couponCode.trim().toUpperCase();
    if (code === 'FIRST50' || code === 'FOODIE20') {
      setAppliedCoupon(code);
      setCouponCode('');
    } else {
      setCouponError('Invalid coupon code. Try FIRST50 or FOODIE20');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="bg-white rounded-2xl p-10 border border-gray-100 shadow-sm max-w-lg mx-auto">
          <div className="w-20 h-20 bg-orange-50 rounded-xl flex items-center justify-center mx-auto mb-6">
            <FaShoppingCart className="text-3xl text-orange-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Food Cart is Empty</h2>
          <p className="text-gray-500 text-sm mb-8 leading-relaxed">
            Looks like you haven't added anything to your cart yet. Explore local kitchens and select your meals.
          </p>
          <Link
            to="/restaurants"
            className="inline-flex items-center gap-2 bg-emerald-800 text-white font-semibold px-6 py-3 rounded-lg hover:bg-emerald-900 transition-colors text-sm shadow-sm"
          >
            <FaUtensils className="text-xs" />
            <span>Browse Restaurants</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Your Food Basket</h1>
          <p className="text-gray-500 text-sm mt-1">{cart.length} unique dish{cart.length > 1 ? 'es' : ''} in your order</p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-3.5 py-2 rounded-xl transition-colors"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Items List */}
        <div className="lg:col-span-7 space-y-4">
          {cart.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4.5 flex items-center gap-4 hover:shadow-md transition-shadow"
            >
              <img
                src={item.image}
                alt={item.name}
                className="w-20 h-20 object-cover rounded-xl shrink-0"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200';
                }}
              />

              <div className="flex-1 min-w-0">
                <h3 className="name-display text-base font-bold text-gray-900 truncate">{item.name}</h3>
                <p className="text-xs font-semibold text-gray-400 mt-0.5">{formatRupees(item.price)} each</p>
                <p className="text-sm font-extrabold text-orange-600 mt-1">{formatRupees(item.price * item.quantity)}</p>
              </div>

              {/* Quantity Controls */}
              <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-xl p-1 shrink-0">
                <button
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  className="w-7 h-7 rounded-lg bg-white text-orange-600 hover:bg-orange-600 hover:text-white flex items-center justify-center shadow-xs transition-colors"
                  aria-label="Decrease quantity"
                >
                  <FaMinus className="text-[10px]" />
                </button>
                <span className="w-5 text-center font-bold text-sm text-orange-600">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="w-7 h-7 rounded-lg bg-orange-500 text-white hover:bg-orange-600 flex items-center justify-center shadow-xs transition-colors"
                  aria-label="Increase quantity"
                >
                  <FaPlus className="text-[10px]" />
                </button>
              </div>

              <button
                onClick={() => removeFromCart(item.id)}
                className="p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                title="Remove item"
              >
                <FaTrash className="text-sm" />
              </button>
            </div>
          ))}

          <div className="pt-2 flex justify-between items-center text-sm">
            <Link
              to="/restaurants"
              className="inline-flex items-center gap-1.5 font-bold text-orange-600 hover:text-orange-700"
            >
              <span>+ Add more items from restaurants</span>
            </Link>
          </div>
        </div>

        {/* Bill Summary & Promo */}
        <div className="lg:col-span-5 space-y-5 sticky top-24">
          {/* Promo Code Box */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3">
              <FaTag className="text-orange-500" />
              <span>Apply Promo Coupon</span>
            </div>

            {appliedCoupon ? (
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs font-bold">
                <div className="flex items-center gap-2">
                  <FaCheckCircle className="text-emerald-600 text-sm" />
                  <span>Coupon '{appliedCoupon}' Applied (-{formatRupees(discount)})</span>
                </div>
                <button
                  onClick={() => setAppliedCoupon(null)}
                  className="text-rose-600 hover:underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter FIRST50 or FOODIE20"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800 uppercase focus:outline-none focus:bg-white focus:border-orange-500"
                />
                <button
                  type="submit"
                  className="bg-gray-900 hover:bg-orange-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-colors"
                >
                  Apply
                </button>
              </form>
            )}
            {couponError && <p className="text-xs text-rose-500 font-medium mt-1.5">{couponError}</p>}
          </div>

          {/* Bill Breakdown */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-900 pb-2 border-b border-gray-100">Bill Details</h2>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Item Total</span>
                <span className="font-semibold text-gray-900">{formatRupees(subtotal)}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Coupon Discount</span>
                  <span>-{formatRupees(discount)}</span>
                </div>
              )}

              <div className="flex justify-between text-gray-600">
                <div className="flex items-center gap-1">
                  <FaMotorcycle className="text-gray-400" />
                  <span>Delivery Fee</span>
                  {subtotal > 299 && <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.2 rounded font-bold">FREE</span>}
                </div>
                <span className="font-semibold text-gray-900">
                  {deliveryFee === 0 ? <span className="text-emerald-600">{formatRupees(0)}</span> : formatRupees(deliveryFee)}
                </span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>GST & Restaurant Charges (5%)</span>
                <span className="font-semibold text-gray-900">{formatRupees(taxesAndCharges)}</span>
              </div>

              <div className="pt-3 border-t border-gray-100 flex justify-between items-baseline">
                <div>
                  <p className="text-base font-extrabold text-gray-900">To Pay</p>
                  <p className="text-[11px] text-gray-400 font-medium">Inclusive of all taxes</p>
                </div>
                <span className="text-2xl font-black text-gray-900">{formatRupees(grandTotal)}</span>
              </div>
            </div>

            <Link
              to="/checkout"
              className="w-full mt-4 bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white font-bold py-3.5 px-6 rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-center"
            >
              <span>Proceed to Checkout</span>
              <FaArrowRight className="text-xs" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;