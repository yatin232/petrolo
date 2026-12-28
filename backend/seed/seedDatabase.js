import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";
import Fuel from "../models/Fuel.js";
import DeliveryPartner from "../models/DeliveryPartner.js";

async function seed() {
  await connectDB();

  await User.deleteMany({});
  await Fuel.deleteMany({});
  await DeliveryPartner.deleteMany({});

  const admin = await User.create({
    name: "PETROLO Admin",
    email: process.env.ADMIN_EMAIL,
    password: null,
    emailVerified: true,
    role: "admin"
  });

  const customer = await User.create({
    name: "Demo Customer",
    email: "customer@petrolo.com",
    phone: "9999999999",
    password: null,
    emailVerified: true,
    role: "customer"
  });

  const partnerUser = await User.create({
    name: "Demo Partner",
    email: process.env.PARTNER_EMAIL,
    phone: "8888888888",
    password: null,
    emailVerified: true,
    role: "partner"
  });

  await DeliveryPartner.create({
    user: partnerUser._id,
    vehicleNumber: "DL-01-AB-1234",
    vehicleType: "Bike",
    isAvailable: true,
    rating: 5
  });

  await Fuel.insertMany([
    { name: "Petrol", type: "petrol", pricePerLiter: 100, isAvailable: true },
    { name: "Diesel", type: "diesel", pricePerLiter: 90, isAvailable: true }
  ]);

  console.log("Seed complete.");
  console.log("Admin account seeded with email from ADMIN_EMAIL");
  console.log("Partner account seeded with email from PARTNER_EMAIL");

  await mongoose.connection.close();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.connection.close();
  process.exit(1);
});