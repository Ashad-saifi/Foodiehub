import User from "../models/User.js";
import Restaurant from "../models/Restaurant.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "foodiehub_secret_key_2024";

// Register user (customer)
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "This email is already registered." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      phone: phone || "",
      address: address || "",
      role: "customer",
    });

    const savedUser = await user.save();

    const token = jwt.sign({ userId: savedUser._id, role: savedUser.role }, JWT_SECRET, {
      expiresIn: "7d",
    });

    res.status(201).json({
      token,
      user: {
        id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email,
        phone: savedUser.phone,
        address: savedUser.address,
        role: savedUser.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Register restaurant owner (with full restaurant details)
export const registerRestaurantOwner = async (req, res) => {
  try {
    const {
      // Owner details
      ownerName, email, password, phone,
      // Restaurant details
      restaurantName, address, city, pincode,
      cuisine, description, servingArea, speciality,
      openingTime, closingTime, priceRange,
    } = req.body;

    // Validate
    if (!ownerName || !email || !password || !restaurantName || !address || !city) {
      return res.status(400).json({ message: "Please complete all required details." });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "This email is already registered." });
    }

    // Check if restaurant name already taken
    const existingRestaurant = await Restaurant.findOne({ name: restaurantName });
    if (existingRestaurant) {
      return res.status(400).json({ message: "A restaurant with this name is already registered." });
    }

    // Create restaurant first
    const restaurant = new Restaurant({
      name: restaurantName,
      ownerName,
      ownerEmail: email,
      phone,
      address,
      city,
      pincode,
      cuisine,
      description,
      servingArea,
      speciality,
      openingTime: openingTime || "10:00 AM",
      closingTime: closingTime || "11:00 PM",
      priceRange: priceRange || "₹₹",
      rating: 0,
      reviews: 0,
      isOpen: true,
    });

    const savedRestaurant = await restaurant.save();

    // Create owner user
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      name: ownerName,
      email,
      password: hashedPassword,
      phone,
      role: "restaurant_owner",
      restaurantId: savedRestaurant._id,
      restaurantName: restaurantName,
    });

    const savedUser = await user.save();

    const token = jwt.sign(
      { userId: savedUser._id, role: savedUser.role, restaurantId: savedRestaurant._id },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Emit real-time new restaurant event
    const io = req.app.get("io");
    if (io) io.emit("restaurant_added", savedRestaurant);

    res.status(201).json({
      token,
      user: {
        id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email,
        role: savedUser.role,
        restaurantId: savedRestaurant._id,
        restaurantName: savedRestaurant.name,
      },
      restaurant: savedRestaurant,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Login user (works for all roles)
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Email or password is incorrect." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Email or password is incorrect." });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role, restaurantId: user.restaurantId },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
        restaurantId: user.restaurantId,
        restaurantName: user.restaurantName,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all users (admin only)
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete user (admin only)
export const deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};