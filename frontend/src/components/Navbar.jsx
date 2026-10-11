import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaBars, FaSearch, FaShoppingBag, FaTimes } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import BrandLogo from './BrandLogo';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { getTotalItems } = useCart();
  const { isLoggedIn, logout } = useUser();
  const navigate = useNavigate();

  const handleSearch = (event) => {
    event.preventDefault();
    const query = searchQuery.trim();
    if (query) {
      navigate(`/restaurants?search=${encodeURIComponent(query)}`);
      setIsMenuOpen(false);
    }
  };

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <BrandLogo onClick={closeMenu} />

        <form className="header-search" role="search" onSubmit={handleSearch}>
          <FaSearch aria-hidden="true" />
          <input
            type="search"
            aria-label="Search restaurants, dishes, or cuisines"
            placeholder="Search restaurants, dishes, cuisines"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          <button type="submit" aria-label="Search"><FaSearch aria-hidden="true" /></button>
        </form>

        <nav className="desktop-nav" aria-label="Main navigation">
          <Link to="/restaurants" className="nav-link">Explore restaurants</Link>
          {isLoggedIn ? (
            <>
              <Link to="/panel" className="nav-link">Your account</Link>
              <button type="button" className="nav-link nav-link--button" onClick={logout}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Log in</Link>
              <Link to="/register" className="button button--small">Join FoodieHub</Link>
            </>
          )}
          <Link to="/cart" className="cart-link" aria-label={`Open basket, ${getTotalItems()} items`}>
            <FaShoppingBag aria-hidden="true" />
            <span>Basket</span>
            {getTotalItems() > 0 && <span className="cart-link__count">{getTotalItems()}</span>}
          </Link>
        </nav>

        <div className="mobile-actions">
          <Link to="/cart" className="icon-button" aria-label={`Open basket, ${getTotalItems()} items`}>
            <FaShoppingBag aria-hidden="true" />
            {getTotalItems() > 0 && <span className="cart-link__count">{getTotalItems()}</span>}
          </Link>
          <button
            type="button"
            className="icon-button"
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMenuOpen(open => !open)}
          >
            {isMenuOpen ? <FaTimes aria-hidden="true" /> : <FaBars aria-hidden="true" />}
          </button>
        </div>
      </div>

      <form className="mobile-search" role="search" onSubmit={handleSearch}>
        <FaSearch aria-hidden="true" />
        <input
          type="search"
          aria-label="Search restaurants, dishes, or cuisines"
          placeholder="Search restaurants or dishes"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
        />
        <button type="submit" aria-label="Search"><FaSearch aria-hidden="true" /></button>
      </form>

      {isMenuOpen && (
        <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation">
          <Link to="/restaurants" onClick={closeMenu}>Explore restaurants</Link>
          {isLoggedIn ? (
            <>
              <Link to="/panel" onClick={closeMenu}>Your account</Link>
              <button type="button" onClick={() => { logout(); closeMenu(); }}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={closeMenu}>Log in</Link>
              <Link to="/register" onClick={closeMenu}>Join FoodieHub</Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
};

export default Navbar;