
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useDispatch } from "react-redux";
import {
  getAvailableColors,
  getColorOldPrice,
  getColorPrice,
} from "@/lib/product-pricing";
import {
  getDefaultStockVariant,
  isProductOutOfStock,
} from "@/lib/product-inventory";

function ProductCard({ product }) {
  const productImage =
    product.image || product.mainImage || product.images?.[0];

  const { color, availableStock } = getDefaultStockVariant(product);

  const singlePackColor =
    getAvailableColors(product, "Single")[0] || null;

  const singlePackPrice = getColorPrice(
    product,
    singlePackColor,
    "Single"
  );

  const singlePackOldPrice = getColorOldPrice(
    product,
    singlePackColor,
    "Single"
  );

  const outOfStock =
    isProductOutOfStock(product) ||
    (product.trackInventory !== false && availableStock <= 0);

  const productUrl = `/product/${encodeURIComponent(
    product.slug || product.id
  )}`;

  return (
    <div className="group relative flex h-full min-w-0 flex-col">

      <Link href={productUrl} className="block flex-1">
        <article className="flex h-full flex-col">

          {/* Product Image */}
          <div
            className="relative aspect-square w-full overflow-hidden bg-[#f6f7f9]"
            style={{ containerType: "inline-size" }}
          >
            {/* Sale Ribbon */}
            {product.sale && (
              <div className="absolute left-0 top-0 z-10 aspect-[76/63] w-[18%]">
                <img
                  src="/sale.png"
                  alt="Sale"
                  className="h-full w-full object-contain"
                />

                <span className="absolute inset-0 flex items-start justify-center pt-[22%] text-[clamp(9px,3.5cqw,18px)] font-medium capitalize text-white">
                  {product.saleLabel || "Sale"}
                </span>
              </div>
            )}

            <img
              src={productImage}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />

            {/* Out of Stock */}
            {outOfStock && (
              <span className="absolute bottom-2 left-2 bg-black/80 px-2 py-1 text-[9px] font-semibold uppercase tracking-wide text-white sm:bottom-3 sm:left-3 sm:px-3 sm:text-[10px]">
                Out of stock
              </span>
            )}
          </div>

          {/* Product Details */}
          <div className="flex min-h-[105px] flex-col pt-2 sm:min-h-[115px] sm:pt-3 md:min-h-[125px]">

            {/* Product Name */}
            <h3 className="line-clamp-2 min-h-[42px] text-[13px] font-bold leading-snug text-black sm:min-h-[46px] sm:text-[15px] md:min-h-[52px] md:text-[18px]">
              {product.name}
            </h3>

            {/* Product Price */}
            <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 sm:mt-4">
              <span className="text-[14px] font-normal text-black sm:text-[17px] md:text-[20px]">
                ₹{singlePackPrice.toFixed(2)}
              </span>

              {singlePackOldPrice > singlePackPrice && (
                <span className="text-[11px] text-[#848484] line-through sm:text-[13px] md:text-[16px]">
                  ₹{singlePackOldPrice.toFixed(2)}
                </span>
              )}
            </div>

          </div>
        </article>
      </Link>

      {/* Learn More Button */}
      <Link
        href={productUrl}
        className="
          relative z-20 mt-auto flex h-[34px] w-full
          items-center justify-center
          bg-[#DA291C]
          text-[12px] font-medium capitalize text-white
          transition-all duration-300

          sm:h-[38px] sm:text-[14px]

          md:absolute md:bottom-0 md:left-0 md:mt-0
          md:h-[40px] md:translate-y-3
          md:text-[16px] md:opacity-0
          md:pointer-events-none

          md:group-hover:translate-y-0
          md:group-hover:opacity-100
          md:group-hover:pointer-events-auto

          md:group-focus-within:translate-y-0
          md:group-focus-within:opacity-100
          md:group-focus-within:pointer-events-auto
        "
      >
        Learn More
      </Link>

    </div>
  );
}

export default function CategoryClient({ slug, initialCategoryImage }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadedCategorySlug, setLoadedCategorySlug] = useState("");
  const [sort, setSort] = useState("Date, new to old");

  // Category Name
  const categoryName = decodeURIComponent(
    slug || "all-motorcycling"
  )
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

  // Current Category
  const currentCategory = categories.find(
    (category) =>
      String(category.slug || "").toLowerCase() ===
      String(slug || "").toLowerCase()
  );

  const categoryImage =
    loadedCategorySlug === String(slug || "").toLowerCase()
      ? currentCategory?.image || initialCategoryImage || "/prodbg.png"
      : initialCategoryImage || "/prodbg.png";

  // Fetch Categories
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await fetch("/api/categories", {
          cache: "no-store",
        });

        const data = await res.json();

        setCategories(Array.isArray(data) ? data : []);
        setLoadedCategorySlug(String(slug || "").toLowerCase());
      } catch (error) {
        console.error("Failed to load categories", error);
        setCategories([]);
        setLoadedCategorySlug("");
      }
    };

    loadCategories();
  }, [slug]);

  // Fetch Products
  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
      try {
        const res = await fetch("/api/products", {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await res.json();

        if (!isMounted) return;

        setProducts(Array.isArray(data) ? data : []);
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

  // Filter Products
  const visibleProducts = useMemo(() => {
    const list = Array.isArray(products) ? products : [];

    return list
      .filter((product) => {
        if (
          !product ||
          !product.name ||
          product.active === false
        ) {
          return false;
        }

        if (!slug || slug === "all-motorcycling") {
          return true;
        }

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
        image:
          product.mainImage ||
          product.image ||
          product.images?.[0],
      }));
  }, [products, slug]);

  // Sort Products
  const sortedProducts = useMemo(() => {
    const items = [...visibleProducts];

    if (sort === "Price: low to high") {
      return items.sort((a, b) => a.price - b.price);
    }

    if (sort === "Price: high to low") {
      return items.sort((a, b) => b.price - a.price);
    }

    return items;
  }, [sort, visibleProducts]);

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-white pb-10 font-roboto sm:pb-12 md:pb-16">

      {/* Category Hero */}
      <section className="relative h-[220px] w-full overflow-hidden bg-black xs:h-[280px] sm:h-[340px] md:h-[450px] lg:h-[550px] xl:h-[600px]">
        <img
          src={categoryImage}
          alt={categoryName}
          className="h-full w-full object-cover"
        />
      </section>

      {/* Products Section */}
      <section className="mx-auto mt-5 w-full max-w-[1920px] px-3 sm:mt-7 sm:px-5 md:mt-8 md:px-8 lg:px-12 xl:px-16 2xl:px-[72px]">

        {/* Sort Section */}
        <div className="mb-5 flex w-full items-center justify-between sm:mb-7">

          {/* <p className="text-[12px] text-[#777] sm:text-sm">
            {sortedProducts.length} Products
          </p> */}

          {/* <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
              className="
                h-9 max-w-[175px] cursor-pointer
                appearance-none border border-[#e5e5e5]
                bg-white py-1 pl-2 pr-8
                text-[11px] text-[#444] outline-none
                sm:h-10 sm:max-w-none sm:pl-3 sm:pr-9
                sm:text-sm
              "
            >
              <option value="Date, new to old">
                Date, new to old
              </option>

              <option value="Price: low to high">
                Price: low to high
              </option>

              <option value="Price: high to low">
                Price: high to low
              </option>
            </select>

            <svg
              className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[#444]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div> */}

        </div>

        {/* Responsive Product Grid */}
        {sortedProducts.length > 0 ? (
          <div
            className="
              grid w-full min-w-0
              grid-cols-2
              gap-x-3 gap-y-6

              sm:gap-x-5 sm:gap-y-8

              md:grid-cols-3
              md:gap-x-6 md:gap-y-10

              lg:grid-cols-4
              lg:gap-x-7

              xl:gap-x-10
              2xl:gap-x-12
            "
          >
            {sortedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        ) : (
          <div className="flex min-h-[200px] items-center justify-center px-4 text-center text-sm text-gray-500 sm:min-h-[300px]">
           
          </div>
        )}

      </section>
    </main>
  );
}
