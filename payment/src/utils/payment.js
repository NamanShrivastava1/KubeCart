import { createHmac, timingSafeEqual } from "node:crypto";

export const toMinorUnits = (amount) => {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) {
    throw new RangeError("Amount must be a non-negative finite number");
  }

  const minorUnits = Math.round(amount * 100);
  if (!Number.isSafeInteger(minorUnits)) {
    throw new RangeError("Amount exceeds the supported payment range");
  }

  return minorUnits;
};

export const isValidRazorpaySignature = (
  orderId,
  paymentId,
  signature,
  secret,
) => {
  if (
    typeof orderId !== "string" ||
    typeof paymentId !== "string" ||
    typeof signature !== "string" ||
    !/^[a-f\d]{64}$/i.test(signature)
  ) {
    return false;
  }

  const expected = createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest();
  const received = Buffer.from(signature, "hex");

  return received.length === expected.length && timingSafeEqual(received, expected);
};
