import React from 'react';
import { FaPlus, FaMinus, FaLock } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import { useNavigate } from 'react-router-dom';
import { formatRupees } from '../utils/money';

const FoodItemCard = ({ item }) => {
  const { cart, addToCart, updateQuantity } = useCart();
  const { isLoggedIn } = useUser();
  const navigate = useNavigate();

  const cartItem = cart.find(c => String(c.id) === String(item.id) || String(c.id) === String(item._id));
  const quantity = cartItem ? cartItem.quantity : 0;

  const itemId = item._id || item.id;

  const handleAdd = () => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: { pathname: window.location.pathname }, message: 'Sign in before adding items to your cart.' } });
      return;
    }
    addToCart({
      id: itemId,
      name: item.name,
      price: item.price,
      restaurantId: item.restaurantId,
      restaurantName: item.restaurantName,
      image: item.image,
      category: item.category,
      isVeg: item.isVeg,
    });
  };

  const handleIncrease = () => {
    if (!isLoggedIn) { navigate('/login'); return; }
    updateQuantity(itemId, quantity + 1);
  };

  const handleDecrease = () => {
    updateQuantity(itemId, quantity - 1);
  };

  const isVeg = item.isVeg !== false;

  return (
    <div className="group flex flex-col justify-between overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:shadow-lg">
      <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
        <img
          src={item.image}
          alt={item.name}
            className="h-full w-full object-cover object-[center_48%] transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500';
          }}
        />

        {/* Veg / Non-Veg Indicator */}
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm p-1 rounded-md shadow-sm border border-gray-200">
          <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${isVeg ? 'border-emerald-600' : 'border-rose-600'}`}>
            <div className={`w-1.5 h-1.5 rounded-full ${isVeg ? 'bg-emerald-600' : 'bg-rose-600'}`}></div>
          </div>
        </div>

        {item.category && (
          <span className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-white/20">
            {item.category}
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="name-display text-base font-bold text-gray-900 group-hover:text-orange-600 transition-colors line-clamp-1 mb-1">
            {item.name}
          </h3>
          <p className="text-xs text-gray-500 line-clamp-2 mb-3 leading-relaxed">
            {item.description || 'Prepared fresh with carefully selected ingredients.'}
          </p>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-gray-100 mt-2">
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-gray-400">Price</span>
            <span className="text-lg font-extrabold text-gray-900">{formatRupees(item.price)}</span>
          </div>

          {quantity > 0 ? (
            <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-xl p-1">
              <button
                onClick={handleDecrease}
                className="w-7 h-7 rounded-lg bg-white text-orange-600 hover:bg-orange-600 hover:text-white flex items-center justify-center shadow-xs transition-colors"
                aria-label="Decrease quantity"
              >
                <FaMinus className="text-[10px]" />
              </button>
              <span className="w-5 text-center font-bold text-sm text-orange-600">{quantity}</span>
              <button
                onClick={handleIncrease}
                className="w-7 h-7 rounded-lg bg-orange-500 text-white hover:bg-orange-600 flex items-center justify-center shadow-xs transition-colors"
                aria-label="Increase quantity"
              >
                <FaPlus className="text-[10px]" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleAdd}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-brand-dark hover:shadow-md active:scale-95"
              title={!isLoggedIn ? 'Sign in to add' : 'Add to cart'}
            >
              {!isLoggedIn ? <FaLock className="text-[10px]" /> : <FaPlus className="text-[10px]" />}
              <span>{!isLoggedIn ? 'Sign in' : 'Add'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FoodItemCard;