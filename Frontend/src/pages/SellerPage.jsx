import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Plus, Pencil, Trash2, X, Package, ArrowUpRight } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  createProduct,
  deleteProduct,
  fetchMyProducts,
  updateProduct,
} from "../features/productsSlice";
const categories = ["Home", "Tech", "Accessories", "Lifestyle", "Wellness"];
const blank = {
  name: "",
  description: "",
  price: "",
  category: "Home",
  stock: "1",
  images: "",
};
export default function SellerPage() {
  const { user } = useSelector((s) => s.auth);
  const { mine } = useSelector((s) => s.products);
  const dispatch = useDispatch();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (user?.role === "seller") dispatch(fetchMyProducts());
  }, [dispatch, user]);
  if (!user)
    return <Navigate to="/login" state={{ from: "/seller" }} replace />;
  if (user.role !== "seller")
    return (
      <main className="page-error">
        <h2>This studio is for sellers.</h2>
        <p>Sign in with a seller account to manage your products.</p>
      </main>
    );
  const startNew = () => {
    setEditing("new");
    setForm(blank);
    setError("");
  };
  const startEdit = (p) => {
    setEditing(p._id);
    setForm({
      name: p.name,
      description: p.description,
      price: String(p.price),
      category: p.category,
      stock: String(p.stock),
      images: (p.images || []).join(", "),
    });
    setError("");
  };
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      category: form.category.trim(),
      stock: Number(form.stock),
      images: form.images
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    const result =
      editing === "new"
        ? await dispatch(createProduct(payload))
        : await dispatch(updateProduct({ id: editing, ...payload }));
    setBusy(false);
    if (
      (editing === "new" && createProduct.fulfilled.match(result)) ||
      (editing !== "new" && updateProduct.fulfilled.match(result))
    ) {
      setEditing(null);
      window.dispatchEvent(
        new CustomEvent("kubecart-toast", {
          detail:
            editing === "new"
              ? "Product added to your shelf"
              : "Product updated",
        }),
      );
    } else setError(result.payload || "Could not save product");
  };
  const remove = async (id) => {
    if (!confirm("Remove this product from your catalogue?")) return;
    const r = await dispatch(deleteProduct(id));
    if (deleteProduct.fulfilled.match(r))
      window.dispatchEvent(
        new CustomEvent("kubecart-toast", { detail: "Product removed" }),
      );
    else
      window.dispatchEvent(
        new CustomEvent("kubecart-toast", {
          detail: r.payload || "Could not remove product",
        }),
      );
  };
  return (
    <main className="seller-page section-pad">
      <div className="seller-header">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" /> SELLER STUDIO
          </div>
          <h1>
            Your shelf,
            <br />
            <em>your story.</em>
          </h1>
          <p>Keep your collection fresh. The good stuff starts here.</p>
        </div>
        <button className="button button-dark" onClick={startNew}>
          <Plus size={17} /> Add a product
        </button>
      </div>
      <div className="seller-stats">
        <div>
          <span>LIVE PRODUCTS</span>
          <strong>{mine.length.toString().padStart(2, "0")}</strong>
        </div>
        <div>
          <span>YOUR ROLE</span>
          <strong>Seller</strong>
        </div>
        <div>
          <span>YOUR SPACE</span>
          <strong>
            My catalogue <ArrowUpRight size={18} />
          </strong>
        </div>
      </div>
      <div className="seller-list-heading">
        <div>
          <span className="eyebrow">YOUR CATALOGUE</span>
          <h2>All products</h2>
        </div>
        <span>{mine.length} TOTAL</span>
      </div>
      {editing && (
        <div className="seller-editor">
          <div className="editor-heading">
            <div>
              <span className="eyebrow">
                {editing === "new" ? "NEW ARRIVAL" : "MAKE IT BETTER"}
              </span>
              <h3>
                {editing === "new" ? "Add to your shelf" : "Edit product"}
              </h3>
            </div>
            <button className="icon-button" onClick={() => setEditing(null)}>
              <X size={18} />
            </button>
          </div>
          <form className="seller-form" onSubmit={submit}>
            <label>
              Product name
              <input
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Everyday tote"
              />
            </label>
            <label>
              Category
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
            <label className="span-two">
              Description
              <textarea
                required
                rows="3"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="What makes it worth keeping?"
              />
            </label>
            <label>
              Price (₹)
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </label>
            <label>
              Stock
              <input
                required
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
            </label>
            <label className="span-two">
              Image URLs <small>(comma-separated, optional)</small>
              <input
                value={form.images}
                onChange={(e) => setForm({ ...form, images: e.target.value })}
                placeholder="https://…"
              />
            </label>
            {error && <div className="form-error span-two">{error}</div>}
            <div className="editor-actions span-two">
              <button
                type="button"
                className="button button-light"
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
              <button disabled={busy} className="button button-dark">
                {busy ? "Saving…" : "Save product"} <ArrowUpRight size={16} />
              </button>
            </div>
          </form>
        </div>
      )}
      {mine.length ? (
        <div className="seller-table">
          <div className="seller-table-head">
            <span>PRODUCT</span>
            <span>CATEGORY</span>
            <span>PRICE</span>
            <span>STOCK</span>
            <span>ACTIONS</span>
          </div>
          {mine.map((p) => (
            <div className="seller-row" key={p._id}>
              <div className="seller-product">
                <div className="seller-product-icon">
                  <Package size={18} />
                </div>
                <span>
                  <b>{p.name}</b>
                  <small>
                    {p.isActive ? "Active listing" : "Inactive listing"}
                  </small>
                </span>
              </div>
              <span className="seller-cell-category">{p.category}</span>
              <strong>₹{Number(p.price).toLocaleString("en-IN")}</strong>
              <span>{p.stock}</span>
              <div className="seller-actions">
                <button onClick={() => startEdit(p)} aria-label="Edit product">
                  <Pencil size={16} />
                </button>
                <button
                  onClick={() => remove(p._id)}
                  aria-label="Delete product"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="seller-empty">
          <Package size={28} />
          <h3>Your shelf is waiting.</h3>
          <p>Add your first product to make it part of the collection.</p>
          <button className="button button-dark" onClick={startNew}>
            <Plus size={16} /> Add a product
          </button>
        </div>
      )}
    </main>
  );
}
