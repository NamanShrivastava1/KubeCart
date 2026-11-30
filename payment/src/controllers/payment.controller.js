import { randomUUID } from "node:crypto";
import { config } from "../config/config.js";
import { publishEvent } from "../config/mq.js";
import paymentModel from "../models/payment.model.js";
import { createOrder } from "../services/payment.service.js";
import { HttpStatusCode } from "../constants/HttpStatusCode.js";
import { getCartDetails, getUserProfile } from "../services/serviceClient.js";
import {
  isValidRazorpaySignature,
  toMinorUnits,
} from "../utils/payment.js";
import logger from "../utils/logger.js";

const httpError = (statusCode, publicMessage) =>
  Object.assign(new Error(publicMessage), { statusCode, publicMessage });

const queuePaymentNotification = async (payment, token) => {
  try {
    const user = await getUserProfile(token);

    await publishEvent("payment.successful", {
      eventId: randomUUID(),
      eventType: "payment.successful",
      data: {
        email: user.email,
        name: user.name,
        orderId: payment.razorpay.orderId,
        amount: payment.price.toFixed(2),
        currency: "INR",
      },
    });

    payment.notificationSent = true;
    await payment.save();
    return true;
  } catch (error) {
    logger.error(
      { err: error, paymentId: payment._id },
      "Payment notification could not be queued",
    );
    return false;
  }
};

export const createOrderController = async (req, res) => {
  const cart = await getCartDetails(req.authToken);

  if (cart.items.length === 0) {
    return res.status(HttpStatusCode.BAD_REQUEST).json({
      message: "Cart is empty",
      success: false,
    });
  }

  let amount = 0;
  const orderItems = cart.items.map((item) => {
    const product = item.product;
    if (
      !product ||
      typeof product.name !== "string" ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      typeof product.price !== "number" ||
      !Number.isFinite(product.price) ||
      product.price < 0
    ) {
      throw httpError(
        HttpStatusCode.CONFLICT,
        "Cart contains an unavailable or invalid product",
      );
    }

    const unitPrice = toMinorUnits(product.price);
    amount += unitPrice * item.quantity;
    if (!Number.isSafeInteger(amount)) {
      throw httpError(HttpStatusCode.BAD_REQUEST, "Cart total is too large");
    }

    return {
      title: product.name,
      productId: product._id,
      quantity: item.quantity,
      description: product.description,
      price: product.price,
    };
  });

  if (amount === 0) {
    return res.status(HttpStatusCode.BAD_REQUEST).json({
      message: "Cart total must be greater than zero",
      success: false,
    });
  }

  const order = await createOrder({
    amount,
    receipt: `pay-${Date.now()}-${req.user.id.slice(-12)}`,
  });

  const payment = await paymentModel.create({
    user: req.user.id,
    razorpay: { orderId: order.id },
    price: amount / 100,
    orderItems,
  });

  return res.status(HttpStatusCode.CREATED).json({
    message: "Order created successfully",
    success: true,
    paymentId: payment._id,
    keyId: config.RAZORPAY_KEY_ID,
    order,
  });
};

export const verifyOrderController = async (req, res) => {
  const {
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: signature,
  } = req.body ?? {};

  if (
    typeof orderId !== "string" ||
    typeof paymentId !== "string" ||
    typeof signature !== "string"
  ) {
    return res.status(HttpStatusCode.BAD_REQUEST).json({
      message: "Order, payment, and signature values are required",
      success: false,
    });
  }

  const payment = await paymentModel.findOne({
    "razorpay.orderId": orderId,
    user: req.user.id,
    status: { $in: ["pending", "paid"] },
  });

  if (!payment) {
    return res.status(HttpStatusCode.NOT_FOUND).json({
      message: "Payment not found",
      success: false,
    });
  }

  if (
    !isValidRazorpaySignature(
      orderId,
      paymentId,
      signature,
      config.RAZORPAY_KEY_SECRET,
    )
  ) {
    return res.status(HttpStatusCode.BAD_REQUEST).json({
      message: "Payment verification failed",
      success: false,
    });
  }

  if (payment.status === "paid" && payment.razorpay.paymentId !== paymentId) {
    return res.status(HttpStatusCode.CONFLICT).json({
      message: "Order has already been paid with a different payment",
      success: false,
    });
  }

  if (payment.status === "pending") {
    payment.status = "paid";
    payment.razorpay.paymentId = paymentId;
    payment.razorpay.signature = signature;
    await payment.save();
  }

  const notificationQueued = payment.notificationSent
    ? true
    : await queuePaymentNotification(payment, req.authToken);

  return res.status(HttpStatusCode.SUCCESS).json({
    message: "Payment verified successfully",
    success: true,
    paymentStatus: "paid",
    notificationQueued,
  });
};
