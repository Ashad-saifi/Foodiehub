import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaEye, FaEyeSlash, FaArrowRight, FaExclamationCircle } from 'react-icons/fa';
import { useUser } from '../context/UserContext';
import { loginUserAPI } from '../services/api';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const { login } = useUser();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectMsg = location.state?.message;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    if (apiError) setApiError('');
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Enter a valid email address';
    if (!formData.password.trim()) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    setApiError('');

    try {
      const data = await loginUserAPI(formData.email, formData.password);
      login({
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        phone: data.user.phone || '',
        address: data.user.address || '',
        role: data.user.role || 'customer',
        restaurantId: data.user.restaurantId || null,
        restaurantName: data.user.restaurantName || null,
        token: data.token,
      });
      const from = location.state?.from?.pathname || '/panel';
      navigate(from);
    } catch (err) {
      setApiError(err.message || 'Sign-in failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6">

        {/* Redirect message */}
        {redirectMsg && (
          <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-xl px-4 py-3 text-orange-800 text-sm">
            <FaExclamationCircle className="text-orange-500 flex-shrink-0" />
            <span>{redirectMsg}</span>
          </div>
        )}

        <div className="auth-intro text-center">
          <div className="mx-auto h-16 w-16 flex items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-lg text-3xl">
            🍽️
          </div>
          <h2 className="mt-4 text-3xl font-extrabold text-gray-900 tracking-tight">
            Welcome to FoodieHub
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Sign in to place orders and manage your account.
          </p>
        </div>

        <div className="auth-divider">
          <span className="auth-divider__line" />
          <span className="auth-divider__label">Sign in with email</span>
          <span className="auth-divider__line" />
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          {apiError && (
            <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-700 text-sm">
              <FaExclamationCircle className="text-red-500 flex-shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-gray-700 uppercase mb-1">Email Address</label>
              <input
                id="email" name="email" type="email" autoComplete="email"
                value={formData.email} onChange={handleInputChange}
                className={`w-full px-3.5 py-2.5 bg-gray-50 border rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 ${errors.email ? 'border-red-500' : 'border-gray-200'}`}
                placeholder="name@example.com"
              />
              {errors.email && <p className="mt-1 text-xs text-red-600 font-medium">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-bold text-gray-700 uppercase mb-1">Password</label>
              <div className="relative">
                <input
                  id="password" name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={formData.password} onChange={handleInputChange}
                  className={`w-full px-3.5 py-2.5 bg-gray-50 border rounded-xl text-sm pr-10 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 ${errors.password ? 'border-red-500' : 'border-gray-200'}`}
                  placeholder="••••••••"
                />
                <button type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <FaEyeSlash className="text-sm" /> : <FaEye className="text-sm" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-600 font-medium">{errors.password}</p>}
            </div>

            <button type="submit" disabled={isLoading}
              className="w-full mt-2 py-3 px-4 rounded-xl text-white font-bold bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2">
              <span>{isLoading ? 'Signing in...' : 'Sign in'}</span>
              <FaArrowRight className="text-xs" />
            </button>
          </form>

          <div className="mt-4 text-center text-xs text-gray-500">
            New to FoodieHub?{' '}
            <Link to="/register" className="font-bold text-orange-600 hover:text-orange-700 underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;