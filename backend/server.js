import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { MongoMemoryServer } from "mongodb-memory-server";
import Order from "./models/Order.js";

import restaurantRoutes from "./routes/restaurantRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import menuRoutes from "./routes/menuRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";

dotenv.config();

const app = express();
const httpServer = createServer(app);

// Socket.IO setup for real-time updates
const io = new Server(httpServer, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:5174", "http://localhost:3000"],
    methods: ["GET", "POST", "PUT", "DELETE"],
  },
});

const JWT_SECRET = process.env.JWT_SECRET || "foodiehub_secret_key_2024";
io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Sign-in is required"));
    socket.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    next(new Error("Your session is invalid or expired"));
  }
});

// Make io accessible in routes
app.set("io", io);

app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5174", "http://localhost:3000"],
  credentials: true,
}));
app.use(express.json({ limit: "2mb" }));

// Routes
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/users", userRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/cart", cartRoutes);

// Test route
app.get("/", (req, res) => {
  res.json({ message: "FoodieHub API is running." });
});

// Socket.IO events
io.on("connection", (socket) => {
  console.log("✅ New client connected:", socket.id);

  // Restaurant owner joins their own room
  socket.on("join_restaurant", (restaurantId) => {
    if (socket.user.role === "admin" || String(socket.user.restaurantId) === String(restaurantId)) {
      socket.join(`restaurant_${restaurantId}`);
    }
  });

  // Customer joins order tracking room
  socket.on("join_order", async (orderId) => {
    const order = await Order.findById(orderId).select("customerId restaurantId");
    if (!order) return;
    const isCustomer = String(order.customerId) === String(socket.user.userId);
    const isOwner = String(order.restaurantId) === String(socket.user.restaurantId);
    if (isCustomer || isOwner || socket.user.role === "admin") socket.join(`order_${orderId}`);
  });

  if (socket.user.role === "admin") socket.join("admins");

  socket.on("disconnect", () => {
    console.log("❌ Client disconnected:", socket.id);
  });
});

const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/foodiehub";

const connectDatabase = async () => {
  try {
    let uri = mongoUri;
    if (process.env.USE_MEMORY_MONGODB !== "false" && !process.env.MONGO_URI) {
      const memoryServer = await MongoMemoryServer.create({ binary: { version: "7.0.14" } });
      uri = memoryServer.getUri();
    }

    await mongoose.connect(uri);
    console.log("✅ MongoDB Connected to:", uri);
  } catch (error) {
    console.error("❌ MongoDB Connection Error:", error.message);

    if (process.env.USE_MEMORY_MONGODB !== "false") {
      try {
        const memoryServer = await MongoMemoryServer.create({ binary: { version: "7.0.14" } });
        const fallbackUri = memoryServer.getUri();
        await mongoose.connect(fallbackUri);
        console.log("✅ MongoDB Connected using in-memory server:", fallbackUri);
      } catch (fallbackError) {
        console.error("❌ MongoDB Fallback Error:", fallbackError.message);
        process.exit(1);
      }
    } else {
      process.exit(1);
    }
  }
};

