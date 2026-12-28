import User from "../models/User.js";

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function normalizeMobileNumber(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (!digits) return "";
  const normalized = digits.startsWith("91") && digits.length > 10 ? digits.slice(2) : digits;
  if (!/^[6-9]\d{9}$/.test(normalized)) return "";
  return `+91${normalized}`;
}

export async function profile(req, res) {
  res.json({ success: true, data: req.user });
}

export async function updateProfile(req, res) {
  const update = {};

  if (req.body.name !== undefined) {
    const name = String(req.body.name).trim();
    if (!name || name.length > 80) {
      return res.status(400).json({ success: false, message: "Name must be between 1 and 80 characters" });
    }
    update.name = name;
  }

  if (req.body.email !== undefined) {
    const email = String(req.body.email).trim().toLowerCase();
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: "A valid email address is required" });
    }
    if (email !== req.user.email) {
      update.email = email;
      update.emailVerified = false;
    }
  }

  const rawPhone = req.body.mobile !== undefined ? req.body.mobile : req.body.phone;
  if (rawPhone !== undefined) {
    const normalized = normalizeMobileNumber(rawPhone);
    if (!normalized) {
      return res.status(400).json({ success: false, message: "A valid Indian mobile number is required" });
    }
    update.phone = normalized;
    update.mobile = normalized;
  }

  if (Object.keys(update).length === 0) {
    return res.status(400).json({ success: false, message: "No valid profile fields provided" });
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: update },
    { new: true, runValidators: true }
  ).select("-password");

  res.json({ success: true, data: user });
}
