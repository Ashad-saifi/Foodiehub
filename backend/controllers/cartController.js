import Cart from "../models/Cart.js";
import MenuItem from "../models/MenuItem.js";

const cartResponse = (cart) => ({
  items: (cart?.items || []).map(item => ({
    id: String(item.menuItemId),
    menuItemId: String(item.menuItemId),
    name: item.name,
    price: item.price,
    quantity: item.quantity,
    restaurantId: String(item.restaurantId),
    restaurantName: item.restaurantName,
    category: item.category || "",
    image: item.image || "",
  })),
});

export const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.userId });
    res.json(cartResponse(cart));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addCartItem = async (req, res) => {
  try {
    const menuItem = await MenuItem.findOne({ _id: req.body.menuItemId, isAvailable: true });
    if (!menuItem) return res.status(404).json({ message: "This menu item is unavailable." });

    let cart = await Cart.findOne({ userId: req.user.userId });
    if (!cart) cart = new Cart({ userId: req.user.userId, items: [] });

    if (cart.items.length && String(cart.items[0].restaurantId) !== String(menuItem.restaurantId)) {
      return res.status(409).json({ message: "A cart can contain items from only one restaurant." });
    }

    const existing = cart.items.find(item => String(item.menuItemId) === String(menuItem._id));
    if (existing) {
      existing.quantity += Math.max(1, Number(req.body.quantity) || 1);
    } else {
      cart.items.push({
        menuItemId: menuItem._id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: Math.max(1, Number(req.body.quantity) || 1),
        restaurantId: menuItem.restaurantId,
        restaurantName: menuItem.restaurantName,
        category: menuItem.category,
        image: menuItem.image,
      });
    }

    await cart.save();
    res.json(cartResponse(cart));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateCartItem = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.userId });
    if (!cart) return res.status(404).json({ message: "Cart not found." });

    const index = cart.items.findIndex(item => String(item.menuItemId) === String(req.params.itemId));
    if (index < 0) return res.status(404).json({ message: "Cart item not found." });

    const quantity = Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > 99) {
      return res.status(400).json({ message: "Quantity must be between 0 and 99." });
    }
    if (quantity === 0) cart.items.splice(index, 1);
    else cart.items[index].quantity = quantity;

    await cart.save();
    res.json(cartResponse(cart));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const clearCart = async (req, res) => {
  try {
    await Cart.findOneAndDelete({ userId: req.user.userId });
    res.json({ items: [] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};