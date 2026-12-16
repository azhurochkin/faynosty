import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../integrations/supabase/client";
import ErrorMessage from "../components/ErrorMessage";
import { formatPrice, imageUrl } from "../lib/format";
import { useCart } from "../lib/cart";
import type { Category, Product } from "../lib/types";

export default function Catalogue() {
  const { slug } = useParams();
  const { add } = useCart();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from("categories")
      .select("*")
      .order("id")
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setCategories(data as Category[]);
      });
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    let query = supabase.from("products").select("*").order("id");
    if (slug) {
      const category = categories.find((c) => c.slug === slug);
      if (!category) {
        if (categories.length > 0) setProducts([]);
        if (categories.length > 0) setLoading(false);
        return;
      }
      query = query.eq("category_id", category.id);
    }
    query.then(({ data, error }) => {
      if (error) setError(error.message);
      else setProducts(data as Product[]);
      setLoading(false);
    });
  }, [slug, categories]);

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2">
        <Link
          to="/"
          className={`rounded-full border px-4 py-1 text-sm ${!slug ? "border-rose-700 bg-rose-700 text-white" : "border-stone-300 bg-white"}`}
        >
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            to={`/category/${c.slug}`}
            className={`rounded-full border px-4 py-1 text-sm ${slug === c.slug ? "border-rose-700 bg-rose-700 text-white" : "border-stone-300 bg-white"}`}
          >
            {c.name}
          </Link>
        ))}
      </div>
      <ErrorMessage message={error} />
      {loading ? (
        <p className="text-stone-500">Loading products...</p>
      ) : products.length === 0 && !error ? (
        <p className="text-stone-500">No products here yet.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {products.map((p) => (
            <li key={p.id} className="flex flex-col rounded border border-stone-200 bg-white p-3">
              <Link to={`/product/${p.id}`}>
                <img src={imageUrl(p.image)} alt={p.name} className="mb-3 aspect-square w-full object-cover" />
                <h2 className="font-medium">{p.name}</h2>
              </Link>
              <p className="mb-3 text-stone-600">{formatPrice(p.price_cents)}</p>
              <button
                onClick={() => add(p)}
                className="mt-auto rounded bg-rose-700 px-3 py-2 text-sm text-white hover:bg-rose-800"
              >
                Add to cart
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
