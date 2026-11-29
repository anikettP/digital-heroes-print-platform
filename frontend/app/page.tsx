"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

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
  useEffect(() => { fetch(`${api}/products`).then((response) => response.json()).then(setProducts).catch(() => setNotice("Start the API to load live products.")); }, []);
  useEffect(() => { if (!selected) return; setQuantity(Math.max(100, selected.minimumQuantity)); }, [selected]);
  const discountMessage = useMemo(() => quantity >= 500 ? "20% bulk discount applied" : quantity >= 100 ? "10% volume discount applied" : "Add 100+ units for a discount", [quantity]);
  async function calculate() {
    if (!selected) return;
    const response = await fetch(`${api}/pricing/quote`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productSlug: selected.slug, quantity, widthMm: "100", heightMm: "100", material: "standard" }) });
    if (!response.ok) { setNotice("Please choose the product minimum quantity."); return; }
    setQuote(await response.json()); setNotice("");
  }
  async function captureOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!selected || !quote) return;
    const form = new FormData(event.currentTarget);
    const response = await fetch(`${api}/orders`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ customerName: form.get("name"), customerEmail: form.get("email"), productSlug: selected.slug, quantity, totalPaise: quote.totalPaise }) });
    if (response.ok) setNotice("Order captured. Next: design artwork and approve your proof.");
  }
  return <main>
    <nav className="flex items-center justify-between border-b border-[#15231d] px-6 py-5 md:px-12"><span className="display text-2xl">DIGITAL HEROES</span><a href="/admin" className="text-sm font-bold uppercase tracking-widest underline">Production Admin →</a></nav>
    <section className="grid min-h-[520px] border-b border-[#15231d] md:grid-cols-[1.25fr_.75fr]"><div className="p-8 md:p-16"><p className="mb-6 text-xs font-bold uppercase tracking-[.25em]">One platform / six divisions</p><h1 className="display max-w-3xl text-6xl leading-[.88] md:text-8xl">MAKE IT. PROVE IT. PRINT IT.</h1><p className="mt-8 max-w-xl text-lg leading-relaxed">Configure custom print products, preview the result, and move from idea to production without the back-and-forth.</p><a href="#products" className="mt-10 inline-block bg-[#15231d] px-6 py-4 font-bold text-white">EXPLORE PRODUCTS ↓</a></div><div className="bg-[#d5f23d] p-8 md:p-16"><p className="display text-4xl">LIVE PRICING</p><p className="mt-4 max-w-xs text-lg">No quote forms. No waiting. Configure your job and see the cost instantly.</p><div className="mt-24 border-t border-[#15231d] pt-4 text-sm font-bold uppercase">Production-ready files unlock after proof approval.</div></div></section>
    <section id="products" className="p-6 md:p-12"><div className="mb-8 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[.2em]">The catalogue</p><h2 className="display text-5xl">CHOOSE YOUR JOB</h2></div><span className="hidden text-sm md:block">Flexible products. No SKU clutter.</span></div><div className="grid gap-3 md:grid-cols-3">{products.map((product, index) => <button key={product.slug} onClick={() => { setSelected(product); setQuote(null); }} className={`min-h-48 border border-[#15231d] p-6 text-left transition hover:bg-[#ff5a36] ${selected?.slug === product.slug ? "bg-[#ff5a36]" : index % 2 ? "bg-white" : "bg-[#d5f23d]"}`}><span className="text-xs font-bold">0{index + 1}</span><h3 className="display mt-8 text-3xl">{product.name}</h3><p className="mt-2 text-sm">{product.description}</p></button>)}</div></section>
    <section className="bg-[#15231d] p-6 text-white md:p-12"><div className="grid gap-10 md:grid-cols-2"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#d5f23d]">Instant calculator</p><h2 className="display mt-2 text-5xl">PRICE THE JOB</h2><p className="mt-4 max-w-md text-white/75">Select a product, set the quantity, then calculate your VAT-inclusive production price.</p>{selected && <div className="mt-8 rounded border border-white/30 p-5"><p className="font-bold">{selected.name}</p><p className="mt-2 text-sm text-white/70">Minimum: {selected.minimumQuantity} units {selected.variableDataSupported && "· CSV variable data supported"}</p><label className="mt-5 block text-sm">Quantity<input min={selected.minimumQuantity} value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} type="number" className="mt-2 w-full rounded bg-white p-3 text-[#15231d]" /></label><p className="mt-3 text-sm text-[#d5f23d]">{discountMessage}</p><button onClick={calculate} className="mt-5 bg-[#d5f23d] px-5 py-3 font-bold text-[#15231d]">CALCULATE PRICE</button></div>}</div><div className="rounded bg-white p-6 text-[#15231d]">{quote ? <><p className="text-sm font-bold uppercase tracking-widest">Your estimate</p><p className="display mt-3 text-6xl">{money(quote.totalPaise)}</p><p className="mt-2 text-sm">Including GST {money(quote.gstPaise)} · Discount {money(quote.discountPaise)}</p><form className="mt-8 grid gap-3" onSubmit={captureOrder}><input required name="name" placeholder="Your name" className="border border-[#15231d] p-3" /><input required type="email" name="email" placeholder="Email address" className="border border-[#15231d] p-3" /><button className="bg-[#ff5a36] p-3 font-bold">CAPTURE TEST ORDER</button></form></> : <p className="text-lg">{selected ? "Set your quantity and calculate to see your total." : "Choose a product above to begin."}</p>}{notice && <p className="mt-5 border-t border-[#15231d] pt-4 text-sm font-bold">{notice}</p>}</div></div></section>
    <footer className="flex flex-wrap justify-between gap-4 p-6 text-xs font-bold uppercase tracking-widest md:px-12"><span>Digital Heroes · 2026</span><span>Custom Web-to-Print</span><span>Proof before production</span></footer>
  </main>;
}
