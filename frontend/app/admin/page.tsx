"use client";

import { useEffect, useState } from "react";

type OrderStatus = "QUOTE" | "ORDER" | "ARTWORK" | "PROOF" | "PRODUCTION" | "COMPLETED";
type PrintOrder = { id: number; orderNumber: string; customerName: string; customerEmail: string; productSlug: string; quantity: number; totalPaise: number; status: OrderStatus; proofApproved: boolean; createdAt: string };
const api = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api";
const money = (paise: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(paise / 100);

export default function AdminPage() {
  const [orders, setOrders] = useState<PrintOrder[]>([]);
  const [message, setMessage] = useState("Loading production queue...");

  async function loadOrders() {
    const response = await fetch(`${api}/orders`);
    if (!response.ok) { setMessage("Unable to load the production queue."); return; }
    const result = await response.json() as PrintOrder[];
    setOrders(result); setMessage(result.length ? "" : "No jobs yet. Create a test order from the storefront.");
  }

  useEffect(() => { void loadOrders(); }, []);

  async function approveProof(id: number) {
    await fetch(`${api}/orders/${id}/proof-approval`, { method: "PATCH" });
    await loadOrders();
  }

  async function advanceToProduction(id: number) {
    const response = await fetch(`${api}/orders/${id}/status?status=PRODUCTION`, { method: "PATCH" });
    setMessage(response.ok ? "Job sent to production." : "Approve the proof before starting production.");
    await loadOrders();
  }

  return <main className="min-h-screen bg-[#15231d] text-white">
    <nav className="flex items-center justify-between border-b border-white/25 px-6 py-5 md:px-12"><a href="/" className="display text-2xl">DIGITAL HEROES</a><span className="text-sm font-bold uppercase tracking-widest text-[#d5f23d]">Internal production console</span></nav>
    <section className="p-6 md:p-12"><p className="text-xs font-bold uppercase tracking-[.24em] text-[#d5f23d]">Operations / all jobs</p><div className="mt-2 flex flex-wrap items-end justify-between gap-5"><div><h1 className="display text-5xl md:text-7xl">PRODUCTION QUEUE</h1><p className="mt-3 max-w-xl text-white/70">Quote to done in one visible workflow. Production files remain locked until the customer approves their proof.</p></div><button onClick={() => void loadOrders()} className="border border-[#d5f23d] px-4 py-3 text-sm font-bold text-[#d5f23d]">REFRESH QUEUE</button></div>
      <div className="mt-10 grid gap-4 md:grid-cols-3"><div className="border border-white/25 p-5"><p className="text-xs uppercase tracking-widest text-white/60">Total jobs</p><p className="display mt-2 text-5xl">{orders.length}</p></div><div className="border border-white/25 p-5"><p className="text-xs uppercase tracking-widest text-white/60">Proofs awaiting approval</p><p className="display mt-2 text-5xl">{orders.filter((order) => !order.proofApproved).length}</p></div><div className="border border-white/25 p-5"><p className="text-xs uppercase tracking-widest text-white/60">Ready for production</p><p className="display mt-2 text-5xl">{orders.filter((order) => order.proofApproved && order.status !== "COMPLETED").length}</p></div></div>
      <div className="mt-8 overflow-x-auto border border-white/25"><table className="min-w-full text-left text-sm"><thead className="bg-[#d5f23d] text-[#15231d]"><tr><th className="p-4">Job</th><th className="p-4">Customer</th><th className="p-4">Product</th><th className="p-4">Status</th><th className="p-4">Total</th><th className="p-4">Actions</th></tr></thead><tbody>{orders.map((order) => <tr className="border-t border-white/15" key={order.id}><td className="p-4 font-bold">{order.orderNumber}<br/><span className="text-xs font-normal text-white/60">{order.quantity} units</span></td><td className="p-4">{order.customerName}<br/><span className="text-xs text-white/60">{order.customerEmail}</span></td><td className="p-4 uppercase">{order.productSlug.replace("-", " ")}</td><td className="p-4"><span className="border border-white/30 px-2 py-1 text-xs font-bold">{order.status}</span></td><td className="p-4">{money(order.totalPaise)}</td><td className="p-4"><div className="flex flex-wrap gap-2">{!order.proofApproved && <button onClick={() => void approveProof(order.id)} className="bg-[#d5f23d] px-3 py-2 text-xs font-bold text-[#15231d]">APPROVE PROOF</button>}{order.proofApproved && order.status !== "PRODUCTION" && <button onClick={() => void advanceToProduction(order.id)} className="bg-[#ff5a36] px-3 py-2 text-xs font-bold text-[#15231d]">START PRODUCTION</button>}</div></td></tr>)}</tbody></table></div>
      {message && <p className="mt-5 text-sm font-bold text-[#d5f23d]">{message}</p>}
    </section>
  </main>;
}
