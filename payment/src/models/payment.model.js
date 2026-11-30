import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ["pending", "paid", "failed"],
    default: "pending",
    required: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  razorpay: {
    orderId: String,
    paymentId: String,
    signature: String,
  },
  notificationSent: {
    type: Boolean,
    default: false,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true,
  },
  orderItems: [
    {
      title: { type: String, required: true },
      productId: { type: mongoose.Schema.Types.ObjectId, required: true },
      quantity: { type: Number, required: true, min: 1 },
      description: String,
      price: { type: Number, required: true, min: 0 },
    },
  ],
}, { timestamps: true });

const paymentModel = mongoose.model("payment", paymentSchema);

export default paymentModel;
