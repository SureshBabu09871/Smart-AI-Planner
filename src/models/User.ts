import { Schema, model, models, type Model } from "mongoose";

export interface IUser {
  name: string;
  email: string;
  passwordHash?: string;
  profileImage?: string;
  resetTokenHash?: string;
  resetTokenExpires?: Date;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, select: false },
    profileImage: { type: String },
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default (models.User as Model<IUser>) || model<IUser>("User", UserSchema);
