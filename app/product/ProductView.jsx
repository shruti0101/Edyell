"use client";

import { useEffect, useMemo, useState } from "react";

import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Thumbs, Autoplay } from "swiper/modules";
import Link from "next/link";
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

const getColorKey = (color) =>
  String(color?._id || JSON.stringify([color?.name || "", color?.value || ""]));

const hasPackPrice = (product, packName) => {
  const packPrice =
    packName === "Dual"
      ? product?.dualPackPrice
      : product?.singlePackPrice;
  return (
    packPrice !== undefined &&
    packPrice !== null &&
    packPrice !== "" &&
    Number.isFinite(Number(packPrice))
  );
};

const getAvailablePacks = (product) =>
  ["Single", "Dual"].filter((packName) => hasPackPrice(product, packName));

const getPackPrice = (product, packName) => {
  if (!hasPackPrice(product, packName)) {
    return Number(product.price || 0);
  }

  return Number(
    packName === "Dual" ? product.dualPackPrice : product.singlePackPrice,
  );
};

const getColorPrice = (product, color, packName) => {
  const packPrice = getPackPrice(product, packName);
  return color?.price !== undefined && color?.price !== null && color.price !== ""
    ? packPrice + Number(color.price) - Number(product.price || 0)
    : packPrice;
    
};

const getCartVariantId = (packName, color) =>
  JSON.stringify([packName, color ? getColorKey(color) : ""]);

