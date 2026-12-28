import crypto from "crypto";
import User from "../models/User.js";
import OtpVerification from "../models/OtpVerification.js";
import { signToken } from "../utils/token.js";
import { generateOtp, hashOtp, sendOtpEmail } from "../services/emailService.js";

const OTP_EXPIRY_MINUTES = Number(process.env.OTP_EXPIRY_MINUTES || 5);
const MAX_OTP_ATTEMPTS = 5;

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function normalizeMobileNumber(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (!digits) return "";

  const normalized = digits.startsWith("91") && digits.length > 10 ? digits.slice(2) : digits;
  if (!/^[6-9]\d{9}$/.test(normalized)) {
    return "";
  }

  return `+91${normalized}`;
}

function sanitizeUser(user) {
  if (!user) return null;
  const safeUser = user.toObject ? user.toObject() : { ...user };
  delete safeUser.password;
  return safeUser;
}

function isNotExpired(expiresAt) {
  return new Date(expiresAt).getTime() > Date.now();
}

function isDevOtpActive() {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.DEV_OTP_ENABLED === "true" &&
    typeof process.env.DEV_OTP === "string" &&
    /^\d{6}$/.test(process.env.DEV_OTP)
  );
}

export async function sendOtp(req, res) {
  const email = normalizeEmail(req.body?.email);
  const purpose = String(req.body?.purpose || "login");

  if (!email || !isValidEmail(email)) {
    return res.status(400).json({ success: false, code: "INVALID_EMAIL", message: "A valid email is required." });
  }

  if (!['login', 'signup'].includes(purpose)) {
    return res.status(400).json({ success: false, code: "INVALID_PURPOSE", message: "OTP purpose is invalid." });
  }

  if (purpose === "login") {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        code: "USER_NOT_FOUND",
        message: "Account not found. Please sign up first."
      });
    }
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        code: "ACCOUNT_INACTIVE",
        message: "This account has been deactivated."
      });
    }
  }

  if (purpose === "signup") {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ success: false, code: "EMAIL_ALREADY_REGISTERED", message: "This email is already registered." });
    }
  }

  const useDevOtp = isDevOtpActive();
  const otp = useDevOtp ? process.env.DEV_OTP : generateOtp();
  const otpHash = hashOtp(otp);
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  await OtpVerification.deleteMany({ email, purpose });

  try {
    await OtpVerification.create({ email, otpHash, purpose, expiresAt, attempts: 0, verified: false });

    if (!useDevOtp) {
      await sendOtpEmail(email, otp);
    } else if (process.env.NODE_ENV !== "production") {
      console.log(`Development OTP for ${email} (skipped email)`);
    }
  } catch (error) {
    await OtpVerification.deleteMany({ email, purpose });
    return res.status(503).json({
      success: false,
      code: "OTP_SERVICE_UNAVAILABLE",
      message: "OTP delivery service is unavailable right now. Please try again later."
    });
  }

  res.json({ success: true, message: "OTP sent successfully" });
}

