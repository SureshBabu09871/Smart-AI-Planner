import { Schema, model, models, Types, type Model } from "mongoose";

const SavedPlaceSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    tripId: { type: Types.ObjectId, ref: "Trip" },
    placeName: { type: String, required: true },
    location: { lat: Number, lng: Number, address: String, placeId: String },
    category: String,
    notes: String,
  },
  { timestamps: true }
);

export default (models.SavedPlace as Model<any>) || model("SavedPlace", SavedPlaceSchema);
