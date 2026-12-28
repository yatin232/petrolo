import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  fuel: { type: mongoose.Schema.Types.ObjectId, ref: "Fuel", required: true },
  fuelType: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1, max: 1000 },
  pricePerLiter: { type: Number, required: true, min: 0 },
  fuelAmount: { type: Number, required: true, min: 0 },
  deliveryFee: { type: Number, required: true, min: 0 },
  totalAmount: { type: Number, required: true, min: 0 },
  deliveryAddress: {
    label: String,
    fullAddress: String,
    city: String,
    state: String,
    pincode: String,
    latitude: Number,
    longitude: Number
  },
  status: {
    type: String,
    enum: ["pending", "confirmed", "assigned", "out_for_delivery", "delivered", "cancelled"],
    default: "pending",
    index: true
  },
  paymentMethod: { type: String, enum: ["cash_on_delivery", "online", "upi"], default: "cash_on_delivery" },
  paymentStatus: { type: String, enum: ["pending", "paid", "failed", "refunded"], default: "pending" },
  deliveryPartner: { type: mongoose.Schema.Types.ObjectId, ref: "DeliveryPartner", default: null },
  estimatedDeliveryTime: Date
}, { timestamps: true });

export default mongoose.model("Order", orderSchema);