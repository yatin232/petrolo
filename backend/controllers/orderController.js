import mongoose from "mongoose";
import Order from "../models/Order.js";
import Fuel from "../models/Fuel.js";
import Address from "../models/Address.js";
import DeliveryPartner from "../models/DeliveryPartner.js";
import { generateOrderId } from "../utils/orderId.js";
import { getDeliveryFee } from "../utils/pricing.js";
import { canTransition } from "../utils/status.js";

function orderIdFilter(id) {
  return mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { orderId: id };
}

export async function createOrder(req, res) {
  const { fuelId, quantity, addressId, paymentMethod = "cash_on_delivery" } = req.body;

  if (!fuelId || !quantity || !addressId) {
    return res.status(400).json({
      success: false,
      message: "fuelId, quantity and addressId are required"
    });
  }

  const fuel = await Fuel.findOne({ _id: fuelId, isAvailable: true });
  const address = await Address.findOne({ _id: addressId, user: req.user._id });

  if (!fuel) return res.status(404).json({ success: false, message: "Fuel unavailable" });
  if (!address) return res.status(404).json({ success: false, message: "Address not found" });

  const qty = Number(quantity);
  if (!Number.isFinite(qty) || qty < 1 || qty > 1000) {
    return res.status(400).json({ success: false, message: "Invalid quantity" });
  }

  if (!["cash_on_delivery", "online", "upi"].includes(paymentMethod)) {
    return res.status(400).json({ success: false, message: "Invalid payment method" });
  }

  const pricePerLiter = fuel.pricePerLiter;
  const fuelAmount = Number((qty * pricePerLiter).toFixed(2));
  const deliveryFee = getDeliveryFee();
  const totalAmount = Number((fuelAmount + deliveryFee).toFixed(2));

  const order = await Order.create({
    orderId: generateOrderId(),
    user: req.user._id,
    fuel: fuel._id,
    fuelType: fuel.type,
    quantity: qty,
    pricePerLiter,
    fuelAmount,
    deliveryFee,
    totalAmount,
    deliveryAddress: {
      label: address.label,
      fullAddress: address.fullAddress,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      latitude: address.latitude,
      longitude: address.longitude
    },
    paymentMethod,
    estimatedDeliveryTime: new Date(Date.now() + 45 * 60 * 1000)
  });

  const populated = await Order.findById(order._id)
    .populate("fuel", "name type pricePerLiter")
    .populate({ path: "deliveryPartner", populate: { path: "user", select: "name phone" } });

  res.status(201).json({ success: true, message: "Order created", data: populated });
}

export async function listMyOrders(req, res) {
  const orders = await Order.find({ user: req.user._id })
    .populate("fuel", "name type pricePerLiter")
    .populate({ path: "deliveryPartner", populate: { path: "user", select: "name phone" } })
    .sort({ createdAt: -1 });

  res.json({ success: true, data: orders });
}

export async function getOrder(req, res) {
  const base = orderIdFilter(req.params.id);
  const filter = req.user.role === "admin"
    ? base
    : { ...base, user: req.user._id };

  const order = await Order.findOne(filter)
    .populate("fuel", "name type pricePerLiter")
    .populate({ path: "deliveryPartner", populate: { path: "user", select: "name phone" } });

  if (!order) return res.status(404).json({ success: false, message: "Order not found" });
  res.json({ success: true, data: order });
}

export async function tracking(req, res) {
  const base = orderIdFilter(req.params.id);
  const filter = req.user.role === "admin"
    ? base
    : { ...base, user: req.user._id };

  const order = await Order.findOne(filter)
    .populate({ path: "deliveryPartner", populate: { path: "user", select: "name phone" } });

  if (!order) return res.status(404).json({ success: false, message: "Order not found" });

  res.json({
    success: true,
    data: {
      _id: order._id,
      orderId: order.orderId,
      status: order.status,
      estimatedDeliveryTime: order.estimatedDeliveryTime,
      deliveryPartner: order.deliveryPartner
    }
  });
}

export async function cancelOrder(req, res) {
  const filter = { ...orderIdFilter(req.params.id), user: req.user._id };
  const order = await Order.findOne(filter);
  if (!order) return res.status(404).json({ success: false, message: "Order not found" });

  if (!canTransition(order.status, "cancelled")) {
    return res.status(400).json({ success: false, message: `Cannot cancel an order in ${order.status} status` });
  }

  order.status = "cancelled";
  await order.save();

  if (order.deliveryPartner) {
    await DeliveryPartner.findByIdAndUpdate(order.deliveryPartner, {
      $set: { isAvailable: true }
    });
  }

  res.json({ success: true, message: "Order cancelled", data: order });
}

export async function claimOrder(req, res) {
  const partner = await DeliveryPartner.findOne({ user: req.user._id });
  if (!partner) {
    return res.status(404).json({ success: false, message: "Partner profile not found" });
  }

  const filter = {
    ...orderIdFilter(req.params.id),
    status: "confirmed",
    deliveryPartner: null
  };

  const order = await Order.findOneAndUpdate(
    filter,
    { $set: { deliveryPartner: partner._id, status: "assigned" } },
    { new: true }
  )
    .populate("user", "name phone")
    .populate("fuel", "name type pricePerLiter")
    .populate({ path: "deliveryPartner", populate: { path: "user", select: "name phone" } });

  if (!order) {
    return res.status(409).json({
      success: false,
      message: "Order is no longer available to claim"
    });
  }

  partner.isAvailable = false;
  await partner.save();

  res.json({ success: true, message: "Order claimed", data: order });
}

export async function updateStatus(req, res) {
  const { status } = req.body;
  const order = await Order.findOne(orderIdFilter(req.params.id));

  if (!order) return res.status(404).json({ success: false, message: "Order not found" });

  if (!canTransition(order.status, status)) {
    return res.status(400).json({
      success: false,
      message: `Invalid status transition: ${order.status} → ${status}`
    });
  }

  if (req.user.role === "partner") {
    const partner = await DeliveryPartner.findOne({ user: req.user._id });
    if (!partner || !order.deliveryPartner || String(order.deliveryPartner) !== String(partner._id)) {
      return res.status(403).json({ success: false, message: "Order is not assigned to you" });
    }
  }

  order.status = status;
  await order.save();

  if (order.deliveryPartner) {
    if (status === "delivered") {
      await DeliveryPartner.findByIdAndUpdate(order.deliveryPartner, {
        $inc: { totalDeliveries: 1 },
        $set: { isAvailable: true }
      });
    } else if (status === "cancelled") {
      await DeliveryPartner.findByIdAndUpdate(order.deliveryPartner, {
        $set: { isAvailable: true }
      });
    }
  }

  res.json({ success: true, message: "Order status updated", data: order });
}