import React, { useState } from 'react';

const emptyFilters = { cuisine: '', price: '', distance: '' };

const FilterBar = ({ onFilterChange, cuisines = [] }) => {
  const [filters, setFilters] = useState(emptyFilters);

  const updateFilter = (name, value) => {
    const nextFilters = { ...filters, [name]: value };
    setFilters(nextFilters);
    onFilterChange(nextFilters);
  };

  const clearFilters = () => {
    setFilters(emptyFilters);
    onFilterChange(emptyFilters);
  };

  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="filter-bar" aria-label="Filter restaurants">
      <label className="filter-control">
        <span>Cuisine</span>
        <select value={filters.cuisine} onChange={event => updateFilter('cuisine', event.target.value)}>
          <option value="">All cuisines</option>
          {cuisines.map(cuisine => <option value={cuisine} key={cuisine}>{cuisine}</option>)}
        </select>
      </label>
      <label className="filter-control">
        <span>Price</span>
        <select value={filters.price} onChange={event => updateFilter('price', event.target.value)}>
          <option value="">Any price</option>
          <option value="₹">Budget (under Rs. 200)</option>
          <option value="₹₹">Mid-range (Rs. 200–500)</option>
          <option value="₹₹₹">Premium (over Rs. 500)</option>
        </select>
      </label>
      <label className="filter-control">
        <span>Distance</span>
        <select value={filters.distance} onChange={event => updateFilter('distance', event.target.value)}>
          <option value="">Any distance</option>
          <option value="< 1km">Under 1 km</option>
          <option value="1-2km">1–2 km</option>
          <option value="2-3km">2–3 km</option>
          <option value="> 3km">Over 3 km</option>
        </select>
      </label>
      {hasFilters && (
        <button type="button" className="filter-clear" onClick={clearFilters}>
          Clear filters
        </button>
      )}
    </div>
  );
};

export default FilterBar;