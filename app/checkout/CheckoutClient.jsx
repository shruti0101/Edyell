"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { formatOrderNumber } from "@/lib/orderNumber";
import { clearCart } from "@/lib/store";
import { State, City } from "country-state-city";
const formatPrice = (paise) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(paise / 100);

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = resolve;
    script.onerror = () =>
      reject(new Error("Unable to load Razorpay checkout. Please try again."));
    document.body.appendChild(script);
  });
}

export default function CheckoutClient({ initialCoupon }) {
  const cart = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [address, setAddress] = useState({
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  });
  const [couponCode, setCouponCode] = useState(initialCoupon);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponNotice, setCouponNotice] = useState("");
  const [couponError, setCouponError] = useState("");
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmingOrder, setIsConfirmingOrder] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [receipt, setReceipt] = useState(null);
  const [pendingVerification, setPendingVerification] = useState(null);
  const [serverSummary, setServerSummary] = useState(null);
  const [serverItems, setServerItems] = useState(null);
  const checkoutSubmittingRef = useRef(false);
  const verificationRef = useRef(false);
  const checkoutAttemptIdRef = useRef("");

  const indianStates = useMemo(() => State.getStatesOfCountry("IN"), []);

  const selectedState = useMemo(
    () => indianStates.find((state) => state.name === address.state),
    [indianStates, address.state],
  );

  const cities = useMemo(() => {
    if (!selectedState) return [];

    return City.getCitiesOfState("IN", selectedState.isoCode).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [selectedState]);

  const subtotalPaise = useMemo(
    () =>
      cart.reduce(
        (total, item) =>
          total + Math.round(Number(item.price || 0) * 100) * item.quantity,
        0,
      ),
    [cart],
  );
  const couponItems = useMemo(
    () =>
      cart.map((item) => ({
        productId: String(item.productId || item.id || ""),
        lineTotalPaise:
          Math.round(Number(item.price || 0) * 100) *
          Number(item.quantity || 0),
      })),
    [cart],
  );
  const discountPaise = appliedCoupon
    ? Math.round(Number(appliedCoupon.discountAmount || 0) * 100)
    : 0;
  const totalPaise = Math.max(0, subtotalPaise - discountPaise);
  const displaySubtotalPaise = serverSummary?.subtotalPaise ?? subtotalPaise;
  const displayDiscountPaise = serverSummary?.discountPaise ?? discountPaise;
  const displayTotalPaise = serverSummary?.totalPaise ?? totalPaise;

  useEffect(() => {
    if (!isConfirmingOrder) return undefined;

    const confirmationState = { edyellConfirmingOrder: true };
    window.history.pushState(confirmationState, "", window.location.href);

    const preventBackNavigation = () => {
      window.history.pushState(confirmationState, "", window.location.href);
    };
    const preventPageExit = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("popstate", preventBackNavigation);
    window.addEventListener("beforeunload", preventPageExit);

    return () => {
      window.removeEventListener("popstate", preventBackNavigation);
      window.removeEventListener("beforeunload", preventPageExit);
    };
  }, [isConfirmingOrder]);

  useEffect(() => {
    if (!initialCoupon || !subtotalPaise) return;

    let cancelled = false;
    (async () => {
      setIsApplyingCoupon(true);
      try {
        const response = await fetch("/api/coupons", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: initialCoupon,
            subtotal: subtotalPaise / 100,
            items: couponItems,
          }),
        });
        const data = await response.json();
        if (cancelled) return;
        if (!response.ok || !data.success) {
          setCouponError(data.message || "This coupon could not be applied.");
          return;
        }

        setCouponCode(data.coupon.code);
        setAppliedCoupon({
          ...data.coupon,
          discountAmount: data.discountAmount,
        });
        setCouponNotice("Coupon applied to your order.");
      } catch {
        if (!cancelled) {
          setCouponError("Unable to check this coupon. Please try again.");
        }
      } finally {
        if (!cancelled) setIsApplyingCoupon(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [couponItems, initialCoupon, subtotalPaise]);

  async function applyCoupon() {
    setIsApplyingCoupon(true);
    setCouponError("");
    setCouponNotice("");
    setAppliedCoupon(null);

    try {
      const response = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponCode,
          subtotal: subtotalPaise / 100,
          items: couponItems,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        setCouponError(data.message || "This coupon could not be applied.");
        return;
      }

      setCouponCode(data.coupon.code);
      setAppliedCoupon({
        ...data.coupon,
        discountAmount: data.discountAmount,
      });
      setCouponNotice("Coupon applied to your order.");
    } catch {
      setCouponError("Unable to check this coupon. Please try again.");
    } finally {
      setIsApplyingCoupon(false);
    }
  }

  async function verifyPayment(orderId, paymentDetails) {
    if (verificationRef.current) return;
    verificationRef.current = true;
    setIsSubmitting(true);
    setIsConfirmingOrder(true);
    setError("");
    setMessage("Please wait, we are confirming your order");
    try {
      const response = await fetch("/api/orders/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          razorpay_order_id: paymentDetails.razorpay_order_id,
          razorpay_payment_id: paymentDetails.razorpay_payment_id,
          razorpay_signature: paymentDetails.razorpay_signature,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Payment confirmation failed.");
      }

      dispatch(clearCart());
      setPendingVerification(null);
      setMessage("");
      checkoutSubmittingRef.current = false;
      checkoutAttemptIdRef.current = "";
      setReceipt(data.order);
    } catch (verificationError) {
      setPendingVerification({ orderId, paymentDetails });
      setMessage("");
      setError(
        `${verificationError.message} If you were charged, retry confirmation before making another payment.`,
      );
    } finally {
      verificationRef.current = false;
      setIsSubmitting(false);
      setIsConfirmingOrder(false);
    }
  }

  async function startPayment(event) {
    event.preventDefault();
    if (!cart.length || checkoutSubmittingRef.current) return;
    checkoutSubmittingRef.current = true;

    setIsSubmitting(true);
    setError("");
    setMessage("Preparing your secure checkout…");

    setServerSummary(null);
    setServerItems(null);

    try {
      if (!checkoutAttemptIdRef.current) {
        checkoutAttemptIdRef.current =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      }
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          checkoutAttemptId: checkoutAttemptIdRef.current,
          customer,
          shippingAddress: address,
          items: cart.map((item) => ({
            productId: String(item.productId || item.id),
            colorId: item.colorId || "",
            colorName: item.colorName || "",
            colorValue: item.colorValue || "",
            packName: item.packName || "Single",
            quantity: Number(item.quantity),
          })),
          couponCode: appliedCoupon?.code || "",
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to start your order.");
      }

      setServerSummary(data.summary);
      setServerItems(data.items);
      await loadRazorpay();
      setMessage("");

      const checkout = new window.Razorpay({
        key: data.keyId,
        amount: data.amountPaise,
        currency: data.currency,
        name: "Edyell",
        description: `Order ${data.orderId}`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: customer.name,
          email: customer.email,
          contact: customer.phone,
        },

        method: {
          upi: true,
        },

        handler: (paymentDetails) =>
          verifyPayment(data.orderId, paymentDetails),
        modal: {
          ondismiss: () => {
            checkoutSubmittingRef.current = false;
            setIsSubmitting(false);
            setMessage("Payment window closed. Your order is still pending.");
          },
        },
      });

      checkout.on("payment.failed", (event) => {
        checkoutSubmittingRef.current = false;
        setIsSubmitting(false);
        setIsConfirmingOrder(false);
        setMessage("");
        setError(
          event.error?.description ||
            "Payment was not completed. Please try again.",
        );
      });
      checkout.open();
    } catch (paymentError) {
      setMessage("");
      setError(paymentError.message || "Unable to start payment.");
      checkoutSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  if (isConfirmingOrder) {
    return (
      <main className="fixed inset-0 z-[100] flex items-center justify-center bg-white px-5">
        <section
          role="status"
          aria-live="polite"
          className="w-full max-w-[520px] border border-black/10 bg-white p-8 text-center shadow-[0_20px_60px_rgba(0,0,0,0.12)] sm:p-12"
        >
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-black/10 border-t-[#DA291C]" />
          <p className="mt-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DA291C]">
            Secure payment
          </p>
          <h1 className="mt-3 text-2xl font-semibold text-[#111]">
            Please wait, we are confirming your order
          </h1>
          <p className="mt-4 text-sm leading-6 text-[#666]">
            Do not close this page or press the back button while confirmation
            is in progress.
          </p>
        </section>
      </main>
    );
  }

  if (receipt) {
    return (
      <main className="min-h-[60vh] bg-white px-5 py-16 text-[#111]">
        <section className="mx-auto max-w-[680px] border border-[#e5e5e5] p-8 text-center sm:p-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-green-700">
            Payment confirmed
          </p>
          <h1 className="mt-3 text-3xl font-semibold">
            Thank you for your order
          </h1>
          <p className="mt-4 text-sm text-[#666]">
            Your payment was verified and your order has been saved.
          </p>
          {receipt.confirmationEmailError && (
            <p className="mt-3 text-sm text-red-700" role="alert">
              {receipt.confirmationEmailError}
            </p>
          )}
          <div className="mt-8 border-y border-[#e5e5e5] py-5 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-[#666]">Order reference</span>
              <span className="break-all font-medium">
                {formatOrderNumber(receipt.orderNumber ?? receipt.id)}
              </span>
            </div>
            <div className="mt-3 flex justify-between">
              <span className="text-[#666]">Paid</span>
              <span className="font-semibold">
                {formatPrice(receipt.totalPaise)}
              </span>
            </div>
          </div>
          <Link
            href="/shop"
            className="mt-7 inline-flex bg-black px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-white hover:bg-[#DA291C]"
          >
            Continue shopping
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-[65vh] bg-white px-5 py-12 text-[#111] lg:px-10">
      <div className="mx-auto max-w-[1180px]">
        <div className="mb-9 border-b border-[#e5e5e5] pb-6">
          <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-[#777]">
            Edyell store
          </p>
          <h1 className="text-[32px] font-semibold md:text-[42px]">Checkout</h1>
        </div>

        {!cart.length ? (
          <section className="border border-[#e5e5e5] px-6 py-16 text-center">
            <h2 className="text-xl font-medium">Your cart is empty</h2>
            <p className="mt-2 text-sm text-[#777]">
              Add products to your cart before checking out.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex bg-black px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-white hover:bg-[#DA291C]"
            >
              Continue shopping
            </Link>
          </section>
        ) : (
          <form
            onSubmit={startPayment}
            className="grid items-start gap-10 lg:grid-cols-[1fr_360px]"
          >
            <div className="space-y-8">
              <section>
                <h2 className="mb-4 text-lg font-semibold">
                  Contact information
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-sm">
                    Full name
                    <input
                      required
                      maxLength={100}
                      autoComplete="name"
                      value={customer.name}
                      onChange={(event) =>
                        setCustomer({ ...customer, name: event.target.value })
                      }
                      className="mt-2 h-11 w-full border border-[#ccc] px-3 outline-none focus:border-[#DA291C]"
                    />
                  </label>
                  <label className="text-sm">
                    Email address
                    <input
                      required
                      type="email"
                      maxLength={254}
                      autoComplete="email"
                      value={customer.email}
                      onChange={(event) =>
                        setCustomer({ ...customer, email: event.target.value })
                      }
                      className="mt-2 h-11 w-full border border-[#ccc] px-3 outline-none focus:border-[#DA291C]"
                    />
                  </label>
                  <label className="text-sm sm:col-span-2">
                    Phone number
                    <input
                      required
                      type="tel"
                      maxLength={10}
                      minLength={10}
                      autoComplete="tel"
                      value={customer.phone}
                      onChange={(event) =>
                        setCustomer({ ...customer, phone: event.target.value })
                      }
                      className="mt-2 h-11 w-full border border-[#ccc] px-3 outline-none focus:border-[#DA291C]"
                    />
                  </label>
                </div>
              </section>

              <section>
                <h2 className="mb-4 text-lg font-semibold">Shipping address</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-sm sm:col-span-2">
                    Address
                    <input
                      required
                      maxLength={150}
                      autoComplete="address-line1"
                      value={address.addressLine1}
                      onChange={(event) =>
                        setAddress({
                          ...address,
                          addressLine1: event.target.value,
                        })
                      }
                      className="mt-2 h-11 w-full border border-[#ccc] px-3 outline-none focus:border-[#DA291C]"
                    />
                  </label>
                  <label className="text-sm sm:col-span-2">
                    Apartment, suite, etc. (optional)
                    <input
                      maxLength={150}
                      autoComplete="address-line2"
                      value={address.addressLine2}
                      onChange={(event) =>
                        setAddress({
                          ...address,
                          addressLine2: event.target.value,
                        })
                      }
                      className="mt-2 h-11 w-full border border-[#ccc] px-3 outline-none focus:border-[#DA291C]"
                    />
                  </label>

                  <label className="text-sm">
                    State *
                    <select
                      required
                      autoComplete="address-level1"
                      value={address.state}
                      onChange={(event) =>
                        setAddress({
                          ...address,
                          state: event.target.value,
                          city: "",
                        })
                      }
                      className="mt-2 h-11 w-full border border-[#ccc] bg-white px-3 outline-none focus:border-[#DA291C]"
                    >
                      <option value="">Select State</option>
                      {indianStates.map((state) => (
                        <option key={state.isoCode} value={state.name}>
                          {state.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="text-sm">
                    City *
                    <select
                      required
                      autoComplete="address-level2"
                      value={address.city}
                      disabled={!selectedState}
                      onChange={(event) =>
                        setAddress({
                          ...address,
                          city: event.target.value,
                        })
                      }
                      className="mt-2 h-11 w-full border border-[#ccc] bg-white px-3 outline-none focus:border-[#DA291C] disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
                    >
                      <option value="">
                        {selectedState ? "Select City" : "Select State First"}
                      </option>

                      {cities.map((city) => (
                        <option key={city.name} value={city.name}>
                          {city.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="text-sm">
                    Postal code
                    <input
                      required
                      maxLength={12}
                      autoComplete="postal-code"
                      value={address.postalCode}
                      onChange={(event) =>
                        setAddress({
                          ...address,
                          postalCode: event.target.value,
                        })
                      }
                      className="mt-2 h-11 w-full border border-[#ccc] px-3 outline-none focus:border-[#DA291C]"
                    />
                  </label>
                  <label className="text-sm">
                    Country
                    <input
                      required
                      maxLength={80}
                      autoComplete="country-name"
                      value={address.country}
                      onChange={(event) =>
                        setAddress({ ...address, country: event.target.value })
                      }
                      className="mt-2 h-11 w-full border border-[#ccc] px-3 outline-none focus:border-[#DA291C]"
                    />
                  </label>
                </div>
              </section>
            </div>

            <aside className="border border-[#e5e5e5] p-6">
              <h2 className="text-lg font-semibold">Order summary</h2>
              <ul className="mt-5 divide-y divide-[#e5e5e5] border-y border-[#e5e5e5]">
                {(
                  serverItems ||
                  cart.map((item) => ({
                    productId: item.productId || item.id,
                    name: item.name,
                    colorName: item.colorName,
                    packName: item.packName,
                    quantity: item.quantity,
                    lineTotalPaise:
                      Math.round(Number(item.price || 0) * 100) * item.quantity,
                  }))
                ).map((item) => (
                  <li
                    key={`${item.productId}-${item.packName || "Single"}-${item.colorName || "default"}`}
                    className="flex justify-between gap-4 py-3 text-sm"
                  >
                    <span className="min-w-0 text-[#555]">
                      {item.name}
                      {item.colorName && (
                        <span className="text-[#888]"> · {item.colorName}</span>
                      )}{" "}
                      {item.packName && (
                        <span className="text-[#888]">
                          {" "}
                          · {item.packName} Pack
                        </span>
                      )}{" "}
                      <span className="text-[#888]">× {item.quantity}</span>
                    </span>
                    <span className="shrink-0">
                      {formatPrice(item.lineTotalPaise)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 border-b border-[#e5e5e5] pb-5">
                <label
                  htmlFor="checkout-coupon"
                  className="text-xs font-semibold text-[#555]"
                >
                  Discount code
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="checkout-coupon"
                    value={couponCode}
                    onChange={(event) => {
                      setCouponCode(event.target.value.toUpperCase());
                      setAppliedCoupon(null);
                      setCouponNotice("");
                    }}
                    maxLength={40}
                    placeholder="Enter coupon code"
                    className="h-10 min-w-0 flex-1 border border-[#ccc] px-3 text-sm uppercase outline-none focus:border-[#DA291C]"
                  />
                  <button
                    type="button"
                    onClick={applyCoupon}
                    disabled={isApplyingCoupon || !couponCode.trim()}
                    className="h-10 bg-black px-4 text-xs font-semibold text-white hover:bg-[#DA291C] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isApplyingCoupon ? "Checking" : "Apply"}
                  </button>
                </div>
                {couponNotice && (
                  <p role="status" className="mt-2 text-xs text-green-700">
                    {couponNotice}
                  </p>
                )}
                {couponError && (
                  <p role="alert" className="mt-2 text-xs text-[#DA291C]">
                    {couponError}
                  </p>
                )}
              </div>

              <div className="mt-5 space-y-3 border-b border-[#e5e5e5] pb-5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#666]">Subtotal</span>
                  <span>{formatPrice(displaySubtotalPaise)}</span>
                </div>
                {(serverSummary?.couponCode || appliedCoupon) && (
                  <div className="flex justify-between text-green-700">
                    <span>
                      Discount (
                      {serverSummary?.couponCode || appliedCoupon.code})
                    </span>
                    <span>−{formatPrice(displayDiscountPaise)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#666]">Shipping</span>
                  <span>Free</span>
                </div>
              </div>
              <div className="mt-5 flex justify-between text-base font-semibold">
                <span>Total</span>
                <span>{formatPrice(displayTotalPaise)}</span>
              </div>

              {message && (
                <p role="status" className="mt-4 text-sm text-[#555]">
                  {message}
                </p>
              )}
              {error && (
                <p role="alert" className="mt-4 text-sm text-[#DA291C]">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={isSubmitting || Boolean(pendingVerification)}
                className="mt-6 h-12 w-full bg-black text-[11px] font-semibold uppercase tracking-[0.1em] text-white transition hover:bg-[#DA291C] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? "Please wait…" : "Pay securely"}
              </button>
              {pendingVerification && (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() =>
                    verifyPayment(
                      pendingVerification.orderId,
                      pendingVerification.paymentDetails,
                    )
                  }
                  className="mt-3 w-full border border-[#111] px-4 py-3 text-xs font-semibold disabled:opacity-50"
                >
                  Retry payment confirmation
                </button>
              )}
              <Link
                href="/cart"
                className="mt-4 block text-center text-xs text-[#555] underline underline-offset-4"
              >
                Return to cart
              </Link>
            </aside>
          </form>
        )}
      </div>
    </main>
  );
}
