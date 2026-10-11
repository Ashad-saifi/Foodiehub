import React from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa';
import BrandLogo from './BrandLogo';

const Footer = () => (
  <footer className="site-footer">
    <div className="site-footer__inner content-width">
      <div className="site-footer__brand">
        <BrandLogo footer />
        <p>Good meals start with good local kitchens.</p>
      </div>
      <nav className="site-footer__links" aria-label="Footer navigation">
        <Link to="/restaurants">Browse restaurants</Link>
        <Link to="/register">List your restaurant <FaArrowRight aria-hidden="true" /></Link>
        <Link to="/login">Sign in</Link>
        <Link to="/privacy">Privacy Policy</Link>
        <Link to="/terms">Terms & Conditions</Link>
      </nav>
    </div>
    <div className="site-footer__bottom content-width">
      <span>© {new Date().getFullYear()} FoodieHub</span>
      <span>Made for neighbourhood food.</span>
    </div>
  </footer>
);

export default Footer;