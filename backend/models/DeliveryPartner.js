import mongoose from "mongoose";

const partnerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  vehicleNumber: { type: String, trim: true },
  vehicleType: { type: String, trim: true, default: "Bike" },
  isAvailable: { type: Boolean, default: true },
  currentLocation: {
    latitude: Number,
    longitude: Number
  },
  rating: { type: Number, min: 0, max: 5, default: 5 },
  totalDeliveries: { type: Number, min: 0, default: 0 }
}, { timestamps: true });

export default mongoose.model("DeliveryPartner", partnerSchema);