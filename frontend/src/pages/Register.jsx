import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaEye, FaEyeSlash, FaUser, FaStore, FaArrowRight, FaExclamationCircle, FaMapMarkerAlt, FaUtensils, FaClock } from 'react-icons/fa';
import { useUser } from '../context/UserContext';
import { registerUserAPI, registerRestaurantOwnerAPI } from '../services/api';
import { formatPriceRange } from '../utils/money';

const Register = () => {
  const [accountType, setAccountType] = useState('customer'); // 'customer' or 'restaurant_owner'
  const [step, setStep] = useState(1); // For restaurant owner: step 1 = owner details, step 2 = restaurant details
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const { login } = useUser();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    // Owner / Customer
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
    // Restaurant (only for owner)
    restaurantName: '',
    restaurantAddress: '',
    city: '',
    pincode: '',
    cuisine: '',
    description: '',
    servingArea: '',
    speciality: '',
    priceRange: '₹₹',
    openingTime: '10:00 AM',
    closingTime: '11:00 PM',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    if (apiError) setApiError('');
  };

  const validateStep1 = () => {
    const e = {};
    if (!formData.name.trim()) e.name = 'Name is required';
    if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email)) e.email = 'Enter a valid email address';
    if (formData.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword) e.confirmPassword = 'Passwords do not match';
    if (!formData.phone.trim()) e.phone = 'Phone number is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep2 = () => {
    const e = {};
    if (!formData.restaurantName.trim()) e.restaurantName = 'Restaurant name is required';
    if (!formData.restaurantAddress.trim()) e.restaurantAddress = 'Restaurant address is required';
    if (!formData.city.trim()) e.city = 'City is required';
    if (!formData.cuisine.trim()) e.cuisine = 'Cuisine type is required';
    if (!formData.description.trim()) e.description = 'Restaurant description is required';
    if (!formData.servingArea.trim()) e.servingArea = 'Delivery area is required';
    if (!formData.speciality.trim()) e.speciality = 'Speciality dishes are required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleCustomerSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep1()) return;
    setIsLoading(true);
    setApiError('');

    try {
      const data = await registerUserAPI({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        address: formData.address,
      });
      login({ ...data.user, token: data.token });
      navigate('/panel');
    } catch (err) {
      setApiError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOwnerSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep2()) return;
    setIsLoading(true);
    setApiError('');

    try {
      const data = await registerRestaurantOwnerAPI({
        ownerName: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        restaurantName: formData.restaurantName,
        address: formData.restaurantAddress,
        city: formData.city,
        pincode: formData.pincode,
        cuisine: formData.cuisine,
        description: formData.description,
        servingArea: formData.servingArea,
        speciality: formData.speciality,
        priceRange: formData.priceRange,
        openingTime: formData.openingTime,
        closingTime: formData.closingTime,
      });
      login({ ...data.user, token: data.token });
      navigate('/panel');
    } catch (err) {
      setApiError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full px-3.5 py-2.5 bg-gray-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 ${errors[field] ? 'border-red-400' : 'border-gray-200'}`;

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-4">
      <div className="max-w-lg w-full space-y-6">

        {/* Header */}
        <div className="text-center">
          <div className="mx-auto h-16 w-16 flex items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-lg text-3xl">🍽️</div>
          <h2 className="mt-4 text-3xl font-extrabold text-gray-900">Create your account</h2>
          <p className="mt-1 text-sm text-gray-500">Join FoodieHub as a customer or restaurant owner.</p>
        </div>

        {/* Account Type Selection */}
        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-gray-500 uppercase mb-3 text-center">Choose an account type</p>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => { setAccountType('customer'); setStep(1); setErrors({}); setApiError(''); }}
              className={`flex flex-col items-center p-4 rounded-xl border-2 transition-all ${accountType === 'customer' ? 'border-orange-500 bg-orange-50' : 'border-gray-200 hover:border-orange-200'}`}>
              <FaUser className={`text-2xl mb-1 ${accountType === 'customer' ? 'text-orange-500' : 'text-gray-400'}`} />
              <span className={`text-sm font-bold ${accountType === 'customer' ? 'text-orange-700' : 'text-gray-600'}`}>Customer</span>
              <span className="text-xs text-gray-400 mt-0.5">Order food</span>
            </button>
            <button type="button" onClick={() => { setAccountType('restaurant_owner'); setStep(1); setErrors({}); setApiError(''); }}
              className={`flex flex-col items-center p-4 rounded-xl border-2 transition-all ${accountType === 'restaurant_owner' ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-emerald-200'}`}>
              <FaStore className={`text-2xl mb-1 ${accountType === 'restaurant_owner' ? 'text-emerald-500' : 'text-gray-400'}`} />
              <span className={`text-sm font-bold ${accountType === 'restaurant_owner' ? 'text-emerald-700' : 'text-gray-600'}`}>Restaurant Owner</span>
              <span className="text-xs text-gray-400 mt-0.5">List your restaurant</span>
            </button>
          </div>
        </div>

        {/* Step Progress (for restaurant owner) */}
        {accountType === 'restaurant_owner' && (
          <div className="flex items-center gap-2">
            <div className={`flex-1 h-1.5 rounded-full ${step >= 1 ? 'bg-orange-500' : 'bg-gray-200'}`}></div>
            <div className={`flex-1 h-1.5 rounded-full ${step >= 2 ? 'bg-orange-500' : 'bg-gray-200'}`}></div>
            <span className="text-xs text-gray-500 font-medium">{step}/2</span>
          </div>
        )}

        {/* Form */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          {apiError && (
            <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-700 text-sm">
              <FaExclamationCircle className="text-red-500 flex-shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          {/* Step 1: Personal Details */}
          {step === 1 && (
            <form onSubmit={accountType === 'customer' ? handleCustomerSubmit : (e) => { e.preventDefault(); if (validateStep1()) setStep(2); }}
              className="space-y-4">
              <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wide">
                {accountType === 'restaurant_owner' ? '👤 Owner details' : '👤 Your details'}
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Full name</label>
                  <input name="name" type="text" value={formData.name} onChange={handleChange}
                    className={inputClass('name')} placeholder="For example: Rahul Sharma" />
                  {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Email</label>
                  <input name="email" type="email" value={formData.email} onChange={handleChange}
                    className={inputClass('email')} placeholder="name@example.com" />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Password</label>
                  <div className="relative">
                    <input name="password" type={showPassword ? 'text' : 'password'} value={formData.password} onChange={handleChange}
                      className={inputClass('password')} placeholder="••••••••" />
                    <button type="button" className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400"
                      onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                  {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Confirm Password</label>
                  <input name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange}
                    className={inputClass('confirmPassword')} placeholder="••••••••" />
                  {errors.confirmPassword && <p className="mt-1 text-xs text-red-600">{errors.confirmPassword}</p>}
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Phone Number</label>
                  <input name="phone" type="tel" value={formData.phone} onChange={handleChange}
                    className={inputClass('phone')} placeholder="+91 98765 43210" />
                  {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
                </div>

                {accountType === 'customer' && (
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Home address (optional)</label>
                    <input name="address" type="text" value={formData.address} onChange={handleChange}
                      className={inputClass('address')} placeholder="For example: Sector 15, Noida, UP - 201301" />
                  </div>
                )}
              </div>

              <button type="submit" disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl text-white font-bold bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 shadow-md transition-all flex items-center justify-center gap-2">
                {isLoading ? 'Creating account...' : (accountType === 'restaurant_owner' ? 'Continue →' : 'Create account')}
                {!isLoading && <FaArrowRight className="text-xs" />}
              </button>
            </form>
          )}

          {/* Step 2: Restaurant Details (only for owner) */}
          {step === 2 && accountType === 'restaurant_owner' && (
            <form onSubmit={handleOwnerSubmit} className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <button type="button" onClick={() => setStep(1)}
                  className="text-xs text-orange-600 hover:underline font-bold">← Back</button>
                <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wide">
                  🍛 Restaurant details
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    <FaStore className="inline mr-1 text-orange-500" />Restaurant name *
                  </label>
                  <input name="restaurantName" type="text" value={formData.restaurantName} onChange={handleChange}
                    className={inputClass('restaurantName')} placeholder="For example: Sharma Ji's Dhaba" />
                  {errors.restaurantName && <p className="mt-1 text-xs text-red-600">{errors.restaurantName}</p>}
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    <FaMapMarkerAlt className="inline mr-1 text-orange-500" />Restaurant address *
                  </label>
                  <input name="restaurantAddress" type="text" value={formData.restaurantAddress} onChange={handleChange}
                    className={inputClass('restaurantAddress')} placeholder="For example: Shop 12, Chandni Chowk, Delhi" />
                  {errors.restaurantAddress && <p className="mt-1 text-xs text-red-600">{errors.restaurantAddress}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">City *</label>
                  <input name="city" type="text" value={formData.city} onChange={handleChange}
                    className={inputClass('city')} placeholder="For example: Delhi" />
                  {errors.city && <p className="mt-1 text-xs text-red-600">{errors.city}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">PIN Code</label>
                  <input name="pincode" type="text" value={formData.pincode} onChange={handleChange}
                    className={inputClass('pincode')} placeholder="110001" />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    <FaUtensils className="inline mr-1 text-orange-500" />Cuisine Type *
                  </label>
                  <input name="cuisine" type="text" value={formData.cuisine} onChange={handleChange}
                    className={inputClass('cuisine')} placeholder="For example: North Indian, South Indian, Mughlai" />
                  {errors.cuisine && <p className="mt-1 text-xs text-red-600">{errors.cuisine}</p>}
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">About your restaurant *</label>
                  <textarea name="description" value={formData.description} onChange={handleChange} rows={2}
                    className={`${inputClass('description')} resize-none`}
                    placeholder="Describe what you serve and what makes your restaurant special." />
                  {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description}</p>}
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Delivery areas *</label>
                  <input name="servingArea" type="text" value={formData.servingArea} onChange={handleChange}
                    className={inputClass('servingArea')} placeholder="For example: Karol Bagh, Connaught Place, Paharganj" />
                  {errors.servingArea && <p className="mt-1 text-xs text-red-600">{errors.servingArea}</p>}
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Speciality Dishes *</label>
                  <input name="speciality" type="text" value={formData.speciality} onChange={handleChange}
                    className={inputClass('speciality')} placeholder="For example: Dal Makhani, Butter Chicken, Tandoori Roti" />
                  {errors.speciality && <p className="mt-1 text-xs text-red-600">{errors.speciality}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Price Range</label>
                  <select name="priceRange" value={formData.priceRange} onChange={handleChange}
                    className={inputClass('priceRange')}>
                    <option value="₹">{formatPriceRange('₹')} (under Rs. 200)</option>
                    <option value="₹₹">{formatPriceRange('₹₹')} (Rs. 200–500)</option>
                    <option value="₹₹₹">{formatPriceRange('₹₹₹')} (over Rs. 500)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    <FaClock className="inline mr-1 text-orange-500" />Opening hours
                  </label>
                  <div className="flex gap-1 items-center">
                    <input name="openingTime" type="text" value={formData.openingTime} onChange={handleChange}
                      className={`${inputClass('openingTime')} text-xs`} placeholder="10:00 AM" />
                    <span className="text-gray-400 text-xs">-</span>
                    <input name="closingTime" type="text" value={formData.closingTime} onChange={handleChange}
                      className={`${inputClass('closingTime')} text-xs`} placeholder="11:00 PM" />
                  </div>
                </div>
              </div>

              <button type="submit" disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl text-white font-bold bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 shadow-md transition-all flex items-center justify-center gap-2">
                {isLoading ? 'Registering restaurant...' : '🍛 Register restaurant'}
                {!isLoading && <FaArrowRight className="text-xs" />}
              </button>
            </form>
          )}

          <div className="mt-4 text-center text-xs text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-orange-600 hover:text-orange-700 underline">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;