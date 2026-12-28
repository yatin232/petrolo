import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true, min: 0 },
  method: { type: String, enum: ["cash_on_delivery", "online", "upi"], required: true },
  status: { type: String, enum: ["pending", "paid", "failed", "refunded"], default: "pending" },
  upiId: { type: String, trim: true },
  transactionId: { type: String, sparse: true, unique: true }
}, { timestamps: true });

export default mongoose.model("Payment", paymentSchema);