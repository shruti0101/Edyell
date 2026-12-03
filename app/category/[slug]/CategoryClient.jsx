"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useDispatch } from "react-redux";
import { addItem, openCart } from "@/lib/store";
import {
  getAvailableColors,
  getColorOldPrice,
  getColorPrice,
} from "@/lib/product-pricing";
import {
  getCartVariantId,
  getDefaultStockVariant,
  isProductOutOfStock,
} from "@/lib/product-inventory";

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
    options: ["Mesh Intercom", "Bluetooth Intercom", "Group Chat Mode"],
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
    options: ["Audio Mix Mode", "Bridge Mode", "FM Radio"],
  },
];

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
        <span className="text-[18px] font-bold text-[#5C5C5C]">{title}</span>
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
              <span className="text-[16px] text-[#999] transition-colors group-hover:text-black">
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

function ProductCard({ product }) {
  const productImage =
    product.image || product.mainImage || product.images?.[0];
  const dispatch = useDispatch();
  const { packName, color, availableStock } = getDefaultStockVariant(product);
  const singlePackColor = getAvailableColors(product, "Single")[0] || null;
  const singlePackPrice = getColorPrice(product, singlePackColor, "Single");
  const singlePackOldPrice = getColorOldPrice(
    product,
    singlePackColor,
    "Single",
  );
  const addToCartPrice = getColorPrice(product, color, packName);
  const outOfStock =
    isProductOutOfStock(product) ||
    (product.trackInventory !== false && availableStock <= 0);

  return (
    <div className="group relative flex h-full flex-col">
      <Link
        href={`/product/${encodeURIComponent(product.slug || product.id)}`}
        className="block flex-1 cursor-pointer"
      >
        <article className="flex h-full flex-col">
          {/* Image Container */}

          <div
            className="relative aspect-square w-full overflow-hidden bg-[#f6f7f9]"
            style={{ containerType: "inline-size" }}
          >
            {/* SALE RIBBON */}
            {product.sale && (
              <div className="absolute left-0 top-0 z-10 aspect-[76/63] w-[18%]">
                <img
                  src="/sale.png"
                  alt="Sale"
                  className="h-full w-full object-contain"
                />

                <span className="absolute capitalize inset-0 flex items-start justify-center pt-[22%] text-[clamp(10px,4cqw,18px)] font-medium text-white">
                  {product.saleLabel || "Sale"}
                </span>
              </div>
            )}

            <img
              src={productImage}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            {outOfStock && (
              <span className="absolute capitalize bottom-3 left-3 bg-black/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                Out of stock
              </span>
            )}
          </div>

          {/* Product Details */}
          <div className="flex min-h-[125px] flex-col pt-3">
            {/* Title */}
            <h3 className="line-clamp-2 min-h-[52px] text-[18px] font-bold leading-snug text-black">
              {product.name}
            </h3>
            {/* {product.subtitle && (
              <p className="mt-1 text-[13px] leading-5 text-[#777]">
                {product.subtitle}
              </p>
            )} */}

            {/* Rating */}

            {/* <div className="mt-1 flex items-center gap-1">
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
            </div> */}

            {/* Price */}
            <div className="mt-4 flex items-center gap-2">
              <span className="text-[20px] font-normal text-black">
                ₹{singlePackPrice.toFixed(2)}
              </span>
              {singlePackOldPrice > singlePackPrice && (
                <span className="text-[16px] text-[#848484] line-through">
                  ₹{singlePackOldPrice.toFixed(2)}
                </span>
              )}
            </div>
          </div>
        </article>
      </Link>

   <button
  type="button"
  onClick={(e) => {
    e.preventDefault();
    e.stopPropagation();
    window.location.href = `/product/${encodeURIComponent(
      product.slug || product.id
    )}`;
  }}
  className="
    absolute
    bottom-0
    left-0
    z-20
    flex
    h-[40px]
    w-full
    items-center
    justify-center
    bg-[#DA291C]
    text-[18px]
    font-medium
    capitalize
    text-white
    cursor-pointer

    opacity-0
    translate-y-3
    pointer-events-none

    transition-all
    duration-300
    ease-in-out

    group-hover:translate-y-0
    group-hover:opacity-100
    group-hover:pointer-events-auto

    group-focus-within:translate-y-0
    group-focus-within:opacity-100
    group-focus-within:pointer-events-auto
  "
>
  Learn More
</button>

      {/* <button
  type="button"
  className="
    z-20
    flex
   h-[40px]
w-full
shrink-0
mt-auto
    items-center
    justify-center
    gap-3
    bg-[#DA291C]
    text-[14px]
    font-medium
    text-white

    translate-y-2
    transition-all
    duration-300
    pointer-events-none
    group-hover:translate-y-0
    group-hover:opacity-100
    group-hover:pointer-events-auto
    disabled:cursor-not-allowed
    disabled:bg-gray-400
  "

        disabled={outOfStock}
        aria-label={
          outOfStock
            ? `${product.name} is out of stock`
            : `Add ${product.name} to cart`
        }
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();

          dispatch(
            addItem({
              item: {
                id: product.id || product._id || product.slug,
                slug: product.slug,
                name: product.name,
                price: getColorPrice(product, color, packName),
                image: color?.image || productImage || "/singleprod/1.png",
                packName,
                variantId: getCartVariantId(packName, color),
                colorId: color?._id ? String(color._id) : "",
                colorName: color?.name || "",
                colorValue: color?.value || "",
                availableStock,
                trackInventory: product.trackInventory !== false,
              },
              quantity: 1,
            }),
          );
          dispatch(openCart());
        }}
      >
        {outOfStock ? (
          <span className="text-[12px] font-semibold uppercase">Out of stock</span>
        ) : <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 26 26"
          fill="none"
        >
          <path
            d="M18.6875 19.6016H7.3125C6.86258 19.6016 6.47969 19.2745 6.40961 18.8297L4.18844 4.7643C4.16265 4.59682 4.07765 4.44415 3.94887 4.33401C3.8201 4.22387 3.65609 4.16357 3.48664 4.16406H3.25C3.00758 4.16406 2.77508 4.06776 2.60366 3.89634C2.43224 3.72492 2.33594 3.49242 2.33594 3.25C2.33594 3.00758 2.43224 2.77508 2.60366 2.60366C2.77508 2.43224 3.00758 2.33594 3.25 2.33594H3.48664C4.74398 2.33594 5.7982 3.2368 5.99422 4.47891L8.09352 17.7734H18.6875C18.9299 17.7734 19.1624 17.8697 19.3338 18.0412C19.5053 18.2126 19.6016 18.4451 19.6016 18.6875C19.6016 18.9299 19.5053 19.1624 19.3338 19.3338C19.1624 19.5053 18.9299 19.6016 18.6875 19.6016Z"
            fill="white"
          />
          <path
            d="M17.224 15.5391H10.5625C10.3201 15.5391 10.0876 15.4428 9.91616 15.2713C9.74474 15.0999 9.64844 14.8674 9.64844 14.625C9.64844 14.3826 9.74474 14.1501 9.91616 13.9787C10.0876 13.8072 10.3201 13.7109 10.5625 13.7109H17.224C18.203 13.7109 19.0846 13.0934 19.4188 12.1733L21.0976 7.55523C21.1778 7.33383 21.1463 7.09719 21.0113 6.90422C20.9463 6.81016 20.8593 6.73341 20.7578 6.68066C20.6564 6.62791 20.5436 6.60075 20.4293 6.60156H8.93648C8.69406 6.60156 8.46157 6.50526 8.29014 6.33384C8.11873 6.16242 8.02242 5.92992 8.02242 5.6875C8.02242 5.44508 8.11873 5.21258 8.29014 5.04116C8.46157 4.86974 8.69406 4.77344 8.93648 4.77344H20.4293C21.257 4.77344 22.034 5.17766 22.5093 5.85609C22.9846 6.53453 23.0984 7.40289 22.816 8.18086L21.1372 12.7989C20.541 14.4381 18.9688 15.5401 17.224 15.5401V15.5391ZM7.3125 23.6641C5.68852 23.6641 4.36719 22.3427 4.36719 20.7188C4.36719 19.0948 5.68852 17.7734 7.3125 17.7734C8.93648 17.7734 10.2578 19.0948 10.2578 20.7188C10.2578 22.3427 8.93648 23.6641 7.3125 23.6641ZM7.3125 19.6016C6.69602 19.6016 6.19531 20.1023 6.19531 20.7188C6.19531 21.3352 6.69602 21.8359 7.3125 21.8359C7.92898 21.8359 8.42969 21.3352 8.42969 20.7188C8.42969 20.1023 7.92898 19.6016 7.3125 19.6016ZM18.6875 23.6641C17.0635 23.6641 15.7422 22.3427 15.7422 20.7188C15.7422 19.0948 17.0635 17.7734 18.6875 17.7734C20.3115 17.7734 21.6328 19.0948 21.6328 20.7188C21.6328 22.3427 20.3115 23.6641 18.6875 23.6641ZM18.6875 19.6016C18.071 19.6016 17.5703 20.1023 17.5703 20.7188C17.5703 21.3352 18.071 21.8359 18.6875 21.8359C19.304 21.8359 19.8047 21.3352 19.8047 20.7188C19.8047 20.1023 19.304 19.6016 18.6875 19.6016Z"
            fill="white"
          />
        </svg>}

        {!outOfStock && (
          <span className="text-[17px] cursor-pointer">
            ₹{addToCartPrice.toFixed(2)}
          </span>
        )}
      </button> */}
    </div>
  );
}

export default function CategoryClient({ slug }) {
  const [products, setProducts] = useState([]);

  const [categories, setCategories] = useState([]);

  const categoryName = decodeURIComponent(slug || "all-motorcycling")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

  const currentCategory = categories.find(
    (category) =>
      String(category.slug || "").toLowerCase() ===
      String(slug || "").toLowerCase(),
  );

  const categoryImage = currentCategory?.image || "/prodbg.png";

  const [columns, setColumns] = useState(3); // Default is 2 columns as shown in screenshot
  const [sort, setSort] = useState("Date, new to old");
  const [mobileFilters, setMobileFilters] = useState(false);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await fetch("/api/categories", {
          cache: "no-store",
        });

        const data = await res.json();

        setCategories(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to load categories", error);
        setCategories([]);
      }
    };

    loadCategories();
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
      try {
        const res = await fetch("/api/products", {
          cache: "no-store",
        });

        const data = await res.json();

        if (!isMounted) return;

        0;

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
        if (!product || !product.name || product.active === false) return false;

        if (!slug || slug === "all-motorcycling") return true;

        const categorySlug =
          typeof product.category === "object"
            ? product.category?.slug
            : product.category;

        return (
          String(categorySlug || "").toLowerCase() ===
          String(slug).toLowerCase()
        );
      })
      .map((product) => ({
        ...product,
        id: product._id || product.id || product.slug,
        slug:
          product.slug ||
          product._id ||
          String(product.name || "product")
            .toLowerCase()
            .replace(/\s+/g, "-"),
        name: product.name || "Untitled Product",
        price: Number(product.price || 0),
        reviews: Number(product.reviews || 2),
        badge:
          product.badge ||
          (product.featured
            ? "New Arrival"
            : product.hot
              ? product.hotLabel || "Hot"
              : ""),
        image: product.mainImage || product.image || product.images?.[0],
      }));
  }, [products, slug]);

  const sortedProducts = useMemo(() => {
    const items = [...visibleProducts];
    if (sort === "Price: low to high")
      return items.sort((a, b) => a.price - b.price);
    if (sort === "Price: high to low")
      return items.sort((a, b) => b.price - a.price);
    return items;
  }, [sort, visibleProducts]);

  return (
    <main className="min-h-screen bg-white pb-16  font-roboto">
      <div className="mx-auto w-full  ">
        <section className="relative h-[340px] w-full overflow-hidden bg-black md:h-[600px]">
          <img
            src={categoryImage}
            alt={categoryName}
            className="h-full w-full object-cover "
          />
        </section>

        {/* <section className="mt-4 border border-[#e5e5e5] bg-white">
          <div className="flex h-[38px] items-center justify-between">
        
            <div className="flex h-full items-center">
          
              <button
                type="button"
                onClick={() => setMobileFilters((prev) => !prev)}
                className="flex h-full items-center gap-2 border-r border-[#e5e5e5] px-4 text-[16px] font-medium text-[#444] transition-colors hover:bg-gray-50"
              >
                <span>Filter</span>
           
                <svg
                  width="13"
                  height="13"
                  d
                  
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

             
              <div className="relative flex h-full items-center border-r border-[#e5e5e5] px-3">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort products"
                  className="cursor-pointer appearance-none bg-transparent pr-5 text-[16px] font-medium text-[#444] outline-none"
                >
                  <option>Date, new to old</option>
                  <option>Price: low to high</option>
                  <option>Price: high to low</option>
                </select>
               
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

            <div className="flex h-full items-center pr-2">
        
              <button
                type="button"
                onClick={() => setColumns(3)}
                aria-label="3 columns grid"
                className={`flex h-[32px] w-[32px] items-center justify-center rounded transition ${
                  columns === 3
                    ? "text-black"
                    : "text-[#c2c2c2] hover:text-[#777]"
                }`}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                >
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

          
              <button
                type="button"
                onClick={() => setColumns(2)}
                aria-label="2 columns grid"
                className={`flex h-[32px] w-[32px] items-center justify-center rounded transition ${
                  columns === 2
                    ? "text-black"
                    : "text-[#c2c2c2] hover:text-[#777]"
                }`}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                >
                  <rect x="1" y="1" width="6" height="6" rx="0.5" />
                  <rect x="9" y="1" width="6" height="6" rx="0.5" />
                  <rect x="1" y="9" width="6" height="6" rx="0.5" />
                  <rect x="9" y="9" width="6" height="6" rx="0.5" />
                </svg>
              </button>

         
              <button
                type="button"
                onClick={() => setColumns(4)}
                aria-label="4 columns grid"
                className={`flex h-[32px] w-[32px] items-center justify-center rounded transition ${
                  columns === 4
                    ? "text-black"
                    : "text-[#c2c2c2] hover:text-[#777]"
                }`}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                >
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
        </section> */}

        <section className="mt-5 flex gap-8">
          {/* Product Grid Area */}
          <div className="min-w-0 flex-1 px-18">
            <div
              className={`grid gap-x-15 gap-y-7 ${
                columns === 2
                  ? "grid-cols-2"
                  : columns === 3
                    ? "grid-cols-2 lg:grid-cols-4"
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