export default function ProductView({ slug }) {
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({
    name: "",
    email: "",
    text: "",
    rating: 5,
  });
  const [reviewPhoto, setReviewPhoto] = useState(null);
  const [reviewPhotoPreview, setReviewPhotoPreview] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewPage, setReviewPage] = useState(1);
  const dispatch = useDispatch();
  const wishlist = useSelector((state) => state.wishlist);

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColorId, setSelectedColorId] = useState("");
  const [selectedPackName, setSelectedPackName] = useState("");
  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [productSwiper, setProductSwiper] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState("description");
  const [selectedBundleItems, setSelectedBundleItems] = useState([]);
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
              String(slug || "").toLowerCase(),
          ) ||
          list.find(
            (p) =>
              String(p._id || "").toLowerCase() ===
              String(slug || "").toLowerCase(),
          );

        setProduct(item || null);
        setSelectedImage(0);
        setSelectedPackName(getAvailablePacks(item)[0] || "");
        const colors = Array.isArray(item?.colors)
          ? item.colors.filter((color) => color.name?.trim())
          : [];
        setSelectedColorId(colors.length ? getColorKey(colors[0]) : "");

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

  useEffect(() => {
    let cancelled = false;

    const refreshProduct = async () => {
      try {
        const response = await fetch("/api/products", {
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error("Unable to refresh product details.");
        }

        const data = await response.json();
        if (!Array.isArray(data)) {
          throw new Error("The product response was invalid.");
        }

        const item =
          data.find(
            (product) =>
              String(product.slug || "").toLowerCase() ===
              String(slug || "").toLowerCase(),
          ) ||
          data.find(
            (product) =>
              String(product._id || "").toLowerCase() ===
              String(slug || "").toLowerCase(),
          );

        if (!cancelled && item) {
          setProduct(item);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to refresh product", error);
        }
      }
    };

    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") {
        refreshProduct();
      }
    };

    window.addEventListener("focus", refreshProduct);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      cancelled = true;
      window.removeEventListener("focus", refreshProduct);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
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

      if (!response.ok)
        throw new Error(data.message || "Failed to submit review");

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
      ...(Array.isArray(product.colors)
        ? product.colors.map((color) => color.image)
        : []),
    ].filter(Boolean);

    return [...new Set(images)];
  }, [product]);

  const reviewsPerPage = 5;
  const reviewPageCount = Math.max(
    1,
    Math.ceil(reviews.length / reviewsPerPage),
  );
  const visibleReviews = reviews.slice(
    (reviewPage - 1) * reviewsPerPage,
    reviewPage * reviewsPerPage,
  );
  const reviewPages =
    reviewPageCount <= 5
      ? Array.from({ length: reviewPageCount }, (_, index) => index + 1)
      : [1, 2, 3, "ellipsis", reviewPageCount];
  const isWishlisted = product?._id && wishlist.includes(String(product._id));

  if (loading) {
    return (
      <main
        aria-busy="true"
        aria-label="Loading product details"
        className="w-full bg-white text-[#111]"
      >
        <span className="sr-only">Loading product details...</span>

        {/* PRODUCT TOP SECTION */}
        <section className="mx-auto w-full max-w-[1280px] px-5 pb-[70px] pt-[45px]  lg:px-0">
          <div className="grid animate-pulse grid-cols-1 gap-15 lg:grid-cols-[54%_46%]">
            {/* LEFT - PRODUCT IMAGE */}
            <div className="min-w-0">
              <div className="aspect-square w-full  bg-[#f1f1f1]" />

              {/* THUMBNAILS */}
              <div className="mt-[18px] flex gap-3 px-[28px]">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-[78px] w-[78px] shrink-0 bg-[#ededed]"
                  />
                ))}
              </div>
            </div>

            {/* RIGHT - PRODUCT DETAILS */}
            <div className="pt-[2px]">
              {/* PRODUCT NAME + WISHLIST */}
              <div className="flex items-start justify-between gap-4">
                <div className="h-[80px] w-[75%]  bg-[#ededed]  " />

                <div className="h-[42px] w-[42px] shrink-0 border border-[#eee] bg-[#f1f1f1]" />
              </div>

              {/* SKU */}
              <div className="mt-[15px] h-[25px] w-[45%] rounded bg-[#f0f0f0]" />

              {/* PRICE */}
              <div className="mt-[15px] flex gap-3">
                <div className="h-[35px] w-[130px] rounded bg-[#ededed]" />
                <div className="h-[28px] w-[90px] rounded bg-[#f0f0f0]" />
              </div>

              {/* PACK */}
              <div className="mt-[15px] h-[25px] w-[25%] rounded bg-[#f0f0f0]" />

              {/* QUANTITY */}
              <div className="mt-[25px]">
                <div className="mb-[8px] h-[15px] w-[60px] rounded bg-[#ededed]" />

                <div className="h-[38px] w-[115px] border border-[#eee] bg-[#f5f5f5]" />
              </div>

              {/* ADD TO CART */}
              <div className="mt-[20px] h-[54px] w-full rounded bg-[#ededed]" />

              {/* ACCORDIONS */}
              <div className="mt-[25px] border-t border-[#eee]">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex h-[58px] items-center justify-between border-b border-[#eee]"
                  >
                    <div
                      className={`h-[20px] rounded bg-[#ededed] ${
                        index === 0
                          ? "w-[110px]"
                          : index === 1
                            ? "w-[135px]"
                            : "w-[105px]"
                      }`}
                    />

                    <div className="h-[16px] w-[16px] rounded bg-[#ededed]" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* BENEFITS SKELETON */}
        <section className="mx-auto w-full max-w-[1450px] border-t border-[#eee] py-[32px]">
          <div className="grid animate-pulse grid-cols-2 gap-y-[30px] md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="flex flex-col items-center text-center"
              >
                <div className="mb-[9px] h-[54px] w-[54px] rounded-full bg-[#ededed]" />

                <div className="h-[20px] w-[150px] rounded bg-[#ededed]" />

                <div className="mt-[8px] h-[16px] w-[120px] rounded bg-[#f0f0f0]" />
              </div>
            ))}
          </div>
        </section>

        {/* FREQUENTLY BOUGHT TOGETHER */}
        <section className="mx-auto mb-20 mt-20 w-full max-w-[1400px] px-[20px]">
          <div className="mb-[38px] text-center">
            <div className="mx-auto h-[24px] w-[260px] animate-pulse rounded bg-[#ededed]" />

            <div className="mx-auto mt-[38px] h-[1px] w-[34px] bg-[#ddd]" />
          </div>

          <div className="mt-20 flex w-full items-start gap-[25px] animate-pulse">
            {/* PRODUCTS */}
            <div className="flex min-w-0 flex-1 items-start gap-[40px]">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="min-w-0 flex-1">
                  <div className="h-[250px] w-full bg-[#f1f1f1]" />

                  <div className="mt-[12px] h-[30px] w-[90%] rounded bg-[#ededed]" />

                  <div className="mt-[8px] h-[15px] w-[70px] rounded bg-[#f0f0f0]" />
                </div>
              ))}
            </div>

            {/* SUMMARY */}
            <div className="flex w-[260px] shrink-0 flex-col items-center pt-[140px]">
              <div className="mb-[10px] h-[18px] w-[120px] rounded bg-[#ededed]" />

              <div className="h-[42px] w-full rounded bg-[#ededed]" />
            </div>
          </div>
        </section>

        {/* DETAIL IMAGES */}
        <section className="mx-auto w-full max-w-[1460px]">
          <div className="my-10 flex justify-center">
            <div className="h-[42px] w-[350px] animate-pulse rounded bg-[#ededed]" />
          </div>

          <div className="space-y-3 animate-pulse">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-[500px] w-full bg-[#f1f1f1]" />
            ))}
          </div>
        </section>

        {/* RELATED PRODUCTS */}
        <section className="mx-auto w-full max-w-[1180px] px-5 pb-[70px] pt-[55px]">
          <div className="mb-[65px] flex flex-col items-center">
            <div className="h-[24px] w-[180px] animate-pulse rounded bg-[#ededed]" />

            <div className="mt-[34px] h-[1px] w-[34px] bg-[#ddd]" />
          </div>

          <div className="grid animate-pulse grid-cols-2 gap-[12px] md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index}>
                {/* IMAGE */}
                <div className="h-[195px] w-full bg-[#f1f1f1]" />

                {/* NAME */}
                <div className="mt-[10px] h-[40px] w-[90%] rounded bg-[#ededed]" />

                {/* RATING */}
                <div className="mt-[10px] h-[15px] w-[100px] rounded bg-[#f0f0f0]" />

                {/* PRICE */}
                <div className="mt-[10px] h-[20px] w-[90px] rounded bg-[#ededed]" />
              </div>
            ))}
          </div>
        </section>

        {/* CUSTOMER REVIEWS */}
        <section className="mx-auto w-full max-w-[900px] border-t border-[#eee] pb-[35px] pt-[40px]">
          <div className="flex flex-col items-center animate-pulse">
            {/* TITLE */}
            <div className="h-[42px] w-[300px] rounded bg-[#ededed]" />

            {/* RATING */}
            <div className="mt-[15px] h-[70px] w-[180px] rounded bg-[#ededed]" />

            {/* REVIEW COUNT */}
            <div className="mt-[10px] h-[18px] w-[180px] rounded bg-[#f0f0f0]" />
          </div>

          {/* REVIEW FORM */}
          <div className="mx-auto mt-[30px] max-w-[600px] animate-pulse">
            <div className="grid grid-cols-1 gap-[8px] sm:grid-cols-2">
              <div className="h-[35px] bg-[#ededed]" />
              <div className="h-[35px] bg-[#ededed]" />
            </div>

            <div className="mt-[10px] h-[20px] w-[120px] rounded bg-[#f0f0f0]" />

            <div className="mt-[8px] h-[80px] w-full bg-[#ededed]" />

            <div className="mt-[10px] h-[42px] w-full bg-[#f0f0f0]" />

            <div className="mt-[8px] h-[35px] w-[110px] bg-[#ededed]" />
          </div>
        </section>

        {/* REVIEWS LIST */}
        <section className="mx-auto w-full max-w-[1000px] space-y-6 pb-[80px] animate-pulse">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="border-t border-[#e5e5e5] py-[20px]">
              <div className="grid grid-cols-[100px_1fr_90px] gap-[20px]">
                <div className="h-[20px] w-[70px] rounded bg-[#ededed]" />

                <div>
                  <div className="h-[20px] w-[120px] rounded bg-[#ededed]" />

                  <div className="mt-[8px] h-[15px] w-[80px] rounded bg-[#f0f0f0]" />

                  <div className="mt-[8px] h-[50px] w-full rounded bg-[#f0f0f0]" />
                </div>

                <div className="h-[80px] w-[80px] bg-[#ededed]" />
              </div>
            </div>
          ))}
        </section>
      </main>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-white">
        <h1 className="text-[24px] font-bold text-black">Product not found</h1>
      </div>
    );
  }

  const availableColors = Array.isArray(product.colors)
    ? product.colors.filter((color) => color.name?.trim())
    : [];
  const selectedColor =
    availableColors.find((color) => getColorKey(color) === selectedColorId) ||
    availableColors[0] ||
    null;
  const selectedPrice = getColorPrice(product, selectedColor, selectedPackName);
  const availablePacks = getAvailablePacks(product);

  const productDetailImages = product.detailImages || [];

  const frequentlyBoughtProducts = [
    product,
    ...relatedProducts.slice(0, 2),
  ].filter(Boolean);

  const toggleBundleItem = (productId) => {
    setSelectedBundleItems((prev) =>
      prev.includes(String(productId))
        ? prev.filter((id) => id !== String(productId))
        : [...prev, String(productId)],
    );
  };

  const bundleTotal = frequentlyBoughtProducts
    .filter((item) => selectedBundleItems.includes(String(item._id)))
    .reduce(
      (total, item) =>
        total +
        (String(item._id) === String(product._id) && selectedColor
          ? selectedPrice
          : String(item._id) === String(product._id)
            ? getPackPrice(item, selectedPackName)
            : getPackPrice(item, getAvailablePacks(item)[0] || "")),
      0,
    );

  const handleAddAllToCart = () => {
    const selectedProducts = frequentlyBoughtProducts.filter(
      (item) =>
        selectedBundleItems.includes(String(item._id)) && !item.outOfStock,
    );

    if (!selectedProducts.length) {
      window.alert("Please select at least one product.");
      return;
    }

    selectedProducts.forEach((item) => {
      const isCurrentProduct = String(item._id) === String(product._id);
      const packName = isCurrentProduct
        ? selectedPackName
        : getAvailablePacks(item)[0] || "";
      const image =
        isCurrentProduct && selectedColor?.image
          ? selectedColor.image
          : item.mainImage ||
            item.image ||
            item.images?.[0] ||
            "/singleprod/1.png";
      const color = isCurrentProduct ? selectedColor : null;

      dispatch(
        addItem({
          item: {
            id: item._id,
            slug: item.slug,
            name: item.name,
            price: getColorPrice(item, color, packName),
            image,
            packName,
            variantId: getCartVariantId(packName, color),
            ...(color
              ? {
                  colorId: color._id ? String(color._id) : "",
                  colorName: color.name,
                  colorValue: color.value || "",
                }
              : {}),
          },
          quantity: 1,
        }),
      );
    });

    dispatch(openCart());
  };

  return (
    <main className="w-full bg-white text-[#111]">
      <section className="mx-auto w-full max-w-[1280px] px-5 pb-[70px] pt-[45px] lg:px-0">
        <div className="grid grid-cols-1 gap-15 lg:grid-cols-[54%_46%]">
          <div className="min-w-0">
            <div className="group relative overflow-hidden  border border-[#f0f0f0] bg-[#f7f7f7] shadow-[0_24px_60px_rgba(17,17,17,0.05)]">
              <Swiper
                modules={[Navigation, Thumbs, Autoplay]}
                onSwiper={setProductSwiper}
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
                onSlideChange={(swiper) => setSelectedImage(swiper.realIndex)}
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
              <div className="relative mt-[18px] px-[28px]">
                {/* Left Arrow */}
                {productImages.length > 5 && (
                  <button
                    type="button"
                    className="thumb-prev absolute left-0 top-1/2 z-10 flex h-[30px] w-[20px] -translate-y-1/2 items-center justify-center bg-transparent text-black transition-opacity hover:opacity-50"
                    aria-label="Previous thumbnails"
                  >
                    <span className="text-[22px] font-light leading-none">
                      ‹
                    </span>
                  </button>
                )}

                <Swiper
                  modules={[Thumbs, Navigation]}
                  onSwiper={setThumbsSwiper}
                  watchSlidesProgress={true}
                  navigation={{
                    prevEl: ".thumb-prev",
                    nextEl: ".thumb-next",
                  }}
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

                {/* Right Arrow */}
                {productImages.length > 5 && (
                  <button
                    type="button"
                    className="thumb-next absolute right-0 top-1/2 z-10 flex h-[30px] w-[20px] -translate-y-1/2 items-center justify-center bg-transparent text-black transition-opacity hover:opacity-50"
                    aria-label="Next thumbnails"
                  >
                    <span className="text-[22px] font-light leading-none">
                      ›
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="pt-[2px]">
            <div className="flex items-start justify-between gap-4">
              <h2 className="my-3 max-w-[400px] text-[34px] font-semibold leading-[40px] capitalize">
                {product.name}
              </h2>
              <button
                type="button"
                onClick={() => dispatch(toggleItem(product._id))}
                aria-label={
                  isWishlisted ? "Remove from wishlist" : "Add to wishlist"
                }
                className={`mt-4 flex h-[42px] w-[42px] shrink-0 items-center justify-center border transition ${isWishlisted ? "border-[#DA291C] text-[#DA291C]" : "border-[#ccc] text-[#444] hover:border-black hover:text-black"}`}
              >
                <Heart
                  size={20}
                  fill={isWishlisted ? "currentColor" : "none"}
                />
              </button>
            </div>

            <p className="text-[16px] mb-2 font-light leading-[40px] text-[#878787]">
              {" "}
              SKU | {product.sku}
            </p>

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
                ₹{selectedPrice.toFixed(2)}
              </span>

              {product.oldPrice !== "" &&
                product.oldPrice != null &&
                Number(product.oldPrice) > 0 && (
                  <span className="text-[20px] text-[#464646] line-through">
                    ₹{Number(product.oldPrice).toFixed(2)}
                  </span>
                )}
            </div>

            {/* pack */}

            {availablePacks.length > 0 && (
              <fieldset className="mt-2">
                <legend className="mb-[10px] text-[16px] font-medium">
                  Choose Pack
                </legend>
                <div className="flex flex-wrap gap-2">
                  {availablePacks.map((packName) => {
                    const isSelected = selectedPackName === packName;
                    const packPrice = getColorPrice(
                      product,
                      selectedColor,
                      packName,
                    );

                    return (
                      <button
                        key={packName}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedPackName(packName)}
                        className={`flex min-w-[130px] flex-col border px-4 py-2 text-left transition ${
                          isSelected
                            ? "border-black"
                            : "border-[#ddd] hover:border-[#777]"
                        }`}
                      >
                        <span className="text-[14px] font-medium">
                          {packName} Pack
                        </span>
                        <span className="text-[14px] text-[#777]">
                          ₹{packPrice.toFixed(2)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            <p className="text-[#878787] text-[16px] leading-[28px] mt-[20px]">
              Accessory Available |{" "}
              {product.accessoryAvailable ? "Yes" : "No"}
            </p>

            {/* TAX */}

            {/* <p className="mt-[5px] text-[10px] text-[#777]">
              Tax included.
            </p> */}

            {availableColors.length > 0 && (
              <fieldset className="mt-[20px] capitalize">
                <legend className="mb-[10px] text-[16px] font-medium capitalize">
                  Color : {selectedColor?.name}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {availableColors.map((color) => {
                    const isSelected =
                      getColorKey(color) === selectedColorId;
                    const colorPrice = getColorPrice(
                      product,
                      color,
                      selectedPackName,
                    );

                    return (
                      <button
                        key={getColorKey(color)}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => {
                          setSelectedColorId(getColorKey(color));
                          const imageIndex = productImages.indexOf(color.image);
                          if (imageIndex >= 0) {
                            productSwiper?.slideToLoop(imageIndex);
                          }
                        }}
                        className={`flex min-w-[110px] capitalize   items-center gap-2 border px-3 py-2 text-left transition ${
                          isSelected
                            ? "border-black"
                            : "border-[#ddd] hover:border-[#777]"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-8 w-8 shrink-0 rounded-full border border-[#ddd]"
                          style={{ backgroundColor: color.value || "#000000" }}
                        />
                        <span className="flex flex-col">
                          <span className="text-[14px] font-medium">
                            {color.name}
                          </span>
                          <span className="text-[14px] text-[#777]">
                            ₹{colorPrice.toFixed(2)}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {/* QUANTITY */}

            {product.outOfStock && (
              <p
                role="status"
                className="mt-[20px] text-sm font-semibold text-[#DA291C]"
              >
                Out of stock
              </p>
            )}

            <div className="mt-[20px]">
              <p className="mb-[8px] text-[12px] font-medium">Quantity</p>

              <div className="flex h-[38px] w-[115px] items-center border border-[#ccc]">
                <button
                  disabled={product.outOfStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-full w-[35px] items-center justify-center disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus size={12} />
                </button>

                <span className="flex flex-1 justify-center text-[14px]">
                  {quantity}
                </span>

                <button
                  disabled={product.outOfStock}
                  onClick={() => setQuantity((q) => q + 1)}
                  className="flex h-full w-[35px] items-center justify-center disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus size={12} />
                </button>
              </div>
            </div>

            {/* ADD TO CART */}

            <button
              type="button"
              disabled={product.outOfStock}
              onClick={() => {
                dispatch(
                  addItem({
                    item: {
                      id: product._id,
                      slug: product.slug,
                      name: product.name,
                      price: selectedPrice,
                      packName: selectedPackName,
                      variantId: getCartVariantId(
                        selectedPackName,
                        selectedColor,
                      ),
                      image:
                        selectedColor?.image ||
                        productImages[0] ||
                        "/singleprod/1.png",
                      ...(selectedColor
                        ? {
                            colorId: selectedColor._id
                              ? String(selectedColor._id)
                              : "",
                            colorName: selectedColor.name,
                            colorValue: selectedColor.value || "",
                          }
                        : {}),
                    },
                    quantity,
                  }),
                );
                dispatch(openCart());
              }}
              className="mt-[20px] flex h-[54px] w-full items-center justify-center gap-2 border border-black text-[20px] font-semibold uppercase text-[#464646] transition hover:border-white hover:bg-[#DA291C] hover:text-white disabled:cursor-not-allowed disabled:border-gray-300 disabled:bg-gray-100 disabled:text-gray-500"
            >
              <span>{product.outOfStock ? "Out of stock" : "Add to cart"}</span>
              {!product.outOfStock && (
                <>
                  <span className="text-[18px] leading-none">•</span>
                  <span>₹{selectedPrice.toFixed(2)}</span>
                </>
              )}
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
                      openAccordion === "description" ? null : "description",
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
                      openAccordion === "included" ? null : "included",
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
                        {product.whatsIncluded.map((item, index) => (
                          <li
                            key={index}
                            className="list-disc text-[18px] font-normal leading-[26px] text-[#4E4E4E]"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-[13px] leading-[1.7] text-[#555]">
                        Product contents will be updated soon.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="border-b border-[#ddd]">
                <button
                  type="button"
                  onClick={() =>
                    setOpenAccordion(
                      openAccordion === "information" ? null : "information",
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
                        {product.specifications.map((spec, index) => (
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
                        ))}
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

              <p className="mt-[3px] text-[16px] text-[#7c5454]">{item.text}</p>
            </div>
          ))}
        </div>


      </section>


      {/* frequently bought together */}

      <section className="mx-auto mb-20 mt-20 w-full max-w-[1400px] px-[20px]">
    
        <div className="mb-[38px] text-center">
          <p className="mb-10 text-[20px] font-semibold uppercase tracking-[-0.01em] text-[#333]">
            Frequently bought together
          </p>

          <div className="mx-auto mt-[38px] h-[1px] w-[34px] bg-[#ddd]" />
        </div>

        <div className="mt-20 flex w-full items-start gap-[25px]">
      
          <div className="flex min-w-0 flex-1 items-start">
            {frequentlyBoughtProducts.map((item, index) => {
              const image =
                item.mainImage ||
                item.image ||
                item.images?.[0] ||
                "/singleprod/1.png";

              const itemId = String(item._id);

              const isSelected = selectedBundleItems.includes(itemId);

              return (
                <div
                  key={item._id || index}
                  className="flex min-w-0 flex-1 items-start"
                >
                
                  <div className="relative min-w-0 flex-1">
                   
                    <label
                      className={`absolute left-0 top-0 z-10 flex h-[33px] w-[33px] cursor-pointer items-center justify-center border bg-white ${
                        isSelected ? "border-black" : "border-[#bbb]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleBundleItem(item._id)}
                        disabled={item.outOfStock}
                        className="h-[15px] w-[15px] cursor-pointer accent-black disabled:cursor-not-allowed"
                      />
                    </label>

                 
                    <div className="flex h-[250px] w-full items-center justify-center bg-[#f7f7f7]">
                      <Image
                        src={image}
                        alt={item.name || "Product"}
                        width={300}
                        height={250}
                        className="h-full w-full object-contain"
                      />
                    </div>

                    <div className="mt-[8px]">
                      <p className="line-clamp-2 min-h-[30px] text-[12px] font-medium leading-[1.25]">
                        {item.name}
                      </p>

                      {item.variant && (
                        <select
                          defaultValue={item.variant}
                          className="mt-[7px] h-[32px] min-w-[70px] border border-[#ddd] bg-white px-[7px] text-[11px]"
                        >
                          <option value={item.variant}>{item.variant}</option>
                        </select>
                      )}

                      <p className="mt-[7px] text-[12px]">
                        ₹{Number(item.price || 0).toFixed(2)}
                      </p>
                    </div>
                  </div>

                 
                  {index < frequentlyBoughtProducts.length - 1 && (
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

     
          <div className="flex w-[260px] shrink-0 flex-col items-center pt-[140px]">
            <p className="mb-[10px] border-b border-dotted border-[#777] text-[13px] text-[#333]">
              TOTAL: ₹{bundleTotal.toFixed(0)}
            </p>

            <button
              type="button"
              onClick={handleAddAllToCart}
              disabled={selectedBundleItems.length === 0}
              className="h-[42px] w-full bg-black text-[12px] font-semibold uppercase text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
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
            <div key={`${image}-${index}`} className="w-full overflow-hidden">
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
            <ChevronLeft size={25} strokeWidth={1.3} />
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
                  <Link
                    href={`/product/${item.slug}`}
                    className="group block min-w-0"
                  >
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
                          ? item.reviews.filter(
                              (review) => review.status === "approved",
                            ).length
                          : Number(item.reviews || 0)}{" "}
                        reviews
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
                  </Link>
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
            <ChevronRight size={25} strokeWidth={1.3} />
          </button>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[900px] border-t border-[#eee] pb-[35px] pt-[40px]">
        <div className="text-center">
          <h2 className="text-[36px] font-bold uppercase">Customer Reviews</h2>
          <div className="mt-[5px] flex items-center justify-center gap-[5px]">
            <span className="text-[64px] font-bold">
              {reviews.length
                ? (
                    reviews.reduce((sum, review) => sum + review.rating, 0) /
                    reviews.length
                  ).toFixed(1)
                : "0.0"}
            </span>
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={37}
                  fill="currentColor"
                  strokeWidth={1}
                />
              ))}
            </div>
          </div>
          <p className="mt-[4px] text-[16px] text-[#353535]">
            Based on {reviews.length} approved reviews
          </p>
        </div>

        <p className="bg-black p-2 mt-3 rounded-sm   text-[12px] w-fit mx-auto text-white">
          Write a Review!
        </p>

        <form
          onSubmit={submitReview}
          className="mx-auto mt-[25px] max-w-[600px]"
        >
          <div className="grid grid-cols-1 gap-[8px] sm:grid-cols-2">
            <input
              required
              type="text"
              value={reviewForm.name}
              onChange={(event) =>
                setReviewForm({ ...reviewForm, name: event.target.value })
              }
              placeholder="Your name"
              className="h-[35px] border border-[#7E7E7E] px-[10px] text-[13px] outline-none"
            />
            <input
              type="email"
              value={reviewForm.email}
              onChange={(event) =>
                setReviewForm({ ...reviewForm, email: event.target.value })
              }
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
                <Star
                  size={14}
                  fill={star <= reviewForm.rating ? "currentColor" : "none"}
                />
              </button>
            ))}
          </div>
          <textarea
            required
            value={reviewForm.text}
            onChange={(event) =>
              setReviewForm({ ...reviewForm, text: event.target.value })
            }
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
                <img
                  src={reviewPhotoPreview}
                  alt="Review preview"
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </div>
          <button
            disabled={submittingReview}
            className="mt-[8px] bg-black px-[18px] py-[7px]  text-[12px] text-white disabled:opacity-50"
          >
            {submittingReview ? "Submitting..." : "Submit review"}
          </button>
          <p className="mt-2 text-[9px] text-[#777]">
            Reviews are published after admin approval.
          </p>
        </form>
      </section>

      <section className="mx-auto w-full max-w-[1000px] pb-[80px] space-y-6">
        <div className="mb-[15px] text-right text-[8px] text-[#777]">
          {reviews.length} reviews
        </div>
        {visibleReviews.map((review) => (
          <div key={review._id} className="border-t border-[#e5e5e5] py-[20px]">
            <div className="grid grid-cols-[100px_1fr_90px] gap-[20px]">
              <div>
                <p className="text-[16px] capitalize font-bold">
                  {review.name}
                </p>
              </div>

              <div>
                <div className=" flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={20}
                      fill={star <= review.rating ? "currentColor" : "none"}
                      strokeWidth={1}
                    />
                  ))}
                </div>
                <p className="mt-[3px] text-[16px] text-[#999]">
                  {review.createdAt
                    ? new Date(review.createdAt).toLocaleDateString("en-GB")
                    : ""}
                </p>
                <p className="text-[16px] leading-[1.7] text-[#444]">
                  {review.text}
                </p>
              </div>

              {review.photo ? (
                <img
                  src={review.photo}
                  alt={`${review.name}'s review`}
                  className="h-[80px] w-[80px] object-cover"
                />
              ) : (
                <div className="flex h-[80px] w-[80px] items-center justify-center bg-[#f5f5f5] text-[8px] text-[#aaa]">
                  No photo
                </div>
              )}
            </div>
          </div>
        ))}
        <nav
          aria-label="Reviews pagination"
          className="mt-[28px] flex items-center justify-center gap-[15px] border-t border-[#e5e5e5] pt-[20px] text-[11px]"
        >
          <button
            type="button"
            onClick={() => setReviewPage((page) => Math.max(1, page - 1))}
            disabled={reviewPage === 1}
            className="px-1 text-black disabled:cursor-not-allowed disabled:text-[#bbb]"
            aria-label="Previous review page"
          >
            &lt;
          </button>
          {reviewPages.map((page, index) =>
            page === "ellipsis" ? (
              <span
                key={`${page}-${index}`}
                className="px-1 text-black"
                aria-hidden="true"
              >
                ...
              </span>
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
            ),
          )}
          <button
            type="button"
            onClick={() =>
              setReviewPage((page) => Math.min(reviewPageCount, page + 1))
            }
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
