import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import ThreeAccent from "./ThreeAccent";
export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow">
          <span className="eyebrow-dot" /> THE EVERYDAY EDIT · VOL. 01
        </div>
        <h1>
          Good things
          <br />
          make <em>everyday.</em>
        </h1>
        <p className="hero-description">
          Useful, beautiful things for the spaces you live in and the life you
          live out. Nothing extra. Just better.
        </p>
        <div className="hero-actions">
          <a href="#collection" className="button button-dark">
            Explore the collection <ArrowUpRight size={17} />
          </a>
          <Link to="/" className="text-link">
            A little about us <ArrowDownRight size={16} />
          </Link>
        </div>
        <div className="hero-proof">
          <div className="proof-avatars">
            <span>k</span>
            <span>✳</span>
            <span>+</span>
          </div>
          <p>
            <strong>Thoughtfully selected.</strong>
            <br />
            For the everyday, by design.
          </p>
        </div>
      </div>
      <div className="hero-art">
        <div className="art-orbit orbit-one" />
        <div className="art-orbit orbit-two" />
        <div className="hero-art-label label-top">
          FORM / FUNCTION <span>01—04</span>
        </div>
        <ThreeAccent />
        <div className="art-sticker">
          <span>
            GOOD
            <br />
            BY DESIGN
          </span>
          <b>✳</b>
        </div>
        <div className="hero-art-caption">
          <span>OBJECTS WITH PURPOSE</span>
          <span>SCROLL TO EXPLORE ↓</span>
        </div>
      </div>
      <div className="hero-side-note">
        THE THOUGHTFUL GOODS COMPANY · EST. FOR EVERY DAY
      </div>
    </section>
  );
}
