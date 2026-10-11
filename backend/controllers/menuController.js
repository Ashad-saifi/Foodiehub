import MenuItem from "../models/MenuItem.js";

// Get menu items for a restaurant
export const getMenuByRestaurant = async (req, res) => {
  try {
    const items = await MenuItem.find({ restaurantId: req.params.restaurantId });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add menu item (owner only)
export const addMenuItem = async (req, res) => {
  try {
    if (req.user.role !== "admin" && String(req.user.restaurantId) !== String(req.body.restaurantId)) {
      return res.status(403).json({ message: "You can only manage your own restaurant menu." });
    }

    const item = new MenuItem(req.body);
    const saved = await item.save();

    const io = req.app.get("io");
    if (io) {
      io.to(`restaurant_${req.body.restaurantId}`).emit("menu_item_added", saved);
      io.emit("menu_updated", { restaurantId: req.body.restaurantId, item: saved, action: "added" });
    }

    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update menu item
export const updateMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Menu item not found." });
    if (req.user.role !== "admin" && String(req.user.restaurantId) !== String(item.restaurantId)) {
      return res.status(403).json({ message: "You can only manage your own restaurant menu." });
    }

    const allowedFields = ["name", "price", "category", "image", "description", "isVeg", "isAvailable"];
    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([field]) => allowedFields.includes(field))
    );
    const updated = await MenuItem.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });

    const io = req.app.get("io");
    if (io) {
      io.emit("menu_updated", { restaurantId: updated.restaurantId, item: updated, action: "updated" });
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete menu item
export const deleteMenuItem = async (req, res) => {
  try {
    const existing = await MenuItem.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Menu item not found." });
    if (req.user.role !== "admin" && String(req.user.restaurantId) !== String(existing.restaurantId)) {
      return res.status(403).json({ message: "You can only manage your own restaurant menu." });
    }
    const item = await MenuItem.findByIdAndDelete(req.params.id);

    const io = req.app.get("io");
    if (io) {
      io.emit("menu_updated", { restaurantId: item?.restaurantId, itemId: req.params.id, action: "deleted" });
    }

    res.json({ message: "Menu item deleted." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
