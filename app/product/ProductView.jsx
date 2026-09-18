"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  Headphones,
  Star,
  Plus,
  Minus,
} from "lucide-react";

const benefits = [
  {
    icon: ShieldCheck,
    title: "12 MONTHS WARRANTY",
    text: "Reliable quality assured",
  },
  {
    icon: Truck,
    title: "FREE EXPRESS DELIVERY",
    text: "Fast & secure delivery",
  },
  {
    icon: RotateCcw,
    title: "7 DAYS EASY REPLACEMENT",
    text: "Hassle-free replacement",
  },
  {
    icon: Headphones,
    title: "EXPERT CUSTOMER SUPPORT",
    text: "We're here to help",
  },
];



const reviews = [
  {
    name: "Rahul",
    rating: 5,
    text: "Very good product. Sound quality is clear and the headset works perfectly during rides.",
  },
  {
    name: "Rahul",
    rating: 5,
    text: "Build quality is really good. Battery backup is also impressive.",
  },
  {
    name: "Rahul",
    rating: 5,
    text: "Good product for motorcycle rides. Connection is stable and sound is clear.",
  },
  {
    name: "Rahul",
    rating: 5,
    text: "The product feels premium and is comfortable to use for long rides.",
  },
];

export default function ProductView({ slug }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const [relatedProducts, setRelatedProducts] = useState([]);

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);

        const res = await fetch("/api/products", {
          cache: "no-store",
        });

        const data = await res.json();

        const list = Array.isArray(data) ? data : [];

        const item =
          list.find(
            (p) =>
              String(p.slug || "").toLowerCase() ===
              String(slug || "").toLowerCase()
          ) ||
          list.find(
            (p) =>
              String(p._id || "").toLowerCase() ===
              String(slug || "").toLowerCase()
          );

        setProduct(item || null);
        setSelectedImage(0);

        if (item) {
          const related = list
            .filter((p) => String(p._id) !== String(item._id))
            .slice(0, 4);

          setRelatedProducts(related);
        }
      } catch (error) {
        console.error("Failed to load product", error);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [slug]);

  const productImages = useMemo(() => {
    if (!product) return [];

    const images = [
      product.mainImage,
      product.image,
      ...(Array.isArray(product.images) ? product.images : []),
    ].filter(Boolean);

    return [...new Set(images)];
  }, [product]);

  const mainImage =
    productImages[selectedImage] ||
    productImages[0] ||
    "/singleprod/1.png";

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-white">
        <p className="text-[13px] text-[#555]">Loading product...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-white">
        <h1 className="text-[24px] font-bold text-black">
          Product not found
        </h1>
      </div>
    );
  }



  const productDetailImages = product.detailImages || [];
  return (
    <main className="w-full bg-white text-[#111]">

      {/* =====================================================
          PRODUCT TOP SECTION
      ===================================================== */}

      <section className="mx-auto w-full max-w-[1280px] px-5 pb-[70px] pt-[45px] lg:px-0">

        <div className="grid grid-cols-1 gap-[55px] lg:grid-cols-[58%_42%]">

          {/* ================= LEFT IMAGE AREA ================= */}

          <div className="min-w-0">

            <div className="flex min-h-[510px] items-center justify-center bg-[#f7f7f7]">

              <Image
                src={mainImage}
                alt={product.name}
                width={700}
                height={600}
                priority
                className="h-auto max-h-[510px] w-full object-contain"
              />

            </div>

            {/* THUMBNAILS */}

            <div className="mt-[18px] flex gap-[8px] overflow-x-auto pb-2">

              {productImages.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(index)}
                  className={`flex h-[62px] w-[62px] shrink-0 items-center justify-center overflow-hidden border bg-white ${
                    selectedImage === index
                      ? "border-black"
                      : "border-[#dedede]"
                  }`}
                >
                  <Image
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    width={62}
                    height={62}
                    className="h-full w-full object-contain"
                  />
                </button>
              ))}

            </div>

          </div>

          {/* ================= RIGHT PRODUCT INFO ================= */}

          <div className="pt-[2px]">

            <h1 className="max-w-[470px] text-[26px] font-bold leading-[1.12] tracking-[-0.7px]">
              {product.name}
            </h1>

            <div className="mt-[10px] flex items-center gap-[8px]">

              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={12}
                    fill="currentColor"
                    strokeWidth={1}
                  />
                ))}
              </div>

              <span className="text-[11px] text-[#555]">
                {product.reviews || 4} reviews
              </span>

            </div>

            {/* PRICE */}

            <div className="mt-[18px] flex items-center gap-[12px]">

              <span className="text-[25px] font-bold">
                ₹{Number(product.price || 0).toFixed(2)}
              </span>

              {product.oldPrice && (
                <span className="text-[16px] text-[#888] line-through">
                  ₹{Number(product.oldPrice).toFixed(2)}
                </span>
              )}

            </div>

            {/* TAX */}

            <p className="mt-[5px] text-[10px] text-[#777]">
              Tax included.
            </p>

            {/* VARIANT */}

            <div className="mt-[25px]">

              <p className="mb-[8px] text-[11px] font-medium">
                Color
              </p>

              <div className="flex gap-[8px]">

                <button className="border border-black bg-black px-[17px] py-[8px] text-[11px] text-white">
                  Black
                </button>

                <button className="border border-[#ccc] px-[17px] py-[8px] text-[11px]">
                  Blue
                </button>

              </div>

            </div>

            {/* QUANTITY */}

            <div className="mt-[20px]">

              <p className="mb-[8px] text-[11px] font-medium">
                Quantity
              </p>

              <div className="flex h-[38px] w-[115px] items-center border border-[#ccc]">

                <button
                  onClick={() =>
                    setQuantity((q) => Math.max(1, q - 1))
                  }
                  className="flex h-full w-[35px] items-center justify-center"
                >
                  <Minus size={12} />
                </button>

                <span className="flex flex-1 justify-center text-[12px]">
                  {quantity}
                </span>

                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="flex h-full w-[35px] items-center justify-center"
                >
                  <Plus size={12} />
                </button>

              </div>

            </div>

            {/* ADD TO CART */}

            <button className="mt-[20px] h-[43px] w-full bg-black text-[11px] font-semibold uppercase tracking-[0.08em] text-white transition hover:bg-[#DA291C]">
              Add to cart
            </button>

            {/* BUY NOW */}

            <button className="mt-[9px] h-[43px] w-full border border-black bg-white text-[11px] font-semibold uppercase tracking-[0.08em] transition hover:bg-black hover:text-white">
              Buy it now
            </button>

            {/* DESCRIPTION */}

            <div className="mt-[25px] border-t border-[#ddd] pt-[20px]">

              <p className="text-[12px] font-semibold">
                Description
              </p>

              <p className="mt-[10px] text-[11px] leading-[1.8] text-[#555]">
                {product.shortDescription ||
                  product.description ||
                  "Premium motorcycle communication headset designed for clear sound, reliable connectivity and comfortable long rides."}
              </p>

            </div>

            {/* ACCORDIONS */}

            <div className="mt-[15px] border-t border-[#ddd]">

              <button className="flex w-full items-center justify-between border-b border-[#ddd] py-[15px] text-[11px]">
                <span>Shipping</span>
                <ChevronRight size={14} />
              </button>

              <button className="flex w-full items-center justify-between border-b border-[#ddd] py-[15px] text-[11px]">
                <span>Warranty</span>
                <ChevronRight size={14} />
              </button>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          BENEFITS
      ===================================================== */}

      <section className="mx-auto w-full max-w-[1100px] border-t border-[#eee] py-[32px]">

        <div className="grid grid-cols-2 gap-y-[30px] md:grid-cols-4">

          {benefits.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="flex flex-col items-center text-center"
              >

                <Icon
                  size={25}
                  strokeWidth={1.5}
                  className="mb-[9px]"
                />

                <p className="text-[9px] font-bold">
                  {item.title}
                </p>

                <p className="mt-[3px] text-[8px] text-[#777]">
                  {item.text}
                </p>

              </div>
            );
          })}

        </div>

      </section>


      {/* =====================================================
          FREQUENTLY BOUGHT TOGETHER
      ===================================================== */}

      <section className="mx-auto w-full max-w-[1050px] pb-[45px] pt-[35px]">

        <div className="mb-[25px] text-center">

          <p className="text-[9px] uppercase tracking-[0.12em] text-[#777]">
            Frequently bought together
          </p>

        </div>

        <div className="grid grid-cols-2 gap-[10px] md:grid-cols-4">

          {[product, ...relatedProducts.slice(0, 3)].map(
            (item, index) => {
              if (!item) return null;

              const image =
                item.mainImage ||
                item.image ||
                item.images?.[0] ||
                "/singleprod/1.png";

              return (
                <div
                  key={item._id || index}
                  className="relative"
                >

                  <div className="flex h-[115px] items-center justify-center bg-[#f7f7f7]">

                    <Image
                      src={image}
                      alt={item.name || "Product"}
                      width={180}
                      height={115}
                      className="h-full w-full object-contain"
                    />

                  </div>

                  <p className="mt-[8px] line-clamp-2 text-[9px] font-medium leading-[1.3]">
                    {item.name}
                  </p>

                  <p className="mt-[4px] text-[9px]">
                    ₹{Number(item.price || 0).toFixed(2)}
                  </p>

                </div>
              );
            }
          )}

        </div>

        <div className="mt-[22px] flex justify-end">

          <button className="bg-black px-[28px] py-[10px] text-[9px] font-semibold uppercase text-white">
            Add all to cart
          </button>

        </div>

      </section>


      {/* =====================================================
          PRODUCT DETAILS
      ===================================================== */}

