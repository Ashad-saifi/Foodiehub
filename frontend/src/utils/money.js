export const formatRupees = (amount) => {
  const value = Number(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);

  return `Rs. ${formatted}`;
};

export const formatPriceRange = (range) => {
  const labels = {
    '₹': 'Budget',
    '₹₹': 'Mid-range',
    '₹₹₹': 'Premium',
  };

  return labels[range] || 'Price not set';
};