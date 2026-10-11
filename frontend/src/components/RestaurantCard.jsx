import React from 'react';
import { Link } from 'react-router-dom';
import { FaClock, FaMapMarkerAlt } from 'react-icons/fa';
import { formatPriceRange } from '../utils/money';

const RestaurantCard = ({ restaurant }) => (
  <article className="restaurant-card">
    <Link to={`/restaurant/${restaurant.id}`} className="restaurant-card__link" aria-label={`View ${restaurant.name}`}>
      <div className="restaurant-card__image-wrap">
        <img
          src={restaurant.image}
          alt={`${restaurant.name} dishes`}
          className="restaurant-card__image"
          loading="lazy"
          onError={(event) => {
            event.currentTarget.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80';
          }}
        />
        <span className={`restaurant-status${restaurant.isOpen ? '' : ' restaurant-status--closed'}`}>
          <span aria-hidden="true" />{restaurant.isOpen ? 'Accepting orders' : 'Currently closed'}
        </span>
      </div>
      <div className="restaurant-card__body">
        <div className="restaurant-card__heading">
          <div>
            <p className="restaurant-card__cuisine">{restaurant.cuisine || 'Local kitchen'}</p>
            <h3>{restaurant.name}</h3>
          </div>
          {restaurant.priceRange && <span className="restaurant-card__price">{formatPriceRange(restaurant.priceRange)}</span>}
        </div>
        <p className="restaurant-card__description">
          {restaurant.description || restaurant.speciality || `Serving ${restaurant.city || 'your neighbourhood'}.`}
        </p>
        <div className="restaurant-card__meta">
          <span><FaMapMarkerAlt aria-hidden="true" />{restaurant.distance || restaurant.city || 'Nearby'}</span>
          <span><FaClock aria-hidden="true" />{restaurant.deliveryTime || 'Ask for delivery time'}</span>
        </div>
      </div>
    </Link>
  </article>
);

export default RestaurantCard;