import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaCheckCircle, FaMotorcycle, FaUtensils, FaMapMarkerAlt, FaArrowLeft } from 'react-icons/fa';
import { io } from 'socket.io-client';
import { getOrderAPI } from '../services/api';
import { formatRupees } from '../utils/money';

const OrderTracking = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [order, setOrder] = useState(null);
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const updateOrder = (updatedOrder) => {
    setOrder(previous => ({ ...previous, ...updatedOrder }));
    const statusSteps = { placed: 0, confirmed: 1, preparing: 2, out_for_delivery: 3, delivered: 3, cancelled: 0 };
    setCurrentStep(statusSteps[updatedOrder.status] ?? 0);
  };

  useEffect(() => {
    const orderId = localStorage.getItem('foodiehub_latest_order_id');
    if (!orderId) return;
    getOrderAPI(orderId)
      .then(savedOrder => updateOrder({ ...savedOrder, orderId: savedOrder._id, backendOrderId: savedOrder._id }))
      .catch(error => console.error('MongoDB order load failed:', error.message));
  }, []);

  useEffect(() => {
    if (!order?.backendOrderId) return;
    const socket = io('http://localhost:5000', {
      auth: { token: localStorage.getItem('foodiehub_token') },
    });
    socket.emit('join_order', order.backendOrderId);
    socket.on('order_status_updated', updateOrder);
    return () => socket.disconnect();
  }, [order?.backendOrderId]);

  const estimatedDeliveryAt = order?.estimatedDeliveryAt
    ? new Date(order.estimatedDeliveryAt)
    : order?.createdAt
      ? new Date(new Date(order.createdAt).getTime() + 30 * 60_000)
      : null;
  const remainingSeconds = estimatedDeliveryAt
    ? Math.ceil((estimatedDeliveryAt.getTime() - currentTime) / 1000)
    : null;
  const deliveryCountdown = remainingSeconds === null
    ? 'Calculating...'
    : remainingSeconds > 0
      ? `${Math.floor(remainingSeconds / 60)}m ${String(remainingSeconds % 60).padStart(2, '0')}s`
      : `Delayed by ${Math.max(1, Math.ceil(Math.abs(remainingSeconds) / 60))}m`;
  const expectedDeliveryTime = estimatedDeliveryAt && !Number.isNaN(estimatedDeliveryAt.getTime())
    ? estimatedDeliveryAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : null;

  const steps = [
    {
      id: 1,
      title: 'Order Received',
      description: 'Restaurant has received your order',
      icon: FaCheckCircle,
      time: order?.placedAt || 'Just now',
    },
    {
      id: 2,
      title: 'Cooking in Kitchen',
      description: 'Chef is preparing your fresh meal',
      icon: FaUtensils,
    },
    {
      id: 3,
      title: 'Out for Delivery',
      description: 'Rider is on the way with your hot food',
      icon: FaMotorcycle,
    },
    {
      id: 4,
      title: 'Delivered',
      description: 'Delivered at your doorstep. Enjoy!',
      icon: FaCheckCircle,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">
              Live Order Status
            </span>
          </div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mt-1">
            Order #{order?.orderId || 'N/A'}
          </h1>
          <p className="text-gray-500 text-sm">Placed on {order?.date || 'Date unavailable'} at {order?.placedAt || 'Time unavailable'}</p>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-rose-500 text-white p-4 rounded-2xl shadow-md text-center sm:text-right shrink-0">
          <p className="text-xs font-semibold text-orange-100 uppercase tracking-wider">Current Status</p>
          <p className="text-2xl font-black capitalize">{order?.status?.replaceAll('_', ' ') || 'Waiting'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Tracking Steps */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-emerald-50 rounded-2xl border border-emerald-100 p-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase text-emerald-800">Estimated delivery</p>
              <p className="text-sm text-emerald-700 mt-1">
                {order?.status === 'delivered'
                  ? 'Delivered'
                  : order?.status === 'cancelled'
                    ? 'Order cancelled'
                    : `Arriving by ${expectedDeliveryTime || 'calculating...'}`}
              </p>
            </div>
            <p className="text-xl font-extrabold text-emerald-900 tabular-nums" aria-live="polite">
              {order?.status === 'delivered' || order?.status === 'cancelled' ? 'Completed' : deliveryCountdown}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
            <h2 className="text-lg font-bold text-gray-900 pb-2 border-b border-gray-100">
              Delivery Progress
            </h2>

            <div className="relative pl-6 space-y-8 before:absolute before:left-3 before:top-3 before:bottom-3 before:w-0.5 before:bg-gray-200">
              {steps.map((step, index) => {
                const Icon = step.icon;
                const isCompleted = index <= currentStep;
                const isCurrent = index === currentStep;

                return (
                  <div key={step.id} className="relative flex items-start gap-4 group">
                    <div
                      className={`absolute -left-6 top-0 w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                        isCompleted
                          ? 'bg-emerald-500 text-white ring-4 ring-emerald-100'
                          : isCurrent
                          ? 'bg-orange-500 text-white ring-4 ring-orange-100 animate-pulse'
                          : 'bg-gray-200 text-gray-400'
                      }`}
                    >
                      <Icon className="text-[10px]" />
                    </div>

                    <div className="flex-1 -mt-1">
                      <div className="flex items-center justify-between">
                        <p className={`text-sm font-bold ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                          {step.title}
                        </p>
                        <span className="text-[11px] font-semibold text-gray-400">
                          {index === 0
                            ? order?.createdAt ? new Date(order.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : 'Pending'
                            : index <= currentStep && order?.updatedAt
                              ? new Date(order.updatedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
                              : 'Pending'}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">{step.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery Rider Card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-500 text-white flex items-center justify-center text-xl shadow-md">
                <FaMotorcycle />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-gray-900">{order?.restaurantName || 'Restaurant'}</h3>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{order?.restaurantName || 'Restaurant'}</p>
                <p className="text-[11px] text-emerald-600 font-semibold mt-1">Order status: {order?.status || 'placed'}</p>
              </div>
            </div>

            <span className="text-xs font-semibold capitalize text-emerald-700">
              {order?.status?.replaceAll('_', ' ') || 'Order received'}
            </span>
          </div>
        </div>

        {/* Order Details & Summary Card */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-900 pb-2 border-b border-gray-100">Order Summary</h2>

            {order?.items && order.items.length > 0 ? (
              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-orange-600">{item.quantity}x</span>
                      <span className="name-display font-semibold text-gray-800 line-clamp-1">{item.name}</span>
                    </div>
                    <span className="font-bold text-gray-900">{formatRupees(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400">Order items details recorded.</p>
            )}

            <div className="pt-3 border-t border-gray-100 space-y-2 text-xs">
              <div className="flex items-start gap-2 text-gray-600">
                <FaMapMarkerAlt className="text-orange-500 mt-0.5 shrink-0" />
                <span className="line-clamp-2">
                  {order?.customer?.address || order?.customerAddress || 'Delivery address unavailable'}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-100 font-extrabold text-sm text-gray-900">
                <span>Paid via {order?.customer?.paymentMethod?.toUpperCase() || 'UPI'}</span>
                <span className="text-base text-orange-600">{formatRupees(order?.totalAmount || 428)}</span>
              </div>
            </div>

            <div className="pt-3">
              <Link
                to="/"
                className="w-full inline-flex items-center justify-center gap-2 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl transition-colors"
              >
                <FaArrowLeft className="text-[10px]" />
                <span>Return to Home</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;