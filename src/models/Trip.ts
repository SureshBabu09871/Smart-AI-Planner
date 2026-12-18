import { Schema, model, models, Types, type Model } from "mongoose";

const TripSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    tripName: { type: String, required: true, trim: true },
    startingLocation: String,
    destination: { type: String, required: true },
    startDate: Date,
    endDate: Date,
    travelers: { adults: { type: Number, default: 1 }, children: { type: Number, default: 0 }, total: { type: Number, default: 1 } },
    budget: Number,
    currency: { type: String, default: "USD" },
    travelStyle: String,
    preferences: Schema.Types.Mixed,
    isFavorite: { type: Boolean, default: false },
    interests: [String],
    itinerary: Schema.Types.Mixed,
    restaurants: Schema.Types.Mixed,
    accommodation: Schema.Types.Mixed,
    estimatedExpenses: Schema.Types.Mixed,
    shareId: { type: String, index: true, sparse: true },
  },
  { timestamps: true }
);

export default (models.Trip as Model<any>) || model("Trip", TripSchema);
