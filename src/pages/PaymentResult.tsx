import { useEffect } from "react";
import { Link } from "react-router-dom";

export default function PaymentResult({ kind }: { kind: "success" | "cancel" }) {
  useEffect(() => {
    if (kind === "success") localStorage.removeItem("faynosty-cart");
  }, [kind]);

  return (
    <div className="py-16 text-center">
      {kind === "success" ? (
        <>
          <h1 className="mb-2 text-2xl font-semibold">Thank you for your order</h1>
          <p className="mb-6 text-stone-600">Your payment was received. We will start packing your items.</p>
          <Link to="/orders" className="text-rose-700 underline">
            View my orders
          </Link>
        </>
      ) : (
        <>
          <h1 className="mb-2 text-2xl font-semibold">Payment cancelled</h1>
          <p className="mb-6 text-stone-600">No money was taken. Your order is still waiting for payment.</p>
          <Link to="/orders" className="text-rose-700 underline">
            View my orders
          </Link>
        </>
      )}
    </div>
  );
}
