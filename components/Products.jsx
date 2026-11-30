"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { addItem, openCart } from "@/lib/store";
import { useRouter } from "next/navigation";
import {
  getColorPrice,
} from "@/lib/product-pricing";
import {
  getCartVariantId,
  getDefaultStockVariant,
  isProductOutOfStock,
} from "@/lib/product-inventory";


const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(Number(price || 0));

export default function RidingBluetoothHeadset() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        const response = await fetch("/api/products", { cache: "no-store" });
        if (!response.ok) throw new Error("Unable to load storefront products.");

        const data = await response.json();
        if (!Array.isArray(data)) {
          throw new Error("The storefront products response was invalid.");
        }

        if (!cancelled) {
          setProducts(
            data
              .filter((product) => product.active)
              .slice(0, 4)
              .map((product) => {
                const approvedReviews = (product.reviews || []).filter(
                  (review) => review.status === "approved",
                );

                const rating =
                  approvedReviews.length > 0
                    ? approvedReviews.reduce(
                        (total, review) => total + Number(review.rating || 0),
                        0,
                      ) / approvedReviews.length
                    : 0;

                return {
                  ...product,
                  id: product._id,
                  image: product.mainImage || product.images?.[0] || "/prod1.png",
                  reviews: `${approvedReviews.length} reviews`,
                  rating,
                };
              }),
          );
        }
      } catch (error) {
        console.error("HOME PRODUCTS LOAD ERROR:", error);
      }
    }

    loadProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      style={{
        backgroundColor: "#EDEFF4",
        zIndex: 1,
      }}
      className="w-full py-[100px] pb-59 max-md:py-12 max-md:pb-12"
      

    >
      {/* Heading */}
      <div className="mb-[58px] text-center max-md:mb-8 max-sm:px-4">
        <h2 className=" text-[42px]  max-sm:text-[28px] max-[380px]:text-[25px]   text-[#000] font-[var(--font-roboto)] md:text-[58px]  md:font-medium md:leading-normal    ">
          Riding Bluetooth Headset
        </h2>

        <p className="mt-[10px] text-[24px] font-medium text-black max-md:text-[20px] max-sm:text-[16px]">
          Clear sound, stable connection
        </p>
      </div>

      {/* Cards */}
      <div
        className="
          mx-auto flex w-fit gap-[17px]

          max-lg:w-full
          max-lg:justify-center
          max-lg:gap-4

          max-md:justify-start
          max-md:overflow-x-auto
          max-md:overscroll-x-contain
          max-md:px-4
          max-md:pb-3
          max-md:[scrollbar-width:none]
          max-md:[&::-webkit-scrollbar]:hidden
        "
      >
        {products.map((product, index) => (
          <ProductCard key={index} product={product} />
        ))}
      </div>
    </section>
  );
}

/* Product Card */

