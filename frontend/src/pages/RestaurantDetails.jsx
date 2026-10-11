import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { FaStar, FaClock, FaMapMarkerAlt, FaPhone, FaUtensils, FaWifi, FaBell } from 'react-icons/fa';
import FoodItemCard from '../components/FoodItemCard';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { fetchRestaurantDetails, getRestaurantOrdersAPI } from '../services/api';
import { useUser } from '../context/UserContext';
import { formatPriceRange, formatRupees } from '../utils/money';

const RestaurantDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn, userRole, user, restaurantId } = useUser();

  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [partySize, setPartySize] = useState(2);
  const [reservationDate, setReservationDate] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [reservationTime, setReservationTime] = useState('19:30');
  const [bookingError, setBookingError] = useState('');
  const [bookingMessage, setBookingMessage] = useState('');

  // Live orders state (for restaurant owner view)
  const [liveOrders, setLiveOrders] = useState([]);
  const [showLiveOrders, setShowLiveOrders] = useState(false);
  const [newOrderAlert, setNewOrderAlert] = useState(false);

  // Is this the owner of this restaurant?
  const isOwner = userRole === 'restaurant_owner' &&
    (String(restaurantId) === String(id) || String(user?.restaurantId) === String(id));

  const loadRestaurant = useCallback(async () => {
    try {
      const data = await fetchRestaurantDetails(id);
      setRestaurant(data);
    } catch (error) {
      console.error('Error loading restaurant:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadLiveOrders = useCallback(async () => {
    if (!isOwner) return;
    try {
      const orders = await getRestaurantOrdersAPI(id);
      setLiveOrders(orders);
    } catch {
      // Offline - use empty
    }
  }, [id, isOwner]);

  useEffect(() => {
    loadRestaurant();
  }, [loadRestaurant]);

  useEffect(() => {
    if (!isOwner) return;
    loadLiveOrders();

    const interval = setInterval(loadLiveOrders, 10000);

    return () => clearInterval(interval);
  }, [isOwner, loadLiveOrders]);

  // Socket.IO for real-time (if available)
  useEffect(() => {
    if (!isOwner) return;
    const socket = io('http://localhost:5000', {
      auth: { token: localStorage.getItem('foodiehub_token') },
    });
    socket.emit('join_restaurant', id);
    socket.on('new_order', (order) => {
      setLiveOrders(prev => [order, ...prev]);
      setNewOrderAlert(true);
      setTimeout(() => setNewOrderAlert(false), 5000);
    });
    socket.on('restaurant_updated', (updated) => {
      if (String(updated._id) === String(id)) {
        setRestaurant(prev => ({ ...prev, ...updated }));
      }
    });
    socket.on('menu_updated', ({ restaurantId: rid }) => {
      if (String(rid) === String(id)) loadRestaurant();
    });
    return () => socket.disconnect();
  }, [isOwner, id, loadRestaurant]);

  const getStatusColor = (status) => {
    const colors = {
      placed: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      confirmed: 'bg-blue-100 text-blue-700 border-blue-200',
      preparing: 'bg-orange-100 text-orange-800 border-orange-200',
      out_for_delivery: 'bg-rose-100 text-rose-800 border-rose-200',
      delivered: 'bg-green-100 text-green-700 border-green-200',
      cancelled: 'bg-red-100 text-red-700 border-red-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const getStatusLabel = (status) => {
    const labels = {
      placed: 'Order received',
      confirmed: 'Order confirmed',
      preparing: 'Preparing your order',
      out_for_delivery: 'Out for delivery',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    };
    return labels[status] || status;
  };

  const getBookedGuestsForRestaurant = useCallback(() => {
    if (!id) return 0;

    try {
      const stored = JSON.parse(localStorage.getItem(`foodiehub_table_bookings_${id}`) || '[]');
      return Array.isArray(stored)
        ? stored.reduce((total, booking) => total + (Number(booking.guests) || 0), 0)
        : 0;
    } catch {
      return 0;
    }
  }, [id]);

  const restaurantCapacity = Number(restaurant?.capacity) || 20;
  const bookedGuests = getBookedGuestsForRestaurant();
  const remainingCapacity = Math.max(restaurantCapacity - bookedGuests, 0);

  const handleTableBooking = (event) => {
    event.preventDefault();

    const guestCount = Number(partySize);
    if (!guestCount || guestCount < 1) {
      setBookingError('Please enter a valid number of guests.');
      setBookingMessage('');
      return;
    }

    if (guestCount > restaurantCapacity) {
      setBookingError(`This restaurant can seat up to ${restaurantCapacity} guests only. Please reduce your party size.`);
      setBookingMessage('');
      return;
    }

    const availableAfterCurrent = restaurantCapacity - bookedGuests;
    if (guestCount > availableAfterCurrent) {
      setBookingError(`Only ${availableAfterCurrent} guest seats are still available right now. Please choose a smaller group or another slot.`);
      setBookingMessage('');
      return;
    }

    const booking = {
      guests: guestCount,
      date: reservationDate,
      time: reservationTime,
      createdAt: new Date().toISOString(),
    };

    const existingBookings = JSON.parse(localStorage.getItem(`foodiehub_table_bookings_${id}`) || '[]');
    const updatedBookings = Array.isArray(existingBookings) ? [...existingBookings, booking] : [booking];

    localStorage.setItem(`foodiehub_table_bookings_${id}`, JSON.stringify(updatedBookings));
    setBookingError('');
    setBookingMessage(`Table reserved for ${guestCount} guests on ${reservationDate} at ${reservationTime}.`);
    setPartySize(Math.min(2, Math.max(1, remainingCapacity || 2)));
  };

  if (loading) return <Loader />;
  if (!restaurant) return <EmptyState title="Restaurant not found" description="This restaurant may have been removed or is temporarily unavailable." />;

  const categories = ['All', ...new Set((restaurant.menu || []).map(item => item.category))];
  const filteredMenu = selectedCategory === 'All'
    ? (restaurant.menu || [])
    : (restaurant.menu || []).filter(item => item.category === selectedCategory);

  const pendingOrders = liveOrders.filter(o => !['delivered', 'cancelled'].includes(o.status));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* New Order Alert Banner */}
      {newOrderAlert && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-orange-500 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-bounce">
          <FaBell className="text-white text-xl" />
          <span className="font-bold">New order received. Check your dashboard.</span>
        </div>
      )}

      {/* Restaurant Header */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden mb-8">
        <div className="relative h-64 md:h-80">
          <img src={restaurant.image} alt={restaurant.name} className="h-full w-full object-cover object-[center_48%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {!restaurant.isOpen && (
            <div className="absolute top-4 right-4 bg-red-500 text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-lg">
              Closed
            </div>
          )}
          {restaurant.isOpen && (
            <div className="absolute top-4 right-4 bg-emerald-500 text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-lg">
              Open now
            </div>
          )}

          {/* Restaurant name overlay */}
          <div className="absolute bottom-4 left-6 text-white">
            <h1 className="font-display text-3xl drop-shadow-lg sm:text-4xl">{restaurant.name}</h1>
            <p className="text-sm text-white/80 mt-0.5">{restaurant.cuisine}</p>
          </div>

          {/* Owner badge */}
          {isOwner && (
            <div className="absolute top-4 left-4 bg-emerald-600 text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1">
              <FaWifi className="animate-pulse" /> Live Mode
            </div>
          )}
        </div>

        <div className="p-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="flex-1">
              <p className="text-gray-600 mb-4 leading-relaxed">{restaurant.description}</p>

              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-3">
                <div className="flex items-center gap-1">
                  <FaStar className="text-yellow-400" />
                  <span className="font-bold text-gray-900">{restaurant.rating}</span>
                  <span className="text-gray-400">({restaurant.reviews?.toLocaleString('en-IN')} reviews)</span>
                </div>
                <div className="flex items-center gap-1">
                  <FaClock className="text-orange-400" />
                  <span>{restaurant.deliveryTime}</span>
                </div>
                <div className="flex items-center gap-1">
                  <FaMapMarkerAlt className="text-rose-400" />
                  <span>{restaurant.distance || '2 km'}</span>
                </div>
                <span className="font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-lg">{formatPriceRange(restaurant.priceRange)}</span>
              </div>

              {/* Restaurant Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                <div className="flex items-start gap-2 text-sm text-gray-600 bg-gray-50 rounded-xl px-3 py-2">
                  <FaUtensils className="text-amber-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="block text-xs font-bold text-gray-400 uppercase">Dine-in Capacity</span>
                    <span>{restaurantCapacity} guests</span>
                  </div>
                </div>
                {restaurant.address && (
                  <div className="flex items-start gap-2 text-sm text-gray-600 bg-gray-50 rounded-xl px-3 py-2">
                    <FaMapMarkerAlt className="text-orange-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="block text-xs font-bold text-gray-400 uppercase">Address</span>
                      <span>{restaurant.address}, {restaurant.city}</span>
                    </div>
                  </div>
                )}
                {restaurant.phone && (
                  <div className="flex items-start gap-2 text-sm text-gray-600 bg-gray-50 rounded-xl px-3 py-2">
                    <FaPhone className="text-emerald-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="block text-xs font-bold text-gray-400 uppercase">Phone</span>
                      <span>{restaurant.phone}</span>
                    </div>
                  </div>
                )}
                {restaurant.servingArea && (
                  <div className="flex items-start gap-2 text-sm text-gray-600 bg-gray-50 rounded-xl px-3 py-2">
                    <FaMapMarkerAlt className="text-blue-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="block text-xs font-bold text-gray-400 uppercase">Delivery Area</span>
                      <span>{restaurant.servingArea}</span>
                    </div>
                  </div>
                )}
                {restaurant.speciality && (
                  <div className="flex items-start gap-2 text-sm text-gray-600 bg-gray-50 rounded-xl px-3 py-2">
                    <FaUtensils className="text-rose-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="block text-xs font-bold text-gray-400 uppercase">Speciality</span>
                      <span>{restaurant.speciality}</span>
                    </div>
                  </div>
                )}
                {(restaurant.openingTime || restaurant.closingTime) && (
                  <div className="flex items-start gap-2 text-sm text-gray-600 bg-gray-50 rounded-xl px-3 py-2">
                    <FaClock className="text-purple-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="block text-xs font-bold text-gray-400 uppercase">Timing</span>
                      <span>{restaurant.openingTime} - {restaurant.closingTime}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-orange-100 shadow-md p-6 mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900">Book a Table</h2>
            <p className="text-sm text-gray-500">Reserve dine-in seating based on the restaurant’s table capacity.</p>
          </div>
          <div className="bg-orange-50 text-orange-600 px-3 py-2 rounded-xl text-sm font-bold">
            {remainingCapacity} seats left
          </div>
        </div>

        <form onSubmit={handleTableBooking} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <label className="block text-sm font-medium text-gray-700">
            Guests
            <input
              type="number"
              min="1"
              max={restaurantCapacity}
              value={partySize}
              onChange={(event) => setPartySize(Number(event.target.value) || 1)}
              className="mt-1 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100"
            />
          </label>

          <label className="block text-sm font-medium text-gray-700">
            Date
            <input
              type="date"
              value={reservationDate}
              onChange={(event) => setReservationDate(event.target.value)}
              className="mt-1 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100"
            />
          </label>

          <label className="block text-sm font-medium text-gray-700">
            Time
            <input
              type="time"
              value={reservationTime}
              onChange={(event) => setReservationTime(event.target.value)}
              className="mt-1 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100"
            />
          </label>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-4 py-2.5 text-sm font-bold text-white shadow-md hover:shadow-lg"
            >
              Reserve Table
            </button>
          </div>
        </form>

        {bookingError && <p className="mt-4 text-sm font-medium text-red-600">{bookingError}</p>}
        {bookingMessage && <p className="mt-4 text-sm font-medium text-emerald-600">{bookingMessage}</p>}
      </div>

      {/* LIVE ORDERS PANEL - Only for Restaurant Owner */}
      {isOwner && (
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-2xl shadow-md mb-8 overflow-hidden">
          <div
            className="flex items-center justify-between p-5 cursor-pointer"
            onClick={() => setShowLiveOrders(!showLiveOrders)}
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <FaBell className="text-emerald-600 text-xl" />
                {pendingOrders.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-xs font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {pendingOrders.length}
                  </span>
                )}
              </div>
              <div>
                <h2 className="font-extrabold text-emerald-800 text-base">🔴 Live Orders Dashboard</h2>
                <p className="text-xs text-emerald-600">
                  {liveOrders.length === 0
                    ? 'No orders yet'
                    : `${pendingOrders.length} pending | ${liveOrders.length} total orders`
                  }
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-100 px-2 py-1 rounded-full">
                <FaWifi className="animate-pulse" />
                <span>Live</span>
              </div>
              <span className="text-emerald-600 font-bold">{showLiveOrders ? '▲' : '▼'}</span>
            </div>
          </div>

          {showLiveOrders && (
            <div className="px-5 pb-5 space-y-3">
              {liveOrders.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <span className="text-4xl block mb-2">🍽️</span>
                  <p className="font-medium">No orders yet</p>
                  <p className="text-xs text-gray-400">New orders will appear here as they arrive.</p>
                </div>
              ) : (
                liveOrders.map(order => (
                  <div key={order._id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-bold text-gray-900 text-sm">👤 {order.customerName}</p>
                        {order.customerPhone && (
                          <p className="text-xs text-gray-500">📱 {order.customerPhone}</p>
                        )}
                        <p className="text-xs text-gray-500">📍 {order.customerAddress}</p>
                      </div>
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${getStatusColor(order.status)}`}>
                        {getStatusLabel(order.status)}
                      </span>
                    </div>

                    {/* Order items */}
                    <div className="space-y-1 mb-3">
                      {(order.items || []).map((item, i) => (
                        <div key={i} className="flex justify-between text-xs text-gray-700">
                          <span className="name-display">{item.name} × {item.quantity}</span>
                          <span className="font-semibold">{formatRupees(item.price * item.quantity)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between border-t pt-2">
                      <span className="text-xs font-bold text-gray-900">
                        Total: {formatRupees(order.totalAmount)}
                      </span>
                      <span className="text-xs text-gray-400">
                        {order.createdAt ? new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* Menu Section */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">🍛 Hamara Menu</h2>
        {!isLoggedIn && (
          <div className="mb-4 flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-amber-800 text-sm">
            <span>🔐</span>
            <span><button onClick={() => navigate('/login')} className="font-bold underline">Sign in</button> to add items to your cart.</span>
          </div>
        )}

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                selectedCategory === category
                  ? 'bg-orange-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-orange-100 hover:text-orange-700'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Menu Items */}
        {filteredMenu.length === 0 ? (
          <EmptyState title="No items found" description="There are no dishes in this category yet." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMenu.map((item) => (
              <FoodItemCard key={item._id || item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RestaurantDetails;