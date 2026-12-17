"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { addItem, openCart, toggleItem } from "@/lib/store";
import { useEffect, useState } from "react";
import {
  getColorOldPrice,
  getColorPrice,
} from "@/lib/product-pricing";
import {
  getCartVariantId,
  getDefaultStockVariant,
  isProductOutOfStock,
} from "@/lib/product-inventory";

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

  const wishlistProducts = products.filter(
    (product) =>
      product.active !== false && wishlist.includes(String(product._id)),
  );

  return (
    <main className="min-h-[65vh] bg-white px-5 py-12 text-[#111] lg:px-10">
      <div className="mx-auto max-w-[1180px]">
        <div className="mb-10 flex items-end justify-between gap-4 border-b border-[#e5e5e5] pb-6">
          <div>
            <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-[#777]">
              Saved for later
            </p>
            <h1 className="text-[32px] font-semibold md:text-[42px]">
              Wishlist
            </h1>
          </div>
          <span className="text-[13px] text-[#777]">
            {loading ? (
              <span
                aria-hidden="true"
                className="inline-block h-3 w-12 animate-pulse bg-[#ededed]"
              />
            ) : (
              `${wishlistProducts.length} ${wishlistProducts.length === 1 ? "item" : "items"}`
            )}
          </span>
        </div>

        {loading ? (
          <div
            aria-busy="true"
            aria-label="Loading wishlist products"
            className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4"
          >
            <span className="sr-only">Loading wishlist products...</span>
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} aria-hidden="true" className="animate-pulse">
                <div className="aspect-square bg-[#f1f1f1]" />
                <div className="space-y-3 pt-4">
                  <div className="h-4 w-4/5 bg-[#ededed]" />
                  <div className="h-4 w-1/3 bg-[#ededed]" />
                  <div className="flex gap-2 pt-1">
                    <div className="h-10 flex-1 bg-[#ededed]" />
                    <div className="h-10 w-10 bg-[#ededed]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : wishlistProducts.length === 0 ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center border border-[#e5e5e5] px-6 text-center">
            <Heart size={38} strokeWidth={1.2} className="mb-4 text-[#999]" />
            <h2 className="text-[18px] font-medium">Your wishlist is empty</h2>
            <p className="mt-2 text-[13px] text-[#777]">
              Tap the heart on a product to save it here.
            </p>
            <Link
              href="/shop"
              className="mt-6 bg-black px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-white transition hover:bg-[#DA291C]"
            >
              Explore products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {wishlistProducts.map((product) => {
              const { packName, color, availableStock } =
                getDefaultStockVariant(product);
              const outOfStock =
                isProductOutOfStock(product) ||
                (product.trackInventory !== false && availableStock <= 0);
              const image =
                color?.image ||
                product.mainImage ||
                product.image ||
                product.images?.[0] ||
                "/singleprod/1.png";
              return (
                <article key={product._id} className="group relative">
                  <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-[#f7f7f7]">
                    <Image
                      src={image}
                      alt={product.name || "Product"}
                      width={400}
                      height={400}
                      unoptimized
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <button
                      type="button"
                      onClick={() => dispatch(toggleItem(product._id))}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="absolute right-3 top-3 flex h-[34px] w-[34px] items-center justify-center bg-white text-[#DA291C] shadow-sm"
                    >
                      <Heart size={17} fill="currentColor" />
                    </button>
                  </div>
                  <div className="pt-4">
                    <Link
                      href={`/product/${product.slug || product._id}`}
                      className="line-clamp-2 min-h-[42px] text-[16px] font-semibold hover:text-[#DA291C]"
                    >
                      {product.name}
                    </Link>
                    {product.subtitle && (
                      <p className="mt-1 line-clamp-2 text-[13px] text-[#777]">
                        {product.subtitle}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <p className="text-[15px] font-semibold text-[#555]">
                        ₹{getColorPrice(product, color, packName).toFixed(2)}
                      </p>
                      {getColorOldPrice(product, color, packName) >
                        getColorPrice(product, color, packName) && (
                        <p className="text-[13px] text-[#999] line-through">
                          ₹
                          {getColorOldPrice(
                            product,
                            color,
                            packName,
                          ).toFixed(2)}
                        </p>
                      )}
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => {
                          dispatch(
                            addItem({
                              item: {
                                id: product._id,
                                slug: product.slug,
                                name: product.name,
                                price: getColorPrice(product, color, packName),
                                image,
                                packName,
                                variantId: getCartVariantId(packName, color),
                                colorId: color?._id ? String(color._id) : "",
                                colorName: color?.name || "",
                                colorValue: color?.value || "",
                                availableStock,
                                trackInventory:
                                  product.trackInventory !== false,
                              },
                            }),
                          );
                          dispatch(openCart());
                        }}
                        className="flex h-[40px] flex-1 items-center justify-center gap-2 bg-black text-[10px] font-semibold uppercase tracking-[0.06em] text-white transition hover:bg-[#DA291C] disabled:cursor-not-allowed disabled:bg-gray-400"
                      >
                        {outOfStock ? "Out of stock" : "Add to cart"}
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="20"
                          height="18"
                          viewBox="0 0 22 18"
                          fill="none"
                        >
                          <path
                            d="M21.617 0H18.6312C18.4201 0 18.1967 0.168506 18.1328 0.369708L14.3516 12.2984C14.2877 12.5022 14.0618 12.6682 13.8531 12.6682H3.42277C3.21161 12.6682 3.03973 12.8442 3.03973 13.0605V13.5333C3.03973 13.7496 3.21161 13.9257 3.42277 13.9257H14.7395C14.9507 13.9257 15.1741 13.7572 15.2379 13.556L19.0217 1.6247C19.0855 1.42099 19.3114 1.25499 19.5201 1.25499H21.617C21.8281 1.25499 22 1.07894 22 0.862652V0.389828C22 0.176051 21.8281 0 21.617 0ZM5.45826 14.3985C4.48594 14.3985 3.70022 15.2058 3.70022 16.1992C3.70022 17.1952 4.48839 18 5.45826 18C6.42812 18 7.21629 17.1927 7.21629 16.1992C7.21875 15.2058 6.43058 14.3985 5.45826 14.3985ZM12.8096 14.3985C11.8373 14.3985 11.0516 15.2058 11.0516 16.1992C11.0516 17.1952 11.8397 18 12.8096 18C13.7819 18 14.5676 17.1927 14.5676 16.1992C14.5701 15.2058 13.7819 14.3985 12.8096 14.3985ZM15.2723 4.0693C15.2723 4.28559 15.1004 4.46165 14.8893 4.46165H0.383036C0.171875 4.46165 0 4.28559 0 4.0693V3.59648C0 3.38019 0.171875 3.20414 0.383036 3.20414H14.8917C15.1029 3.20414 15.2748 3.38019 15.2748 3.59648L15.2723 4.0693ZM14.6094 6.27749C14.6094 6.49378 14.4375 6.66983 14.2263 6.66983H1.16875C0.957589 6.66983 0.785714 6.49378 0.785714 6.27749V5.80467C0.785714 5.58838 0.957589 5.41232 1.16875 5.41232H14.2288C14.44 5.41232 14.6118 5.58838 14.6118 5.80467L14.6094 6.27749ZM13.858 8.65419C13.858 8.87048 13.6862 9.04653 13.475 9.04653H2.00848C1.79732 9.04653 1.62545 8.87048 1.62545 8.65419V8.18136C1.62545 7.96507 1.79732 7.78902 2.00848 7.78902H13.475C13.6862 7.78902 13.858 7.96507 13.858 8.18136V8.65419ZM13.2 10.8775C13.2 11.0938 13.0281 11.2698 12.817 11.2698H2.64196C2.4308 11.2698 2.25893 11.0938 2.25893 10.8775V10.4046C2.25893 10.1883 2.4308 10.0123 2.64196 10.0123H12.817C13.0281 10.0123 13.2 10.1883 13.2 10.4046V10.8775Z"
                            fill="white"
                          />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => dispatch(toggleItem(product._id))}
                        aria-label={`Remove ${product.name}`}
                        className="flex h-[40px] w-[40px] items-center justify-center border border-[#ddd] text-[#777] hover:border-black hover:text-black"
                      >
                        <Trash2 size={15} />
                      </button>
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
