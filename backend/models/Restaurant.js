import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  ownerName: { type: String },
  ownerEmail: { type: String },
  phone: { type: String },
  address: { type: String },
  city: { type: String, default: "Delhi" },
  pincode: { type: String },
  image: { type: String },
  rating: { type: Number, default: 4.0 },
  reviews: { type: Number, default: 0 },
  priceRange: { type: String, default: "₹₹" },
  cuisine: { type: String },
  distance: { type: String },
  deliveryTime: { type: String, default: "30-45 min" },
  capacity: { type: Number, default: 20, min: 1 },
  isOpen: { type: Boolean, default: true },
  description: { type: String },
  servingArea: { type: String }, // Areas they deliver to
  speciality: { type: String }, // Their specialty dishes
  openingTime: { type: String, default: "10:00 AM" },
  closingTime: { type: String, default: "11:00 PM" },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const Restaurant = mongoose.model("Restaurant", restaurantSchema);
export default Restaurant;