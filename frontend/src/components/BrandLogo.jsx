import React from 'react';
import { Link } from 'react-router-dom';

const BrandLogo = ({ footer = false, onClick, className = '' }) => (
  <Link
    to="/"
    className={`brand-mark${footer ? ' brand-mark--footer' : ''} ${className}`.trim()}
    aria-label="FoodieHub home"
    onClick={onClick}
  >
    <span className="brand-mark__icon" aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none" className="brand-svg">
        <defs>
          <linearGradient id="fhGradBadge" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#285D47" />
            <stop offset="100%" stopColor="#153E2D" />
          </linearGradient>
          <linearGradient id="fhGradGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FCD34D" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <linearGradient id="fhGradFlame" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FF7A59" />
            <stop offset="100%" stopColor="#E11D48" />
          </linearGradient>
          <filter id="fhGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#000" floodOpacity="0.18" />
          </filter>
        </defs>

        {/* Squircle Badge */}
        <rect x="2" y="2" width="44" height="44" rx="13" fill="url(#fhGradBadge)" filter="url(#fhGlow)" />
        <rect x="2" y="2" width="44" height="44" rx="13" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.25" />

        {/* Steaming Aroma Curves */}
        <path className="brand-steam steam-1" d="M19 15 C17 12 20 10 18 7" stroke="url(#fhGradFlame)" strokeWidth="2.2" strokeLinecap="round" />
        <path className="brand-steam steam-2" d="M24 14 C22 10.5 26 8.5 24 5.5" stroke="url(#fhGradGold)" strokeWidth="2.5" strokeLinecap="round" />
        <path className="brand-steam steam-3" d="M29 15 C27 12 30 10 28 7" stroke="url(#fhGradFlame)" strokeWidth="2.2" strokeLinecap="round" />

        {/* Cloche Top Knob */}
        <circle cx="24" cy="18" r="2.4" fill="url(#fhGradGold)" />
        <line x1="24" y1="20" x2="24" y2="21.5" stroke="url(#fhGradGold)" strokeWidth="2" strokeLinecap="round" />

        {/* Cloche Dome Cover */}
        <path d="M11 31.5 C11 21.5 17 21.5 24 21.5 C31 21.5 37 21.5 37 31.5 Z" fill="#FFFFFF" />
        <path d="M14 30 C16.5 24 20.5 23 24 23 C27.5 23 31.5 24 34 30" stroke="#FDE68A" strokeWidth="1.2" opacity="0.75" />

        {/* Cloche Base Platter */}
        <rect x="9" y="31.5" width="30" height="3.2" rx="1.6" fill="url(#fhGradGold)" />
        <rect x="15" y="36.5" width="18" height="2" rx="1" fill="#FFFFFF" opacity="0.8" />

        {/* Garnish Sparkle Star */}
        <path d="M35 13 L35.8 14.8 L37.6 15.6 L35.8 16.4 L35 18.2 L34.2 16.4 L32.4 15.6 L34.2 14.8 Z" fill="url(#fhGradGold)" opacity="0.95" />
      </svg>
    </span>
    <span className="brand-mark__text">
      <span className="brand-mark__name">
        Foodie<span className="brand-mark__accent">Hub</span>
      </span>
      <span className="brand-mark__tagline">Local food, delivered</span>
    </span>
  </Link>
);

export default BrandLogo;