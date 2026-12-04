import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { fetchProducts } from "../features/productsSlice";
import Hero from "../components/Hero";
import ProductCard from "../components/ProductCard";
const categories = [
  "All objects",
  "Home",
  "Tech",
  "Accessories",
  "Lifestyle",
  "Wellness",
];
export default function Home() {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((s) => s.products);
  const [params] = useSearchParams();
  const [category, setCategory] = useState("All objects");
  const [sort, setSort] = useState("featured");
  const [search, setSearch] = useState(params.get("search") || "");
  useEffect(() => {
    dispatch(fetchProducts({ search: search || undefined }));
  }, [dispatch, search]);
  useEffect(() => {
    setSearch(params.get("search") || "");
  }, [params]);
  const shown = useMemo(() => {
    let list = [...items];
    if (category !== "All objects")
      list = list.filter(
        (p) =>
          String(p.category || "").toLowerCase() === category.toLowerCase(),
      );
    if (sort === "price-low") list.sort((a, b) => a.price - b.price);
    if (sort === "price-high") list.sort((a, b) => b.price - a.price);
    if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [items, category, sort]);
  return (
    <main>
      <Hero />
      <section className="ticker">
        <div className="ticker-track">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i}>
              LESS, BUT BETTER <b>✳</b> MADE FOR REAL LIFE <b>✳</b>
            </span>
          ))}
        </div>
      </section>
      <section className="collection section-pad" id="collection">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-dot" /> THE GOOD STUFF
            </div>
            <h2>
              Find your <em>everyday.</em>
            </h2>
            <p>A small collection of things that make a difference.</p>
          </div>
          <span className="collection-count">
            {String(items.length).padStart(2, "0")} OBJECTS{" "}
            <ArrowDownRightIcon />
          </span>
        </div>
        <div className="collection-toolbar">
          <div className="category-tabs">
            {categories.map((c) => (
              <button
                key={c}
                className={category === c ? "selected" : ""}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <label className="sort-control">
            <SlidersHorizontal size={15} />
            <span>Sort</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="name">Name A–Z</option>
            </select>
          </label>
        </div>
        {loading ? (
          <div className="product-grid">
            {[1, 2, 3, 4].map((n) => (
              <div className="skeleton-card" key={n}>
                <div />
                <span />
                <i />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="empty-state">
            <Sparkles size={28} />
            <h3>We couldn't reach the collection.</h3>
            <p>{error}. Make sure your KubeCart services are running.</p>
            <button
              className="button button-dark"
              onClick={() => dispatch(fetchProducts())}
            >
              Try again <ArrowRight size={16} />
            </button>
          </div>
        ) : shown.length ? (
          <div className="product-grid">
            {shown.map((p, i) => (
              <ProductCard key={p._id} product={p} index={i} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon">✳</span>
            <h3>Nothing on this shelf. Yet.</h3>
            <p>Try another category or search for something else.</p>
            <button
              className="button button-dark"
              onClick={() => {
                setCategory("All objects");
                setSearch("");
              }}
            >
              See everything <ArrowRight size={16} />
            </button>
          </div>
        )}
        <div className="collection-bottom">
          <span>GOOD THINGS, NO FUSS.</span>
          <span>
            SHOWING {shown.length} OF {items.length} OBJECTS
          </span>
        </div>
      </section>
      <section className="story-section section-pad" id="story">
        <div className="story-art">
          <div className="story-circle">
            <span>k.</span>
            <i>✳</i>
          </div>
          <div className="story-note">
            A SMALL REMINDER
            <br />
            TO KEEP IT SIMPLE.
          </div>
        </div>
        <div className="story-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" /> OUR POINT OF VIEW
          </div>
          <h2>
            Less noise.
            <br />
            More <em>meaning.</em>
          </h2>
          <p>
            We believe the things around us should earn their place. So we look
            for useful design, lasting quality, and little details that make
            everyday routines feel good.
          </p>
          <a className="text-link" href="#collection">
            Meet your next favourite <ArrowUpRight size={16} />
          </a>
        </div>
      </section>
      <section className="bottom-cta section-pad">
        <div>
          <span className="eyebrow">A GOOD PLACE TO START</span>
          <h2>
            Your next everyday
            <br />
            <em>favourite is here.</em>
          </h2>
        </div>
        <a href="#collection" className="round-arrow">
          <ArrowRight size={25} />
        </a>
        <span className="cta-mark">✳</span>
      </section>
    </main>
  );
}
function ArrowDownRightIcon() {
  return <span aria-hidden="true">↘</span>;
}
