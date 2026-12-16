import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../integrations/supabase/client";
import ErrorMessage from "../components/ErrorMessage";
import { useAuth } from "../lib/auth";
import { useCart } from "../lib/cart";
import { formatPrice } from "../lib/format";

const emptyForm = { name: "", address: "", city: "", zip: "", country: "", phone: "" };

export default function Checkout() {
  const { session, loading } = useAuth();
  const { lines, totalCents, clear } = useCart();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function placeOrder(e: FormEvent) {
    e.preventDefault();
    if (!session) return;
    setError(null);
    setStatus("Placing your order...");

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: session.user.id,
        status: "pending",
        total_cents: totalCents,
        shipping_name: form.name,
        shipping_address: form.address,
        shipping_city: form.city,
        shipping_zip: form.zip,
        shipping_country: form.country,
        shipping_phone: form.phone,
      })
      .select()
      .single();
    if (orderError || !order) {
      setStatus(null);
      setError(orderError?.message ?? "Could not create the order.");
      return;
    }

    const { error: itemsError } = await supabase.from("order_items").insert(
      lines.map((l) => ({
        order_id: order.id,
        product_id: l.productId,
        quantity: l.quantity,
        unit_price_cents: l.priceCents,
      })),
    );
    if (itemsError) {
      setStatus(null);
      setError(itemsError.message);
      return;
    }

    setStatus("Redirecting to payment...");
    const { data, error: fnError } = await supabase.functions.invoke("create-checkout", {
      body: { orderId: order.id },
    });
    if (fnError || !data?.url) {
      setStatus(null);
      setError(fnError?.message ?? "Could not start the payment.");
      return;
    }
    clear();
    window.location.href = data.url as string;
  }

  if (loading) return <p className="text-stone-500">Loading...</p>;

  if (!session) {
    return (
      <p className="py-12 text-center text-stone-600">
        Please <Link to="/sign-in" className="text-rose-700 underline">sign in</Link> to check out.
      </p>
    );
  }

  if (lines.length === 0) {
    return (
      <p className="py-12 text-center text-stone-600">
        Your cart is empty. <Link to="/" className="text-rose-700 underline">Back to shop</Link>
      </p>
    );
  }

  const field = "mt-1 w-full rounded border border-stone-300 px-3 py-2";

  return (
    <div className="grid gap-8 md:grid-cols-3">
      <form onSubmit={placeOrder} className="space-y-4 md:col-span-2">
        <h1 className="text-2xl font-semibold">Shipping address</h1>
        <label className="block text-sm">
          Full name
          <input name="name" value={form.name} onChange={onChange} className={field} />
        </label>
        <label className="block text-sm">
          Address
          <input name="address" value={form.address} onChange={onChange} className={field} />
        </label>
        <div className="grid grid-cols-2 gap-4">
          <label className="block text-sm">
            City
            <input name="city" value={form.city} onChange={onChange} className={field} />
          </label>
          <label className="block text-sm">
            ZIP / postal code
            <input name="zip" value={form.zip} onChange={onChange} className={field} />
          </label>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <label className="block text-sm">
            Country
            <input name="country" value={form.country} onChange={onChange} className={field} />
          </label>
          <label className="block text-sm">
            Phone
            <input name="phone" value={form.phone} onChange={onChange} className={field} />
          </label>
        </div>
        <ErrorMessage message={error} />
        {status && <p className="text-sm text-stone-600">{status}</p>}
        <button type="submit" className="rounded bg-rose-700 px-5 py-2 text-white hover:bg-rose-800">
          Place order
        </button>
      </form>
      <aside className="h-fit rounded border border-stone-200 bg-white p-4">
        <h2 className="mb-3 font-medium">Order summary</h2>
        <ul className="mb-3 space-y-1 text-sm">
          {lines.map((l) => (
            <li key={l.productId} className="flex justify-between">
              <span>
                {l.name} x {l.quantity}
              </span>
              <span>{formatPrice(l.priceCents * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="border-t border-stone-200 pt-3 font-medium">Total: {formatPrice(totalCents)}</p>
      </aside>
    </div>
  );
}