<section className="mx-auto w-full max-w-[1100px]">
  <div className="mb-[20px] text-center">
    <h2 className="text-[16px] font-bold">
      {product.name?.split(" ").slice(0, 3).join(" ")}
    </h2>
  </div>

  <div className="w-full space-y-3">
    {productDetailImages.map((image, index) => (
      <div
        key={`${image}-${index}`}
        className="w-full overflow-hidden"
      >
        <Image
          src={image}
          alt={`${product.name} detail ${index + 1}`}
          width={1100}
          height={650}
          className="h-auto w-full"
        />
      </div>
    ))}
  </div>
</section>

      {/* =====================================================
          RELATED PRODUCTS
      ===================================================== */}

      <section className="mx-auto w-full max-w-[950px] px-5 pb-[55px] pt-[45px]">

        <div className="mb-[20px] text-center">

          <p className="text-[9px] font-medium uppercase tracking-[0.12em]">
            Related Products
          </p>

        </div>

        <div className="relative">

          <button className="absolute -left-[25px] top-[70px] z-10">
            <ChevronLeft size={17} strokeWidth={1.5} />
          </button>

          <div className="grid grid-cols-2 gap-[8px] md:grid-cols-4">

            {relatedProducts.slice(0, 4).map((item) => {

              const image =
                item.mainImage ||
                item.image ||
                item.images?.[0] ||
                "/singleprod/1.png";

              return (
                <div key={item._id}>

                  <div className="flex h-[110px] items-center justify-center bg-[#f7f7f7]">

                    <Image
                      src={image}
                      alt={item.name}
                      width={180}
                      height={110}
                      className="h-full w-full object-contain"
                    />

                  </div>

                  <p className="mt-[7px] line-clamp-2 text-[9px] leading-[1.35]">
                    {item.name}
                  </p>

                  <div className="mt-[4px] flex items-center gap-[5px]">

                    <span className="text-[9px] font-bold">
                      ₹{Number(item.price || 0).toFixed(2)}
                    </span>

                    {item.oldPrice && (
                      <span className="text-[8px] text-[#888] line-through">
                        ₹{Number(item.oldPrice).toFixed(2)}
                      </span>
                    )}

                  </div>

                </div>
              );
            })}

          </div>

          <button className="absolute -right-[25px] top-[70px] z-10">
            <ChevronRight size={17} strokeWidth={1.5} />
          </button>

        </div>

      </section>


      {/* =====================================================
          REVIEWS HEADER
      ===================================================== */}

      <section className="mx-auto w-full max-w-[900px] border-t border-[#eee] pb-[35px] pt-[40px]">

        <div className="text-center">

          <h2 className="text-[18px] font-bold uppercase">
            Customer Reviews
          </h2>

          <div className="mt-[5px] flex items-center justify-center gap-[5px]">

            <span className="text-[24px] font-bold">
              4.0
            </span>

            <div className="flex">

              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={12}
                  fill="currentColor"
                  strokeWidth={1}
                />
              ))}

            </div>

          </div>

          <p className="mt-[4px] text-[8px] text-[#777]">
            Based on customer reviews
          </p>

          <button className="mt-[10px] bg-black px-[15px] py-[6px] text-[8px] text-white">
            Write a review
          </button>

        </div>


        {/* REVIEW FORM */}

        <div className="mx-auto mt-[25px] max-w-[600px]">

          <div className="grid grid-cols-2 gap-[8px]">

            <input
              type="text"
              placeholder="Your name"
              className="h-[35px] border border-[#ccc] px-[10px] text-[10px] outline-none"
            />

            <input
              type="email"
              placeholder="Your email"
              className="h-[35px] border border-[#ccc] px-[10px] text-[10px] outline-none"
            />

          </div>

          <textarea
            placeholder="Write your review..."
            className="mt-[8px] h-[80px] w-full resize-none border border-[#ccc] p-[10px] text-[10px] outline-none"
          />

          <button className="mt-[8px] bg-black px-[18px] py-[7px] text-[8px] text-white">
            Submit review
          </button>

        </div>

      </section>


      {/* =====================================================
          REVIEWS LIST
      ===================================================== */}

      <section className="mx-auto w-full max-w-[900px] pb-[80px]">

        <div className="mb-[15px] text-right text-[8px] text-[#777]">
          {reviews.length} reviews
        </div>

        {reviews.map((review, index) => (

          <div
            key={index}
            className="border-t border-[#e5e5e5] py-[20px]"
          >

            <div className="grid grid-cols-[100px_1fr_80px] gap-[20px]">

              {/* NAME */}

              <div>

                <p className="text-[9px] font-semibold">
                  {review.name}
                </p>

                <div className="mt-[5px] flex">

                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={8}
                      fill={
                        star <= review.rating
                          ? "currentColor"
                          : "none"
                      }
                      strokeWidth={1}
                    />
                  ))}

                </div>

              </div>

              {/* REVIEW */}

              <div>

                <p className="text-[9px] leading-[1.7] text-[#444]">
                  {review.text}
                </p>

              </div>

              {/* IMAGE PLACEHOLDER */}

              <div className="flex h-[55px] items-center justify-center bg-[#f5f5f5]">

                <span className="text-[8px] text-[#aaa]">
                  Image
                </span>

              </div>

            </div>

          </div>

        ))}

        {/* PAGINATION */}

        <div className="flex items-center justify-center gap-[15px] pt-[20px] text-[9px]">

          <ChevronLeft size={12} />

          <button className="flex h-[20px] w-[20px] items-center justify-center bg-black text-white">
            1
          </button>

          <span>2</span>
          <span>3</span>

          <ChevronRight size={12} />

        </div>

      </section>

    </main>
  );
}