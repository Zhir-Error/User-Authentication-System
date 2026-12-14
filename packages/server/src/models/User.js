import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 60
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      unique: true,
      index: true
    },
    passwordHash: {
      type: String,
      required: true,
      select: false
    },
    sessionVersion: {
      type: Number,
      required: true,
      default: 0,
      select: false
    }
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform(_document, record) {
        delete record.passwordHash;
        delete record.sessionVersion;
        delete record.__v;
        return record;
      }
    }
  }
);

userSchema.index({ email: 1 }, { unique: true });

export const User = mongoose.models.User || mongoose.model("User", userSchema);
