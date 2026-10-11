import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaArrowRight, FaSearch } from 'react-icons/fa';
import RestaurantCard from '../components/RestaurantCard';
import Loader from '../components/Loader';
import { fetchRestaurants } from '../services/api';

const Home = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let isActive = true;
    fetchRestaurants()
      .then(data => {
        if (isActive) setRestaurants(data);
      })
      .catch(() => {
        if (isActive) setLoadError('We could not reach the restaurant list. Please check your connection and try again.');
      })
      .finally(() => {
        if (isActive) setLoading(false);
      });
    return () => { isActive = false; };
  }, []);

  const handleSearch = event => {
    event.preventDefault();
    const query = searchQuery.trim();
    if (query) navigate(`/restaurants?search=${encodeURIComponent(query)}`);
    else navigate('/restaurants');
  };

  const cuisines = [...new Set(restaurants.map(restaurant => restaurant.cuisine).filter(Boolean))].slice(0, 6);

  if (loading) return <Loader />;

  return (
    <div className="home-page">
      <section className="home-hero" aria-labelledby="home-title">
        <img
          className="home-hero__image"
          src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=2000&auto=format&fit=crop&q=85"
          alt="A table filled with a variety of freshly prepared dishes"
          fetchpriority="high"
        />
        <div className="home-hero__shade" />
        <div className="home-hero__content">
          <p className="eyebrow eyebrow--light">LOCAL FOOD, DELIVERED</p>
          <h1 id="home-title" className="home-hero__title">FoodieHub</h1>
          <p className="home-hero__copy">Meet the kitchens behind your next favourite meal.</p>
          <form className="home-search" role="search" onSubmit={handleSearch}>
            <FaSearch aria-hidden="true" />
            <input
              type="search"
              aria-label="Search restaurants, dishes, or cuisines"
              placeholder="Try biryani, Punjabi, or a restaurant name"
              value={searchQuery}
              onChange={event => setSearchQuery(event.target.value)}
            />
            <button type="submit" className="button">Find food</button>
          </form>
          <p className="home-hero__note">Browse menus, order delivery, or book a table.</p>
        </div>
      </section>

      <section className="cuisine-section content-width" aria-labelledby="cuisine-title">
        <div className="section-heading section-heading--compact">
          <div>
            <p className="eyebrow">A good place to start</p>
            <h2 id="cuisine-title">Browse by cuisine</h2>
          </div>
          <Link to="/restaurants" className="text-link">All restaurants <FaArrowRight aria-hidden="true" /></Link>
        </div>
        {cuisines.length ? (
          <div className="cuisine-links">
            {cuisines.map(cuisine => (
              <Link key={cuisine} to={`/restaurants?search=${encodeURIComponent(cuisine)}`} className="cuisine-link">
                {cuisine}<FaArrowRight aria-hidden="true" />
              </Link>
            ))}
          </div>
        ) : (
          <p className="subtle-message">Restaurant cuisines will appear here when kitchens are available.</p>
        )}
      </section>

      <section className="restaurant-section" aria-labelledby="restaurants-title">
        <div className="content-width">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Made nearby</p>
              <h2 id="restaurants-title">Kitchens to know</h2>
              <p className="section-heading__copy">
                {restaurants.length
                  ? `${restaurants.length} ${restaurants.length === 1 ? 'restaurant' : 'restaurants'} in the FoodieHub directory`
                  : 'New restaurants will show up here as they join FoodieHub.'}
              </p>
            </div>
            {restaurants.length > 3 && <Link to="/restaurants" className="text-link">See all <FaArrowRight aria-hidden="true" /></Link>}
          </div>

          {loadError ? (
            <div role="alert" className="page-message page-message--error">
              <p>{loadError}</p>
              <button type="button" className="text-link" onClick={() => window.location.reload()}>Try again</button>
            </div>
          ) : restaurants.length ? (
            <div className="restaurant-grid">
              {restaurants.slice(0, 3).map(restaurant => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          ) : (
            <div className="page-message"><p>No restaurants have been added yet.</p></div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;