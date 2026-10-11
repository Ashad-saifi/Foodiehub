import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import RestaurantCard from '../components/RestaurantCard';
import FilterBar from '../components/FilterBar';
import Loader from '../components/Loader';
import { fetchRestaurants } from '../services/api';

const initialFilters = { cuisine: '', price: '', distance: '' };

const distanceMatches = (distance, range) => {
  const km = Number.parseFloat(distance);
  if (!Number.isFinite(km)) return false;
  if (range === '< 1km') return km < 1;
  if (range === '1-2km') return km >= 1 && km < 2;
  if (range === '2-3km') return km >= 2 && km < 3;
  return range === '> 3km' && km >= 3;
};

const RestaurantListing = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [filters, setFilters] = useState(initialFilters);
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search')?.trim() || '';

  useEffect(() => {
    let isActive = true;
    fetchRestaurants()
      .then(data => { if (isActive) setRestaurants(data); })
      .catch(() => { if (isActive) setLoadError('Restaurant listings are temporarily unavailable. Check your connection and try again.'); })
      .finally(() => { if (isActive) setLoading(false); });
    return () => { isActive = false; };
  }, []);

  const query = searchQuery.toLocaleLowerCase();
  let visibleRestaurants = restaurants.filter(restaurant => {
    const searchable = [restaurant.name, restaurant.cuisine, restaurant.city, restaurant.description, restaurant.speciality]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase();
    if (query && !searchable.includes(query)) return false;
    if (filters.cuisine && !restaurant.cuisine?.toLocaleLowerCase().includes(filters.cuisine.toLocaleLowerCase())) return false;
    if (filters.price && restaurant.priceRange !== filters.price) return false;
    if (filters.distance && !distanceMatches(restaurant.distance, filters.distance)) return false;
    return true;
  });

  const cuisines = [...new Set(restaurants.map(restaurant => restaurant.cuisine).filter(Boolean))].sort();

  if (loading) return <Loader />;

  return (
    <div className="listing-page content-width">
      <header className="listing-heading">
        <div>
          <p className="eyebrow">Explore FoodieHub</p>
          <h1>{searchQuery ? `Results for “${searchQuery}”` : 'Restaurants'}</h1>
          <p>Find a kitchen by cuisine, delivery time, or distance.</p>
        </div>
        <p className="listing-count" aria-live="polite">
          <strong>{visibleRestaurants.length}</strong> {visibleRestaurants.length === 1 ? 'kitchen' : 'kitchens'}
        </p>
      </header>

      <FilterBar cuisines={cuisines} onFilterChange={setFilters} />

      {loadError ? (
        <div className="page-message page-message--error" role="alert">
          <p>{loadError}</p>
          <button type="button" className="text-link" onClick={() => window.location.reload()}>Try again</button>
        </div>
      ) : visibleRestaurants.length ? (
        <div className="restaurant-grid restaurant-grid--listing">
          {visibleRestaurants.map(restaurant => <RestaurantCard key={restaurant.id} restaurant={restaurant} />)}
        </div>
      ) : (
        <div className="empty-results">
          <h2>No kitchens match those filters</h2>
          <p>Try another cuisine or widen the distance range.</p>
        </div>
      )}
    </div>
  );
};

export default RestaurantListing;