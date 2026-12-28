import crypto from "crypto";
import mongoose from "mongoose";
import Payment from "../models/Payment.js";
import Order from "../models/Order.js";

const ALLOWED_METHODS = ["cash_on_delivery", "online", "upi"];

function orderQuery(id, userId) {
  const byId = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { orderId: id };
  return { ...byId, user: userId };
}

export async function createPayment(req, res) {
  const { orderId, method = "cash_on_delivery", upiId } = req.body;

  if (!orderId) {
    return res.status(400).json({ success: false, message: "orderId is required" });
  }

  if (!ALLOWED_METHODS.includes(method)) {
    return res.status(400).json({ success: false, message: "Unsupported payment method" });
  }

  const order = await Order.findOne(orderQuery(orderId, req.user._id));
  if (!order) return res.status(404).json({ success: false, message: "Order not found" });

  let status = "pending";
  let transactionId;
  let cleanUpiId;

  if (method === "upi") {
    cleanUpiId = String(upiId || "").trim().toLowerCase();
    if (!/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(cleanUpiId)) {
      return res.status(400).json({ success: false, message: "Please enter a valid UPI ID (e.g. name@upi)" });
    }
    status = "paid";
    transactionId = `UPI-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  }

  const updateFields = {
    order: order._id,
    user: req.user._id,
    amount: order.totalAmount,
    method,
    status,
    ...(cleanUpiId ? { upiId: cleanUpiId } : {}),
    ...(transactionId ? { transactionId } : {})
  };

  const payment = await Payment.findOneAndUpdate(
    { order: order._id },
    updateFields,
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  if (order.paymentMethod !== method || order.paymentStatus !== status) {
    order.paymentMethod = method;
    order.paymentStatus = status;
    await order.save();
  }

  res.status(201).json({ success: true, data: payment });
}

export async function getPayment(req, res) {
  const order = await Order.findOne(orderQuery(req.params.orderId, req.user._id));
  if (!order) return res.status(404).json({ success: false, message: "Order not found" });

  const payment = await Payment.findOne({ order: order._id, user: req.user._id });
  if (!payment) return res.status(404).json({ success: false, message: "Payment not found" });
  res.json({ success: true, data: payment });
}