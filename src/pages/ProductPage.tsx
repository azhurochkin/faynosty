import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../integrations/supabase/client";
import ErrorMessage from "../components/ErrorMessage";
import { formatPrice, imageUrl } from "../lib/format";
import { useCart } from "../lib/cart";
import type { Product } from "../lib/types";

export default function ProductPage() {
  const { id } = useParams();
  const { add } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setLoading(true);
    supabase
      .from("products")
      .select("*")
      .eq("id", Number(id))
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setProduct(data as Product | null);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <p className="text-stone-500">Loading...</p>;
  if (error) return <ErrorMessage message={error} />;
  if (!product) return <p className="text-stone-500">Product not found.</p>;

  return (
    <div>
      <Link to="/" className="text-sm text-stone-500 hover:text-stone-800">
        Back to shop
      </Link>
      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <img src={imageUrl(product.image)} alt={product.name} className="w-full rounded border border-stone-200 bg-white" />
        <div>
          <h1 className="mb-2 text-3xl font-semibold">{product.name}</h1>
          <p className="mb-4 text-xl text-rose-700">{formatPrice(product.price_cents)}</p>
          <p className="mb-6 text-stone-600">{product.description}</p>
          <button
            onClick={() => {
              add(product);
              setAdded(true);
            }}
            className="rounded bg-rose-700 px-5 py-2 text-white hover:bg-rose-800"
          >
            Add to cart
          </button>
          {added && (
            <p className="mt-3 text-sm text-stone-600">
              Added. <Link to="/cart" className="text-rose-700 underline">Go to cart</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
