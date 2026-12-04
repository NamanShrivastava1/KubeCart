import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearCart,
  fetchCart,
  removeFromCart,
  updateCartItem,
} from "../features/cartSlice";
import api, { getErrorMessage } from "../lib/api";
import { productImage } from "../components/ProductCard";
function loadScript(src) {
  return new Promise((resolve) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}
export default function CartPage() {
  const dispatch = useDispatch();
  const nav = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { items, loading, error } = useSelector((s) => s.cart);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");
  useEffect(() => {
    if (user) dispatch(fetchCart());
  }, [dispatch, user]);
  const usable = items.filter((i) => i.product);
  const total = useMemo(
    () =>
      usable.reduce(
        (sum, i) => sum + Number(i.product.price || 0) * i.quantity,
        0,
      ),
    [usable],
  );
  if (!user) return <Navigate to="/login" state={{ from: "/cart" }} replace />;
  const checkout = async () => {
    setPayError("");
    setPaying(true);
    try {
      const loaded = await loadScript(
        "https://checkout.razorpay.com/v1/checkout.js",
      );
      if (!loaded)
        throw new Error(
          "Could not load Razorpay Checkout. Check your connection and try again.",
        );
      const { data } = await api.post("/payment/create/order");
      if (!data.order?.id || !data.keyId)
        throw new Error("Payment service returned an incomplete order.");
      const options = {
        key: data.keyId,
        amount: data.order.amount,
        currency: data.order.currency || "INR",
        name: "KubeCart",
        description: "Your everyday edit",
        order_id: data.order.id,
        prefill: { name: user.name || "", email: user.email || "" },
        theme: { color: "#273b2c" },
        modal: { ondismiss: () => setPaying(false) },
        handler: async (response) => {
          try {
            const { data: verified } = await api.post(
              "/payment/verify/order",
              response,
            );
            if (!verified.success)
              throw new Error(
                verified.message || "Payment verification failed",
              );
            await dispatch(clearCart());
            window.dispatchEvent(
              new CustomEvent("kubecart-toast", {
                detail: "Payment confirmed. Thanks for your order!",
              }),
            );
            nav("/payment/success", {
              state: { orderId: response.razorpay_order_id, amount: total },
            });
          } catch (e) {
            setPayError(getErrorMessage(e));
            setPaying(false);
          }
        },
      };
      const checkout = new window.Razorpay(options);
      checkout.on("payment.failed", (response) => {
        setPayError(
          response.error?.description ||
            "Payment was not completed. Please try again.",
        );
        setPaying(false);
      });
      checkout.open();
    } catch (e) {
      setPayError(getErrorMessage(e));
      setPaying(false);
    }
  };
  const changeQty = (item, quantity) =>
    dispatch(updateCartItem({ productId: item.product._id, quantity }));
  return (
    <main className="cart-page section-pad">
      <div className="cart-heading">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" /> YOUR EVERYDAY EDIT
          </div>
          <h1>
            Your bag<span className="brand-dot">.</span>
          </h1>
          <p>Good choices. Coming right up.</p>
        </div>
        <span className="cart-count">
          {usable.length} {usable.length === 1 ? "ITEM" : "ITEMS"}
        </span>
      </div>
      {loading && !items.length ? (
        <div className="page-loading">Gathering your things…</div>
      ) : !usable.length ? (
        <div className="cart-empty">
          <div className="cart-empty-icon">
            <ShoppingBag size={32} />
          </div>
          <h2>Your bag is taking a little break.</h2>
          <p>There's nothing in it just yet. Let's change that.</p>
          <Link to="/" className="button button-dark">
            Explore the collection <ArrowRight size={17} />
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <section className="cart-items">
            <div className="cart-list-top">
              <span>YOUR ITEMS</span>
              <button onClick={() => dispatch(clearCart())}>Clear bag</button>
            </div>
            {usable.map((item, i) => (
              <article className="cart-item" key={item.product._id}>
                <Link
                  className="cart-item-image"
                  to={`/product/${item.product._id}`}
                >
                  <img
                    src={productImage(item.product, i)}
                    alt={item.product.name}
                  />
                </Link>
                <div className="cart-item-info">
                  <span className="product-category">
                    {item.product.category || "EVERYDAY ESSENTIAL"}
                  </span>
                  <Link
                    to={`/product/${item.product._id}`}
                    className="cart-item-name"
                  >
                    {item.product.name}
                  </Link>
                  <span className="cart-item-unit">
                    ₹{Number(item.product.price).toLocaleString("en-IN")} each
                  </span>
                  <div className="cart-mobile-bottom">
                    <div className="quantity-control">
                      <button
                        disabled={item.quantity <= 1}
                        onClick={() => changeQty(item, item.quantity - 1)}
                      >
                        <Minus size={14} />
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        disabled={item.quantity >= item.product.stock}
                        onClick={() => changeQty(item, item.quantity + 1)}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button
                      className="remove-item"
                      onClick={() => dispatch(removeFromCart(item.product._id))}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </div>
                <div className="cart-item-end">
                  <strong>
                    ₹
                    {(
                      Number(item.product.price) * item.quantity
                    ).toLocaleString("en-IN")}
                  </strong>
                  <button
                    className="remove-icon"
                    onClick={() => dispatch(removeFromCart(item.product._id))}
                    aria-label="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            ))}
            <Link to="/" className="continue-shopping">
              <ArrowLeft size={16} /> Keep looking around
            </Link>
          </section>
          <aside className="order-summary">
            <div className="summary-title">
              <span>THE BREAKDOWN</span>
              <span>✳</span>
            </div>
            <div className="summary-line">
              <span>Subtotal</span>
              <span>₹{total.toLocaleString("en-IN")}</span>
            </div>
            <div className="summary-line">
              <span>Shipping</span>
              <span className={total >= 1999 ? "free-shipping" : ""}>
                {total >= 1999 ? "On us" : "Calculated at checkout"}
              </span>
            </div>
            {total < 1999 && (
              <div className="shipping-progress">
                <div className="shipping-progress-track">
                  <span
                    style={{ width: `${Math.min((total / 1999) * 100, 100)}%` }}
                  />
                </div>
                <p>
                  Add ₹{(1999 - total).toLocaleString("en-IN")} more for free
                  shipping.
                </p>
              </div>
            )}
            <div className="summary-total">
              <span>Total</span>
              <strong>₹{total.toLocaleString("en-IN")}</strong>
            </div>
            <p className="tax-note">Taxes included where applicable.</p>
            {payError && (
              <div className="form-error payment-error">{payError}</div>
            )}
            <button
              className="button button-dark checkout-button"
              onClick={checkout}
              disabled={paying || !usable.length}
            >
              {paying ? "Opening secure checkout…" : "Checkout securely"}{" "}
              <ArrowRight size={17} />
            </button>
            <div className="secure-note">
              <ShieldCheck size={16} /> Secure payment powered by Razorpay
            </div>
            <div className="delivery-note">
              <Truck size={17} />
              <span>
                <b>Good things are on their way.</b>
                <small>Free shipping over ₹1,999</small>
              </span>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
