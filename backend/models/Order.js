import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  customerName: { type: String, required: true },
  customerPhone: { type: String },
  customerAddress: { type: String, required: true },
  restaurantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Restaurant",
  },
  restaurantName: { type: String },
  items: [
    {
      itemId: String,
      name: String,
      price: Number,
      quantity: Number,
      category: String,
    },
  ],
  totalAmount: { type: Number, required: true },
  status: {
    type: String,
    enum: ["placed", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"],
    default: "placed",
  },
  paymentMethod: { type: String, default: "Cash on Delivery" },
  estimatedDeliveryAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const Order = mongoose.model("Order", orderSchema);
export default Order;