export async function verifyOtp(req, res) {
  const email = normalizeEmail(req.body?.email);
  const otp = String(req.body?.otp || "");
  const purpose = String(req.body?.purpose || "login");

  if (!email || !isValidEmail(email)) {
    return res.status(400).json({ success: false, code: "INVALID_EMAIL", message: "A valid email is required." });
  }

  if (!['login', 'signup'].includes(purpose)) {
    return res.status(400).json({ success: false, code: "INVALID_PURPOSE", message: "OTP purpose is invalid." });
  }

  if (!otp || !/^\d{6}$/.test(otp)) {
    return res.status(400).json({ success: false, code: "INVALID_OTP", message: "A valid 6-digit OTP is required." });
  }

  const record = await OtpVerification.findOne({ email, purpose }).sort({ createdAt: -1 });
  if (!record) {
    return res.status(404).json({ success: false, code: "OTP_NOT_FOUND", message: "No OTP request was found for this email." });
  }

  if (record.verified) {
    return res.status(409).json({ success: false, code: "OTP_ALREADY_USED", message: "This OTP has already been used." });
  }

  if (!isNotExpired(record.expiresAt)) {
    return res.status(410).json({ success: false, code: "OTP_EXPIRED", message: "The OTP has expired. Please request a new one." });
  }

  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    return res.status(429).json({ success: false, code: "OTP_BLOCKED", message: "Too many failed attempts. Please request a new OTP." });
  }

  let isValidOtp = false;

  if (isDevOtpActive() && otp === process.env.DEV_OTP) {
    isValidOtp = true;
  } else {
    const providedHash = hashOtp(otp);
    const storedHashBuffer = Buffer.from(record.otpHash, "hex");
    const providedHashBuffer = Buffer.from(providedHash, "hex");

    isValidOtp = storedHashBuffer.length === providedHashBuffer.length &&
      crypto.timingSafeEqual(storedHashBuffer, providedHashBuffer);
  }

  if (!isValidOtp) {
    record.attempts += 1;
    await record.save();
    return res.status(401).json({ success: false, code: "INVALID_OTP", message: "The OTP you entered is incorrect." });
  }

  record.verified = true;
  await record.save();

  if (purpose === "login") {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        code: "USER_NOT_FOUND",
        message: "Account not found. Please sign up first."
      });
    }
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        code: "ACCOUNT_INACTIVE",
        message: "This account has been deactivated."
      });
    }

    user.emailVerified = true;
    await user.save();

    const safeUser = sanitizeUser(user);
    return res.json({
      success: true,
      message: "OTP verified successfully",
      data: { user: safeUser, token: signToken(user) }
    });
  }

  // Purpose 'signup'
  const user = await User.findOne({ email });
  const safeUser = sanitizeUser(user); // Might be null for new users

  res.json({
    success: true,
    message: "OTP verified successfully",
    data: { email, verified: true, otpVerificationToken: record._id.toString(), user: safeUser }
  });
}

export async function register(req, res) {
  const name = String(req.body?.name || "").trim();
  const email = normalizeEmail(req.body?.email);
  const mobile = normalizeMobileNumber(req.body?.mobile);
  const otpVerificationId = req.body?.otpVerificationToken || null;

  if (!name) {
    return res.status(400).json({ success: false, code: "NAME_REQUIRED", message: "Name is required." });
  }

  if (!email || !isValidEmail(email)) {
    return res.status(400).json({ success: false, code: "INVALID_EMAIL", message: "A valid email is required." });
  }

  if (!mobile) {
    return res.status(400).json({ success: false, code: "INVALID_MOBILE", message: "A valid Indian mobile number is required." });
  }

  const existingUser = await User.findOne({ $or: [{ email }, { mobile }, { phone: mobile }] });
  if (existingUser) {
    return res.status(409).json({ success: false, code: "USER_ALREADY_EXISTS", message: "An account with this email or mobile number already exists." });
  }

  const latestOtp = await OtpVerification.findOne({
    email,
    purpose: "signup",
    verified: true,
    ...(otpVerificationId ? { _id: otpVerificationId } : {})
  }).sort({ createdAt: -1 });

  if (!latestOtp || !isNotExpired(latestOtp.expiresAt)) {
    return res.status(400).json({
      success: false,
      code: "OTP_VERIFICATION_REQUIRED",
      message: "Please verify your email OTP before creating an account."
    });
  }

  const user = await User.create({
    name,
    email,
    mobile,
    phone: mobile,
    role: "customer",
    emailVerified: true,
    password: null
  });

  await OtpVerification.deleteMany({ email, purpose: "signup" });

  const safeUser = sanitizeUser(user);
  res.status(201).json({
    success: true,
    message: "Registration successful",
    data: { user: safeUser, token: signToken(user) }
  });
}

export async function login(req, res) {
  const { identifier, password } = req.body;

  if (!identifier || !password) {
    return res.status(400).json({ success: false, message: "Identifier and password are required" });
  }

  const query = identifier.includes("@")
    ? { email: identifier.toLowerCase() }
    : { phone: identifier };

  const user = await User.findOne(query).select("+password");
  if (!user || !user.isActive || !(await user.comparePassword(password))) {
    return res.status(401).json({ success: false, message: "Invalid credentials" });
  }

  const safeUser = sanitizeUser(user);

  res.json({
    success: true,
    message: "Login successful",
    data: { user: safeUser, token: signToken(user) }
  });
}

export async function me(req, res) {
  res.json({ success: true, data: { user: req.user } });
}