"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  Filter,
  Heart,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { addItem, openCart, toggleItem } from "@/lib/store";
import {
  getColorPrice,
} from "@/lib/product-pricing";
import {
  getCartVariantId,
  getDefaultStockVariant,
  isProductOutOfStock,
} from "@/lib/product-inventory";

const filterFields = [
  { key: "communicationMode", label: "Communication" },
  { key: "numberOfUsers", label: "Number of users" },
  { key: "bluetoothVersion", label: "Bluetooth" },
  { key: "processorChip", label: "Processor" },
  { key: "batteryCapacity", label: "Battery" },
  { key: "waterproofRating", label: "Waterproof rating" },
  { key: "otherFunctions", label: "Other functions" },
];

const formatPrice = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function ShopPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [filters, setFilters] = useState({
    category: "",
    minPrice: 0,
    maxPrice: null,
  });
  const [selected, setSelected] = useState({});
  const dispatch = useDispatch();
  const wishlist = useSelector((state) => state.wishlist);

  useEffect(() => {
    const loadCatalog = async () => {
      try {
        const [productsResponse, categoriesResponse] = await Promise.all([
          fetch("/api/products", { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
        ]);
        const productData = await productsResponse.json();
        const categoryData = await categoriesResponse.json();
        const activeProducts = Array.isArray(productData)
          ? productData.filter((product) => product.active !== false)
          : [];
        setProducts(activeProducts);
        setCategories(Array.isArray(categoryData) ? categoryData : []);
        setFilters((current) => ({
          ...current,
          maxPrice: Math.max(
            ...activeProducts.map((product) => Number(product.price) || 0),
            0,
          ),
        }));
      } catch (error) {
        console.error("Failed to load shop catalog", error);
      } finally {
        setLoading(false);
      }
    };

    loadCatalog();
  }, []);

  const availableFilters = useMemo(() => {
    return filterFields
      .map((field) => ({
        ...field,
        options: [
          ...new Set(
            products.flatMap((product) =>
              Array.isArray(product[field.key]) ? product[field.key] : [],
            ),
          ),
        ].sort(),
      }))
      .filter((field) => field.options.length > 0);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const result = products.filter((product) => {
      const searchableText =
        `${product.name} ${product.shortDescription || ""}`.toLowerCase();
      const matchesQuery = searchableText.includes(query.toLowerCase().trim());
      const matchesCategory =
        !filters.category ||
        String(
          product.category?._id || product.category?.slug || product.category,
        ) === filters.category;
      const matchesPrice =
        Number(product.price) >= filters.minPrice &&
        Number(product.price) <= (filters.maxPrice ?? Infinity);
      const matchesSpecs = availableFilters.every((field) => {
        const activeOptions = selected[field.key] || [];
        if (!activeOptions.length) return true;
        return activeOptions.some((option) =>
          (product[field.key] || []).includes(option),
        );
      });
      return matchesQuery && matchesCategory && matchesPrice && matchesSpecs;
    });

    return [...result].sort((first, second) => {
      if (sort === "price-low")
        return Number(first.price) - Number(second.price);
      if (sort === "price-high")
        return Number(second.price) - Number(first.price);
      if (sort === "name") return first.name.localeCompare(second.name);
      return (
        Number(second.featured) - Number(first.featured) ||
        Number(second.hot) - Number(first.hot)
      );
    });
  }, [availableFilters, filters, products, query, selected, sort]);

  const toggleOption = (key, option) => {
    setSelected((current) => {
      const options = current[key] || [];
      return {
        ...current,
        [key]: options.includes(option)
          ? options.filter((item) => item !== option)
          : [...options, option],
      };
    });
  };

  const clearFilters = () => {
    setQuery("");
    setSelected({});
    setFilters((current) => ({
      category: "",
      minPrice: 0,
      maxPrice: Math.max(
        ...products.map((product) => Number(product.price) || 0),
        0,
      ),
    }));
  };

  const addToCart = (product) => {
    const { packName, color, availableStock } =
      getDefaultStockVariant(product);
    dispatch(
      addItem({
        item: {
          ...product,
          id: product._id,
          price: getColorPrice(product, color, packName),
          packName,
          variantId: getCartVariantId(packName, color),
          colorId: color?._id ? String(color._id) : "",
          colorName: color?.name || "",
          colorValue: color?.value || "",
          availableStock,
          trackInventory: product.trackInventory !== false,
          image:
            color?.image ||
            product.mainImage ||
            product.images?.[0] ||
            product.image,
        },
        quantity: 1,
      }),
    );
    dispatch(openCart());
  };

  return (
    <main className="min-h-screen bg-[#f7f7f5] pb-24">
      <section className="border-b border-black/10 bg-white px-5 pb-10 pt-14 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1440px]">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-[#da291c]">
            The EDYELL collection
            
          </p>

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h1 className="text-4xl font-bold tracking-tight text-black sm:text-6xl">
                Shop every ride.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-black/60">
                Built for the road ahead. Find your perfect helmet audio setup
                by features, fit, and budget.
              </p>
            </div>
            <div className="relative w-full md:w-[330px]">

              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-black/45"
                size={18}
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search products"
                className="h-12 w-full border border-black/15 bg-[#f7f7f5] pl-11 pr-4 text-sm outline-none transition focus:border-[#da291c]"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12">
        <div className="mb-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="flex items-center gap-2 border border-black/15 bg-white px-4 py-3 text-sm font-medium lg:hidden"
          >
            <SlidersHorizontal size={16} /> Filters
          </button>
          <p className="text-sm text-black/55">
            <span className="font-bold text-black">
              {filteredProducts.length}
            </span>{" "}
            products
          </p>
          <label className="flex items-center gap-2 text-sm text-black/55">
            Sort by
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="border-0 bg-transparent py-2 font-medium text-black outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="name">Name</option>
            </select>
          </label>
        </div>

        <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
          <FilterPanel
            categories={categories}
            filters={filters}
            setFilters={setFilters}
            availableFilters={availableFilters}
            selected={selected}
            toggleOption={toggleOption}
            clearFilters={clearFilters}
            className="hidden lg:block"
          />
          <section>
            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-[430px] animate-pulse bg-white"
                  />
                ))}
              </div>
            ) : filteredProducts.length ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    isWishlisted={wishlist.includes(String(product._id))}
                    onWishlist={() => dispatch(toggleItem(product._id))}
                    onAdd={() => addToCart(product)}
                  />
                ))}
              </div>
            ) : (
              <div className="border border-dashed border-black/20 bg-white px-6 py-20 text-center">
                <p className="text-xl font-bold">
                  No products match these filters.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 text-sm font-bold text-[#da291c]"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </section>
        </div>
      </div>

      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/35 lg:hidden"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="absolute right-0 top-0 h-full w-[min(380px,92vw)] overflow-y-auto bg-[#f7f7f5] p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-8 flex items-center justify-between">
              <h2 className="text-xl font-bold">Filters</h2>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
              >
                <X />
              </button>
            </div>
            <FilterPanel
              categories={categories}
              filters={filters}
              setFilters={setFilters}
              availableFilters={availableFilters}
              selected={selected}
              toggleOption={toggleOption}
              clearFilters={clearFilters}
            />
          </div>
        </div>
      )}
    </main>
  );
}

