import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import api, { getErrorMessage } from "../lib/api";
import { productImage } from "../components/ProductCard";
import { addToCart } from "../features/cartSlice";
export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qty, setQty] = useState(1);
  const dispatch = useDispatch();
  const nav = useNavigate();
  const { user } = useSelector((s) => s.auth);
  useEffect(() => {
    let alive = true;
    api
      .get(`/product/${id}`)
      .then(({ data }) => {
        if (alive) setProduct(data.product);
      })
      .catch((e) => alive && setError(getErrorMessage(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [id]);
  const add = async () => {
    if (!user) {
      nav("/login", { state: { from: `/product/${id}` } });
      return;
    }
    const r = await dispatch(addToCart({ productId: id, quantity: qty }));
    if (addToCart.fulfilled.match(r)) {
      window.dispatchEvent(
        new CustomEvent("kubecart-toast", { detail: "Added to your bag" }),
      );
      nav("/cart");
    } else
      window.dispatchEvent(
        new CustomEvent("kubecart-toast", {
          detail: r.payload || "Could not add item",
        }),
      );
  };
  if (loading) return <div className="page-loading">Finding your thing…</div>;
  if (error || !product)
    return (
      <div className="page-error">
        <h2>We couldn't find that one.</h2>
        <p>{error}</p>
        <Link className="button button-dark" to="/">
          Back to the collection
        </Link>
      </div>
    );
  return (
    <main className="product-detail section-pad">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} /> Back to the collection
      </Link>
      <div className="detail-grid">
        <div className="detail-image" style={{ background: "#e8e4d8" }}>
          <img src={productImage(product, 1)} alt={product.name} />
          <span>
            THE EVERYDAY EDIT · OBJECT NO.{" "}
            {String(product._id).slice(-4).toUpperCase()}
          </span>
        </div>
        <div className="detail-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" />{" "}
            {product.category || "EVERYDAY ESSENTIAL"}
          </div>
          <h1>{product.name}</h1>
          <div className="detail-price">
            ₹{Number(product.price).toLocaleString("en-IN")}
          </div>
          <p className="detail-description">{product.description}</p>
          <div className="stock-note">
            <span className="stock-dot" />
            {product.stock > 0
              ? `${product.stock} available right now`
              : "Currently unavailable"}
          </div>
          <div className="detail-purchase">
            <div className="quantity-control">
              <button disabled={qty <= 1} onClick={() => setQty((q) => q - 1)}>
                <Minus size={15} />
              </button>
              <span>{qty}</span>
              <button
                disabled={qty >= product.stock}
                onClick={() => setQty((q) => q + 1)}
              >
                <Plus size={15} />
              </button>
            </div>
            <button
              className="button button-dark detail-add"
              onClick={add}
              disabled={product.stock < 1}
            >
              Add to bag · ₹
              {(Number(product.price) * qty).toLocaleString("en-IN")}{" "}
              <ArrowRight size={17} />
            </button>
          </div>
          <div className="detail-perks">
            <div>
              <Truck size={18} />
              <span>
                <b>Easy delivery</b>
                <small>Updates as your order moves</small>
              </span>
            </div>
            <div>
              <ShieldCheck size={18} />
              <span>
                <b>Secure checkout</b>
                <small>Payments powered by Razorpay</small>
              </span>
            </div>
            <div>
              <Check size={18} />
              <span>
                <b>Picked with purpose</b>
                <small>Good design, everyday value</small>
              </span>
            </div>
          </div>
          <div className="detail-footnote">
            GOOD THINGS SHOULD BE USEFUL FIRST. BEAUTIFUL ALWAYS HELPS.
          </div>
        </div>
      </div>
    </main>
  );
}
