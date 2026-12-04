import { useEffect, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
export default function Toast() {
  const [message, setMessage] = useState("");
  useEffect(() => {
    const show = (e) => {
      setMessage(e.detail);
      const t = setTimeout(() => setMessage(""), 3200);
      return () => clearTimeout(t);
    };
    window.addEventListener("kubecart-toast", show);
    return () => window.removeEventListener("kubecart-toast", show);
  }, []);
  if (!message) return null;
  return (
    <div className="toast">
      <CheckCircle2 size={18} />
      <span>{message}</span>
      <button onClick={() => setMessage("")}>
        <X size={16} />
      </button>
    </div>
  );
}
