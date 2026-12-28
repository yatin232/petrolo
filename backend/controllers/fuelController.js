import Fuel from "../models/Fuel.js";

export async function listFuels(_req, res) {
  const fuels = await Fuel.find({ isAvailable: true }).sort({ type: 1 });
  res.json({ success: true, data: fuels });
}

export async function getFuel(req, res) {
  const fuel = await Fuel.findById(req.params.id);
  if (!fuel) return res.status(404).json({ success: false, message: "Fuel not found" });
  res.json({ success: true, data: fuel });
}

const FUEL_FIELDS = ["name", "type", "pricePerLiter", "isAvailable"];

function pickFuelFields(body = {}) {
  const out = {};
  for (const key of FUEL_FIELDS) {
    if (body[key] !== undefined) out[key] = body[key];
  }
  return out;
}

export async function createFuel(req, res) {
  const fuel = await Fuel.create(pickFuelFields(req.body));
  res.status(201).json({ success: true, data: fuel });
}

export async function updateFuel(req, res) {
  const fuel = await Fuel.findByIdAndUpdate(
    req.params.id,
    { $set: pickFuelFields(req.body) },
    { new: true, runValidators: true }
  );
  if (!fuel) return res.status(404).json({ success: false, message: "Fuel not found" });
  res.json({ success: true, data: fuel });
}

export async function deleteFuel(req, res) {
  const fuel = await Fuel.findByIdAndDelete(req.params.id);
  if (!fuel) return res.status(404).json({ success: false, message: "Fuel not found" });
  res.json({ success: true, message: "Fuel deleted" });
}