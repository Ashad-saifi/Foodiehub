const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const authHeaders = () => {
  const token = localStorage.getItem("foodiehub_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// ============================================
// Indian Mock Data (jab backend offline ho)
// ============================================
const mockRestaurants = [
  {
    id: "mock-1",
    _id: "mock-1",
    name: "Sharma Ji Ka Dhaba",
    cuisine: "North Indian & Punjabi Thali",
    rating: 4.8,
    reviews: 2340,
    priceRange: "₹",
    distance: "1.2 km",
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&auto=format&fit=crop&q=80",
    deliveryTime: "20-30 min",
    isOpen: true,
    description: "A neighbourhood favourite serving Punjabi classics, including dal makhani, sarson da saag and makki ki roti.",
    address: "Shop No. 12, Chandni Chowk, Purani Delhi",
    city: "Delhi",
    servingArea: "Chandni Chowk, Connaught Place, Karol Bagh",
    speciality: "Dal Makhani, Sarson ka Saag, Makki ki Roti",
    phone: "+91 98765 43210",
    capacity: 32,
  },
  {
    id: "mock-2",
    _id: "mock-2",
    name: "Hyderabadi Nawab Biryani",
    cuisine: "Hyderabadi Dum Biryani & Mughlai",
    rating: 4.9,
    reviews: 4120,
    priceRange: "₹₹",
    distance: "2.5 km",
    image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600&auto=format&fit=crop&q=80",
    deliveryTime: "30-40 min",
    isOpen: true,
    description: "Traditional Hyderabadi dum biryani, layered with fragrant basmati rice and slow-cooked spices.",
    address: "Old City, Charminar Road, Hyderabad",
    city: "Hyderabad",
    servingArea: "Hyderabad, Secunderabad, Jubilee Hills",
    speciality: "Chicken Dum Biryani, Mutton Biryani, Haleem",
    phone: "+91 97654 32109",
    capacity: 28,
  },
  {
    id: "mock-3",
    _id: "mock-3",
    name: "Punjabi Tadka Haveli",
    cuisine: "Punjabi & North Indian",
    rating: 4.7,
    reviews: 1850,
    priceRange: "₹₹",
    distance: "3.1 km",
    image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&auto=format&fit=crop&q=80",
    deliveryTime: "25-35 min",
    isOpen: true,
    description: "Punjabi comfort food from Ludhiana, with desi ghee breads, rich curries and house-made lassi.",
    address: "Golden Market, Amritsar Road, Ludhiana",
    city: "Ludhiana",
    servingArea: "Ludhiana, Jalandhar, Patiala",
    speciality: "Butter Chicken, Dal Tadka, Tandoori Roti, Lassi",
    phone: "+91 96543 21098",
    capacity: 42,
  },
  {
    id: "mock-4",
    _id: "mock-4",
    name: "Mumbai Street Chaat Wala",
    cuisine: "Mumbai Street Food & Chaat",
    rating: 4.6,
    reviews: 3200,
    priceRange: "₹",
    distance: "0.8 km",
    image: "https://images.unsplash.com/photo-1626132647523-68c4f6d11c1f?w=600&auto=format&fit=crop&q=80",
    deliveryTime: "15-25 min",
    isOpen: true,
    description: "Mumbai street-food favourites delivered to your door, including vada pav, pav bhaji and bhel puri.",
    address: "Near Juhu Beach, Vile Parle West, Mumbai",
    city: "Mumbai",
    servingArea: "Juhu, Andheri, Bandra, Vile Parle",
    speciality: "Vada Pav, Pav Bhaji, Bhel Puri, Pani Puri",
    phone: "+91 95432 10987",
    capacity: 18,
  },
  {
    id: "mock-5",
    _id: "mock-5",
    name: "Rajasthani Rasoi",
    cuisine: "Rajasthani Thali & Dal Baati",
    rating: 4.8,
    reviews: 2780,
    priceRange: "₹₹",
    distance: "4.2 km",
    image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop&q=80",
    deliveryTime: "35-45 min",
    isOpen: true,
    description: "Rajasthani specialities from Jaipur, including dal baati churma, gatte ki sabzi and ker sangri.",
    address: "Johari Bazaar, Near Hawa Mahal, Jaipur",
    city: "Jaipur",
    servingArea: "Jaipur, Ajmer, Sikar",
    speciality: "Dal Baati Churma, Gatte ki Sabzi, Laal Maas",
    phone: "+91 94321 09876",
    capacity: 26,
  },
  {
    id: "mock-6",
    _id: "mock-6",
    name: "South Spice Udupi Kitchen",
    cuisine: "South Indian & Udupi Cuisine",
    rating: 4.7,
    reviews: 1960,
    priceRange: "₹",
    distance: "2.3 km",
    image: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=600&auto=format&fit=crop&q=80",
    deliveryTime: "20-30 min",
    isOpen: true,
    description: "South Indian breakfast favourites, from crisp masala dosa and idli sambar to freshly brewed filter coffee.",
    address: "T. Nagar, Anna Salai, Chennai",
    city: "Chennai",
    servingArea: "Chennai, Tambaram, Velachery",
    speciality: "Masala Dosa, Idli Sambar, Rava Uttapam, Filter Coffee",
    phone: "+91 93210 98765",
    capacity: 24,
  },
];

const mockMenus = {
  "mock-1": [
    { id: "m101", name: "Dal Makhani", price: 180, category: "Dal & Sabzi", isVeg: true, description: "Black lentils slow-cooked overnight with butter and fresh cream.", image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400" },
    { id: "m102", name: "Sarson Ka Saag & Makki Roti", price: 220, category: "Main Course", isVeg: true, description: "Winter greens slow-cooked with desi ghee, served with corn flatbread.", image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400" },
    { id: "m103", name: "Paneer Makhani", price: 260, category: "Dal & Sabzi", isVeg: true, description: "Fresh paneer in a creamy tomato and butter sauce.", image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400" },
    { id: "m104", name: "Chicken Curry", price: 320, category: "Non-Veg", isVeg: false, description: "Chicken simmered in a fragrant blend of house spices.", image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400" },
    { id: "m105", name: "Tandoori Roti (2 Pcs)", price: 40, category: "Breads", isVeg: true, description: "Whole-wheat flatbread baked in a traditional tandoor.", image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400" },
    { id: "m106", name: "Sweet Lassi", price: 60, category: "Drinks", isVeg: true, description: "Chilled Punjabi lassi made with thick yoghurt.", image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=400" },
  ],
  "mock-2": [
    { id: "m201", name: "Chicken Dum Biryani", price: 299, category: "Biryani", isVeg: false, description: "Chicken and fragrant basmati rice slow-cooked with saffron and spices.", image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400" },
    { id: "m202", name: "Mutton Dum Biryani", price: 399, category: "Biryani", isVeg: false, description: "Tender mutton layered with basmati rice and aromatic spices.", image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400" },
    { id: "m203", name: "Veg Dum Biryani", price: 229, category: "Biryani", isVeg: true, description: "Vegetable and paneer biryani slow-cooked with fragrant spices.", image: "https://images.unsplash.com/photo-1516714435131-44d6b64dc6a2?w=400" },
    { id: "m204", name: "Haleem (Bowl)", price: 199, category: "Specials", isVeg: false, description: "Slow-cooked meat and lentils, a Hyderabad speciality.", image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=400" },
    { id: "m205", name: "Mirchi Ka Salan", price: 120, category: "Sides", isVeg: true, description: "A tangy Hyderabadi chilli curry traditionally served with biryani.", image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400" },
  ],
  "mock-3": [
    { id: "m301", name: "Butter Chicken", price: 340, category: "Non-Veg", isVeg: false, description: "Chargrilled chicken in a smooth tomato and cream sauce.", image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400" },
    { id: "m302", name: "Dal Tadka", price: 160, category: "Dal & Sabzi", isVeg: true, description: "Peeli arhar dal upar se ghee aur jeera ka tadka", image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400" },
    { id: "m303", name: "Amritsari Kulcha", price: 80, category: "Breads", isVeg: true, description: "Fluffy potato-stuffed kulcha baked in a tandoor, served with chickpea curry.", image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400" },
    { id: "m304", name: "Shahi Paneer", price: 280, category: "Dal & Sabzi", isVeg: true, description: "Fresh paneer in a rich cream and cashew sauce.", image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400" },
    { id: "m305", name: "Sweet Lassi", price: 70, category: "Drinks", isVeg: true, description: "Ludhiana style thick lassi with chini aur elaichi", image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=400" },
  ],
  "mock-4": [
    { id: "m401", name: "Vada Pav (2 Pcs)", price: 60, category: "Mumbai Specials", isVeg: true, description: "Mumbai street-style potato fritters in soft pav with green chutney.", image: "https://images.unsplash.com/photo-1626132647523-68c4f6d11c1f?w=400" },
    { id: "m402", name: "Pav Bhaji", price: 120, category: "Mumbai Specials", isVeg: true, description: "Spiced vegetable mash with butter-toasted pav.", image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400" },
    { id: "m403", name: "Bhel Puri", price: 80, category: "Chaat", isVeg: true, description: "Murmura, sev, pyaaz, tamatar aur khatti meethi chutney ka perfect mix", image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400" },
    { id: "m404", name: "Pani Puri (6 Pcs)", price: 70, category: "Chaat", isVeg: true, description: "Crisp puris filled with potato, chickpeas and spiced water.", image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400" },
    { id: "m405", name: "Sev Puri (6 Pcs)", price: 90, category: "Chaat", isVeg: true, description: "Crispy puri pe aloo, meethi chutney, green chutney aur sev ka crunch", image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400" },
  ],
  "mock-5": [
    { id: "m501", name: "Dal Baati Churma", price: 280, category: "Rajasthani Specials", isVeg: true, description: "Rajasthani baked wheat balls, lentil curry and sweet churma.", image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400" },
    { id: "m502", name: "Gatte Ki Sabzi", price: 180, category: "Dal & Sabzi", isVeg: true, description: "Gram-flour dumplings in a spiced yoghurt gravy.", image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=400" },
    { id: "m503", name: "Laal Maas", price: 380, category: "Non-Veg", isVeg: false, description: "Rajasthani red chili mutton curry, spicy, bold and authentic.", image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400" },
    { id: "m504", name: "Ker Sangri", price: 200, category: "Rajasthani Specials", isVeg: true, description: "Traditional desert beans and berries seasoned with Rajasthani spices.", image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400" },
    { id: "m505", name: "Malpua with Rabdi", price: 150, category: "Desserts", isVeg: true, description: "Sweet fried pancakes served with thick rabdi.", image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400" },
  ],
  "mock-6": [
    { id: "m601", name: "Masala Dosa", price: 120, category: "South Indian", isVeg: true, description: "Crispy rice crepe stuffed with spiced potato masala, served with sambar aur 3 chutneys", image: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=400" },
    { id: "m602", name: "Idli Sambar (4 Pcs)", price: 90, category: "South Indian", isVeg: true, description: "Soft steamed rice idli with hot sambar aur coconut chutney", image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400" },
    { id: "m603", name: "Medu Vada (2 Pcs)", price: 70, category: "South Indian", isVeg: true, description: "Crisp lentil fritters served with hot sambar.", image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400" },
    { id: "m604", name: "Rava Uttapam", price: 110, category: "South Indian", isVeg: true, description: "Thick semolina pancake with onion, tomato, green chili topping", image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400" },
    { id: "m605", name: "Filter Coffee", price: 50, category: "Drinks", isVeg: true, description: "Freshly brewed South Indian filter coffee, served frothy.", image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=400" },
  ],
};

// ============================================
// Helper: fetch with timeout
// ============================================
const fetchWithTimeout = async (url, options = {}, timeout = 2000) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return res;
  } catch (err) {
    clearTimeout(id);
    throw err;
  }
};

// ============================================
// AUTH APIs
// ============================================
export const loginUserAPI = async (email, password) => {
  try {
    const res = await fetchWithTimeout(`${API}/users/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }, 5000);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Login failed");
    return data;
  } catch (err) {
    throw err;
  }
};

export const registerUserAPI = async (userData) => {
  try {
    const res = await fetchWithTimeout(`${API}/users/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData),
    }, 5000);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Registration failed");
    return data;
  } catch (err) {
    throw err;
  }
};

export const registerRestaurantOwnerAPI = async (ownerData) => {
  try {
    const res = await fetchWithTimeout(`${API}/users/register-owner`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ownerData),
    }, 5000);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Registration failed");
    return data;
  } catch (err) {
    throw err;
  }
};

// ============================================
// RESTAURANT APIs
// ============================================
export const getRestaurants = async () => {
  try {
    const res = await fetchWithTimeout(`${API}/restaurants`, {}, 2000);
    if (!res.ok) throw new Error("Server error");
    return await res.json();
  } catch {
    return null;
  }
};

export const fetchRestaurants = async () => {
  const data = await getRestaurants();
  if (!data) throw new Error("Restaurant service is unavailable.");
  return data.map(restaurant => ({ ...restaurant, id: restaurant._id || restaurant.id }));
};

export const fetchRestaurantDetails = async (id) => {
  try {
    const res = await fetchWithTimeout(`${API}/restaurants/${id}`, {}, 2000);
    if (res.ok) {
      const data = await res.json();
      return { ...data, id: data._id || data.id };
    }
  } catch {}
  return null;
};

export const updateRestaurantAPI = async (id, data) => {
  const res = await fetchWithTimeout(`${API}/restaurants/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(data),
  }, 5000);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message);
  return json;
};

// ============================================
// MENU APIs
// ============================================
export const getMenuByRestaurant = async (restaurantId) => {
  try {
    const res = await fetchWithTimeout(`${API}/menu/restaurant/${restaurantId}`, {}, 2000);
    if (!res.ok) throw new Error("Menu could not be loaded");
    return await res.json();
  } catch {}
  return [];
};

export const getCartAPI = async () => {
  const res = await fetchWithTimeout(`${API}/cart`, { headers: authHeaders() }, 5000);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || "Cart could not be loaded");
  return json;
};

export const addCartItemAPI = async (menuItemId) => {
  const res = await fetchWithTimeout(`${API}/cart/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({ menuItemId }),
  }, 5000);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || "Cart could not be updated");
  return json;
};

export const updateCartItemAPI = async (menuItemId, quantity) => {
  const res = await fetchWithTimeout(`${API}/cart/items/${menuItemId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({ quantity }),
  }, 5000);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || "Cart could not be updated");
  return json;
};

export const clearCartAPI = async () => {
  const res = await fetchWithTimeout(`${API}/cart`, {
    method: "DELETE",
    headers: authHeaders(),
  }, 5000);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || "Cart could not be cleared");
  return json;
};

export const addMenuItemAPI = async (itemData) => {
  const res = await fetchWithTimeout(`${API}/menu`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(itemData),
  }, 5000);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message);
  return json;
};

export const updateMenuItemAPI = async (id, data) => {
  const res = await fetchWithTimeout(`${API}/menu/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(data),
  }, 5000);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message);
  return json;
};

export const deleteMenuItemAPI = async (id) => {
  const res = await fetchWithTimeout(`${API}/menu/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  }, 5000);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message);
  return json;
};

// ============================================
// ORDER APIs
// ============================================
export const placeOrderAPI = async (orderData) => {
  const res = await fetchWithTimeout(`${API}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(orderData),
  }, 5000);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || "Order could not be saved");
  return json;
};

export const getOrderAPI = async (orderId) => {
  const res = await fetchWithTimeout(`${API}/orders/single/${orderId}`, {
    headers: authHeaders(),
  }, 5000);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || "Order could not be loaded");
  return json;
};

export const getRestaurantOrdersAPI = async (restaurantId) => {
  try {
    const res = await fetchWithTimeout(`${API}/orders/restaurant/${restaurantId}`, { headers: authHeaders() }, 3000);
    if (res.ok) return await res.json();
  } catch {}
  return [];
};

export const getCustomerOrdersAPI = async (customerId) => {
  try {
    const res = await fetchWithTimeout(`${API}/orders/customer/${customerId}`, { headers: authHeaders() }, 3000);
    if (res.ok) return await res.json();
  } catch {}
  return [];
};

export const updateOrderStatusAPI = async (orderId, status) => {
  const res = await fetchWithTimeout(`${API}/orders/${orderId}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({ status }),
  }, 5000);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message);
  return json;
};

// ============================================
// CATEGORIES (static)
// ============================================
export const fetchCategories = async () => [
  { id: 1, name: "Quick Delivery", slug: "quick-delivery" },
  { id: 2, name: "Dine-in Kitchens", slug: "dine-in" },
  { id: 3, name: "Pure Vegetarian", slug: "pure-veg" },
  { id: 4, name: "Late-Night Dining", slug: "late-night" },
  { id: 5, name: "Special Offers", slug: "special-offers" },
  { id: 6, name: "Sweets and Desserts", slug: "desserts" },
];

export const fetchOffers = async () => [
  {
    id: 1,
    title: "50% off your first order",
    description: "Use code PEHLA50 for up to Rs. 150 off.",
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400",
  },
  {
    id: 2,
    title: "Free delivery across the city",
    description: "Delivery is free on orders above Rs. 199.",
    image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400",
  },
];