"use client";

import { useEffect, useState } from "react";
import { Check, LoaderCircle, Star, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";

const statusStyles = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-green-50 text-green-700",
  rejected: "bg-red-50 text-red-700",
};

export default function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [savingId, setSavingId] = useState(null);

  const loadReviews = async () => {
    try {
      const response = await fetch("/api/reviews", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to load reviews");
      setReviews(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };




  


  useEffect(() => {
    loadReviews();
  }, []);

  

  const updateReview = async (review, changes) => {
    const reviewId = String(review._id);
    setSavingId(reviewId);
    try {
      const response = await fetch("/api/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: review.productId, reviewId, ...changes }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to update review");
      setReviews((current) => current.map((item) => (String(item._id) === reviewId ? { ...item, ...changes } : item)));
      toast.success("Review updated");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSavingId(null);
    }
  };


  
  const deleteReview = async (review) => {
    if (!window.confirm("Delete this review permanently?")) return;
    setSavingId(String(review._id));
    try {
      const response = await fetch("/api/reviews", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: review.productId, reviewId: review._id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to delete review");
      setReviews((current) => current.filter((item) => String(item._id) !== String(review._id)));
      toast.success("Review deleted");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSavingId(null);
    }
  };

  const visibleReviews = filter === "all" ? reviews : reviews.filter((review) => review.status === filter);

  return (
    <main className="min-h-screen p-5 md:p-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-semibold text-black">Review Approval</h1>
          <p className="mt-1 text-[14px] text-[#777]">Approve customer ratings before they appear in your store.</p>
        </div>

        <div className="flex gap-2 text-[12px]">
          {[
            ["pending", "Pending"],
            ["approved", "Approved"],
            ["rejected", "Rejected"],
            ["all", "All reviews"],
          ].map(([value, label]) => (
            <button key={value} onClick={() => setFilter(value)} className={`border px-3 py-2 ${filter === value ? "border-black bg-black text-white" : "border-[#ddd] bg-white text-[#555]"}`}>
              {label} ({value === "all" ? reviews.length : reviews.filter((review) => review.status === value).length})
            </button>
          ))}
        </div>
        
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-[13px] text-[#777]"><LoaderCircle size={16} className="animate-spin" /> Loading reviews...</div>
      ) : visibleReviews.length === 0 ? (
        <div className="border border-[#e7e7e7] bg-white p-10 text-center text-[13px] text-[#777]">No {filter === "all" ? "" : filter} reviews found.</div>
      ) : (
        <div className="space-y-4">
          {visibleReviews.map((review) => {
            const reviewId = String(review._id);
            const busy = savingId === reviewId;
            return (
              <article key={reviewId} className="border border-[#e7e7e7] bg-white p-5">
                <div className="flex flex-col justify-between gap-4 md:flex-row">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-[15px] font-semibold">{review.name}</h2>
                      <span className={`px-2 py-1 text-[10px] font-semibold uppercase ${statusStyles[review.status] || statusStyles.pending}`}>{review.status}</span>
                      <span className="text-[11px] text-[#999]">{review.email || "No email"}</span>
                    </div>
                    <div className="mt-2 flex items-center gap-1 text-[#DA291C]">
                      {[1, 2, 3, 4, 5].map((star) => <Star key={star} size={14} fill={star <= review.rating ? "currentColor" : "none"} />)}
                      <span className="ml-1 text-[11px] text-[#555]">{review.rating}/5</span>
                    </div>
                    <p className="mt-3 text-[13px] leading-6 text-[#444]">{review.text}</p>
                    {review.photo && (
                      <img
                        src={review.photo}
                        alt={`${review.name}'s review`}
                        className="mt-3 h-[90px] w-[90px] object-cover"
                      />
                    )}
                    <p className="mt-3 text-[11px] text-[#999]">Product: {review.productName}</p>
                  </div>
                  <div className="flex shrink-0 items-start gap-2">
                    {review.status !== "approved" && <button disabled={busy} onClick={() => updateReview(review, { status: "approved" })} className="flex items-center gap-1 bg-green-600 px-3 py-2 text-[11px] text-white disabled:opacity-50"><Check size={14} /> Approve</button>}
                    {review.status !== "rejected" && <button disabled={busy} onClick={() => updateReview(review, { status: "rejected" })} className="flex items-center gap-1 bg-[#555] px-3 py-2 text-[11px] text-white disabled:opacity-50"><X size={14} /> Reject</button>}
                    <button disabled={busy} onClick={() => deleteReview(review)} className="flex items-center justify-center border border-red-200 p-2 text-red-500 disabled:opacity-50" aria-label="Delete review"><Trash2 size={15} /></button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

      )}
    </main>
  );
}













