"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { addItem, openCart, toggleItem } from "@/lib/store";
import { useEffect, useState } from "react";

export default function WishlistPage() {
  const dispatch = useDispatch();
  const wishlist = useSelector((state) => state.wishlist);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const response = await fetch("/api/products", { cache: "no-store" });
        const data = await response.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to load wishlist products", error);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  const wishlistProducts = products.filter((product) => wishlist.includes(String(product._id)));

  return (
    <main className="min-h-[65vh] bg-white px-5 py-12 text-[#111] lg:px-10">
      <div className="mx-auto max-w-[1180px]">
        <div className="mb-10 flex items-end justify-between gap-4 border-b border-[#e5e5e5] pb-6">
          <div>
            <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-[#777]">Saved for later</p>
            <h1 className="text-[32px] font-semibold md:text-[42px]">Wishlist</h1>
          </div>
          <span className="text-[13px] text-[#777]">{wishlistProducts.length} {wishlistProducts.length === 1 ? "item" : "items"}</span>
        </div>

        {loading ? (
          <div className="py-20 text-center text-[13px] text-[#777]">Loading wishlist...</div>
        ) : wishlistProducts.length === 0 ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center border border-[#e5e5e5] px-6 text-center">
            <Heart size={38} strokeWidth={1.2} className="mb-4 text-[#999]" />
            <h2 className="text-[18px] font-medium">Your wishlist is empty</h2>
            <p className="mt-2 text-[13px] text-[#777]">Tap the heart on a product to save it here.</p>
            <Link href="/shop" className="mt-6 bg-black px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-white transition hover:bg-[#DA291C]">Explore products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {wishlistProducts.map((product) => {
              const image = product.mainImage || product.image || product.images?.[0] || "/singleprod/1.png";
              return (
                <article key={product._id} className="group relative">
                  <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-[#f7f7f7]">
                    <Image src={image} alt={product.name || "Product"} width={400} height={400} className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]" />
                    <button type="button" onClick={() => dispatch(toggleItem(product._id))} aria-label={`Remove ${product.name} from wishlist`} className="absolute right-3 top-3 flex h-[34px] w-[34px] items-center justify-center bg-white text-[#DA291C] shadow-sm"><Heart size={17} fill="currentColor" /></button>
                  </div>
                  <div className="pt-4">
                    <Link href={`/product/${product.slug || product._id}`} className="line-clamp-2 min-h-[42px] text-[16px] font-semibold hover:text-[#DA291C]">{product.name}</Link>
                    <p className="mt-2 text-[15px] text-[#555]">₹{Number(product.price || 0).toFixed(2)}</p>
                    <div className="mt-4 flex gap-2">
                      <button type="button" onClick={() => { dispatch(addItem({ item: { id: product._id, slug: product.slug, name: product.name, price: Number(product.price || 0), image } })); dispatch(openCart()); }} className="flex h-[40px] flex-1 items-center justify-center gap-2 bg-black text-[10px] font-semibold uppercase tracking-[0.06em] text-white transition hover:bg-[#DA291C]"><ShoppingBag size={15} /> Add to cart</button>
                      <button type="button" onClick={() => dispatch(toggleItem(product._id))} aria-label={`Remove ${product.name}`} className="flex h-[40px] w-[40px] items-center justify-center border border-[#ddd] text-[#777] hover:border-black hover:text-black"><Trash2 size={15} /></button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
