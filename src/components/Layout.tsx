import type { ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../integrations/supabase/client";
import { useAuth } from "../lib/auth";
import { useCart } from "../lib/cart";

export default function Layout({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  async function signOut() {
    await supabase.auth.signOut();
    navigate("/");
  }

  const link = ({ isActive }: { isActive: boolean }) =>
    isActive ? "font-medium text-rose-700" : "text-stone-600 hover:text-stone-900";

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Link to="/" className="text-2xl font-semibold tracking-tight text-rose-700">
            Faynosty
          </Link>
          <nav className="flex items-center gap-5 text-sm">
            <NavLink to="/" end className={link}>
              Shop
            </NavLink>
            <NavLink to="/cart" className={link}>
              Cart ({count})
            </NavLink>
            {session ? (
              <>
                <NavLink to="/orders" className={link}>
                  My orders
                </NavLink>
                <button onClick={signOut} className="text-stone-600 hover:text-stone-900">
                  Sign out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/sign-in" className={link}>
                  Sign in
                </NavLink>
                <NavLink to="/sign-up" className={link}>
                  Sign up
                </NavLink>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
      <footer className="border-t border-stone-200 py-6 text-center text-sm text-stone-500">
        Faynosty, handmade bags, decorations and toys.
      </footer>
    </div>
  );
}
