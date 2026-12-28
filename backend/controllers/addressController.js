import Address from "../models/Address.js";

const ALLOWED_FIELDS = [
  "label",
  "fullAddress",
  "city",
  "state",
  "pincode",
  "latitude",
  "longitude",
  "isDefault"
];

function pickAddressFields(body = {}) {
  const payload = {};
  for (const key of ALLOWED_FIELDS) {
    if (body[key] === undefined) continue;
    if (key === "isDefault") {
      payload.isDefault = Boolean(body.isDefault);
    } else if (key === "latitude" || key === "longitude") {
      if (body[key] === null || body[key] === "") {
        payload[key] = null;
      } else {
        const num = Number(body[key]);
        if (!Number.isFinite(num)) {
          const err = new Error(`Invalid ${key} value`);
          err.statusCode = 400;
          throw err;
        }
        payload[key] = num;
      }
    } else {
      payload[key] = typeof body[key] === "string" ? body[key].trim() : body[key];
    }
  }
  return payload;
}

export async function listAddresses(req, res) {
  const addresses = await Address.find({ user: req.user._id }).sort({ isDefault: -1, createdAt: -1 });
  res.json({ success: true, data: addresses });
}

export async function createAddress(req, res) {
  const data = pickAddressFields(req.body);
  if (!data.label || !data.fullAddress) {
    return res.status(400).json({ success: false, message: "label and fullAddress are required" });
  }

  const address = await Address.create({ ...data, user: req.user._id });
  if (address.isDefault) {
    await Address.updateMany(
      { user: req.user._id, _id: { $ne: address._id } },
      { $set: { isDefault: false } }
    );
  }
  res.status(201).json({ success: true, data: address });
}

export async function updateAddress(req, res) {
  const data = pickAddressFields(req.body);
  const address = await Address.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $set: data },
    { new: true, runValidators: true }
  );
  if (!address) return res.status(404).json({ success: false, message: "Address not found" });
  if (address.isDefault) {
    await Address.updateMany(
      { user: req.user._id, _id: { $ne: address._id } },
      { $set: { isDefault: false } }
    );
  }
  res.json({ success: true, data: address });
}

export async function deleteAddress(req, res) {
  const address = await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!address) return res.status(404).json({ success: false, message: "Address not found" });
  res.json({ success: true, message: "Address deleted" });
}
