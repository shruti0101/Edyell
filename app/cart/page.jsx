"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { updateQuantity } from "@/lib/store";

export default function CartPage() {
  const dispatch = useDispatch();
  const cart = useSelector((state) => state.cart);
  const subtotal = cart.reduce(
    (total, item) => total + Number(item.price || 0) * item.quantity,
    0
  );

  return (
    <main className="min-h-[65vh] bg-white px-5 py-12 text-[#111] lg:px-10">
      <div className="mx-auto max-w-[1180px]">
        <div className="mb-10 flex items-end justify-between gap-4 border-b border-[#e5e5e5] pb-6">
          <div>
            <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-[#777]">Edyell store</p>
            <h1 className="text-[32px] font-semibold md:text-[42px]">Your cart</h1>
          </div>
          <span className="text-[13px] text-[#777]">{cart.length} {cart.length === 1 ? "item" : "items"}</span>
        </div>

        {cart.length === 0 ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center border border-[#e5e5e5] px-6 text-center">
            <ShoppingBag size={38} strokeWidth={1.2} className="mb-4 text-[#999]" />
            <h2 className="text-[18px] font-medium">Your cart is empty</h2>
            <p className="mt-2 text-[13px] text-[#777]">Find something you love and it will appear here.</p>
            <Link href="/shop" className="mt-6 bg-black px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-white transition hover:bg-[#DA291C]">
              Continue shopping
            </Link>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[1fr_330px]">
            <div className="divide-y divide-[#e5e5e5] border-y border-[#e5e5e5]">
              {cart.map((item) => (
                <div key={item.id} className="flex gap-4 py-5 sm:gap-6">
                  <div className="flex h-[120px] w-[120px] shrink-0 items-center justify-center bg-[#f7f7f7] sm:h-[150px] sm:w-[150px]">
                    <Image src={item.image} alt={item.name} width={150} height={150} className="h-full w-full object-contain" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                    <div className="flex justify-between gap-3">
                      <div>
                        <Link href={`/product/${item.slug || item.id}`} className="text-[15px] font-semibold hover:text-[#DA291C] sm:text-[18px]">{item.name}</Link>
                        <p className="mt-2 text-[14px] text-[#555]">₹{Number(item.price || 0).toFixed(2)}</p>
                      </div>
                      <button type="button" onClick={() => dispatch(updateQuantity({ id: item.id, quantity: 0 }))} aria-label={`Remove ${item.name}`} className="text-[#777] transition hover:text-[#DA291C]"><Trash2 size={17} /></button>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex h-[34px] w-[105px] items-center border border-[#ccc]">
                        <button type="button" onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))} aria-label="Decrease quantity" className="flex h-full w-[34px] items-center justify-center"><Minus size={13} /></button>
                        <span className="flex-1 text-center text-[13px]">{item.quantity}</span>
                        <button type="button" onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))} aria-label="Increase quantity" className="flex h-full w-[34px] items-center justify-center"><Plus size={13} /></button>
                      </div>
                      <p className="text-[15px] font-semibold">₹{(Number(item.price || 0) * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="h-fit border border-[#e5e5e5] p-6">
              <h2 className="text-[18px] font-semibold">Order summary</h2>
              <div className="mt-6 space-y-3 border-b border-[#e5e5e5] pb-5 text-[14px]">
                <div className="flex justify-between"><span className="text-[#666]">Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-[#666]">Shipping</span><span>Free</span></div>
              </div>
              <div className="mt-5 flex justify-between text-[17px] font-semibold"><span>Total</span><span>₹{subtotal.toFixed(2)}</span></div>
              <button type="button" className="mt-6 h-[48px] w-full bg-black text-[11px] font-semibold uppercase tracking-[0.1em] text-white transition hover:bg-[#DA291C]">Proceed to checkout</button>
              <Link href="/" className="mt-4 block text-center text-[12px] text-[#555] underline underline-offset-4">Continue shopping</Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
