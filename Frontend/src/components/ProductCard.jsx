import { Link } from "react-router-dom";
import { ArrowUpRight, Plus } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../features/cartSlice";
const palettes = ["#e8e4d8", "#dce5d8", "#eadbd1", "#e0e0e7", "#e8dfc9"];
const fallback = [
  "photo-1542291026-7eec264c27ff",
  "photo-1523275335684-37898b6baf30",
  "photo-1505740420928-5e560c06d30e",
  "photo-1526170375885-4d8ecf77b99f",
  "photo-1547887538-e3a2f32cb1cc",
];
export function productImage(product, index = 0) {
  return (
    product?.images?.[0] ||
    `https://images.unsplash.com/${fallback[index % fallback.length]}?auto=format&fit=crop&w=900&q=85`
  );
}
export default function ProductCard({ product, index = 0 }) {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const add = async () => {
    if (!user) {
      window.location.href = "/login";
      return;
    }
    const result = await dispatch(addToCart({ productId: product._id }));
    if (addToCart.fulfilled.match(result)) {
      window.dispatchEvent(
        new CustomEvent("kubecart-toast", { detail: "Added to your bag" }),
      );
    } else
      window.dispatchEvent(
        new CustomEvent("kubecart-toast", {
          detail: result.payload || "Could not add item",
        }),
      );
  };
  return (
    <article className="product-card">
      <Link
        to={`/product/${product._id}`}
        className="product-image-wrap"
        style={{ "--product-bg": palettes[index % palettes.length] }}
      >
        <img
          src={productImage(product, index)}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = "none";
            e.currentTarget.parentElement.classList.add("image-fallback");
          }}
        />
        <span className="product-number">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="quick-view">
          Quick look <ArrowUpRight size={14} />
        </span>
      </Link>
      <div className="product-info">
        <div>
          <p className="product-category">
            {product.category || "Everyday essential"}
          </p>
          <Link to={`/product/${product._id}`} className="product-name">
            {product.name}
          </Link>
        </div>
        <div className="product-buy">
          <span>₹{Number(product.price).toLocaleString("en-IN")}</span>
          <button onClick={add} title="Add to bag" className="add-button">
            <Plus size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}
