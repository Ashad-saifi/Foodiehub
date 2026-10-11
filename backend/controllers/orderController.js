import Order from "../models/Order.js";
import MenuItem from "../models/MenuItem.js";
import Restaurant from "../models/Restaurant.js";
import User from "../models/User.js";
import Cart from "../models/Cart.js";

// Place a new order
export const placeOrder = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.body.restaurantId);
    if (!restaurant || !restaurant.isOpen) {
      return res.status(400).json({ message: "This restaurant is not accepting orders right now." });
    }
    if (!Array.isArray(req.body.items) || req.body.items.length === 0) {
      return res.status(400).json({ message: "An order must contain at least one menu item." });
    }

    const menuItemIds = req.body.items.map(item => item.itemId);
    const menuItems = await MenuItem.find({
      _id: { $in: menuItemIds },
      restaurantId: restaurant._id,
      isAvailable: true,
    });
    if (menuItems.length !== req.body.items.length) {
      return res.status(400).json({ message: "A menu item is unavailable. Refresh the menu and try again." });
    }

    const items = req.body.items.map(item => {
      const menuItem = menuItems.find(availableItem => String(availableItem._id) === String(item.itemId));
      return {
        itemId: String(menuItem._id),
        name: menuItem.name,
        price: menuItem.price,
        quantity: Math.max(1, Number(item.quantity) || 1),
        category: menuItem.category || "",
      };
    });
    const customer = await User.findById(req.user.userId);
    const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
    const deliveryFee = subtotal > 299 ? 0 : 35;
    const taxesAndCharges = Math.round(subtotal * 0.05);
    const deliveryWindow = String(restaurant.deliveryTime || "");
    const deliveryMinutes = deliveryWindow.match(/\d+/g)?.map(Number) || [];
    const estimatedMinutes = deliveryMinutes.length ? Math.max(...deliveryMinutes) : 30;
    const order = new Order({
      customerId: req.user.userId,
      customerName: customer.name,
      customerPhone: req.body.customerPhone || customer.phone,
      customerAddress: req.body.customerAddress,
      restaurantId: restaurant._id,
      restaurantName: restaurant.name,
      items,
      totalAmount: subtotal + deliveryFee + taxesAndCharges,
      paymentMethod: req.body.paymentMethod,
      status: "placed",
      estimatedDeliveryAt: new Date(Date.now() + estimatedMinutes * 60_000),
    });
    const saved = await order.save();
    await Cart.findOneAndDelete({ userId: req.user.userId }).catch(error => {
      console.error("Order saved but MongoDB cart cleanup failed:", error.message);
    });

    const io = req.app.get("io");
    if (io) {
      // Notify restaurant owner in real-time
      io.to(`restaurant_${saved.restaurantId}`).emit("new_order", saved);
      io.to("admins").emit("order_placed", saved);
    }

    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get orders for a restaurant (owner view)
export const getRestaurantOrders = async (req, res) => {
  try {
    if (req.user.role !== "admin" && String(req.user.restaurantId) !== String(req.params.restaurantId)) {
      return res.status(403).json({ message: "You can only view orders for your own restaurant." });
    }
    const orders = await Order.find({ restaurantId: req.params.restaurantId })
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get orders for a customer
export const getCustomerOrders = async (req, res) => {
  try {
    if (req.user.role !== "admin" && String(req.user.userId) !== String(req.params.customerId)) {
      return res.status(403).json({ message: "You can only view your own orders." });
    }
    const orders = await Order.find({ customerId: req.params.customerId })
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found." });
    const isCustomer = String(order.customerId) === String(req.user.userId);
    const isOwner = String(order.restaurantId) === String(req.user.restaurantId);
    if (!isCustomer && !isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "You do not have permission to view this order." });
    }
    res.json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update order status (restaurant owner)
export const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found." });
    if (req.user.role !== "admin" && String(req.user.restaurantId) !== String(order.restaurantId)) {
      return res.status(403).json({ message: "You can only update orders for your own restaurant." });
    }

    const updated = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status, updatedAt: Date.now() },
      { new: true }
    );

    const io = req.app.get("io");
    if (io) {
      // Notify customer
      io.to(`order_${updated._id}`).emit("order_status_updated", updated);
      // Notify restaurant room
      io.to(`restaurant_${updated.restaurantId}`).emit("order_status_changed", updated);
      io.to("admins").emit("order_updated", updated);
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get all orders (admin)
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete order
export const deleteOrder = async (req, res) => {
  try {
    await Order.findByIdAndDelete(req.params.id);
    res.json({ message: "Order deleted." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
