import axios from "axios";
import { config } from "../config/config.js";
import { HttpStatusCode } from "../constants/HttpStatusCode.js";

const serviceError = (statusCode, publicMessage, cause) =>
  Object.assign(new Error(publicMessage, { cause }), {
    statusCode,
    publicMessage,
  });

const requestJson = async (url, token, serviceName) => {
  let response;
  try {
    response = await axios.get(url, {
      headers: {
        Cookie: `token=${encodeURIComponent(token)}`,
        Accept: "application/json",
      },
      maxRedirects: 0,
      timeout: 5000,
      validateStatus: () => true,
    });
  } catch (error) {
    throw serviceError(
      HttpStatusCode.SERVICE_UNAVAILABLE,
      `${serviceName} is unavailable`,
      error,
    );
  }

  if (response.status < 200 || response.status >= 300) {
    const statusCode =
      response.status === HttpStatusCode.UNAUTHORIZED ||
      response.status === HttpStatusCode.FORBIDDEN
        ? response.status
        : HttpStatusCode.SERVICE_UNAVAILABLE;

    throw serviceError(
      statusCode,
      statusCode === HttpStatusCode.SERVICE_UNAVAILABLE
        ? `${serviceName} is unavailable`
        : "Authentication failed",
    );
  }

  if (!response.data || typeof response.data !== "object") {
    throw serviceError(
      HttpStatusCode.BAD_GATEWAY,
      `${serviceName} returned an invalid response`,
    );
  }

  return response.data;
};

export const getCartDetails = async (token) => {
  const result = await requestJson(
    `${config.PRODUCT_SERVICE_URL}/cart`,
    token,
    "Product service",
  );

  if (!result.cart || !Array.isArray(result.cart.items)) {
    throw serviceError(
      HttpStatusCode.BAD_GATEWAY,
      "Product service returned an invalid cart",
    );
  }

  return result.cart;
};

export const getUserProfile = async (token) => {
  const result = await requestJson(
    `${config.USER_SERVICE_URL}/user/profile`,
    token,
    "User service",
  );

  if (
    !result.user ||
    typeof result.user.email !== "string" ||
    typeof result.user.name !== "string"
  ) {
    throw serviceError(
      HttpStatusCode.BAD_GATEWAY,
      "User service returned an invalid profile",
    );
  }

  return result.user;
};
