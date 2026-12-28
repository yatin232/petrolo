import mongoose from "mongoose";

const fuelSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  type: { type: String, enum: ["petrol", "diesel"], required: true, unique: true },
  pricePerLiter: { type: Number, required: true, min: 0 },
  isAvailable: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model("Fuel", fuelSchema);