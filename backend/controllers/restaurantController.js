import Restaurant from "../models/Restaurant.js";
import MenuItem from "../models/MenuItem.js";

// Get all restaurants
export const getRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find().sort({ rating: -1 });
    res.json(restaurants);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single restaurant with its menu
export const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return res.status(404).json({ message: "Restaurant not found." });
    const menu = await MenuItem.find({ restaurantId: restaurant._id, isAvailable: true });
    res.json({ ...restaurant.toObject(), menu });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create new restaurant (for restaurant owners registering)
export const createRestaurant = async (req, res) => {
  try {
    const restaurant = new Restaurant(req.body);
    const saved = await restaurant.save();
    
    // Emit real-time update
    const io = req.app.get("io");
    if (io) io.emit("restaurant_added", saved);
    
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update restaurant (owner can update their own restaurant)
export const updateRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return res.status(404).json({ message: "Restaurant not found." });
    if (req.user.role !== "admin" && String(req.user.restaurantId) !== String(restaurant._id)) {
      return res.status(403).json({ message: "You can only update your own restaurant." });
    }

    const allowedFields = [
      "name", "phone", "address", "city", "pincode", "image", "priceRange",
      "cuisine", "deliveryTime", "distance", "capacity", "isOpen", "description", "servingArea",
      "speciality", "openingTime", "closingTime",
    ];
    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([field]) => allowedFields.includes(field))
    );

    const updated = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { ...updates, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    
    // Emit real-time update to all connected clients
    const io = req.app.get("io");
    if (io) io.emit("restaurant_updated", updated);
    
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete restaurant
export const deleteRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return res.status(404).json({ message: "Restaurant not found." });
    if (req.user.role !== "admin" && String(req.user.restaurantId) !== String(restaurant._id)) {
      return res.status(403).json({ message: "You can only delete your own restaurant." });
    }
    await restaurant.deleteOne();
    await MenuItem.deleteMany({ restaurantId: req.params.id });
    
    const io = req.app.get("io");
    if (io) io.emit("restaurant_deleted", req.params.id);
    
    res.json({ message: "Restaurant deleted." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};