import { Link } from "react-router-dom";
import { formatPrice, imageUrl } from "../lib/format";
import { useCart } from "../lib/cart";

export default function Cart() {
  const { lines, totalCents, setQuantity, remove } = useCart();

  if (lines.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="mb-4 text-stone-600">Your cart is empty.</p>
        <Link to="/" className="text-rose-700 underline">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Your cart</h1>
      <ul className="divide-y divide-stone-200 rounded border border-stone-200 bg-white">
        {lines.map((l) => (
          <li key={l.productId} className="flex items-center gap-4 p-4">
            <img src={imageUrl(l.image)} alt={l.name} className="h-16 w-16 object-cover" />
            <div className="flex-1">
              <p className="font-medium">{l.name}</p>
              <p className="text-sm text-stone-500">{formatPrice(l.priceCents)}</p>
            </div>
            <input
              type="number"
              min={1}
              value={l.quantity}
              onChange={(e) => setQuantity(l.productId, Number(e.target.value))}
              className="w-16 rounded border border-stone-300 px-2 py-1"
              aria-label={`Quantity for ${l.name}`}
            />
            <p className="w-20 text-right">{formatPrice(l.priceCents * l.quantity)}</p>
            <button onClick={() => remove(l.productId)} className="text-sm text-stone-500 hover:text-red-700">
              Remove
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex items-center justify-between">
        <p className="text-lg font-medium">Total: {formatPrice(totalCents)}</p>
        <Link to="/checkout" className="rounded bg-rose-700 px-5 py-2 text-white hover:bg-rose-800">
          Checkout
        </Link>
      </div>
    </div>
  );
}
