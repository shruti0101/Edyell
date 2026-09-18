"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, ChevronUp } from "lucide-react";

/* =========================================================
   PRODUCTS (Exact Names & Pricing from Screenshot)
========================================================= */




const filterGroups = [
  {
    title: "All Motorcycling",
    options: [
      "All Helmet Headsets",
      "All Intercom Headsets",
      "All Bluetooth Earphones",
      "All Cycling Headsets",
      "All Accessories",
    ],
  },
  {
    title: "Communication Mode",
    options: [
      "Mesh Intercom",
      "Bluetooth Intercom",
      "Group Chat Mode",
    ],
  },
  {
    title: "Number of Users",
    options: ["Unlimited", "Up to 24", "1 : 1"],
  },
  {
    title: "Bluetooth Version",
    options: ["BT 6.0", "BT 5.4", "BT 5.3"],
  },
  {
    title: "Processor Chip",
    options: ["Single-core", "Dual-core"],
  },
  {
    title: "Battery Capacity",
    options: ["1500mAh", "1000mAh", "800mAh"],
  },
  {
    title: "Waterproof Rating",
    options: ["IPX5", "IPX6"],
  },
  {
    title: "Other Functions",
    options: [
      "Audio Mix Mode",
      "Bridge Mode",
      "FM Radio",
    ],
  },
];

/* =========================================================
   FILTER GROUP COMPONENT
========================================================= */

