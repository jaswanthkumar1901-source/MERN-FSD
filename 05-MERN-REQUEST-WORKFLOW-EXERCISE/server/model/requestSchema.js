const { Schema, model } = require("mongoose");
const person = { type: Schema.Types.ObjectId, ref: "User" };
const request = new Schema(
  {
    user: { ...person, required: true },
    loanType: {
      type: String,
      enum: ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"],
      required: true,
    },
    amount: { type: Number, min: 10000, max: 10000000, required: true },
    tenureMonths: {
      type: Number,
      min: 6,
      max: 360,
      required: true,
      validate: Number.isInteger,
    },
    purpose: {
      type: String,
      trim: true,
      minlength: 10,
      maxlength: 200,
      required: true,
    },
    status: {
      type: String,
      enum: ["DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED"],
      default: "DRAFT",
    },
    submittedAt: Date,
    reviewedAt: Date,
    reviewedBy: person,
    remarks: {
      type: String,
      trim: true,
      maxlength: 300,
      required() {
        return this.status === "REJECTED";
      },
    },
    isDeleted: { type: Boolean, default: false },
    deletedAt: Date,
  },
  { timestamps: true },
);
module.exports = model("Request", request);