function FilterPanel({
  categories,
  filters, 
  setFilters,
  availableFilters,
  selected,
  toggleOption,
  clearFilters,
  className = "",
}) {
  const maxPrice = filters.maxPrice ?? 0;
  return (
    <aside className={`space-y-7 ${className}`}>
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.16em]">
          <Filter size={15} /> Filter by
        </h2>
        <button
          type="button"
          onClick={clearFilters}
          className="text-xs font-medium text-[#da291c]"
        >
          Clear all
        </button>
      </div>
      <FilterGroup label="Category">
        <div className="space-y-3">
          {categories.map((category) => (
            <label
              key={category._id}
              className="flex cursor-pointer items-center gap-3 text-sm text-black/70"
            >
              <input
                type="radio"
                name="category"
                checked={filters.category === String(category._id)}
                onChange={() =>
                  setFilters((current) => ({
                    ...current,
                    category: String(category._id),
                  }))
                }
                className="accent-[#da291c]"
              />
              {category.name}
            </label>
          ))}
        </div>
      </FilterGroup>
      <FilterGroup label="Price">
        <div className="flex items-center justify-between text-sm">
          <span>{formatPrice(filters.minPrice)}</span>
          <span>{formatPrice(maxPrice)}</span>
        </div>
        <input
          type="range"
          min="0"
          max={Math.max(maxPrice, 1)}
          value={filters.minPrice}
          onChange={(event) =>
            setFilters((current) => ({
              ...current,
              minPrice: Math.min(Number(event.target.value), maxPrice),
            }))
          }
          className="mt-3 w-full accent-[#da291c]"
        />
      </FilterGroup>
      {availableFilters.map((field) => (
        <FilterGroup key={field.key} label={field.label}>
          <div className="space-y-3">
            {field.options.map((option) => (
              <label
                key={option}
                className="flex cursor-pointer items-center gap-3 text-sm text-black/70"
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center border ${selected[field.key]?.includes(option) ? "border-[#da291c] bg-[#da291c] text-white" : "border-black/25 bg-white"}`}
                >
                  <Check size={11} strokeWidth={3} />
                </span>
                <input
                  type="checkbox"
                  checked={selected[field.key]?.includes(option) || false}
                  onChange={() => toggleOption(field.key, option)}
                  className="sr-only"
                />
                {option}
              </label>
            ))}
          </div>
        </FilterGroup>
      ))}
    </aside>
  );
}

function FilterGroup({ label, children }) {
  return (
    <details open className="border-b border-black/10 pb-6">
      <summary className="mb-4 flex cursor-pointer list-none items-center justify-between text-sm font-bold text-black">
        {label}
        <ChevronDown size={16} />
      </summary>
      {children}
    </details>
  );
}

function ProductCard({ product, isWishlisted, onWishlist, onAdd }) {
  const outOfStock = isProductOutOfStock(product);
  const image =
    product.mainImage ||
    product.images?.[0] ||
    product.image ||
    "/navbar/logo.png";
  const tags = [
    ...(product.waterproofRating || []),
    ...(product.bluetoothVersion || []),
    ...(product.otherFunctions || []),
  ].slice(0, 3);
  return (
    <article className="group relative flex min-h-[430px] flex-col bg-white">
      {product.hot && (
        <span className="absolute left-0 top-0 z-10 bg-[#da291c] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white">
          {product.hotLabel || "Hot pick"}
        </span>
      )}
      <button
        type="button"
        aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        onClick={onWishlist}
        className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center bg-white/90 text-black transition hover:text-[#da291c]"
      >
        <Heart
          size={17}
          fill={isWishlisted ? "#da291c" : "none"}
          color={isWishlisted ? "#da291c" : "currentColor"}
        />
      </button>
      <Link href={`/product/${product.slug || product._id}`} className="block">
        <div className="relative aspect-square overflow-hidden bg-[#ececea]">
          <Image
            src={image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
            unoptimized
            className="object-contain p-8 transition duration-500 group-hover:scale-105"
          />
          {outOfStock && (
            <span className="absolute bottom-3 left-3 bg-black/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-white">
              Out of stock


            </span>





          )}
        </div>


      </Link>
      <div className="flex flex-1 flex-col p-5">
        {product.featured && (
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#da291c]">
            Featured
          </p>
        )}
        <Link href={`/product/${product.slug || product._id}`}>
          <h2 className="min-h-12 text-lg font-bold leading-6 text-black transition group-hover:text-[#da291c]">
            {product.name}
          </h2>
        </Link>
        {product.subtitle && (
          <p className="mt-1 text-[13px] leading-5 text-[#777]">
            {product.subtitle}
          </p>
        )}
        {tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="border border-black/15 px-2 py-1 text-[10px] text-black/55"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
        <div className="mt-auto flex items-end justify-between gap-4 pt-6">
          <div>
            <p className="text-lg font-bold text-black">
              {formatPrice(product.price)}
            </p>
            {product.oldPrice > product.price && (
              <p className="text-xs text-black/35 line-through">
                {formatPrice(product.oldPrice)}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onAdd}
            disabled={outOfStock}
            className="flex h-10 w-11 items-center justify-center bg-[#da291c] text-white transition hover:bg-black disabled:cursor-not-allowed disabled:bg-gray-400"
            aria-label={
              outOfStock
                ? `${product.name} is out of stock`
                : `Add ${product.name} to cart`
            }
          >
            {outOfStock ? (
              <span className="text-[9px] font-semibold uppercase">Sold out</span>
            ) : <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="18"
              viewBox="0 0 22 18"
              fill="none"
            >
              <path
                d="M21.617 0H18.6312C18.4201 0 18.1967 0.168506 18.1328 0.369708L14.3516 12.2984C14.2877 12.5022 14.0618 12.6682 13.8531 12.6682H3.42277C3.21161 12.6682 3.03973 12.8442 3.03973 13.0605V13.5333C3.03973 13.7496 3.21161 13.9257 3.42277 13.9257H14.7395C14.9507 13.9257 15.1741 13.7572 15.2379 13.556L19.0217 1.6247C19.0855 1.42099 19.3114 1.25499 19.5201 1.25499H21.617C21.8281 1.25499 22 1.07894 22 0.862652V0.389828C22 0.176051 21.8281 0 21.617 0ZM5.45826 14.3985C4.48594 14.3985 3.70022 15.2058 3.70022 16.1992C3.70022 17.1952 4.48839 18 5.45826 18C6.42812 18 7.21629 17.1927 7.21629 16.1992C7.21875 15.2058 6.43058 14.3985 5.45826 14.3985ZM12.8096 14.3985C11.8373 14.3985 11.0516 15.2058 11.0516 16.1992C11.0516 17.1952 11.8397 18 12.8096 18C13.7819 18 14.5676 17.1927 14.5676 16.1992C14.5701 15.2058 13.7819 14.3985 12.8096 14.3985ZM15.2723 4.0693C15.2723 4.28559 15.1004 4.46165 14.8893 4.46165H0.383036C0.171875 4.46165 0 4.28559 0 4.0693V3.59648C0 3.38019 0.171875 3.20414 0.383036 3.20414H14.8917C15.1029 3.20414 15.2748 3.38019 15.2748 3.59648L15.2723 4.0693ZM14.6094 6.27749C14.6094 6.49378 14.4375 6.66983 14.2263 6.66983H1.16875C0.957589 6.66983 0.785714 6.49378 0.785714 6.27749V5.80467C0.785714 5.58838 0.957589 5.41232 1.16875 5.41232H14.2288C14.44 5.41232 14.6118 5.58838 14.6118 5.80467L14.6094 6.27749ZM13.858 8.65419C13.858 8.87048 13.6862 9.04653 13.475 9.04653H2.00848C1.79732 9.04653 1.62545 8.87048 1.62545 8.65419V8.18136C1.62545 7.96507 1.79732 7.78902 2.00848 7.78902H13.475C13.6862 7.78902 13.858 7.96507 13.858 8.18136V8.65419ZM13.2 10.8775C13.2 11.0938 13.0281 11.2698 12.817 11.2698H2.64196C2.4308 11.2698 2.25893 11.0938 2.25893 10.8775V10.4046C2.25893 10.1883 2.4308 10.0123 2.64196 10.0123H12.817C13.0281 10.0123 13.2 10.1883 13.2 10.4046V10.8775Z"
                fill="white"
              />
            </svg>
            
            }
          </button>
        </div>
      </div>
    </article>
  );
}