function ProductCard({ product }) {
  const dispatch = useDispatch();
  const router = useRouter();
  const { packName, color, availableStock } =
    getDefaultStockVariant(product);
  const outOfStock =
    isProductOutOfStock(product) ||
    (product.trackInventory !== false && availableStock <= 0);

  const addSelectedVariant = () =>
    dispatch(
      addItem({
        item: {
          id: product._id || product.id,
          slug: product.slug,
          name: product.name,
          price: getColorPrice(product, color, packName),
          image: color?.image || product.image,
          packName,
          variantId: getCartVariantId(packName, color),
          colorId: color?._id ? String(color._id) : "",
          colorName: color?.name || "",
          colorValue: color?.value || "",
          availableStock,
          trackInventory: product.trackInventory !== false,
        },
      }),
    );

  return (
    <div
      className="
        relative
        h-[521px]
        w-[310px]
        flex-shrink-0
        bg-[#EDEFF4]

        max-md:w-[min(310px,85vw)]
        max-md:flex-none
        max-sm:h-[500px]
        max-[380px]:h-[485px]
      "
    >
      {/* HOT Ribbon */}
    

{product.hot && (
  <div className="absolute left-0 top-0 z-20 h-[64px] w-[64px] overflow-hidden">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      className="absolute inset-0 h-full w-full"
    >
      <path
        d="M64 0H38L0 38V64L64 0Z"
        fill="#DA291C"
      />
    </svg>

    <span className="absolute top-[15px] z-10 flex h-[14px] w-[58px] rotate-[-45deg] items-center  justify-center whitespace-nowrap text-center text-[10px] font-semibold  capitalize leading-none text-white">
      {product.hotLabel || "HOT"}
    </span>
  </div>
)}


      {/* Image */}
      <div className="relative h-[310px] w-[310px] max-md:w-full max-sm:h-[285px] max-[380px]:h-[265px] bg-[#E5E5E5]">
        <Image
          src={product.image}
          alt={product.name}
          width={300}
          height={170}
          unoptimized
          className="h-full w-full object-contain  max-sm:p-5"
        />

        {outOfStock && (
          <span className="absolute bottom-3 left-3 bg-black/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-white">
            Out of stock
          </span>
        )}
      </div>

      {/* Content */}
      <div className="relative px-[12px] pt-[5px]">
        {product.newRelease && (
          <p className="text-[14px] text-[#DA291C]">New Release</p>
        )}

        <h3 className="min-h-[40px] text-[18px] leading-normal font-roboto text-black max-sm:text-[16px]">
          {product.name}
        </h3>
        {/* {product.subtitle && (
          <p className="mt-1 text-[13px] leading-5 text-[#777]">
            {product.subtitle}
          </p>
        )} */}

        {/* Tags */}
        <div className="mt-[3px] flex flex-wrap gap-[4px]">
          <span className="rounded-[21px] border border-[#B4B4B4] px-2 text-[10px] text-[#979797]">
            IP65 waterproof
          </span>

          <span className="rounded-[21px] border border-[#B4B4B4] px-2 text-[10px] text-[#979797]">
            auto-answer calls
          </span>

          <span className="rounded-[21px] border border-[#B4B4B4] px-2 text-[10px] text-[#979797]">
            Bluetooth 5.6
          </span>
        </div>

        {/* Rating */}
        <div className="mt-[8px] flex items-center gap-[5px]">
          <div className="flex">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className={`text-[13px] leading-none ${
                  star <= Math.round(product.rating)
                    ? "text-[#FFC23D]"
                    : "text-gray-300"
                }`}
              >
                ★
              </span>
            ))}
          </div>

          <span className="text-[12px] text-black">{product.reviews}</span>
        </div>

        {/* Price */}
        <div className="mt-[10px] flex flex-wrap items-center gap-[8px]">
          <span className="text-[16px] font-medium text-black">
            {formatPrice(product.price)}
          </span>

          {Number(product.oldPrice) > Number(product.price) && (
            <span className="text-[12px] text-gray-400 line-through">
              {formatPrice(product.oldPrice)}
            </span>
          )}
        </div>
      </div>

      {/* Bottom Buttons */}
      <div className="absolute bottom-[6px] left-[12px] flex h-[30px] w-[calc(100%-24px)]">
        <button
          type="button"
          aria-label={
            outOfStock
              ? `${product.name} is out of stock`
              : `Buy ${product.name}`
          }
          disabled={outOfStock}
          onClick={() => {
            if (outOfStock) return;
            addSelectedVariant();
            router.push("/checkout");
          }}
          className="
            flex-1
            bg-[#f32720]
            text-[12px]
            font-normal
            text-white
            hover:bg-[#dc211b]
            disabled:cursor-not-allowed
            disabled:bg-gray-400
          "
        >
          {outOfStock ? "Out of stock" : "Buy Now"}
        </button>

        <button
          type="button"
          disabled={outOfStock}
          onClick={() => {
            addSelectedVariant();
            dispatch(openCart());
          }}
          aria-label={
            outOfStock
              ? `${product.name} is out of stock`
              : `Add ${product.name} to cart`
          }
          className="
            flex
            w-[67px]
            flex-shrink-0
            items-center
            justify-center
            border
            border-[#f32720]
            bg-white
            text-[#f32720]
            disabled:cursor-not-allowed
            disabled:border-gray-400
            disabled:text-gray-400
          "
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="18"
            viewBox="0 0 22 18"
            fill="none"
          >
            <path
              d="M21.617 0H18.6312C18.4201 0 18.1967 0.168506 18.1328 0.369708L14.3516 12.2984C14.2877 12.5022 14.0618 12.6682 13.8531 12.6682H3.42277C3.21161 12.6682 3.03973 12.8442 3.03973 13.0605V13.5333C3.03973 13.7496 3.21161 13.9257 3.42277 13.9257H14.7395C14.9507 13.9257 15.1741 13.7572 15.2379 13.556L19.0217 1.6247C19.0855 1.42099 19.3114 1.25499 19.5201 1.25499H21.617C21.8281 1.25499 22 1.07894 22 0.862652V0.389828C22 0.176051 21.8281 0 21.617 0ZM5.45826 14.3985C4.48594 14.3985 3.70022 15.2058 3.70022 16.1992C3.70022 17.1952 4.48839 18 5.45826 18C6.42812 18 7.21629 17.1927 7.21629 16.1992C7.21875 15.2058 6.43058 14.3985 5.45826 14.3985ZM12.8096 14.3985C11.8373 14.3985 11.0516 15.2058 11.0516 16.1992C11.0516 17.1952 11.8397 18 12.8096 18C13.7819 18 14.5676 17.1927 14.5676 16.1992C14.5701 15.2058 13.7819 14.3985 12.8096 14.3985ZM15.2723 4.0693C15.2723 4.28559 15.1004 4.46165 14.8893 4.46165H0.383036C0.171875 4.46165 0 4.28559 0 4.0693V3.59648C0 3.38019 0.171875 3.20414 0.383036 3.20414H14.8917C15.1029 3.20414 15.2748 3.38019 15.2748 3.59648L15.2723 4.0693ZM14.6094 6.27749C14.6094 6.49378 14.4375 6.66983 14.2263 6.66983H1.16875C0.957589 6.66983 0.785714 6.49378 0.785714 6.27749V5.80467C0.785714 5.58838 0.957589 5.41232 1.16875 5.41232H14.2288C14.44 5.41232 14.6118 5.58838 14.6118 5.80467V5.80467ZM13.858 8.65419C13.858 8.87048 13.6862 9.04653 13.475 9.04653H2.00848C1.79732 9.04653 1.62545 8.87048 1.62545 8.65419V8.18136C1.62545 7.96507 1.79732 7.78902 2.00848 7.78902H13.475C13.6862 7.78902 13.858 7.96507 13.858 8.18136V8.65419Z"
              fill="#DA291C"
            />
          </svg>
        </button>






        
      </div>
    </div>
  );
}
