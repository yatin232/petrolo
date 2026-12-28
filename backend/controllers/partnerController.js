import DeliveryPartner from "../models/DeliveryPartner.js";
import Order from "../models/Order.js";

export async function listPartners(_req, res) {
  const partners = await DeliveryPartner.find()
    .populate("user", "name email phone")
    .sort({ isAvailable: -1, rating: -1 });
  res.json({ success: true, data: partners });
}

export async function myPartner(req, res) {
  const partner = await DeliveryPartner.findOne({ user: req.user._id }).populate("user", "name email phone");
  if (!partner) return res.status(404).json({ success: false, message: "Partner profile not found" });
  res.json({ success: true, data: partner });
}

export async function setAvailability(req, res) {
  const partner = await DeliveryPartner.findOneAndUpdate(
    { user: req.user._id },
    { isAvailable: Boolean(req.body.isAvailable) },
    { new: true }
  ).populate("user", "name email phone");
  if (!partner) return res.status(404).json({ success: false, message: "Partner profile not found" });
  res.json({ success: true, data: partner });
}

export async function setLocation(req, res) {
  const { latitude, longitude } = req.body;
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return res.status(400).json({ success: false, message: "Valid latitude and longitude are required" });
  }
  const partner = await DeliveryPartner.findOneAndUpdate(
    { user: req.user._id },
    { currentLocation: { latitude: lat, longitude: lng } },
    { new: true }
  ).populate("user", "name email phone");
  if (!partner) return res.status(404).json({ success: false, message: "Partner profile not found" });
  res.json({ success: true, data: partner });
}

export async function myOrders(req, res) {
  const partner = await DeliveryPartner.findOne({ user: req.user._id });
  if (!partner) return res.status(404).json({ success: false, message: "Partner profile not found" });

  const orders = await Order.find({ deliveryPartner: partner._id })
    .populate("user", "name phone")
    .populate("fuel", "name type pricePerLiter")
    .sort({ createdAt: -1 });

  res.json({ success: true, data: orders });
}

export async function availableOrders(req, res) {
  const partner = await DeliveryPartner.findOne({ user: req.user._id });
  if (!partner) return res.status(404).json({ success: false, message: "Partner profile not found" });

  const orders = await Order.find({ status: "confirmed", deliveryPartner: null })
    .populate("user", "name phone")
    .populate("fuel", "name type pricePerLiter")
    .sort({ createdAt: -1 });

  res.json({ success: true, data: orders });
}