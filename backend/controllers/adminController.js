import mongoose from "mongoose";
import User from "../models/User.js";
import Order from "../models/Order.js";
import DeliveryPartner from "../models/DeliveryPartner.js";
import { canTransition } from "../utils/status.js";

function orderIdFilter(id) {
  return mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { orderId: id };
}

function populateOrder(query) {
  return query
    .populate("user", "name email phone")
    .populate("fuel", "name type pricePerLiter")
    .populate({ path: "deliveryPartner", populate: { path: "user", select: "name phone" } });
}

export async function dashboard(_req, res) {
  const [totalCustomers, totalOrders, pendingOrders, completedOrders, cancelledOrders, partners, revenue] =
    await Promise.all([
      User.countDocuments({ role: "customer" }),
      Order.countDocuments(),
      Order.countDocuments({ status: { $in: ["pending", "confirmed", "assigned", "out_for_delivery"] } }),
      Order.countDocuments({ status: "delivered" }),
      Order.countDocuments({ status: "cancelled" }),
      DeliveryPartner.countDocuments(),
      Order.aggregate([
        { $match: { status: "delivered", paymentStatus: { $in: ["paid", "pending"] } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } }
      ])
    ]);

  res.json({
    success: true,
    data: {
      totalCustomers,
      totalOrders,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      activePartners: partners,
      totalRevenue: revenue[0]?.total || 0
    }
  });
}

export async function orders(req, res) {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.fuelType) filter.fuelType = req.query.fuelType;

  const data = await Order.find(filter)
    .populate("user", "name email phone")
    .populate("fuel", "name type pricePerLiter")
    .populate({ path: "deliveryPartner", populate: { path: "user", select: "name phone" } })
    .sort({ createdAt: -1 });

  res.json({ success: true, data });
}

export async function customers(_req, res) {
  const data = await User.find({ role: "customer" }).select("-password").sort({ createdAt: -1 });
  res.json({ success: true, data });
}

export async function partners(_req, res) {
  const data = await DeliveryPartner.find()
    .populate("user", "name email phone")
    .sort({ createdAt: -1 });
  res.json({ success: true, data });
}

export async function assignPartner(req, res) {
  const { partnerId } = req.body;
  if (!partnerId) return res.status(400).json({ success: false, message: "partnerId is required" });

  const partner = await DeliveryPartner.findById(partnerId);
  if (!partner) return res.status(404).json({ success: false, message: "Partner not found" });

  const order = await Order.findOne(orderIdFilter(req.params.id));
  if (!order) return res.status(404).json({ success: false, message: "Order not found" });

  if (!["pending", "confirmed", "assigned"].includes(order.status)) {
    return res.status(400).json({ success: false, message: "Order cannot be assigned in its current status" });
  }

  if (order.deliveryPartner && String(order.deliveryPartner) !== String(partner._id)) {
    await DeliveryPartner.findByIdAndUpdate(order.deliveryPartner, {
      $set: { isAvailable: true }
    });
  }

  order.deliveryPartner = partner._id;
  order.status = "assigned";
  await order.save();

  partner.isAvailable = false;
  await partner.save();

  const populated = await populateOrder(Order.findById(order._id));
  res.json({ success: true, message: "Partner assigned", data: populated });
}

export async function updateOrderStatus(req, res) {
  const { status } = req.body;
  const order = await Order.findOne(orderIdFilter(req.params.id));
  if (!order) return res.status(404).json({ success: false, message: "Order not found" });

  if (!canTransition(order.status, status)) {
    return res.status(400).json({
      success: false,
      message: `Invalid status transition: ${order.status} → ${status}`
    });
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

  const populated = await populateOrder(Order.findById(order._id));
  res.json({ success: true, message: "Order updated", data: populated });
}