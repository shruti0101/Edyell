"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { updateQuantity } from "@/lib/store";

export default function CartPage() {
  const dispatch = useDispatch();
  const cart = useSelector((state) => state.cart);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [couponNotice, setCouponNotice] = useState("");
  const hasUnavailableItems = cart.some(
    (item) => item.outOfStock || item.stockLimitExceeded,
  );
  const subtotalPaise = cart.reduce(
    (total, item) =>
      total +
      Math.round(Number(item.price || 0) * 100) * Number(item.quantity || 0),
    0,
  );
  const subtotal = subtotalPaise / 100;
  const couponProductIds = new Set(
    (appliedCoupon?.productIds || []).map(String),
  );
  const eligibleSubtotalPaise = cart.reduce((total, item) => {
    const productId = String(item.productId || item.id || "");
    if (
      couponProductIds.size === 0 ||
      couponProductIds.has(productId)
    ) {
      return (
        total +
        Math.round(Number(item.price || 0) * 100) * Number(item.quantity || 0)
      );
    }
    return total;
  }, 0);
  const couponEligible =
    appliedCoupon &&
    subtotalPaise >= Math.round(Number(appliedCoupon.minimumOrderAmount) * 100) &&
    eligibleSubtotalPaise > 0;
  const discountAmount = couponEligible
    ? Math.min(
        eligibleSubtotalPaise,
        appliedCoupon.discountType === "percent"
          ? Math.round(
              (eligibleSubtotalPaise * Number(appliedCoupon.discountValue)) /
                100,
            )
          : Math.round(Number(appliedCoupon.discountValue) * 100),
      ) / 100
    : 0;
  const total = Math.max(0, subtotal - discountAmount);

  async function applyCoupon(event) {
    event.preventDefault();
    setCouponLoading(true);
    setCouponError("");
    setCouponNotice("");

    try {
      const response = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponCode,
          subtotal,
          items: cart.map((item) => ({
            productId: String(item.productId || item.id || ""),
            lineTotalPaise:
              Math.round(Number(item.price || 0) * 100) *
              Number(item.quantity || 0),
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        setAppliedCoupon(null);
        setCouponError(data.message || "This coupon could not be applied.");
        return;
      }

      setAppliedCoupon({
        ...data.coupon,
        discountAmount: data.discountAmount,
      });
      setCouponCode(data.coupon.code);
      setCouponNotice("Coupon applied to your cart.");
    } catch {
      setCouponError("Unable to check this coupon. Please try again.");
    } finally {
      setCouponLoading(false);
    }
  }

  function removeCoupon() {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponError("");
    setCouponNotice("");
  }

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
                <div key={`${item.id}-${item.variantId || "default"}`} className="flex gap-4 py-5 sm:gap-6">
                  <div className="flex h-[120px] w-[120px] shrink-0 items-center justify-center bg-[#f7f7f7] sm:h-[150px] sm:w-[150px]">
                    <Image src={item.image} alt={item.name} width={150} height={150} unoptimized className="h-full w-full object-contain" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                    <div className="flex justify-between gap-3">
                      <div>
                        <Link href={`/product/${item.slug || item.id}`} className="text-[15px] font-semibold hover:text-[#DA291C] sm:text-[18px]">{item.name}</Link>
                        {item.packName && (
                          <p className="mt-1 text-[13px] text-[#777]">
                            {item.packName} Pack
                          </p>
                        )}
                        {item.colorName && (
                          <p className="mt-1 text-[13px] text-[#777]">
                            Color: {item.colorName}
                          </p>
                        )}
                        <p className="mt-2 text-[14px] text-[#555]">₹{Number(item.price || 0).toFixed(2)}</p>
                        {item.outOfStock && (
                          <p className="mt-1 text-[12px] font-semibold text-[#DA291C]">
                            Out of stock — remove this item to continue
                          </p>
                        )}
                      </div>
                      <button type="button" onClick={() => dispatch(updateQuantity({ id: item.id, variantId: item.variantId, quantity: 0 }))} aria-label={`Remove ${item.name}`} className="text-[#777] transition hover:text-[#DA291C]"><Trash2 size={17} /></button>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex h-[34px] w-[105px] items-center border border-[#ccc]">
                        <button type="button" onClick={() => dispatch(updateQuantity({ id: item.id, variantId: item.variantId, quantity: item.quantity - 1 }))} aria-label="Decrease quantity" className="flex h-full w-[34px] items-center justify-center"><Minus size={13} /></button>
                        <span className="flex-1 text-center text-[13px]">{item.quantity}</span>
                        <button type="button" disabled={item.outOfStock} onClick={() => dispatch(updateQuantity({ id: item.id, variantId: item.variantId, quantity: item.quantity + 1 }))} aria-label="Increase quantity" className="flex h-full w-[34px] items-center justify-center disabled:cursor-not-allowed disabled:opacity-40"><Plus size={13} /></button>
                      </div>
                      <p className="text-[15px] font-semibold">₹{(Number(item.price || 0) * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="h-fit border border-[#e5e5e5] p-6">
              <h2 className="text-[18px] font-semibold">Order summary</h2>
              <form onSubmit={applyCoupon} className="mt-5 border-b border-[#e5e5e5] pb-5">
                <label htmlFor="coupon-code" className="text-xs font-semibold text-[#555]">Discount code</label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="coupon-code"
                    value={couponCode}
                    onChange={(event) => setCouponCode(event.target.value.toUpperCase())}
                    disabled={couponLoading || Boolean(appliedCoupon)}
                    placeholder="Enter coupon code"
                    className="h-10 min-w-0 flex-1 border border-[#ccc] px-3 text-sm uppercase outline-none focus:border-[#DA291C] disabled:bg-[#f7f7f7]"
                  />
                  {appliedCoupon ? (
                    <button type="button" onClick={removeCoupon} className="h-10 border border-[#ccc] px-3 text-xs font-semibold hover:border-[#DA291C] hover:text-[#DA291C]">Remove</button>
                  ) : (
                    <button type="submit" disabled={couponLoading || !couponCode.trim()} className="h-10 bg-black px-4 text-xs font-semibold text-white hover:bg-[#DA291C] disabled:cursor-not-allowed disabled:opacity-50">
                      {couponLoading ? "Checking" : "Apply"}
                    </button>
                  )}
                </div>
                {couponNotice && <p role="status" className="mt-2 text-xs text-green-700">{couponNotice}</p>}
                {couponError && <p role="alert" className="mt-2 text-xs text-[#DA291C]">{couponError}</p>}
                {appliedCoupon && !couponEligible && (
                  <p className="mt-2 text-xs text-[#DA291C]">
                    {eligibleSubtotalPaise <= 0
                      ? "Add an eligible product to your cart to use this coupon."
                      : `Cart subtotal is below the ₹${Number(appliedCoupon.minimumOrderAmount).toFixed(2)} minimum for this coupon.`}
                  </p>
                )}
              </form>
              <div className="mt-6 space-y-3 border-b border-[#e5e5e5] pb-5 text-[14px]">
                <div className="flex justify-between"><span className="text-[#666]">Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
                {appliedCoupon && <div className="flex justify-between text-green-700"><span>Discount ({appliedCoupon.code})</span><span>−₹{discountAmount.toFixed(2)}</span></div>}
                <div className="flex justify-between"><span className="text-[#666]">Shipping</span><span>Free</span></div>
              </div>
              <div className="mt-5 flex justify-between text-[17px] font-semibold"><span>Total</span><span>₹{total.toFixed(2)}</span></div>
              <Link
                aria-disabled={hasUnavailableItems}
                onClick={(event) => {
                  if (hasUnavailableItems) event.preventDefault();
                }}
                href={
                  appliedCoupon && couponEligible
                    ? `/checkout?coupon=${encodeURIComponent(appliedCoupon.code)}`
                    : "/checkout"
                }
                className={`mt-6 flex h-[48px] w-full items-center justify-center text-center text-[11px] font-semibold uppercase tracking-[0.1em] text-white transition ${
                  hasUnavailableItems
                    ? "cursor-not-allowed bg-gray-400"
                    : "bg-black hover:bg-[#DA291C]"
                }`}
              >
                {hasUnavailableItems
                  ? "Resolve stock limits to continue"
                  : "Proceed to checkout"}
              </Link>
              <Link href="/" className="mt-4 block text-center text-[12px] text-[#555] underline underline-offset-4">Continue shopping</Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
