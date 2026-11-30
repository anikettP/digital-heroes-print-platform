"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

type Product = { slug: string; name: string; division: string; description: string; basePricePaise: number; minimumQuantity: number; variableDataSupported: boolean };
type Quote = { unitPricePaise: number; subtotalPaise: number; discountPaise: number; totalPaise: number; gstPaise: number };

const api = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api";
const money = (paise: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(paise / 100);

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(100);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [notice, setNotice] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authOpen, setAuthOpen] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState("");

  useEffect(() => { fetch(`${api}/products`).then((response) => response.json()).then(setProducts).catch(() => setNotice("Start the API to load live products.")); }, []);
  useEffect(() => { if (selected) setQuantity(Math.max(100, selected.minimumQuantity)); }, [selected]);
  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => listener.subscription.unsubscribe();
  }, []);

  const discountMessage = useMemo(() => quantity >= 500 ? "20% bulk discount applied" : quantity >= 100 ? "10% volume discount applied" : "Add 100+ units for a discount", [quantity]);

  async function calculate() {
    if (!selected) return;
    const response = await fetch(`${api}/pricing/quote`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productSlug: selected.slug, quantity, widthMm: "100", heightMm: "100", material: "standard" }) });
    if (!response.ok) { setNotice("Please choose the product minimum quantity."); return; }
    setQuote(await response.json());
    setNotice("");
  }

  async function captureOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !quote) return;
    if (!user) { setAuthOpen(true); setNotice("Please sign in before creating an order."); return; }
    const form = new FormData(event.currentTarget);
    const response = await fetch(`${api}/orders`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ customerName: form.get("name"), customerEmail: user.email, productSlug: selected.slug, quantity, totalPaise: quote.totalPaise }) });
    if (response.ok) setNotice("Order captured. Next: design artwork and approve your proof.");
  }

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) { setAuthMessage("Authentication is not configured. Please refresh or contact support."); return; }
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    setAuthMessage("");
    setAuthBusy(true);
    try {
      const result = authMode === "signup"
        ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } })
        : await supabase.auth.signInWithPassword({ email, password });
      if (result.error) {
        const message = result.error.message === "Invalid login credentials" ? "Incorrect email or password. If you are new, create an account first." : result.error.message === "Email not confirmed" ? "Please confirm your email using the link Supabase sent, then sign in." : result.error.message;
        setAuthMessage(message);
        return;
      }
      if (authMode === "signup" && !result.data.session) setAuthMessage("Account created. Check your email, open the confirmation link, then sign in.");
      else { setAuthOpen(false); setNotice("You are signed in and can now create an order."); }
    } catch {
      setAuthMessage("Authentication service is unavailable. Please try again in a moment.");
    } finally {
      setAuthBusy(false);
    }
  }

  return <main>
    <nav className="flex items-center justify-between border-b border-[#15231d] px-6 py-5 md:px-12"><span className="display text-2xl">DIGITAL HEROES</span><div className="flex items-center gap-4"><button onClick={() => setAuthOpen(true)} className="text-sm font-bold uppercase tracking-widest underline">{user ? user.email : "Sign in"}</button><a href="/admin" className="text-sm font-bold uppercase tracking-widest underline">Production Admin →</a></div></nav>
    <section className="grid min-h-[520px] border-b border-[#15231d] md:grid-cols-[1.25fr_.75fr]"><div className="p-8 md:p-16"><p className="mb-6 text-xs font-bold uppercase tracking-[.25em]">One platform / six divisions</p><h1 className="display max-w-3xl text-6xl leading-[.88] md:text-8xl">MAKE IT. PROVE IT. PRINT IT.</h1><p className="mt-8 max-w-xl text-lg leading-relaxed">Configure custom print products, preview the result, and move from idea to production without the back-and-forth.</p><a href="#products" className="mt-10 inline-block bg-[#15231d] px-6 py-4 font-bold text-white">EXPLORE PRODUCTS ↓</a></div><div className="bg-[#d5f23d] p-8 md:p-16"><p className="display text-4xl">LIVE PRICING</p><p className="mt-4 max-w-xs text-lg">No quote forms. No waiting. Configure your job and see the cost instantly.</p><div className="mt-24 border-t border-[#15231d] pt-4 text-sm font-bold uppercase">Production-ready files unlock after proof approval.</div></div></section>
    <section id="products" className="p-6 md:p-12"><div className="mb-8 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[.2em]">The catalogue</p><h2 className="display text-5xl">CHOOSE YOUR JOB</h2></div><span className="hidden text-sm md:block">Flexible products. No SKU clutter.</span></div><div className="grid gap-3 md:grid-cols-3">{products.map((product, index) => <button key={product.slug} onClick={() => { setSelected(product); setQuote(null); }} className={`min-h-48 border border-[#15231d] p-6 text-left transition hover:bg-[#ff5a36] ${selected?.slug === product.slug ? "bg-[#ff5a36]" : index % 2 ? "bg-white" : "bg-[#d5f23d]"}`}><span className="text-xs font-bold">0{index + 1}</span><h3 className="display mt-8 text-3xl">{product.name}</h3><p className="mt-2 text-sm">{product.description}</p></button>)}</div></section>
    <section className="bg-[#15231d] p-6 text-white md:p-12"><div className="grid gap-10 md:grid-cols-2"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#d5f23d]">Instant calculator</p><h2 className="display mt-2 text-5xl">PRICE THE JOB</h2><p className="mt-4 max-w-md text-white/75">Select a product, set the quantity, then calculate your VAT-inclusive production price.</p>{selected && <div className="mt-8 rounded border border-white/30 p-5"><p className="font-bold">{selected.name}</p><p className="mt-2 text-sm text-white/70">Minimum: {selected.minimumQuantity} units {selected.variableDataSupported && "· CSV variable data supported"}</p><label className="mt-5 block text-sm">Quantity<input min={selected.minimumQuantity} value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} type="number" className="mt-2 w-full rounded bg-white p-3 text-[#15231d]" /></label><p className="mt-3 text-sm text-[#d5f23d]">{discountMessage}</p><button onClick={calculate} className="mt-5 bg-[#d5f23d] px-5 py-3 font-bold text-[#15231d]">CALCULATE PRICE</button></div>}</div><div className="rounded bg-white p-6 text-[#15231d]">{quote ? <><p className="text-sm font-bold uppercase tracking-widest">Your estimate</p><p className="display mt-3 text-6xl">{money(quote.totalPaise)}</p><p className="mt-2 text-sm">Including GST {money(quote.gstPaise)} · Discount {money(quote.discountPaise)}</p><form className="mt-8 grid gap-3" onSubmit={captureOrder}><input required name="name" placeholder="Your name" className="border border-[#15231d] p-3" /><input disabled value={user?.email ?? "Sign in to use your verified email"} type="email" className="border border-[#15231d] p-3 disabled:bg-slate-100" /><button className="bg-[#ff5a36] p-3 font-bold">{user ? "CREATE ORDER" : "SIGN IN TO ORDER"}</button></form></> : <p className="text-lg">{selected ? "Set your quantity and calculate to see your total." : "Choose a product above to begin."}</p>}{notice && <p className="mt-5 border-t border-[#15231d] pt-4 text-sm font-bold">{notice}</p>}</div></div></section>
    {authOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-5"><div className="w-full max-w-md bg-white p-6 text-[#15231d]"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest">Customer account</p><h2 className="display mt-2 text-4xl">{user ? "YOUR ACCOUNT" : authMode === "signup" ? "CREATE ACCOUNT" : "WELCOME BACK"}</h2></div><button onClick={() => setAuthOpen(false)} className="font-bold">CLOSE</button></div>{user ? <div className="mt-6"><p className="text-sm">Signed in as <strong>{user.email}</strong></p><button onClick={() => void supabase?.auth.signOut().then(() => { setAuthOpen(false); setNotice("You have been signed out."); })} className="mt-5 bg-[#15231d] px-5 py-3 font-bold text-white">SIGN OUT</button></div> : <><form onSubmit={handleAuth} className="mt-6 grid gap-3"><input name="email" type="email" required placeholder="Email address" className="border border-[#15231d] p-3" /><input name="password" type="password" minLength={6} required placeholder="Password (minimum 6 characters)" className="border border-[#15231d] p-3" /><button disabled={authBusy} className="bg-[#d5f23d] p-3 font-bold disabled:opacity-50">{authBusy ? "PLEASE WAIT..." : authMode === "signup" ? "CREATE ACCOUNT" : "SIGN IN"}</button></form><button onClick={() => { setAuthMode(authMode === "login" ? "signup" : "login"); setAuthMessage(""); }} className="mt-4 text-sm font-bold underline">{authMode === "login" ? "New here? Create an account" : "Already registered? Sign in"}</button>{authMessage && <p className="mt-5 border-l-4 border-[#ff5a36] bg-[#fff1ed] p-3 text-sm font-bold text-[#8a2717]">{authMessage}</p>}{!isSupabaseConfigured && <p className="mt-5 text-sm text-[#b42318]">Supabase is not configured yet. Add the public URL and anon key before deploying.</p>}</>}</div></div>}
    <footer className="flex flex-wrap justify-between gap-4 p-6 text-xs font-bold uppercase tracking-widest md:px-12"><span>Digital Heroes · 2026</span><span>Custom Web-to-Print</span><span>Proof before production</span></footer>
  </main>;
}