function FilterGroup({ title, options }) {
  const [open, setOpen] = useState(true);

  return (
    <div className="pb-3 pt-2">
      {/* Header */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="text-[20px] font-bold text-[#5C5C5C]">{title}</span>
        {open ? (
          <ChevronUp className="h-3.5 w-3.5 text-[#333]" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 text-[#333]" />
        )}
      </button>

      {/* Options List (Checkboxes Aligned to the Right) */}
      {open && (
        <div className="mt-2.5 space-y-2">
          {options.map((option) => (
            <label
              key={option}
              className="group flex cursor-pointer items-center justify-between py-0.5"
            >
              <span className="text-[18px] text-[#999] transition-colors group-hover:text-black">
                {option}
              </span>

              <input
                type="checkbox"
                className="h-3 w-3 appearance-none rounded-[1px] border border-[#d2d2d2] bg-white transition-colors checked:border-black checked:bg-black hover:border-black"
              />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

/* =========================================================
   PRODUCT CARD COMPONENT
========================================================= */

function ProductCard({ product }) {
const productImage =
  product.image || product.mainImage || product.images?.[0];

  return (
    <Link
      href={`/product/${encodeURIComponent(product.slug || product.id)}`}
      className="group block cursor-pointer"
    >
      <article>
        {/* Image Container with Top-Right Black Badge */}
        <div className="relative aspect-square w-full overflow-hidden bg-[#f6f7f9]">
          {product.badge && (
            <div className="absolute right-0 top-0 z-10 bg-black px-3.5 py-1 text-[11px] font-medium text-white">
              {product.badge}
            </div>
          )}

          <img
            src={productImage}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        {/* Product Details */}
        <div className="pt-3">
          {/* Title */}
          <h3 className="text-[18px] font-bold leading-snug text-black">
            {product.name}
          </h3>

          {/* 5-Star Rating & Reviews */}
          <div className="mt-1 flex items-center gap-1">
            <div className="flex text-black">
              {[...Array(5)].map((_, i) => (
                <svg
                  key={i}
                  className="h-3 w-3 fill-black text-black"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>

            <span className="ml-1 text-[11px] text-[#777777]">
              {product.reviews} reviews
            </span>
          </div>

          {/* Price */}
          <p className="mt-1 text-[20px] font-normal text-[#848484]">
            ${Number(product.price || 0).toFixed(2)}
          </p>
        </div>
      </article>
    </Link>
  );
}

/* =========================================================
   MAIN CATEGORY CLIENT
========================================================= */

export default function CategoryClient({ slug }) {
  const categoryName = decodeURIComponent(slug || "all-motorcycling")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

  const [columns, setColumns] = useState(2); // Default is 2 columns as shown in screenshot
  const [sort, setSort] = useState("Date, new to old");
  const [mobileFilters, setMobileFilters] = useState(false);
const [products, setProducts] = useState([]);

useEffect(() => {
  let isMounted = true;

  const loadProducts = async () => {
    try {
      const res = await fetch("/api/products", {
        cache: "no-store",
      });

      const data = await res.json();

      if (!isMounted) return;

      const list = Array.isArray(data) ? data : [];
      setProducts(list);
    } catch (error) {
      console.error("Failed to load category products", error);

      if (isMounted) {
        setProducts([]);
      }
    }
  };

  loadProducts();

  return () => {
    isMounted = false;
  };
}, [slug]);

  const visibleProducts = useMemo(() => {
    const list = Array.isArray(products) ? products : [];

    return list
      .filter((product) => {
        if (!product || !product.name) return false;

        if (!slug || slug === "all-motorcycling") return true;

        const categorySlug =
          typeof product.category === "object"
            ? product.category?.slug
            : product.category;

        return String(categorySlug || "").toLowerCase() === String(slug).toLowerCase();
      })
      .map((product) => ({
        ...product,
        id: product._id || product.id || product.slug,
        slug: product.slug || product._id || String(product.name || "product").toLowerCase().replace(/\s+/g, "-") ,
        name: product.name || "Untitled Product",
        price: Number(product.price || 0),
        reviews: Number(product.reviews || 2),
        badge:
          product.badge ||
          (product.featured ? "New Arrival" : product.hot ? "Hot" : ""),
      image:
  product.mainImage ||
  product.image ||
  product.images?.[0],
      }));
  }, [products, slug]);

  const sortedProducts = useMemo(() => {
    const items = [...visibleProducts];
    if (sort === "Price: low to high") return items.sort((a, b) => a.price - b.price);
    if (sort === "Price: high to low") return items.sort((a, b) => b.price - a.price);
    return items;
  }, [sort, visibleProducts]);

  return (
    <main className="min-h-screen bg-white pb-16 pt-6 font-roboto">
      <div className="mx-auto w-full max-w-[1240px] px-4">
      
        <section className="relative h-[340px] w-full overflow-hidden bg-black md:h-[390px]">
          <Image
            src="/prodbg.png"
            alt={categoryName}
            fill
            priority
            sizes="1240px"
            className="object-cover"
          />
        </section>

        {/* ===================================================
            TOOLBAR (Filter, Sort, and 3-Grid Switcher)
        =================================================== */}
        <section className="mt-4 border border-[#e5e5e5] bg-white">
          <div className="flex h-[38px] items-center justify-between">
            {/* Left Actions */}
            <div className="flex h-full items-center">
              {/* Filter Button */}
              <button
                type="button"
                onClick={() => setMobileFilters((prev) => !prev)}
                className="flex h-full items-center gap-2 border-r border-[#e5e5e5] px-4 text-[12px] font-medium text-[#444] transition-colors hover:bg-gray-50"
              >
                <span>Filter</span>
                {/* 3 descending filter lines icon */}
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="6" y1="12" x2="18" y2="12" />
                  <line x1="10" y1="18" x2="14" y2="18" />
                </svg>
              </button>

              {/* Sort Dropdown */}
              <div className="relative flex h-full items-center border-r border-[#e5e5e5] px-3">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort products"
                  className="cursor-pointer appearance-none bg-transparent pr-5 text-[12px] font-medium text-[#444] outline-none"
                >
                  <option>Date, new to old</option>
                  <option>Price: low to high</option>
                  <option>Price: high to low</option>
                </select>
                {/* 3 descending sort lines icon */}
                <svg
                  className="pointer-events-none absolute right-2.5 h-3 w-3 text-[#444]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="6" y1="12" x2="18" y2="12" />
                  <line x1="10" y1="18" x2="14" y2="18" />
                </svg>
              </div>
            </div>

            {/* Right Side: Grid View Switchers (2-col, 3-col, 4-col) */}
            <div className="flex h-full items-center pr-2">
              {/* 2-Column Grid (Active in Screenshot) */}
              <button
                type="button"
                onClick={() => setColumns(2)}
                aria-label="2 columns grid"
                className={`flex h-[32px] w-[32px] items-center justify-center rounded transition ${
                  columns === 2 ? "text-black" : "text-[#c2c2c2] hover:text-[#777]"
                }`}
              >
                <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
                  <rect x="1" y="1" width="6" height="6" rx="0.5" />
                  <rect x="9" y="1" width="6" height="6" rx="0.5" />
                  <rect x="1" y="9" width="6" height="6" rx="0.5" />
                  <rect x="9" y="9" width="6" height="6" rx="0.5" />
                </svg>
              </button>

              {/* 3-Column Grid */}
              <button
                type="button"
                onClick={() => setColumns(3)}
                aria-label="3 columns grid"
                className={`flex h-[32px] w-[32px] items-center justify-center rounded transition ${
                  columns === 3 ? "text-black" : "text-[#c2c2c2] hover:text-[#777]"
                }`}
              >
                <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
                  <rect x="1" y="1" width="3.5" height="3.5" />
                  <rect x="6.25" y="1" width="3.5" height="3.5" />
                  <rect x="11.5" y="1" width="3.5" height="3.5" />
                  <rect x="1" y="6.25" width="3.5" height="3.5" />
                  <rect x="6.25" y="6.25" width="3.5" height="3.5" />
                  <rect x="11.5" y="6.25" width="3.5" height="3.5" />
                  <rect x="1" y="11.5" width="3.5" height="3.5" />
                  <rect x="6.25" y="11.5" width="3.5" height="3.5" />
                  <rect x="11.5" y="11.5" width="3.5" height="3.5" />
                </svg>
              </button>  






              {/* 4-Column Grid */}
              <button
                type="button"
                onClick={() => setColumns(4)}
                aria-label="4 columns grid"
                className={`flex h-[32px] w-[32px] items-center justify-center rounded transition ${
                  columns === 4 ? "text-black" : "text-[#c2c2c2] hover:text-[#777]"
                }`}
              >
                <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
                  <rect x="1" y="1" width="2.2" height="2.2" />
                  <rect x="4.8" y="1" width="2.2" height="2.2" />
                  <rect x="8.6" y="1" width="2.2" height="2.2" />
                  <rect x="12.4" y="1" width="2.2" height="2.2" />
                  <rect x="1" y="4.8" width="2.2" height="2.2" />
                  <rect x="4.8" y="4.8" width="2.2" height="2.2" />
                  <rect x="8.6" y="4.8" width="2.2" height="2.2" />
                  <rect x="12.4" y="4.8" width="2.2" height="2.2" />
                  <rect x="1" y="8.6" width="2.2" height="2.2" />
                  <rect x="4.8" y="8.6" width="2.2" height="2.2" />
                  <rect x="8.6" y="8.6" width="2.2" height="2.2" />
                  <rect x="12.4" y="8.6" width="2.2" height="2.2" />
                  <rect x="1" y="12.4" width="2.2" height="2.2" />
                  <rect x="4.8" y="12.4" width="2.2" height="2.2" />
                  <rect x="8.6" y="12.4" width="2.2" height="2.2" />
                  <rect x="12.4" y="12.4" width="2.2" height="2.2" />
                </svg>
              </button>
            </div>
          </div>
        </section>

        {/* ===================================================
            CONTENT: SIDEBAR & PRODUCT GRID
        =================================================== */}
        <section className="mt-5 flex gap-8">
          {/* Sidebar */}
          <aside
            className={`w-[220px] shrink-0 ${
              mobileFilters ? "block" : "hidden lg:block"
            }`}
          >
            <div className="space-y-1">
              {filterGroups.map((group) => (
                <FilterGroup
                  key={group.title}
                  title={group.title}
                  options={group.options}
                />
              ))}
            </div>
          </aside>

          {/* Product Grid Area */}
          <div className="min-w-0 flex-1">
            <div
              className={`grid gap-x-6 gap-y-7 ${
                columns === 2
                  ? "grid-cols-2"
                  : columns === 3
                  ? "grid-cols-2 lg:grid-cols-3"
                  : "grid-cols-2 lg:grid-cols-4"
              }`}
            >
              {sortedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}