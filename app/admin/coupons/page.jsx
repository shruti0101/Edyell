"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Pencil, Plus, ShoppingBag, Tag, Trash2, X } from "lucide-react";

const emptyCoupon = {
  code: "",
  title: "",
  description: "",
  discountType: "fixed",
  discountValue: "100",
  minimumOrderAmount: "0",
  startsAt: "",
  endsAt: "",
  active: true,
  isPublic: true,
  productIds: [],
};

const inputClass =
  "mt-1.5 h-11 w-full border border-[#d8dce2] bg-white px-3 text-sm outline-none focus:border-[#DA291C]";

function toDateInput(value) {
  if (!value) return "";
  const date = new Date(value);
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 16);
}

function presentCoupon(coupon) {
  return {
    ...coupon,
    startsAt: toDateInput(coupon.startsAt),
    endsAt: toDateInput(coupon.endsAt),
  };
}

function couponDiscount(coupon) {
  return coupon.discountType === "percent"
    ? `${coupon.discountValue}% off`
    : `₹${Number(coupon.discountValue).toFixed(2)} off`;
}

function formatPurchasePrice(paise, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
  }).format(Number(paise || 0) / 100);
}

function formatPurchaseDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function CouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");
  const [form, setForm] = useState(emptyCoupon);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [accessRequired, setAccessRequired] = useState(false);
  const [usageCoupon, setUsageCoupon] = useState(null);
  const [usageOrders, setUsageOrders] = useState([]);
  const [usageLoading, setUsageLoading] = useState(false);
  const [usageError, setUsageError] = useState("");
  const [usagePagination, setUsagePagination] = useState({
    page: 0,
    pages: 0,
    total: 0,
  });

  async function loadCoupons() {
    try {
      const response = await fetch("/api/admin/coupons", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.success) {
        setAccessRequired(response.status === 401 || response.status === 403);
        setError(data.message || "Unable to load coupons.");
        return;
      }
      setAccessRequired(false);
      setCoupons(data.coupons || []);
    } catch {
      setError("Unable to load coupons. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function refreshCoupons() {
    setLoading(true);
    setError("");
    loadCoupons();
  }

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/products", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !Array.isArray(data)) {
          throw new Error(data.message || "Unable to load products.");
        }
        setProducts(data);
      })
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError") {
          setProductsError(fetchError.message || "Unable to load products.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setProductsLoading(false);
      });

    fetch("/api/admin/coupons", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data.success) {
          if (response.status === 401 || response.status === 403) {
            setAccessRequired(true);
          }
          throw new Error(data.message || "Unable to load coupons.");
        }
        setAccessRequired(false);
        setCoupons(data.coupons || []);
      })
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError") {
          setError(
            fetchError.message || "Unable to load coupons. Please try again.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  function resetForm() {
    setForm(emptyCoupon);
    setEditingId("");
    setError("");
  }

  function startEditing(coupon) {
    setEditingId(coupon._id);
    setForm(
      presentCoupon({
        ...coupon,
        discountValue: String(coupon.discountValue),
        minimumOrderAmount: String(coupon.minimumOrderAmount || 0),
        isPublic: coupon.isPublic !== false,
        productIds: (coupon.productIds || []).map(String),
      }),
    );
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveCoupon(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    const payload = {
      ...form,
      id: editingId || undefined,
      code: form.code.trim().toUpperCase(),
      discountValue: Number(form.discountValue),
      minimumOrderAmount: Number(form.minimumOrderAmount || 0),
      startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : null,
      endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : null,
    };

    try {
      const response = await fetch("/api/admin/coupons", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        setAccessRequired(response.status === 401 || response.status === 403);
        setError(data.message || "Unable to save coupon.");
        return;
      }
      setAccessRequired(false);
      resetForm();
      setNotice(editingId ? "Coupon updated." : "Coupon created.");
      await loadCoupons();
    } catch {
      setError("Unable to save coupon. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteCoupon(id) {
    if (!window.confirm("Delete this coupon? This cannot be undone.")) return;
    setError("");
    setNotice("");
    try {
      const response = await fetch(
        `/api/admin/coupons?id=${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        },
      );
      const data = await response.json();
      if (!response.ok || !data.success) {
        setAccessRequired(response.status === 401 || response.status === 403);
        setError(data.message || "Unable to delete coupon.");
        return;
      }
      setAccessRequired(false);
      if (editingId === id) resetForm();
      setNotice("Coupon deleted.");
      setCoupons((current) => current.filter((coupon) => coupon._id !== id));
    } catch {
      setError("Unable to delete coupon. Please try again.");
    }
  }

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function toggleProduct(productId) {
    setForm((current) => ({
      ...current,
      productIds: current.productIds.includes(productId)
        ? current.productIds.filter((id) => id !== productId)
        : [...current.productIds, productId],
    }));
  }

  async function loadCouponUsage(coupon, page = 1, append = false) {
    setUsageCoupon(coupon);
    setUsageLoading(true);
    setUsageError("");

    try {
      const query = new URLSearchParams({
        couponId: coupon._id,
        page: String(page),
      });
      const response = await fetch(`/api/admin/coupons/usage?${query}`, {
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load coupon purchases.");
      }

      setUsageOrders((current) =>
        append ? [...current, ...(data.orders || [])] : data.orders || [],
      );
      setUsagePagination(data.pagination);
    } catch (usageFetchError) {
      setUsageError(
        usageFetchError.message || "Unable to load coupon purchases.",
      );
    } finally {
      setUsageLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f6f8] px-4 py-7 text-[#17191d] sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-360">
        <header className="mb-7 flex flex-col justify-between gap-4 border-b border-[#dfe2e7] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#DA291C]">
              Store promotions
            </p>
            <h1 className="mt-2 text-3xl font-semibold">Coupons</h1>
            <p className="mt-2 text-sm text-[#69707c]">
              Create and control discount codes available to shoppers.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-[#69707c]">
            <Tag size={16} /> {coupons.length}{" "}
            {coupons.length === 1 ? "coupon" : "coupons"}
          </div>
        </header>

        {notice && (
          <p
            role="status"
            className="mb-4 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
          >
            {notice}
          </p>
        )}
        {error && (
          <div
            role="alert"
            className="mb-4 flex flex-col gap-3 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"
          >
            <p>{error}</p>
            {accessRequired && (
              <Link
                href="/login"
                className="shrink-0 font-semibold underline underline-offset-4"
              >
                Go to sign in
              </Link>
            )}
          </div>
        )}

        <div className="grid items-start gap-7 xl:grid-cols-[530px_minmax(0,1fr)]">
          <form
            onSubmit={saveCoupon}
            className="border border-[#e1e4e9] bg-white p-5 sm:p-6"
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">
                  {editingId ? "Edit coupon" : "New coupon"}
                </h2>
                <p className="mt-1 text-xs text-[#737985]">
                  Set the offer and when customers can use it.
                </p>
              </div>
              {editingId && (
                <button
                  type="button"
                  aria-label="Cancel editing"
                  onClick={resetForm}
                  className="flex h-9 w-9 items-center justify-center border border-[#e1e4e9] text-[#555] hover:text-[#DA291C]"
                >
                  <X size={17} />
                </button>
              )}
            </div>

            <div className="space-y-4">
              <label className="block text-xs font-semibold text-[#4d535e]">
                Coupon code
                <input
                  required
                  minLength={2}
                  maxLength={40}
                  pattern="[A-Za-z0-9@_-]{2,40}"
                  autoCapitalize="characters"
                  value={form.code}
                  onChange={(event) =>
                    updateField("code", event.target.value.toUpperCase())
                  }
                  className={inputClass}
                  placeholder="WELCOME100"
                />
              </label>
              <label className="block text-xs font-semibold text-[#4d535e]">
                Customer-facing title
                <input
                  required
                  maxLength={100}
                  value={form.title}
                  onChange={(event) => updateField("title", event.target.value)}
                  className={inputClass}
                  placeholder="Welcome offer"
                />
              </label>
              <label className="block text-xs font-semibold text-[#4d535e]">
                Description
                <textarea
                  maxLength={240}
                  rows={2}
                  value={form.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  className="mt-1.5 w-full resize-y border border-[#d8dce2] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#DA291C]"
                  placeholder="Offer details for shoppers"
                />
              </label>
              <div className="grid grid-cols-[1fr_1fr] gap-3">
                <label className="block text-xs font-semibold text-[#4d535e]">
                  Discount type
                  <select
                    value={form.discountType}
                    onChange={(event) =>
                      updateField("discountType", event.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="fixed">Fixed amount (₹)</option>
                    <option value="percent">Percentage (%)</option>
                  </select>
                </label>
                <label className="block text-xs font-semibold text-[#4d535e]">
                  Discount value
                  <input
                    required
                    type="number"
                    min="0.01"
                    max={form.discountType === "percent" ? "100" : undefined}
                    step="0.01"
                    value={form.discountValue}
                    onChange={(event) =>
                      updateField("discountValue", event.target.value)
                    }
                    className={inputClass}
                  />
                </label>
              </div>
              <label className="block text-xs font-semibold text-[#4d535e]">
                Minimum order amount (₹)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.minimumOrderAmount}
                  onChange={(event) =>
                    updateField("minimumOrderAmount", event.target.value)
                  }
                  className={inputClass}
                />
              </label>
              <fieldset className="border border-[#e1e4e9] p-3">
                <legend className="px-1 text-xs font-semibold text-[#4d535e]">
                  Applicable products
                </legend>
                <p className="mb-2 text-xs leading-5 text-[#737985]">
                  Leave all products unchecked to apply this coupon to every
                  product.
                </p>
                <div className="max-h-52 space-y-1 overflow-y-auto">
                  {productsLoading ? (
                    <p className="py-2 text-xs text-[#737985]">
                      Loading products...
                    </p>
                  ) : productsError ? (
                    <p role="alert" className="py-2 text-xs text-red-700">
                      {productsError}
                    </p>
                  ) : products.length === 0 ? (
                    <p className="py-2 text-xs text-[#737985]">
                      No products available.
                    </p>
                  ) : (
                    products.map((product) => {
                      const productId = String(product._id);
                      return (
                        <label
                          key={productId}
                          className="flex cursor-pointer items-center gap-2 py-1 text-sm font-normal text-[#333]"
                        >
                          <input
                            type="checkbox"
                            checked={form.productIds.includes(productId)}
                            onChange={() => toggleProduct(productId)}
                            className="h-4 w-4 accent-[#DA291C]"
                          />
                          <span>
                            {product.name}
                            {product.sku ? ` · ${product.sku}` : ""}

                            <span className="ml-1 text-xs text-[#DA291C]">
                              {product.active === false ? " (inactive)" : ""}
                            </span>
                          </span>
                        </label>
                      );
                    })
                  )}
                </div>
                {form.productIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => updateField("productIds", [])}
                    className="mt-2 text-xs font-semibold text-[#555] underline underline-offset-4 hover:text-[#DA291C]"
                  >
                    Clear selection (all products)
                  </button>
                )}
              </fieldset>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-semibold text-[#4d535e]">
                  Starts at
                  <input
                    type="datetime-local"
                    value={form.startsAt}
                    onChange={(event) =>
                      updateField("startsAt", event.target.value)
                    }
                    className={inputClass}
                  />
                </label>
                <label className="block text-xs font-semibold text-[#4d535e]">
                  Ends at
                  <input
                    type="datetime-local"
                    value={form.endsAt}
                    onChange={(event) =>
                      updateField("endsAt", event.target.value)
                    }
                    className={inputClass}
                  />
                </label>
              </div>
              <label className="flex min-h-11 cursor-pointer items-center justify-between border border-[#e1e4e9] px-3 text-sm">
                <span className="font-medium">Coupon active</span>
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(event) =>
                    updateField("active", event.target.checked)
                  }
                  className="h-4 w-4 accent-[#DA291C]"
                />
              </label>
              <label className="flex min-h-11 cursor-pointer items-center justify-between border border-[#e1e4e9] px-3 text-sm">
                <span className="font-medium">Show in public offers</span>
                <input
                  type="checkbox"
                  checked={form.isPublic}
                  onChange={(event) =>
                    updateField("isPublic", event.target.checked)
                  }
                  className="h-4 w-4 accent-[#DA291C]"
                />
              </label>
              <p className="-mt-2 text-xs leading-5 text-[#737985]">
                Turn this off to keep the code off storefront offer listings.
                Customers can still redeem it if you share the code.
              </p>
            </div>

            <button
              disabled={saving || productsLoading || Boolean(productsError)}
              type="submit"
              className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 bg-black px-4 text-sm font-semibold text-white transition hover:bg-[#DA291C] disabled:cursor-wait disabled:opacity-60"
            >
              {editingId ? <Check size={16} /> : <Plus size={16} />}
              {saving
                ? "Saving..."
                : editingId
                  ? "Save coupon"
                  : "Create coupon"}
            </button>
          </form>

          <section className="min-w-0">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">All coupons</h2>
                <p className="mt-1 text-xs text-[#737985]">
                  Inactive and expired coupons stay here for management.
                </p>
              </div>
              <button
                type="button"
                onClick={refreshCoupons}
                className="text-xs font-semibold text-[#555] underline underline-offset-4 hover:text-[#DA291C]"
              >
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="border border-[#e1e4e9] bg-white p-8 text-sm text-[#737985]">
                Loading coupons...
              </div>
            ) : coupons.length === 0 ? (
              <div className="border border-[#e1e4e9] bg-white px-6 py-12 text-center">
                <Tag size={25} className="mx-auto text-[#9298a2]" />
                <h3 className="mt-3 text-base font-semibold">
                  No coupons created
                </h3>
                <p className="mt-1 text-sm text-[#737985]">
                  Add a coupon to make it available in the store.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto border border-[#e1e4e9] bg-white">
                <table className="w-full min-w-175 border-collapse text-left text-sm">
                  <thead className="bg-[#f8f9fa] text-[11px] uppercase tracking-[0.08em] text-[#747b86]">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Coupon</th>
                      <th className="px-4 py-3 font-semibold">Discount</th>
                      <th className="px-4 py-3 font-semibold">Minimum</th>
                      <th className="px-4 py-3 font-semibold">
                        Status / visibility
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eceef1]">
                    {coupons.map((coupon) => (
                      <tr key={coupon._id}>
                        <td className="px-4 py-4">
                          <p className="font-semibold">{coupon.title}</p>
                          <p className="mt-1 font-mono text-xs text-[#777e89]">
                            {coupon.code}
                          </p>
                          {coupon.description && (
                            <p className="mt-1 max-w-62.5 text-xs text-[#777e89]">
                              {coupon.description}
                            </p>
                          )}
                          <p className="mt-1 text-xs text-[#777e89]">
                            {coupon.productIds?.length
                              ? `Limited to ${coupon.productIds.length} ${coupon.productIds.length === 1 ? "product" : "products"}`
                              : "Applies to all products"}
                          </p>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 font-medium">
                          {couponDiscount(coupon)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-[#5e6570]">
                          ₹{Number(coupon.minimumOrderAmount || 0).toFixed(2)}
                        </td>
                        <td className="px-4 py-4">
                          <div className="space-y-2">
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${coupon.active ? "text-green-700" : "text-[#747b86]"}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${coupon.active ? "bg-green-600" : "bg-[#9da3ac]"}`}
                              />
                              {coupon.active ? "Active" : "Paused"}
                            </span>
                            <p
                              className={`text-xs font-medium ${coupon.isPublic === false ? "text-amber-700" : "text-[#5e6570]"}`}
                            >
                              {coupon.isPublic === false
                                ? "Private code"
                                : "Public offer"}
                            </p>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => loadCouponUsage(coupon)}
                              disabled={usageLoading}
                              className="inline-flex h-9 items-center justify-center gap-1.5 border border-[#e1e4e9] px-2 text-xs font-medium hover:border-black disabled:cursor-wait disabled:opacity-50"
                            >
                              <ShoppingBag size={14} />
                              Purchases
                            </button>
                            <button
                              type="button"
                              onClick={() => startEditing(coupon)}
                              aria-label={`Edit ${coupon.code}`}
                              title="Edit coupon"
                              className="flex h-9 w-9 items-center justify-center border border-[#e1e4e9] hover:border-black hover:text-black"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteCoupon(coupon._id)}
                              aria-label={`Delete ${coupon.code}`}
                              title="Delete coupon"
                              className="flex h-9 w-9 items-center justify-center border border-[#e1e4e9] text-[#DA291C] hover:border-[#DA291C]"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {usageCoupon && (
              <section className="mt-6 border border-[#e1e4e9] bg-white p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-2 border-b border-[#eceef1] pb-4 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#DA291C]">
                      Coupon purchases
                    </p>
                    <h3 className="mt-1 text-lg font-semibold">

                      
                      {usageCoupon.code}
                    </h3>
                    <p className="mt-1 text-xs text-[#737985]">
                      {usagePagination.total} paid{" "}
                      {usagePagination.total === 1 ? "order" : "orders"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setUsageCoupon(null);
                      setUsageOrders([]);
                      setUsageError("");
                    }}
                    className="self-start text-xs font-semibold text-[#555] underline underline-offset-4 hover:text-[#DA291C] sm:self-auto"
                  >
                    Close
                  </button>
                </div>

                {usageError && (
                  <p role="alert" className="mt-4 text-sm text-red-700">
                    {usageError}
                  </p>
                )}
                {usageLoading && usageOrders.length === 0 ? (
                  <p className="py-8 text-sm text-[#737985]">
                    Loading purchases...
                  </p>
                ) : usageOrders.length === 0 ? (
                  !usageError && (
                    <p className="py-8 text-sm text-[#737985]">
                      No paid purchases have used this coupon yet.
                    </p>
                  )
                ) : (
                  <div className="mt-4 space-y-4">
                    {usageOrders.map((order) => (
                      <article
                        key={order._id}
                        className="border border-[#eceef1] p-4"
                      >
                        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                          <div>
                            <p className="font-semibold">
                              Order #
                              {order.orderNumber || String(order._id).slice(-8)}
                            </p>
                            <p className="mt-1 text-xs text-[#737985]">
                              {formatPurchaseDate(order.createdAt)}
                            </p>
                          </div>
                          <div className="text-sm sm:text-right">
                            <p className="font-semibold">
                              {formatPurchasePrice(
                                order.totalPaise,
                                order.currency,
                              )}{" "}
                              paid
                            </p>
                            {order.fulfillmentStatus === "refunded" && (
                              <p className="mt-1 text-xs text-purple-700">
                                Refunded
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="mt-3 border-t border-[#eceef1] pt-3">
                          <p className="font-medium">{order.customer?.name}</p>
                          <p className="mt-1 break-all text-xs text-[#5e6570]">
                            {order.customer?.email}
                            {order.customer?.phone
                              ? ` · ${order.customer.phone}`
                              : ""}
                          </p>
                        </div>
                        <ul className="mt-3 space-y-2 border-t border-[#eceef1] pt-3 text-sm">
                          {(order.items || []).map((item, index) => (
                            <li
                              key={`${item.productId || item.name}-${index}`}
                              className="flex justify-between gap-3"
                            >
                              <span>
                                {item.name}
                                {item.packName ? ` · ${item.packName}` : ""}
                                {item.colorName ? ` · ${item.colorName}` : ""}
                                <span className="ml-1 text-[#737985]">
                                  × {item.quantity}
                                </span>
                              </span>
                              <span className="whitespace-nowrap">
                                {formatPurchasePrice(
                                  item.lineTotalPaise,
                                  order.currency,
                                )}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-3 flex flex-wrap justify-between gap-2 border-t border-[#eceef1] pt-3 text-xs text-[#5e6570]">
                          <span>
                            Subtotal{" "}
                            {formatPurchasePrice(
                              order.subtotalPaise,
                              order.currency,
                            )}
                            {" · "}Discount{" "}
                            {formatPurchasePrice(
                              order.discountPaise,
                              order.currency,
                            )}
                          </span>
                          <span>
                            Coupon: {order.couponCode || usageCoupon.code}
                          </span>
                        </div>
                      </article>
                    ))}
                    {usagePagination.page < usagePagination.pages && (
                      <button
                        type="button"
                        disabled={usageLoading}
                        onClick={() =>
                          loadCouponUsage(
                            usageCoupon,
                            usagePagination.page + 1,
                            true,
                          )
                        }
                        className="h-10 w-full border border-[#d8dce2] text-sm font-semibold hover:border-black disabled:cursor-wait disabled:opacity-50"
                      >
                        {usageLoading ? "Loading..." : "Load more purchases"}
                      </button>
                    )}
                  </div>
                )}
              </section>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