// Seed fresh Indian restaurant data
async function seedIndianData() {
  if (process.env.RESET_DATABASE_ON_START !== "true") return;

  const { default: Restaurant } = await import("./models/Restaurant.js");
  const { default: MenuItem } = await import("./models/MenuItem.js");
  const { default: User } = await import("./models/User.js");
  const { default: Order } = await import("./models/Order.js");

  // Clear all old data
  await User.deleteMany({});
  await Restaurant.deleteMany({});
  await MenuItem.deleteMany({});
  await Order.deleteMany({});
  console.log("🗑️ Purana data saaf kar diya");

  // Create Indian restaurants
  const restaurants = await Restaurant.insertMany([
    {
      name: "Sharma Ji Ka Dhaba",
      ownerName: "Rajesh Sharma",
      ownerEmail: "owner@sharmajkadhaba.com",
      phone: "+91 98765 43210",
      address: "Shop No. 12, Chandni Chowk, Purani Delhi",
      city: "Delhi",
      pincode: "110006",
      cuisine: "North Indian & Punjabi Thali",
      rating: 4.8,
      reviews: 2340,
      priceRange: "₹",
      distance: "1.2 km",
      deliveryTime: "20-30 min",
      isOpen: true,
      description: "Dilli ka sabse mashhoor dhaba jahan aapko milega asli Punjabi khana — dal makhani, sarson da saag, aur makki ki roti.",
      servingArea: "Chandni Chowk, Connaught Place, Karol Bagh",
      speciality: "Dal Makhani, Sarson ka Saag, Makki ki Roti",
      image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&auto=format&fit=crop&q=80",
    },
    {
      name: "Hyderabadi Nawab Biryani",
      ownerName: "Mohammad Farooqui",
      ownerEmail: "owner@nawabbiryani.com",
      phone: "+91 97654 32109",
      address: "Old City, Charminar Road, Hyderabad",
      city: "Hyderabad",
      pincode: "500002",
      cuisine: "Hyderabadi Dum Biryani & Mughlai",
      rating: 4.9,
      reviews: 4120,
      priceRange: "₹₹",
      distance: "2.5 km",
      deliveryTime: "30-40 min",
      isOpen: true,
      description: "Traditional Hyderabadi dum biryani, layered with fragrant basmati rice and slow-cooked spices.",
      servingArea: "Hyderabad, Secunderabad, Jubilee Hills",
      speciality: "Chicken Dum Biryani, Mutton Biryani, Haleem",
      image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600&auto=format&fit=crop&q=80",
    },
    {
      name: "Punjabi Tadka Haveli",
      ownerName: "Gurpreet Singh",
      ownerEmail: "owner@punjabihaveli.com",
      phone: "+91 96543 21098",
      address: "Golden Market, Amritsar Road, Ludhiana",
      city: "Ludhiana",
      pincode: "141001",
      cuisine: "Punjabi & North Indian",
      rating: 4.7,
      reviews: 1850,
      priceRange: "₹₹",
      distance: "3.1 km",
      deliveryTime: "25-35 min",
      isOpen: true,
      description: "Punjabi comfort food from Ludhiana, with desi ghee breads, rich curries and house-made lassi.",
      servingArea: "Ludhiana, Jalandhar, Patiala",
      speciality: "Butter Chicken, Dal Tadka, Tandoori Roti, Lassi",
      image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&auto=format&fit=crop&q=80",
    },
    {
      name: "Mumbai Street Chaat Wala",
      ownerName: "Suresh Joshi",
      ownerEmail: "owner@mumbaistreet.com",
      phone: "+91 95432 10987",
      address: "Near Juhu Beach, Vile Parle West, Mumbai",
      city: "Mumbai",
      pincode: "400049",
      cuisine: "Mumbai Street Food & Chaat",
      rating: 4.6,
      reviews: 3200,
      priceRange: "₹",
      distance: "0.8 km",
      deliveryTime: "15-25 min",
      isOpen: true,
      description: "Mumbai ki galiyaan aur uska zabardast street food — Vada Pav, Pav Bhaji, Bhel Puri. Ye sab aapke ghar tak pahunchega.",
      servingArea: "Juhu, Andheri, Bandra, Vile Parle",
      speciality: "Vada Pav, Pav Bhaji, Bhel Puri, Pani Puri",
      image: "https://images.unsplash.com/photo-1626132647523-68c4f6d11c1f?w=600&auto=format&fit=crop&q=80",
    },
    {
      name: "Rajasthani Rasoi",
      ownerName: "Ramesh Mehta",
      ownerEmail: "owner@rajasthanirasoi.com",
      phone: "+91 94321 09876",
      address: "Johari Bazaar, Near Hawa Mahal, Jaipur",
      city: "Jaipur",
      pincode: "302003",
      cuisine: "Rajasthani Thali & Dal Baati",
      rating: 4.8,
      reviews: 2780,
      priceRange: "₹₹",
      distance: "4.2 km",
      deliveryTime: "35-45 min",
      isOpen: true,
      description: "Rajasthani specialities from Jaipur, including dal baati churma, gatte ki sabzi and ker sangri.",
      servingArea: "Jaipur, Ajmer, Sikar",
      speciality: "Dal Baati Churma, Gatte ki Sabzi, Laal Maas",
      image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop&q=80",
    },
    {
      name: "South Spice Udupi Kitchen",
      ownerName: "Venkatesh Iyer",
      ownerEmail: "owner@southspice.com",
      phone: "+91 93210 98765",
      address: "T. Nagar, Anna Salai, Chennai",
      city: "Chennai",
      pincode: "600017",
      cuisine: "South Indian & Udupi Cuisine",
      rating: 4.7,
      reviews: 1960,
      priceRange: "₹",
      distance: "2.3 km",
      deliveryTime: "20-30 min",
      isOpen: true,
      description: "South Indian breakfast favourites, from crisp masala dosa and idli sambar to freshly brewed filter coffee.",
      servingArea: "Chennai, Tambaram, Velachery",
      speciality: "Masala Dosa, Idli Sambar, Rava Uttapam, Filter Coffee",
      image: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=600&auto=format&fit=crop&q=80",
    },
  ]);

  console.log("🍛 Indian restaurants add kar diye:", restaurants.length);

  // Create menu items for each restaurant
  const menuItems = [
    // Sharma Ji Ka Dhaba (restaurants[0])
    { restaurantId: restaurants[0]._id, restaurantName: restaurants[0].name, name: "Dal Makhani", price: 180, category: "Dal & Sabzi", isVeg: true, description: "Raat bhar slow cooked kali dal with butter aur fresh cream. Asli Punjabi taste!", image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400" },
    { restaurantId: restaurants[0]._id, restaurantName: restaurants[0].name, name: "Sarson Ka Saag & Makki Roti", price: 220, category: "Main Course", isVeg: true, description: "Winter greens slow-cooked with desi ghee, served with corn flatbread.", image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400" },
    { restaurantId: restaurants[0]._id, restaurantName: restaurants[0].name, name: "Paneer Makhani", price: 260, category: "Dal & Sabzi", isVeg: true, description: "Fresh paneer in a creamy tomato and butter sauce.", image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400" },
    { restaurantId: restaurants[0]._id, restaurantName: restaurants[0].name, name: "Chicken Curry", price: 320, category: "Non-Veg", isVeg: false, description: "Chicken simmered in a fragrant blend of house spices.", image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400" },
    { restaurantId: restaurants[0]._id, restaurantName: restaurants[0].name, name: "Tandoori Roti (2 Pcs)", price: 40, category: "Breads", isVeg: true, description: "Whole-wheat flatbread baked in a traditional tandoor.", image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400" },
    { restaurantId: restaurants[0]._id, restaurantName: restaurants[0].name, name: "Sweet Lassi", price: 60, category: "Drinks", isVeg: true, description: "Chilled Punjabi lassi made with thick yoghurt.", image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=400" },

    // Hyderabadi Nawab Biryani (restaurants[1])
    { restaurantId: restaurants[1]._id, restaurantName: restaurants[1].name, name: "Chicken Dum Biryani", price: 299, category: "Biryani", isVeg: false, description: "Chicken and fragrant basmati rice slow-cooked with saffron and spices.", image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400" },
    { restaurantId: restaurants[1]._id, restaurantName: restaurants[1].name, name: "Mutton Dum Biryani", price: 399, category: "Biryani", isVeg: false, description: "Tender mutton layered with basmati rice and aromatic spices.", image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400" },
    { restaurantId: restaurants[1]._id, restaurantName: restaurants[1].name, name: "Veg Dum Biryani", price: 229, category: "Biryani", isVeg: true, description: "Mixed sabziyan aur paneer ke saath dum pakka biryani — vegetarians ke liye khass", image: "https://images.unsplash.com/photo-1516714435131-44d6b64dc6a2?w=400" },
    { restaurantId: restaurants[1]._id, restaurantName: restaurants[1].name, name: "Haleem (Bowl)", price: 199, category: "Specials", isVeg: false, description: "Gosht aur daal ka slow cooked mash — Hyderabad ki shan, eid ka zaika", image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=400" },
    { restaurantId: restaurants[1]._id, restaurantName: restaurants[1].name, name: "Mirchi Ka Salan", price: 120, category: "Sides", isVeg: true, description: "A tangy Hyderabadi chilli curry traditionally served with biryani.", image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400" },

    // Punjabi Tadka Haveli (restaurants[2])
    { restaurantId: restaurants[2]._id, restaurantName: restaurants[2].name, name: "Butter Chicken", price: 340, category: "Non-Veg", isVeg: false, description: "Chargrilled chicken in a smooth tomato and cream sauce.", image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400" },
    { restaurantId: restaurants[2]._id, restaurantName: restaurants[2].name, name: "Dal Tadka", price: 160, category: "Dal & Sabzi", isVeg: true, description: "Yellow lentils finished with a cumin and ghee tempering.", image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400" },
    { restaurantId: restaurants[2]._id, restaurantName: restaurants[2].name, name: "Amritsari Kulcha", price: 80, category: "Breads", isVeg: true, description: "Fluffy potato-stuffed kulcha baked in a tandoor, served with chickpea curry.", image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400" },
    { restaurantId: restaurants[2]._id, restaurantName: restaurants[2].name, name: "Shahi Paneer", price: 280, category: "Dal & Sabzi", isVeg: true, description: "Fresh paneer in a rich cream and cashew sauce.", image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400" },
    { restaurantId: restaurants[2]._id, restaurantName: restaurants[2].name, name: "Sweet Lassi", price: 70, category: "Drinks", isVeg: true, description: "Ludhiana style thick lassi with chini aur ek pinch of elaichi", image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=400" },

    // Mumbai Street Chaat (restaurants[3])
    { restaurantId: restaurants[3]._id, restaurantName: restaurants[3].name, name: "Vada Pav (2 Pcs)", price: 60, category: "Mumbai Specials", isVeg: true, description: "Mumbai ka asli street vada pav — aloo tikki fried in besan saath green chutney", image: "https://images.unsplash.com/photo-1626132647523-68c4f6d11c1f?w=400" },
    { restaurantId: restaurants[3]._id, restaurantName: restaurants[3].name, name: "Pav Bhaji", price: 120, category: "Mumbai Specials", isVeg: true, description: "Spiced vegetable mash with butter-toasted pav.", image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400" },
    { restaurantId: restaurants[3]._id, restaurantName: restaurants[3].name, name: "Bhel Puri", price: 80, category: "Chaat", isVeg: true, description: "Murmura, sev, pyaaz, tamatar aur khatti meethi chutney ka perfect mix", image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400" },
    { restaurantId: restaurants[3]._id, restaurantName: restaurants[3].name, name: "Pani Puri (6 Pcs)", price: 70, category: "Chaat", isVeg: true, description: "Crisp puris filled with potato, chickpeas and spiced water.", image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400" },
    { restaurantId: restaurants[3]._id, restaurantName: restaurants[3].name, name: "Sev Puri (6 Pcs)", price: 90, category: "Chaat", isVeg: true, description: "Crispy puri pe aloo, meethi chutney, green chutney aur sev ka crunch", image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400" },

    // Rajasthani Rasoi (restaurants[4])
    { restaurantId: restaurants[4]._id, restaurantName: restaurants[4].name, name: "Dal Baati Churma", price: 280, category: "Rajasthani Specials", isVeg: true, description: "Rajasthani baked wheat balls, lentil curry and sweet churma.", image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400" },
    { restaurantId: restaurants[4]._id, restaurantName: restaurants[4].name, name: "Gatte Ki Sabzi", price: 180, category: "Dal & Sabzi", isVeg: true, description: "Gram-flour dumplings in a spiced yoghurt gravy.", image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=400" },
    { restaurantId: restaurants[4]._id, restaurantName: restaurants[4].name, name: "Laal Maas", price: 380, category: "Non-Veg", isVeg: false, description: "Rajasthani red chili mutton curry — spicy, bold aur ekdum authentic", image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400" },
    { restaurantId: restaurants[4]._id, restaurantName: restaurants[4].name, name: "Ker Sangri", price: 200, category: "Rajasthani Specials", isVeg: true, description: "Desert beans aur berries ki traditional sabzi — Rajasthan ka unique zaika", image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400" },
    { restaurantId: restaurants[4]._id, restaurantName: restaurants[4].name, name: "Malpua with Rabdi", price: 150, category: "Desserts", isVeg: true, description: "Tali hui meethi puri rabdi ke saath — Rajasthani mithaas jo dil khush kar de", image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400" },

    // South Spice Udupi (restaurants[5])
    { restaurantId: restaurants[5]._id, restaurantName: restaurants[5].name, name: "Masala Dosa", price: 120, category: "South Indian", isVeg: true, description: "Crispy rice crepe stuffed with spiced potato masala, served with sambar aur 3 chutneys", image: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=400" },
    { restaurantId: restaurants[5]._id, restaurantName: restaurants[5].name, name: "Idli Sambar (4 Pcs)", price: 90, category: "South Indian", isVeg: true, description: "Soft steamed rice idli with hot sambar aur coconut chutney — healthy breakfast", image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400" },
    { restaurantId: restaurants[5]._id, restaurantName: restaurants[5].name, name: "Medu Vada (2 Pcs)", price: 70, category: "South Indian", isVeg: true, description: "Crisp lentil fritters served with hot sambar.", image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400" },
    { restaurantId: restaurants[5]._id, restaurantName: restaurants[5].name, name: "Rava Uttapam", price: 110, category: "South Indian", isVeg: true, description: "Thick semolina pancake with onion, tomato, green chili topping — filling breakfast", image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400" },
    { restaurantId: restaurants[5]._id, restaurantName: restaurants[5].name, name: "Filter Coffee", price: 50, category: "Drinks", isVeg: true, description: "Freshly brewed South Indian filter coffee, served frothy.", image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=400" },
  ];

  await MenuItem.insertMany(menuItems);
  console.log("🍱 Indian menu items add kar diye:", menuItems.length);

  // Create a default admin user
  const bcrypt = await import("bcryptjs");
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash("admin123", salt);
  
  await User.create({
    name: "Super Admin",
    email: "admin@foodiehub.com",
    password: adminPassword,
    role: "admin",
    phone: "+91 99999 00000",
  });

  console.log("👤 Admin user banaya: admin@foodiehub.com / admin123");
  console.log("Seed complete. FoodieHub is ready.");
}

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDatabase();

    if (process.env.RESET_DATABASE_ON_START === "true") {
      await seedIndianData();
    }

    httpServer.listen(PORT, () => {
      console.log(`FoodieHub server is running on port ${PORT}.`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();

export { io };