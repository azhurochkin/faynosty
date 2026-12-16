import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../integrations/supabase/client";
import ErrorMessage from "../components/ErrorMessage";
import { useAuth } from "../lib/auth";
import { formatPrice } from "../lib/format";
import type { Order } from "../lib/types";

export default function MyOrders() {
  const { session, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session) {
      setLoading(false);
      return;
    }
    supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setOrders(data as Order[]);
        setLoading(false);
      });
  }, [session]);

  if (authLoading) return <p className="text-stone-500">Loading...</p>;

  if (!session) {
    return (
      <p className="py-12 text-center text-stone-600">
        Please <Link to="/sign-in" className="text-rose-700 underline">sign in</Link> to see your orders.
      </p>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">My orders</h1>
      <ErrorMessage message={error} />
      {loading ? (
        <p className="text-stone-500">Loading orders...</p>
      ) : orders.length === 0 && !error ? (
        <p className="text-stone-500">You have no orders yet.</p>
      ) : (
        <ul className="space-y-4">
          {orders.map((o) => (
            <li key={o.id} className="rounded border border-stone-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-stone-500">
                  {new Date(o.created_at).toLocaleString()} · #{o.id.slice(0, 8)}
                </p>
                <span className="rounded-full bg-stone-100 px-3 py-0.5 text-xs uppercase">{o.status}</span>
              </div>
              <p className="mt-2 text-sm">
                Ship to {o.shipping_name}, {o.shipping_address}, {o.shipping_city} {o.shipping_zip}, {o.shipping_country}
              </p>
              <p className="mt-1 text-sm text-stone-600">
                {o.order_items.reduce((n, i) => n + i.quantity, 0)} item(s)
              </p>
              <p className="mt-2 font-medium">{formatPrice(o.total_cents)}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
