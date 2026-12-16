import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@14?target=denonext";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return json({ error: "Missing authorization" }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
  const siteUrl = Deno.env.get("SITE_URL");
  if (!stripeKey || !siteUrl) return json({ error: "Payments are not configured" }, 500);

  // Identify the caller from their own JWT.
  const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) return json({ error: "Not signed in" }, 401);

  let orderId: unknown;
  try {
    ({ orderId } = await req.json());
  } catch {
    return json({ error: "Invalid request body" }, 400);
  }
  if (typeof orderId !== "string") return json({ error: "orderId is required" }, 400);

  const admin = createClient(supabaseUrl, serviceKey);
  const { data: order, error: orderError } = await admin
    .from("orders")
    .select("id, user_id, status, order_items(quantity, product_id, products(name, price_cents))")
    .eq("id", orderId)
    .maybeSingle();
  if (orderError) return json({ error: "Could not load the order" }, 500);
  if (!order || order.user_id !== userData.user.id) return json({ error: "Order not found" }, 404);
  if (order.status !== "pending") return json({ error: "Order is not awaiting payment" }, 409);

  // Prices come from the products table, never from the browser.
  // deno-lint-ignore no-explicit-any
  const items = (order.order_items ?? []) as any[];
  if (items.length === 0) return json({ error: "Order has no items" }, 400);

  let totalCents = 0;
  const lineItems = items.map((item) => {
    const product = Array.isArray(item.products) ? item.products[0] : item.products;
    totalCents += product.price_cents * item.quantity;
    return {
      quantity: item.quantity,
      price_data: {
        currency: "usd",
        unit_amount: product.price_cents,
        product_data: { name: product.name },
      },
    };
  });

  const stripe = new Stripe(stripeKey, { httpClient: Stripe.createFetchHttpClient() });
  const base = siteUrl.replace(/\/$/, "");
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: lineItems,
    client_reference_id: order.id,
    metadata: { order_id: order.id },
    customer_email: userData.user.email ?? undefined,
    success_url: `${base}/#/payment/success`,
    cancel_url: `${base}/#/payment/cancel`,
  });

  const { error: updateError } = await admin
    .from("orders")
    .update({ stripe_session_id: session.id, total_cents: totalCents })
    .eq("id", order.id);
  if (updateError) return json({ error: "Could not save the payment session" }, 500);

  return json({ url: session.url });
});
