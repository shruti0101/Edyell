"use client";

import { useEffect, useMemo, useState } from "react";

import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Thumbs, Autoplay } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import {
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  Headphones,
  Star,
  Plus,
  Minus,
  Heart,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { addItem, openCart, toggleItem } from "@/lib/store";


const benefits = [
  {
    image: "/icons/Ellipse 1.png",
    title: "FREE SHIPPING",
    text: "Orders Over $99",
  },
  {
    image: "/icons/Ellipse 2.png",
    title: "EXTENDED WARRANTY",
    text: "Long-term Peace of Mind",
  },
  {
    image: "/icons/Ellipse 3.png",
    title: "SMOOTH RIDE GUARANTEE",
    text: "Free & Easy Returns",
  },
  {
    image: "/icons/Ellipse 4.png",
    title: "LIFETIME RIDER SUPPORT",
    text: "Dedicated Live Support",
  },
];


export default function ProductView({ slug }) {


  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ name: "", email: "", text: "", rating: 5 });
  const [reviewPhoto, setReviewPhoto] = useState(null);
  const [reviewPhotoPreview, setReviewPhotoPreview] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewPage, setReviewPage] = useState(1);
  const dispatch = useDispatch();
  const wishlist = useSelector((state) => state.wishlist);

  const [selectedImage, setSelectedImage] = useState(0);
  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState("description");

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
          const reviewsRes = await fetch(`/api/products/${item._id}/reviews`, {
            cache: "no-store",
          });
          const reviewsData = await reviewsRes.json();
          setReviews(Array.isArray(reviewsData) ? reviewsData : []);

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

  const submitReview = async (event) => {
    event.preventDefault();

    try {
      setSubmittingReview(true);
      let photo = "";

      if (reviewPhoto) {
        const uploadData = new FormData();
        uploadData.append("files", reviewPhoto);

        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: uploadData,
        });
        const uploadResult = await uploadResponse.json();

        if (!uploadResponse.ok || !uploadResult.urls?.[0]) {
          throw new Error(uploadResult.message || "Photo upload failed");
        }

        photo = uploadResult.urls[0];
      }

      const response = await fetch(`/api/products/${product._id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...reviewForm, photo }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Failed to submit review");

      setReviewForm({ name: "", email: "", text: "", rating: 5 });
      setReviewPhoto(null);
      setReviewPhotoPreview("");
      window.alert("Thanks. Your review is waiting for approval.");
    } catch (error) {
      window.alert(error.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleReviewPhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      window.alert("Please choose an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      window.alert("Photo must be smaller than 5MB.");
      return;
    }

    setReviewPhoto(file);
    setReviewPhotoPreview(URL.createObjectURL(file));
  };

  const productImages = useMemo(() => {
    if (!product) return [];

    const images = [
      product.mainImage,
      product.image,
      ...(Array.isArray(product.images) ? product.images : []),
    ].filter(Boolean);

    return [...new Set(images)];
  }, [product]);

  const reviewsPerPage = 5;
  const reviewPageCount = Math.max(1, Math.ceil(reviews.length / reviewsPerPage));
  const visibleReviews = reviews.slice(
    (reviewPage - 1) * reviewsPerPage,
    reviewPage * reviewsPerPage
  );
  const reviewPages = reviewPageCount <= 5
    ? Array.from({ length: reviewPageCount }, (_, index) => index + 1)
    : [1, 2, 3, "ellipsis", reviewPageCount];
  const isWishlisted = product?._id && wishlist.includes(String(product._id));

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



      <section className="mx-auto w-full max-w-[1280px] px-5 pb-[70px] pt-[45px] lg:px-0">

        <div className="grid grid-cols-1 gap-15 lg:grid-cols-[54%_46%]">



   <div className="min-w-0">
  <div className="group relative overflow-hidden rounded-[22px] border border-[#f0f0f0] bg-[#f7f7f7] shadow-[0_24px_60px_rgba(17,17,17,0.05)]">

    {productImages.length > 1 && (
      <>
        {/* Previous Arrow */}
        <button
          type="button"
          className="gallery-prev absolute left-[18px] top-1/2 z-20 flex h-[48px] w-[48px] -translate-y-1/2 items-center justify-center rounded-full border border-[#e5e5e5] bg-white text-[#111] shadow-[0_8px_20px_rgba(0,0,0,0.10)] transition-all duration-300 hover:bg-black hover:text-white"
          aria-label="Previous image"
        >
          <ChevronLeft size={22} strokeWidth={1.8} />
        </button>

        {/* Next Arrow */}
        <button
          type="button"
          className="gallery-next absolute right-[18px] top-1/2 z-20 flex h-[48px] w-[48px] -translate-y-1/2 items-center justify-center rounded-full border border-[#e5e5e5] bg-white text-[#111] shadow-[0_8px_20px_rgba(0,0,0,0.10)] transition-all duration-300 hover:bg-black hover:text-white"
          aria-label="Next image"
        >
          <ChevronRight size={22} strokeWidth={1.8} />
        </button>
      </>
    )}

    <Swiper
      modules={[Navigation, Thumbs, Autoplay]}
      thumbs={{
        swiper:
          thumbsSwiper && !thumbsSwiper.destroyed
            ? thumbsSwiper
            : null,
      }}
      navigation={{
        prevEl: ".gallery-prev",
        nextEl: ".gallery-next",
      }}
      autoplay={
        productImages.length > 1
          ? {
              delay: 3500,
              disableOnInteraction: false,
            }
          : false
      }
      loop={productImages.length > 1}
      slidesPerView={1}
      spaceBetween={0}
      onSlideChange={(swiper) =>
        setSelectedImage(swiper.realIndex)
      }
      className="w-full"
    >
      {productImages.map((image, index) => (
        <SwiperSlide key={`${image}-${index}`}>
          <div className="flex aspect-square w-full  items-center justify-center overflow-hidden bg-[#f7f7f7]">
            <Image
              src={image}
              alt={`${product.name} ${index + 1}`}
            fill
              priority={index === 0}
              className="h-full w-full object-contain transition-all duration-700"
            />
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  </div>

  {/* Thumbnails */}
  {productImages.length > 0 && (
    <div className="mt-[18px]">
      <Swiper
        modules={[Thumbs]}
        onSwiper={setThumbsSwiper}
        watchSlidesProgress={true}
        slidesPerView={Math.min(productImages.length, 5)}
        spaceBetween={12}
        className="gallery-thumbs"
      >
        {productImages.map((image, index) => (
          <SwiperSlide
            key={`thumb-${image}-${index}`}
            className="!h-auto !w-auto"
          >
            <button
              type="button"
              onClick={() => setSelectedImage(index)}
              className={`relative flex h-[78px] w-[78px] items-center justify-center overflow-hidden border bg-white transition-all duration-200 ${
                selectedImage === index
                  ? "border-black shadow-[0_8px_18px_rgba(17,17,17,0.08)]"
                  : "border-[#e5e5e5] hover:border-[#777]"
              }`}
            >
              <Image
                src={image}
                alt={`${product.name} thumbnail ${index + 1}`}
                width={90}
                height={90}
                className="h-full w-full object-contain"
              />
            </button>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  )}
</div>



          <div className="pt-[2px]">

            <div className="flex items-start justify-between gap-4">
              <h2 className="my-3 max-w-[400px] text-[34px] font-semibold leading-[40px]">
                {product.name}
              </h2>
              <button
                type="button"
                onClick={() => dispatch(toggleItem(product._id))}
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                className={`mt-4 flex h-[42px] w-[42px] shrink-0 items-center justify-center border transition ${isWishlisted ? "border-[#DA291C] text-[#DA291C]" : "border-[#ccc] text-[#444] hover:border-black hover:text-black"}`}
              >
                <Heart size={20} fill={isWishlisted ? "currentColor" : "none"} />
              </button>
            </div>



            <p className="text-[20px] mb-2 font-light leading-[40px] text-[#878787]"> SKU | {product.sku}</p>


            {/* <div className="mt-[10px] flex items-center gap-[8px]">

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

            </div> */}


            {/* PRICE */}

            <div className="mb-2 flex items-center gap-[12px]">

              <span className="text-[28px] font-semibold text-[#464646]">
                ₹{Number(product.price || 0).toFixed(2)}
              </span>

              {product.oldPrice && (
                <span className="text-[20px] text-[#464646] line-through">
                  ₹{Number(product.oldPrice).toFixed(2)}
                </span>
              )}

            </div>

            {/* pack */}

            <p className="text-[#878787] text-[20px] leading-[40px]">Pack | Single</p>

            {/* TAX */}

            {/* <p className="mt-[5px] text-[10px] text-[#777]">
              Tax included.
            </p> */}

            {/* VARIANT */}

            {/* <div className="mt-[25px]">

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

            </div> */}

            {/* QUANTITY */}

            <div className="mt-[20px]">

              <p className="mb-[8px] text-[12px] font-medium">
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

                <span className="flex flex-1 justify-center text-[14px]">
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

            <button
              type="button"
              onClick={() => {
                dispatch(addItem({
                  item: {
                    id: product._id,
                    slug: product.slug,
                    name: product.name,
                    price: Number(product.price || 0),
                    image: productImages[0] || "/singleprod/1.png",
                  },
                  quantity,
                }));
                dispatch(openCart());
              }}
              className="mt-[20px] flex h-[54px] w-full items-center justify-center gap-2 border border-black text-[20px] font-semibold uppercase text-[#464646] transition hover:border-white hover:bg-[#DA291C] hover:text-white"
            >
              <span>Add to cart</span>
              <span className="text-[18px] leading-none">•</span>
              <span>${product.price}</span>
            </button>

            {/* BUY NOW */}

            {/* <button className="mt-[9px] h-[43px] w-full border border-black bg-white text-[11px] font-semibold uppercase tracking-[0.08em] transition hover:bg-black hover:text-white">
              Buy it now
            </button> */}

            {/* DESCRIPTION */}



            <div className="mt-[25px] border-t border-[#ddd]">

              {/* DESCRIPTION */}

              <div className="border-b border-[#ddd]">

                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion(
                      openAccordion === "description"
                        ? null
                        : "description"
                    )
                  }
                  className="flex w-full items-center justify-between py-[17px] text-left"
                >
                  <span className="text-[18px] font-semibold text-[#4E4E4E]">
                    Description
                  </span>

                  {openAccordion === "description" ? (
                    <ChevronDown
                      size={17}
                      strokeWidth={1.5}
                      className="text-[#444]"
                    />
                  ) : (
                    <ChevronRight
                      size={17}
                      strokeWidth={1.5}
                      className="text-[#444]"
                    />
                  )}
                </button>

                {openAccordion === "description" && (
                  <div className="pb-[20px] pr-[10px]">

                    <p className="text-[18px] font-normal leading-[26px] text-[#4E4E4E]">
                      {product.shortDescription ||
                        product.description ||
                        "Premium motorcycle communication headset designed for clear sound, reliable connectivity and comfortable long rides."}
                    </p>

                  </div>
                )}

              </div>


              {/* WHAT'S INCLUDED */}

              <div className="border-b border-[#ddd]">

                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion(
                      openAccordion === "included"
                        ? null
                        : "included"
                    )
                  }
                  className="flex w-full items-center justify-between py-[17px] text-left"
                >
                  <span className="text-[18px] font-medium text-[#4E4E4E]">
                    What&apos;s Included
                  </span>

                  {openAccordion === "included" ? (
                    <ChevronDown
                      size={17}
                      strokeWidth={1.5}
                      className="text-[#444]"
                    />
                  ) : (
                    <ChevronRight
                      size={17}
                      strokeWidth={1.5}
                      className="text-[#444]"
                    />
                  )}
                </button>

                {openAccordion === "included" && (
                  <div className="pb-[20px]">

                    {product.whatsIncluded?.length > 0 ? (
                      <ul className="space-y-[8px] pl-[16px]">
                        {product.whatsIncluded.map(
                          (item, index) => (
                            <li
                              key={index}
                              className="list-disc text-[18px] font-normal leading-[26px] text-[#4E4E4E]"
                            >
                              {item}
                            </li>
                          )
                        )}
                      </ul>
                    ) : (
                      <p className="text-[13px] leading-[1.7] text-[#555]">
                        Product contents will be updated soon.
                      </p>
                    )}

                  </div>
                )}

              </div>


              {/* INFORMATION */}

              <div className="border-b border-[#ddd]">

                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion(
                      openAccordion === "information"
                        ? null
                        : "information"
                    )
                  }
                  className="flex w-full items-center justify-between py-[17px] text-left"
                >
                  <span className="text-[18px] font-semibold text-[#4E4E4E]">
                    Information
                  </span>

                  {openAccordion === "information" ? (
                    <ChevronDown
                      size={17}
                      strokeWidth={1.5}
                      className="text-[#444]"
                    />
                  ) : (
                    <ChevronRight
                      size={17}
                      strokeWidth={1.5}
                      className="text-[#444]"
                    />
                  )}
                </button>

                {openAccordion === "information" && (
                  <div className="pb-[20px]">

                    {product.specifications?.length > 0 ? (
                      <div className="divide-y divide-[#eee]">

                        {product.specifications.map(
                          (spec, index) => (
                            <div
                              key={index}
                              className="grid grid-cols-[40%_60%] py-[9px]"
                            >
                              <span className="text-[18px] text-[#4E4E4E]">
                                {spec.label}
                              </span>

                              <span className="text-[18px] text-[#4E4E4E]">
                                {spec.value}
                              </span>
                            </div>
                          )
                        )}

                      </div>
                    ) : (
                      <p className="text-[13px] leading-[1.7] text-[#555]">
                        Product information will be updated soon.
                      </p>
                    )}

                  </div>
                )}

              </div>

            </div>




          </div>

        </div>

      </section>




      <section className="mx-auto w-full max-w-[1450px] border-t border-[#eee] py-[32px]">
        <div className="grid grid-cols-2 gap-y-[30px] md:grid-cols-4">
          {benefits.map((item) => (
            <div
              key={item.title}
              className="flex flex-col items-center text-center"
            >
              <Image
                src={item.image}
                alt={item.title}
                width={54}
                height={54}
                className="mb-[9px] object-contain"
              />

              <p className="text-[18px] font-semibold text-[#353535]">
                {item.title}
              </p>

              <p className="mt-[3px] text-[16px] text-[#353535]">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </section>




      <section className="mx-auto w-full max-w-[1400px] px-[20px] mb-20 mt-20">
        {/* Heading */}
        <div className="mb-[38px] text-center">
          <p className="text-[20px] mb-10 font-semibold uppercase tracking-[-0.01em] text-[#333]">
            Frequently bought together
          </p>

          <div className="mx-auto mt-[38px] h-[1px] w-[34px] bg-[#ddd]" />
        </div>

        <div className="flex w-full items-start gap-[25px] mt-20">
          {/* Products */}
          <div className="flex min-w-0 flex-1 items-start">
            {[product, ...relatedProducts.slice(0, 2)].map((item, index) => {
              if (!item) return null;

              const image =
                item.mainImage ||
                item.image ||
                item.images?.[0] ||
                "/singleprod/1.png";

              return (
                <div
                  key={item._id || index}
                  className="flex min-w-0 flex-1 items-start"
                >
                  {/* Product */}
                  <div className="relative min-w-0 flex-1">
                    {/* Checkbox */}
                    <div className="absolute left-0 top-0 z-10 flex h-[33px] w-[33px] items-center justify-center border border-[#bbb] bg-white">
                      <input
                        type="checkbox"
                        defaultChecked={index !== 0}
                        className="h-[15px] w-[15px] accent-black"
                      />
                    </div>

                    {/* Image */}
                    <div className="flex h-[250px] w-full items-center justify-center bg-[#f7f7f7]">
                      <Image
                        src={image}
                        alt={item.name || "Product"}
                        width={300}
                        height={250}
                        className="h-full w-full object-contain"
                      />
                    </div>

                    {/* Product info */}
                    <div className="mt-[8px]">
                      <p className="line-clamp-2 min-h-[30px] text-[12px] font-medium leading-[1.25]">
                        {item.name}
                      </p>

                      {item.variant && (
                        <select
                          defaultValue={item.variant}
                          className="mt-[7px] h-[32px] min-w-[70px] border border-[#ddd] bg-white px-[7px] text-[11px]"
                        >
                          <option value={item.variant}>
                            {item.variant}
                          </option>
                        </select>
                      )}

                      <p className="mt-[7px] text-[12px]">
                        ₹{Number(item.price || 0).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Plus */}
                  {index < 2 && (
                    <div className="flex h-[250px] w-[40px] shrink-0 items-center justify-center">
                      <span className="text-[27px] font-light text-black">
                        +
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="flex w-[260px] shrink-0 flex-col items-center pt-[140px]">
            <p className="mb-[10px] border-b border-dotted border-[#777] text-[13px] text-[#333]">
              TOTAL: ₹
              {[product, ...relatedProducts.slice(0, 2)]
                .filter(Boolean)
                .reduce(
                  (total, item) => total + Number(item.price || 0),
                  0
                )
                .toFixed(0)}
            </p>

            <button
              type="button"
              className="h-[42px] w-full bg-black text-[12px] font-semibold uppercase text-white transition-opacity hover:opacity-90"
            >
              Add all to cart
            </button>
          </div>
        </div>
      </section>





      <section className="mx-auto w-full max-w-[1460px]">
        <div className="my-10 text-center">
          <h2 className="text-[36px] font-semibold">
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
                width={1460}
                height={650}
                className="h-auto w-full"
              />
            </div>
          ))}
        </div>
      </section>



      <section className="mx-auto w-full max-w-[1180px] px-5 pb-[70px] pt-[55px]">
        {/* Heading */}
        <div className="mb-[65px] text-center">
          <h2 className="text-[20px] font-semibold uppercase tracking-[-0.01em] text-[#333]">
            Related Products
          </h2>

          <div className="mx-auto mt-[34px] h-[1px] w-[34px] bg-[#ddd]" />
        </div>

        <div className="relative px-[45px]">

          {/* LEFT ARROW */}
          <button
            type="button"
            className="related-prev absolute left-0 top-[100px] z-20 flex h-[32px] w-[32px] items-center justify-center bg-white text-black transition hover:bg-[#f5f5f5]"
            aria-label="Previous products"
          >
            <ChevronLeft
              size={25}
              strokeWidth={1.3}
            />
          </button>

          {/* SWIPER */}
          <Swiper
            modules={[Navigation]}
            navigation={{
              prevEl: ".related-prev",
              nextEl: ".related-next",
            }}
            spaceBetween={12}
            slidesPerView={1}
            watchOverflow={true}
            breakpoints={{
              480: {
                slidesPerView: 2,
                spaceBetween: 12,
              },
              768: {
                slidesPerView: 3,
                spaceBetween: 12,
              },
              1024: {
                slidesPerView: 4,
                spaceBetween: 12,
              },
            }}
            className="related-products-swiper"
          >
            {relatedProducts.map((item) => {
              const image =
                item.mainImage ||
                item.image ||
                item.images?.[0] ||
                "/singleprod/1.png";

              return (
                <SwiperSlide key={item._id}>
                  <div className="group min-w-0">

                    {/* PRODUCT IMAGE */}
                    <div className="flex h-[195px] w-full items-center justify-center overflow-hidden bg-[#f7f7f7]">
                      <Image
                        src={image}
                        alt={item.name || "Related product"}
                        width={300}
                        height={195}
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>

                    {/* PRODUCT NAME */}
                    <p className="mt-[10px] min-h-[40px] text-[20px] font-bold leading-normal text-[#000]">
                      {item.name}
                    </p>

                    {/* RATING */}
                    <div className="mt-[7px] flex items-center gap-[7px]">
                      <div className="flex items-center">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={15}
                            fill="currentColor"
                            strokeWidth={1}
                            className="text-black"
                          />
                        ))}
                      </div>

                      <span className="text-[10px] text-[#555] underline">
                    {Array.isArray(item.reviews)
                      ? item.reviews.filter((review) => review.status === "approved").length
                      : Number(item.reviews || 0)} reviews
                      </span>
                    </div>

                    {/* PRICE */}
                    <div className="mt-[7px] flex items-center gap-[7px]">
                      <span className="text-[20px] text-[#848484]">
                        ₹{Number(item.price || 0).toFixed(2)}
                      </span>

                      {item.oldPrice && (
                        <span className="text-[12px] text-[#999] line-through">
                          ₹{Number(item.oldPrice).toFixed(2)}
                        </span>
                      )}
                    </div>

                  </div>
                </SwiperSlide>
              );
            })}
          </Swiper>

          {/* RIGHT ARROW */}
          <button
            type="button"
            className="related-next absolute right-0 top-[100px] z-20 flex h-[32px] w-[32px] items-center justify-center bg-white text-black transition hover:bg-[#f5f5f5]"
            aria-label="Next products"
          >
            <ChevronRight
              size={25}
              strokeWidth={1.3}
            />
          </button>

        </div>
      </section>






      <section className="mx-auto w-full max-w-[900px] border-t border-[#eee] pb-[35px] pt-[40px]">
        <div className="text-center">
          <h2 className="text-[36px] font-bold uppercase">Customer Reviews</h2>
          <div className="mt-[5px] flex items-center justify-center gap-[5px]">
            <span className="text-[64px] font-bold">
              {reviews.length
                ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
                : "0.0"}
            </span>
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} size={37} fill="currentColor" strokeWidth={1} />
              ))}
            </div>
          </div>
          <p className="mt-[4px] text-[16px] text-[#353535]">Based on {reviews.length} approved reviews</p>
        </div>

        <p className="bg-black p-2 mt-3 rounded-sm   text-[12px] w-fit mx-auto text-white">Write a Review!</p>




        <form onSubmit={submitReview} className="mx-auto mt-[25px] max-w-[600px]">
          <div className="grid grid-cols-1 gap-[8px] sm:grid-cols-2">
            <input
              required
              type="text"
              value={reviewForm.name}
              onChange={(event) => setReviewForm({ ...reviewForm, name: event.target.value })}
              placeholder="Your name"
              className="h-[35px] border border-[#7E7E7E] px-[10px] text-[13px] outline-none"
            />
            <input
              type="email"
              value={reviewForm.email}
              onChange={(event) => setReviewForm({ ...reviewForm, email: event.target.value })}
              placeholder="Your email (optional)"
              className="h-[35px] border border-[#7E7E7E] px-[10px] text-[12px] outline-none"
            />
          </div>
          <div className="mt-[10px] flex items-center gap-2 text-[15px]">
            <span>Rating</span>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                aria-label={`${star} stars`}
                onClick={() => setReviewForm({ ...reviewForm, rating: star })}
              >
                <Star size={14} fill={star <= reviewForm.rating ? "currentColor" : "none"} />
              </button>
            ))}
          </div>
          <textarea
            required
            value={reviewForm.text}
            onChange={(event) => setReviewForm({ ...reviewForm, text: event.target.value })}
            placeholder="Write your review..."
            className="mt-[8px] h-[80px] w-full resize-none border border-[#7E7E7E] p-[10px] text-[12px] outline-none"
          />
          <div className="mt-[10px]">
            <label className="flex h-[42px] cursor-pointer items-center justify-center gap-2 border border-dashed border-[#7E7E7E] text-[12px] text-[#444]">
              <span aria-hidden="true">⇧</span>
              {reviewPhoto ? "Change photo" : "Add photo"}
              <input
                type="file"
                accept="image/*"
                onChange={handleReviewPhotoChange}
                className="hidden"
              />
            </label>
            {reviewPhotoPreview && (
              <div className="relative mt-2 h-[90px] w-[90px] overflow-hidden border border-[#ddd]">
                <img src={reviewPhotoPreview} alt="Review preview" className="h-full w-full object-cover" />
              </div>
            )}
          </div>
          <button disabled={submittingReview} className="mt-[8px] bg-black px-[18px] py-[7px]  text-[12px] text-white disabled:opacity-50">
            {submittingReview ? "Submitting..." : "Submit review"}
          </button>
          <p className="mt-2 text-[9px] text-[#777]">Reviews are published after admin approval.</p>
        </form>
      </section>

      <section className="mx-auto w-full max-w-[1000px] pb-[80px] space-y-6">
        <div className="mb-[15px] text-right text-[8px] text-[#777]">{reviews.length} reviews</div>
        {visibleReviews.map((review) => (
          <div key={review._id} className="border-t border-[#e5e5e5] py-[20px]">
            <div className="grid grid-cols-[100px_1fr_90px] gap-[20px]">
              <div>
                <p className="text-[16px] capitalize font-bold">{review.name}</p>

              </div>
              
              <div>



                <div className=" flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={20} fill={star <= review.rating ? "currentColor" : "none"} strokeWidth={1} />
                  ))}
                </div>
                <p className="mt-[3px] text-[16px] text-[#999]">
                  {review.createdAt
                    ? new Date(review.createdAt).toLocaleDateString("en-GB")
                    : ""}
                </p>
                <p className="text-[16px] leading-[1.7] text-[#444]">{review.text}</p>

              </div>




              {review.photo ? (
                <img src={review.photo} alt={`${review.name}'s review`} className="h-[80px] w-[80px] object-cover" />
              ) : (
                <div className="flex h-[80px] w-[80px] items-center justify-center bg-[#f5f5f5] text-[8px] text-[#aaa]">No photo</div>
              )}
            </div>
          </div>
        ))}
        <nav aria-label="Reviews pagination" className="mt-[28px] flex items-center justify-center gap-[15px] border-t border-[#e5e5e5] pt-[20px] text-[11px]">
            <button
              type="button"
              onClick={() => setReviewPage((page) => Math.max(1, page - 1))}
              disabled={reviewPage === 1}
              className="px-1 text-black disabled:cursor-not-allowed disabled:text-[#bbb]"
              aria-label="Previous review page"
            >
              &lt;
            </button>
            {reviewPages.map((page, index) => page === "ellipsis" ? (
              <span key={`${page}-${index}`} className="px-1 text-black" aria-hidden="true">...</span>
            ) : (
              <button
                type="button"
                key={page}
                onClick={() => setReviewPage(page)}
                aria-current={reviewPage === page ? "page" : undefined}
                className={`flex h-[22px] min-w-[22px] items-center justify-center px-1 ${reviewPage === page ? "rounded-[3px] bg-black text-white" : "text-black"}`}
              >
                {page}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setReviewPage((page) => Math.min(reviewPageCount, page + 1))}
              disabled={reviewPage === reviewPageCount}
              className="px-1 text-black disabled:cursor-not-allowed disabled:text-[#bbb]"
              aria-label="Next review page"
            >
              &gt;
            </button>
        </nav>
      </section>








    </main>

  );
}