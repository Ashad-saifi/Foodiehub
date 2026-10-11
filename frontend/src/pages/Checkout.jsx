import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FaCheckCircle, FaMoneyBillWave, FaCreditCard, FaMobileAlt, FaArrowRight, FaShieldAlt } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import { placeOrderAPI } from '../services/api';
import { formatRupees } from '../utils/money';

const Checkout = () => {
  const { cart, getTotalPrice, clearCart } = useCart();
  const { user } = useUser();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: 'Delhi',
    zipCode: '110001',
    paymentMethod: 'cod',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const subtotal = getTotalPrice();
  const deliveryFee = subtotal > 299 ? 0 : 35;
  const taxesAndCharges = Math.round(subtotal * 0.05);
  const total = subtotal + deliveryFee + taxesAndCharges;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.address.trim()) newErrors.address = 'Delivery address is required';
    if (!formData.city.trim()) newErrors.city = 'City is required';
    if (!formData.zipCode.trim()) newErrors.zipCode = 'PIN code is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setSubmitError('');

    // Get restaurant info from cart (first item)
    const firstItem = cart[0];
    const restaurantId = firstItem?.restaurantId || null;
    const restaurantName = firstItem?.restaurantName || 'Restaurant';

    const orderData = {
      customerId: user?.id || null,
      customerName: formData.name,
      customerPhone: formData.phone,
      customerAddress: `${formData.address}, ${formData.city} - ${formData.zipCode}`,
      restaurantId,
      restaurantName,
      items: cart.map(item => ({
        itemId: String(item.id),
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        category: item.category || '',
      })),
      totalAmount: total,
      paymentMethod: formData.paymentMethod === 'cod' ? 'Cash on Delivery' : formData.paymentMethod === 'upi' ? 'UPI' : 'Credit/Debit Card',
      status: 'placed',
    };

    try {
      const savedOrder = await placeOrderAPI(orderData);
      localStorage.setItem('foodiehub_latest_order_id', savedOrder._id);
      localStorage.removeItem('foodiehub_latest_order');
    } catch (err) {
      setSubmitError(err.message || 'Order could not be saved. Check your connection and try again.');
      setIsSubmitting(false);
      return;
    }

    await clearCart();
    setIsSubmitting(false);
    navigate('/order-tracking');
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <span className="text-5xl block mb-4">🛒</span>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
        <p className="text-gray-500 text-sm mb-6">Add a dish from a restaurant before checking out.</p>
        <Link to="/restaurants" className="inline-block bg-gradient-to-r from-orange-500 to-rose-500 text-white font-bold px-6 py-3 rounded-xl hover:shadow-lg transition-all">
          Browse restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Checkout</h1>
          <p className="text-gray-500 text-sm mt-1">Review your address, payment and confirm order</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Delivery & Payment Form */}
        <div className="lg:col-span-7 space-y-6">
          {submitError && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {submitError}
            </p>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Delivery Address Box */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <span>📍 Delivery Details</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={`w-full px-3.5 py-2.5 bg-gray-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 ${errors.name ? 'border-red-500' : 'border-gray-200'}`}
                    placeholder="Enter full name"
                  />
                  {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className={`w-full px-3.5 py-2.5 bg-gray-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 ${errors.phone ? 'border-red-500' : 'border-gray-200'}`}
                    placeholder="+91 98765 43210"
                  />
                  {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full px-3.5 py-2.5 bg-gray-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 ${errors.email ? 'border-red-500' : 'border-gray-200'}`}
                  placeholder="name@example.com"
                />
                {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Complete Delivery Address *
                </label>
                <textarea
                  rows="2"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  className={`w-full px-3.5 py-2.5 bg-gray-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 ${errors.address ? 'border-red-500' : 'border-gray-200'}`}
                  placeholder="House / Flat No., Street, Landmark..."
                ></textarea>
                {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">City</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                    placeholder="City"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Pincode</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                    placeholder="Pincode"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
              <h2 className="text-lg font-bold text-gray-900 flex items-center justify-between">
                <span>💳 Payment Mode</span>
                <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                  <FaShieldAlt /> 100% Safe & Secure
                </span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className={`p-4 rounded-xl border-2 cursor-pointer flex flex-col justify-between transition-all ${formData.paymentMethod === 'upi' ? 'border-orange-500 bg-orange-50/50' : 'border-gray-200 bg-white hover:border-gray-300'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <FaMobileAlt className="text-orange-500 text-lg" />
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="upi"
                      checked={formData.paymentMethod === 'upi'}
                      onChange={handleInputChange}
                      className="text-orange-600 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-900">UPI / QR</p>
                    <p className="text-[11px] text-gray-400">GPay, PhonePe, Paytm</p>
                  </div>
                </label>

                <label className={`p-4 rounded-xl border-2 cursor-pointer flex flex-col justify-between transition-all ${formData.paymentMethod === 'card' ? 'border-orange-500 bg-orange-50/50' : 'border-gray-200 bg-white hover:border-gray-300'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <FaCreditCard className="text-blue-500 text-lg" />
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={formData.paymentMethod === 'card'}
                      onChange={handleInputChange}
                      className="text-orange-600 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-900">Cards</p>
                    <p className="text-[11px] text-gray-400">Debit / Credit Cards</p>
                  </div>
                </label>

                <label className={`p-4 rounded-xl border-2 cursor-pointer flex flex-col justify-between transition-all ${formData.paymentMethod === 'cash' ? 'border-orange-500 bg-orange-50/50' : 'border-gray-200 bg-white hover:border-gray-300'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <FaMoneyBillWave className="text-emerald-500 text-lg" />
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cash"
                      checked={formData.paymentMethod === 'cash'}
                      onChange={handleInputChange}
                      className="text-orange-600 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-900">Cash on Delivery</p>
                    <p className="text-[11px] text-gray-400">Pay on delivery</p>
                  </div>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 hover:from-orange-600 hover:to-rose-600 text-white font-extrabold py-4 px-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-3 text-base disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Confirming Order...' : `Pay & Place Order · ${formatRupees(total)}`}</span>
              <FaArrowRight className="text-sm" />
            </button>
          </form>
        </div>

        {/* Order Summary Side Card */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sticky top-24 space-y-4">
            <h2 className="text-lg font-bold text-gray-900 pb-2 border-b border-gray-100">Order Summary</h2>

            <div className="max-h-60 overflow-y-auto space-y-3 pr-1">
              {cart.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-10 h-10 object-cover rounded-lg"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100';
                      }}
                    />
                    <div>
                      <p className="name-display font-bold text-gray-900 text-xs line-clamp-1">{item.name}</p>
                      <p className="text-[11px] text-gray-400">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-bold text-gray-900 text-xs">{formatRupees(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-gray-100 space-y-2 text-xs">
              <div className="flex justify-between text-gray-500 font-medium">
                <span>Subtotal</span>
                <span>{formatRupees(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-500 font-medium">
                <span>Delivery Fee</span>
                <span>{deliveryFee === 0 ? <span className="text-emerald-600 font-bold">FREE</span> : formatRupees(deliveryFee)}</span>
              </div>
              <div className="flex justify-between text-gray-500 font-medium">
                <span>Taxes & GST (5%)</span>
                <span>{formatRupees(taxesAndCharges)}</span>
              </div>
              <div className="pt-2 border-t border-gray-100 flex justify-between items-baseline">
                <span className="text-sm font-bold text-gray-900">Grand Total</span>
                <span className="text-xl font-black text-gray-900">{formatRupees(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;