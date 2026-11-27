"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { closeStockEnquiry } from "@/lib/store";

export default function StockEnquiryModal() {
  const enquiry = useSelector((state) => state.stockEnquiry);
  if (!enquiry) return null;

  const key = JSON.stringify([
    enquiry.item.id,
    enquiry.item.variantId,
    enquiry.requestedQuantity,
  ]);
  return <StockEnquiryForm key={key} enquiry={enquiry} />;
}

function StockEnquiryForm({ enquiry }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState({ name: "", email: "", city: "" });
  const [requirement, setRequirement] = useState(
    String(enquiry.requestedQuantity || 1),
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const { item } = enquiry;
  const updateField = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const submitEnquiry = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/stock-enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          requirement: Number(requirement),
          productId: String(item.id),
          packName: item.packName || "",
          colorId: item.colorId || "",
          colorName: item.colorName || "",
          colorValue: item.colorValue || "",
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to send the enquiry.");
      }

      toast.success("Your stock enquiry has been sent.");
      setForm({ name: "", email: "", city: "" });
      dispatch(closeStockEnquiry());
    } catch (submitError) {
      setError(submitError.message || "Unable to send the enquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          dispatch(closeStockEnquiry());
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="stock-enquiry-title"
        className="relative w-full max-w-[480px] bg-white p-6 shadow-2xl sm:p-8"
      >
        <button
          type="button"
          aria-label="Close enquiry form"
          onClick={() => dispatch(closeStockEnquiry())}
          disabled={submitting}
          className="absolute right-4 top-4 text-[#555] disabled:opacity-50"
        >
          <X size={20} />
        </button>
        <h2
          id="stock-enquiry-title"
          className="pr-8 text-xl font-semibold text-black"
        >
          Request more stock
        </h2>
        <p className="mt-2 text-sm leading-6 text-[#666]">
          The requested quantity is above the available stock. Leave your
          details and our team will contact you.
        </p>
        <div className="mt-4 border-y border-[#eee] py-3 text-sm text-[#444]">
          <p className="font-semibold">{item.name}</p>
          <p className="mt-1">
            Product ID: {item.id}
            {item.packName ? ` · ${item.packName} pack` : ""}
            {item.colorName ? ` · ${item.colorName}` : ""}
          </p>
          <p className="mt-1">
            Available now:{" "}
            {typeof item.availableStock === "number"
              ? item.availableStock
              : "Contact us"}
          </p>
        </div>

        <form onSubmit={submitEnquiry} className="mt-5 space-y-4">
          <label className="block text-sm font-medium text-[#333]">
            Name
            <input
              required
              maxLength={100}
              value={form.name}
              onChange={updateField("name")}
              className="mt-1.5 h-11 w-full border border-[#d5d5d5] px-3 outline-none focus:border-black"
              autoComplete="name"
            />
          </label>
          <label className="block text-sm font-medium text-[#333]">
            Email
            <input
              required
              type="email"
              maxLength={254}
              value={form.email}
              onChange={updateField("email")}
              className="mt-1.5 h-11 w-full border border-[#d5d5d5] px-3 outline-none focus:border-black"
              autoComplete="email"
            />
          </label>
          <label className="block text-sm font-medium text-[#333]">
            City
            <input
              required
              maxLength={80}
              value={form.city}
              onChange={updateField("city")}
              className="mt-1.5 h-11 w-full border border-[#d5d5d5] px-3 outline-none focus:border-black"
              autoComplete="address-level2"
            />
          </label>
          <label className="block text-sm font-medium text-[#333]">
            Required quantity
            <input
              required
              type="number"
              min="1"
              max="100000"
              step="1"
              value={requirement}
              onChange={(event) => setRequirement(event.target.value)}
              className="mt-1.5 h-11 w-full border border-[#d5d5d5] px-3 outline-none focus:border-black"
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="h-12 w-full bg-black text-sm font-semibold uppercase tracking-wide text-white transition hover:bg-[#DA291C] disabled:cursor-wait disabled:opacity-60"
          >
            {submitting ? "Sending..." : "Send enquiry"}
          </button>
        </form>
      </section>
    </div>
  );
}
