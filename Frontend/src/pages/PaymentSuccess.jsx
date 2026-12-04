import { Link, useLocation } from "react-router-dom";
import { Check, ArrowRight, PackageCheck } from "lucide-react";
export default function PaymentSuccess() {
  const { state } = useLocation();
  return (
    <main className="success-page section-pad">
      <div className="success-card">
        <div className="success-icon">
          <Check size={34} />
        </div>
        <span className="eyebrow">
          <span className="eyebrow-dot" /> PAYMENT CONFIRMED
        </span>
        <h1>
          That's a good
          <br />
          <em>choice.</em>
        </h1>
        <p>
          Your payment has been verified. Your next everyday favourite is one
          step closer.
        </p>
        {state?.orderId && (
          <div className="success-order">
            <span>RAZORPAY ORDER ID</span>
            <strong>{state.orderId}</strong>
          </div>
        )}
        {state?.amount && (
          <div className="success-total">
            <span>Paid</span>
            <strong>₹{Number(state.amount).toLocaleString("en-IN")}</strong>
          </div>
        )}
        <div className="success-message">
          <PackageCheck size={19} />
          <span>Payment is recorded. Keep your order ID handy.</span>
        </div>
        <Link to="/" className="button button-dark">
          Back to the good stuff <ArrowRight size={17} />
        </Link>
      </div>
      <div className="success-side-note">GOOD THINGS ARE IN MOTION · ✳</div>
    </main>
  );
}
