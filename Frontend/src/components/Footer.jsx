import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div>
          <Link to="/" className="brand footer-brand">
            <span className="brand-mark">k.</span>
            <span>
              kubecart<span className="brand-dot">.</span>
            </span>
          </Link>
          <p>Everyday objects. A little more considered.</p>
        </div>
        <div className="footer-links">
          <a href="/#collection">
            Shop collection <ArrowUpRight size={14} />
          </a>
          <Link to="/cart">
            Your bag <ArrowUpRight size={14} />
          </Link>
          <Link to="/login">
            Your account <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="footer-note">
          Made for the everyday.
          <br />
          Built with a little extra care.
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} KubeCart</span>
        <span>Simple things, done well.</span>
        <span>Secure checkout · Razorpay test mode ready</span>
      </div>
    </footer>
  );
}
