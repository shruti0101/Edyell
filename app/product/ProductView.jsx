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
import {
  addItem,
  openCart,
  openStockEnquiry,
  toggleItem,
} from "@/lib/store";
import {
  getAvailableColors,
  getAvailablePacks,
  getColorOldPrice,
  getColorPrice,
  getPackPrice,
} from "@/lib/product-pricing";
import {
  getCartVariantId,
  getDefaultStockVariant,
  getVariantStock,
  isProductOutOfStock,
} from "@/lib/product-inventory";

const benefits = [
  {
    image: "/icons/Ellipse 1.png",
    title: "FREE SHIPPING",
    text: "Free Shipping on All Orders",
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

const getProductGalleryImages = (product) => {
  if (!product) return [];

  const variantImages =
    Array.isArray(product.packOptions) && product.packOptions.length > 0
      ? product.packOptions.flatMap((pack) => [
          pack.image,
          ...(Array.isArray(pack.colors)
            ? pack.colors.map((color) => color.image)
            : []),
        ])
      : (Array.isArray(product.colors) ? product.colors : []).map(
          (color) => color.image,
        );

  return [
    ...new Set(
      [
        product.mainImage,
        product.image,
        ...(Array.isArray(product.images) ? product.images : []),
        ...variantImages,
      ].filter(Boolean),
    ),
  ];
};

const normalizeIncludedItems = (items) => {
  if (!Array.isArray(items) || items.length === 0) return [];

  const html =
    items.length === 1
      ? String(items[0] || "")
      : `<ul>${items.map((item) => `<li>${item || ""}</li>`).join("")}</ul>`;
  const parsed = new DOMParser().parseFromString(
    `<div>${html}</div>`,
    "text/html",
  );
  const container = parsed.body.firstElementChild;
  if (!container) return items;

  const splitLines = (content) =>
    content
      .split(/<br\s*\/?>/i)
      .filter((line) => line.replace(/<[^>]*>/g, "").trim());

  const appendLineItems = (list, node) => {
    let lines = [];
    if (node.nodeType === Node.TEXT_NODE) {
      lines = node.textContent.split(/\r?\n/).filter((line) => line.trim());
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      lines =
        node.tagName === "P" || node.tagName === "DIV"
          ? splitLines(node.innerHTML)
          : [node.outerHTML];
    }

    lines.forEach((line) => {
      const listItem = parsed.createElement("li");
      listItem.innerHTML = line;
      list.append(listItem);
    });
  };

  const rootLists = Array.from(container.children).filter(
    (child) => child.tagName === "UL" || child.tagName === "OL",
  );

  if (rootLists.length === 0) {
    const list = parsed.createElement("ul");
    Array.from(container.childNodes).forEach((node) =>
      appendLineItems(list, node),
    );
    container.replaceChildren(list);
  } else {
    Array.from(container.childNodes).forEach((node) => {
      if (
        node.nodeType === Node.ELEMENT_NODE &&
        (node.tagName === "UL" || node.tagName === "OL")
      ) {
        return;
      }

      appendLineItems(rootLists[0], node);
    });
  }

  Array.from(container.querySelectorAll("ul, ol")).forEach((list) => {
    Array.from(list.children)
      .filter((child) => child.tagName === "LI")
      .forEach((listItem) => {
        const paragraphs = Array.from(listItem.children).filter(
          (child) => child.tagName === "P",
        );
        const lines =
          paragraphs.length > 0
            ? paragraphs.flatMap((paragraph) =>
                splitLines(paragraph.innerHTML),
              )
            : splitLines(listItem.innerHTML);
        if (lines.length < 2) return;

        const lineItems = lines.map((line) => {
          const nextItem = parsed.createElement("li");
          nextItem.innerHTML = line;
          return nextItem;
        });

        if (paragraphs.length > 0) {
          Array.from(listItem.children)
            .filter((child) => child.tagName !== "P")
            .forEach((child) =>
              lineItems[lineItems.length - 1]?.append(child.cloneNode(true)),
            );
        }

        if (lineItems.length > 0) {
          listItem.replaceWith(...lineItems);
        }
      });
  });

  return [container.innerHTML];
};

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
  const cart = useSelector((state) => state.cart);
  const [mainSwiper, setMainSwiper] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColorId, setSelectedColorId] = useState("");
  const [selectedPackName, setSelectedPackName] = useState("");
  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [quantity, setQuantity] = useState(1);
const [openAccordion, setOpenAccordion] = useState("information");
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);

        const res = await fetch("/api/products", {
          cache: "no-store",
        });

        const data = await res.json();

        const list = Array.isArray(data)
          ? data.filter((product) => product.active !== false)
          : [];
        setAllProducts(list);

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

        setProduct(
          item
            ? {
                ...item,
                whatsIncluded: normalizeIncludedItems(item.whatsIncluded),
              }
            : null,
        );
        setSelectedImage(0);
        const packName = getAvailablePacks(item)[0] || "";
        setSelectedPackName(packName);
        const colors = getAvailableColors(item, packName);
        setSelectedColorId(colors.length ? getColorKey(colors[0]) : "");
        const selectedPack = item?.packOptions?.find(
          (pack) => pack.name?.trim() === packName,
        );
        const initialImage = colors[0]?.image || selectedPack?.image;
        const initialImageIndex = getProductGalleryImages(item).indexOf(
          initialImage,
        );
        setSelectedImage(Math.max(initialImageIndex, 0));

        if (item) {
          const reviewsRes = await fetch(`/api/products/${item._id}/reviews`, {
            cache: "no-store",
          });
          const reviewsData = await reviewsRes.json();
          setReviews(Array.isArray(reviewsData) ? reviewsData : []);

          const getCategoryId = (category) =>
            typeof category === "object" && category !== null
              ? String(category._id || "")
              : String(category || "");
          const itemCategoryId = getCategoryId(item.category);
          const related = list
            .filter(
              (p) =>
                itemCategoryId &&
                String(p._id) !== String(item._id) &&
                getCategoryId(p.category) === itemCategoryId,
            )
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

        const list = data.filter((product) => product.active !== false);
        const item =
          list.find(
            (product) =>
              String(product.slug || "").toLowerCase() ===
              String(slug || "").toLowerCase(),
          ) ||
          list.find(
            (product) =>
              String(product._id || "").toLowerCase() ===
              String(slug || "").toLowerCase(),
          );

        if (!cancelled) {
          setAllProducts(list);
          setProduct(
            item
              ? {
                  ...item,
                  whatsIncluded: normalizeIncludedItems(item.whatsIncluded),
                }
              : null,
          );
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

  const productImages = useMemo(
    () => getProductGalleryImages(product),
    [product],
  );

  const showVariantImage = (image) => {
    const imageIndex = image ? productImages.indexOf(image) : -1;
    const nextIndex = imageIndex >= 0 ? imageIndex : 0;

    setSelectedImage(nextIndex);



+
   mainSwiper?.slideToLoop(nextIndex);
  };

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
              <div className="aspect-square w-full  " />

              {/* THUMBNAILS */}
              <div className="mt-[18px] flex gap-3 px-[28px]">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="h-[78px] w-[78px] shrink-0 " />
                ))}
              </div>
            </div>


            {/* RIGHT - PRODUCT DETAILS */}
            <div className="pt-[2px]">
              {/* PRODUCT NAME + WISHLIST */}
              <div className="flex items-start justify-between gap-4">
                <div className="h-[80px] w-[75%]  bg-white " />

                <div className="h-[42px] w-[42px] shrink-0 border border-[#eee] bg-white "/>
              </div>

              {/* SKU */}
              <div className="mt-[15px] h-[25px] w-[45%] rounded bg-white" />

              {/* PRICE */}
              <div className="mt-[15px] flex gap-3">
                <div className="h-[35px] w-[130px] rounded bg-white" />
                <div className="h-[28px] w-[90px] rounded bg-white" />
              </div>
















              {/* PACK */}
              <div className="mt-[15px] h-[25px] w-[25%] rounded bg-white" />
 
         
              {/* QUANTITY */}
              <div className="mt-[25px]">
                <div className="mb-[8px] h-[15px] w-[60px] rounded bg-white" />

                <div className="h-[38px] w-[115px] border border-[#eee] bg-white" />
              </div>



   





              {/* ADD TO CART */}
              <div className="mt-[20px] h-[54px] w-full rounded bg-white" />

              {/* ACCORDIONS */}
              <div className="mt-[25px] border-t border-[#eee]">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex h-[58px] items-center justify-between border-b border-[#eee]"
                  >
                    <div
                      className={`h-[20px] rounded bg-white ${
                        index === 0
                          ? "w-[110px]"
                          : index === 1
                            ? "w-[135px]"
                            : "w-[105px]"
                      }`}
                    />

                    <div className="h-[16px] w-[16px] rounded bg-white" />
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
                <div className="mb-[9px] h-[54px] w-[54px] rounded-full bg-white" />

                <div className="h-[20px] w-[150px] rounded bg-white" />

                <div className="mt-[8px] h-[16px] w-[120px] rounded bg-white" />
              </div>
            ))}
          </div>
        </section>

        {/* FREQUENTLY BOUGHT TOGETHER */}
        <section className="mx-auto mb-20 mt-20 w-full max-w-[1400px] px-[20px]">
          <div className="mb-[38px] text-center">
            <div className="mx-auto h-[24px] w-[260px] animate-pulse rounded bg-white" />

            <div className="mx-auto mt-[38px] h-[1px] w-[34px] bg-white" />
          </div>

          <div className="mt-20 flex w-full items-start gap-[25px] animate-pulse">
            {/* PRODUCTS */}
            <div className="flex min-w-0 flex-1 items-start gap-[40px]">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="min-w-0 flex-1">
                  <div className="h-[250px] w-full bg-[#f1f1f1]" />

                  <div className="mt-[12px] h-[30px] w-[90%] rounded bg-white" />

                  <div className="mt-[8px] h-[15px] w-[70px] rounded bg-white" />
                </div>
              ))}
            </div>

            {/* SUMMARY */}
            <div className="flex w-[260px] shrink-0 flex-col items-center pt-[140px]">
              <div className="mb-[10px] h-[18px] w-[120px] rounded bg-white" />

              <div className="h-[42px] w-full rounded bg-white" />
            </div>
          </div>
        </section>





        

        {/* DETAIL IMAGES */}
        <section className="mx-auto w-full max-w-[1460px]">
          <div className="my-10 flex justify-center">
            <div className="h-[42px] w-[350px] animate-pulse rounded bg-white" />
          </div>

          <div className="space-y-3 animate-pulse">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-[500px] w-full bg-white" />
            ))}
          </div>

        </section>

        {/* RELATED PRODUCTS */}

        <section className="mx-auto w-full max-w-[1180px] px-5 pb-[70px] pt-[55px]">
          <div className="mb-[65px] flex flex-col items-center">
            <div className="h-[24px] w-[180px] animate-pulse rounded bg-white" />

            <div className="mt-[34px] h-[1px] w-[34px] bg-white" />
          </div>

          <div className="grid animate-pulse grid-cols-2 gap-[12px] md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index}>
                {/* IMAGE */}
                <div className="h-[195px] w-full bg-white" />

                {/* NAME */}
                <div className="mt-[10px] h-[40px] w-[90%] rounded bg-white" />



                {/* PRICE */}
                <div className="mt-[10px] h-[20px] w-[90px] rounded bg-white" />
              </div>
            ))}
          </div>
        </section>

        {/* CUSTOMER REVIEWS */}
        <section className="mx-auto w-full max-w-[900px] border-t border-[#eee] pb-[35px] pt-[40px]">
          <div className="flex flex-col items-center animate-pulse">
            {/* TITLE */}
            <div className="h-[42px] w-[300px] rounded bg-white" />

            {/* RATING */}
            <div className="mt-[15px] h-[70px] w-[180px] rounded bg-white" />
    

            {/* REVIEW COUNT */}
            <div className="mt-[10px] h-[18px] w-[180px] rounded bg-white" />
          </div>

          {/* REVIEW FORM */}
          <div className="mx-auto mt-[30px] max-w-[600px] animate-pulse">
            <div className="grid grid-cols-1 gap-[8px] sm:grid-cols-2">
              <div className="h-[35px] bg-white" />
              <div className="h-[35px] bg-white" />
            </div>

            <div className="mt-[10px] h-[20px] w-[120px] rounded bg-white" />

            <div className="mt-[8px] h-[80px] w-full bg-white" />

            <div className="mt-[10px] h-[42px] w-full bg-white" />

            <div className="mt-[8px] h-[35px] w-[110px] bg-white" />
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
    10
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-white">
        <h1 className="text-[24px] font-bold text-black">Product not found</h1>
      </div>
    );
  }

  const availableColors = getAvailableColors(product, selectedPackName);
  const selectedPack = product.packOptions?.find(
    (pack) => pack.name?.trim() === selectedPackName,
  );
  const selectedColor =
    availableColors.find((color) => getColorKey(color) === selectedColorId) ||
    availableColors[0] ||
    null;
  const selectedPrice = getColorPrice(product, selectedColor, selectedPackName);
  const selectedStock = getVariantStock(product, {
    packName: selectedPackName,
    colorId: selectedColor?._id ? String(selectedColor._id) : "",
    colorName: selectedColor?.name || "",
    colorValue: selectedColor?.value || "",
  });
  const selectedVariantOutOfStock =
    isProductOutOfStock(product) ||
    (product.trackInventory !== false && selectedStock <= 0);
  const selectedVariantId = getCartVariantId(selectedPackName, selectedColor);
  const handleAddToCart = () => {
    const item = {
      id: product._id,
      slug: product.slug,
      name: product.name,
      price: selectedPrice,
      packName: selectedPackName,
      variantId: selectedVariantId,
      image:
        selectedColor?.image ||
        selectedPack?.image ||
        productImages[0] ||
        "/singleprod/1.png",
      ...(selectedColor
        ? {
            colorId: selectedColor._id ? String(selectedColor._id) : "",
            colorName: selectedColor.name,
            colorValue: selectedColor.value || "",
          }
        : {}),
      availableStock: selectedStock,
      trackInventory: product.trackInventory !== false,
    };
    const existingQuantity =
      cart.find(
        (cartItem) =>
          String(cartItem.id) === String(item.id) &&
          String(cartItem.variantId || "") === String(item.variantId || ""),
      )?.quantity || 0;
    const requestedQuantity = existingQuantity + quantity;

    if (
      item.trackInventory &&
      typeof selectedStock === "number" &&
      requestedQuantity > selectedStock
    ) {
      dispatch(openStockEnquiry({ item, requestedQuantity }));
      return;
    }

    dispatch(addItem({ item, quantity }));
    dispatch(openCart());
  };
  const selectedOldPrice = getColorOldPrice(
    product,
    selectedColor,
    selectedPackName,
  );
  const availablePacks = getAvailablePacks(product);
  const productDetailImages = product.detailImages || [];
  const visibleSpecifications = [
    ...(product.specificationGroups || [])
      .filter(
        (group) =>
          group.title && Array.isArray(group.values) && group.values.length,
      )
      .map((group) => ({
        key: group.id || group.title,
        label: group.title,
        value: group.values.join(", "),
      })),
    ...(product.specifications || []).map((spec, index) => ({
      key: `specification-${index}`,
      label: spec.label,
      value: spec.value,
    })),
  ].filter((spec) => spec.label || spec.value);

  const configuredBundleIds = Array.isArray(product.frequentlyBoughtProducts)
    ? product.frequentlyBoughtProducts.map((id) => String(id?._id || id))
    : [];
  const configuredBundleProducts = configuredBundleIds
    .map((id) => allProducts.find((item) => String(item._id) === id))
    .filter(
      (item) =>
        item &&
        String(item._id) !== String(product._id) &&
        item.active !== false,
    );
  const frequentlyBoughtProducts = configuredBundleIds.length
    ? configuredBundleProducts
    : relatedProducts.slice(0, 2);

  const handleAddFrequentlyBoughtToCart = (item) => {
    const { packName, color, availableStock } =
      getDefaultStockVariant(item);

    dispatch(
      addItem({
        item: {
          id: item._id,
          slug: item.slug,
          name: item.name,
          price: getColorPrice(item, color, packName),
          image:
            color?.image ||
            item.mainImage ||
            item.image ||
            item.images?.[0] ||
            "/singleprod/1.png",
          packName,
          variantId: getCartVariantId(packName, color),
          colorId: color?._id ? String(color._id) : "",
          colorName: color?.name || "",
          colorValue: color?.value || "",
          availableStock,
          trackInventory: item.trackInventory !== false,
        },
        quantity: 1,
      }),
    );
    dispatch(openCart());
  };

  return (
    <main className="w-full bg-white text-[#111]">
      <section className="mx-auto w-full max-w-[1280px] px-5 pb-[70px] pt-[45px] lg:px-0">
        <div className="grid grid-cols-1 gap-15 lg:grid-cols-[54%_46%]">
          <div className="min-w-0">
            <div className="group relative overflow-hidden ">
            <Swiper
  key={product._id || product.slug}
  modules={[Navigation, Thumbs, Autoplay]}
  onSwiper={setMainSwiper}
  initialSlide={selectedImage}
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
                    <div className="flex aspect-square w-full  items-center justify-center overflow-hidden ">
                      <Image
                        src={image}
                        alt={`${product.name} ${index + 1}`}
                        fill
                        priority={index === 0}
                        unoptimized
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
        onClick={() => thumbsSwiper?.slidePrev()}
        disabled={!thumbsSwiper || thumbsSwiper.isBeginning}
        className="absolute left-0 top-1/2 z-20 flex h-[30px] w-[20px] -translate-y-1/2 items-center justify-center rounded-full bg-white text-black shadow-sm transition-all duration-200 cursor-pointer "
        aria-label="Previous thumbnails"
      >
        <span className="text-[36px] font-light leading-none">
          ‹
        </span>
      </button>
    )}

    {/* Thumbnail Slider */}
    <Swiper
      modules={[Thumbs]}
      onSwiper={setThumbsSwiper}
      watchSlidesProgress
      slidesPerView="auto"
      spaceBetween={12}
      className="gallery-thumbs"
      loop={false}
      watchOverflow
      breakpoints={{
        320: {
          slidesPerView: 3,
          spaceBetween: 8,
        },
        480: {
          slidesPerView: 4,
          spaceBetween: 10,
        },
        768: {
          slidesPerView: 5,
          spaceBetween: 12,
        },
      }}
    >
      {productImages.map((image, index) => (
        <SwiperSlide
          key={`thumb-${image}-${index}`}
          className="!w-[78px] !h-auto"
        >
          <button
            type="button"
            onClick={() => {
              setSelectedImage(index);
              thumbsSwiper?.slideTo(index);
            }}
            aria-label={`View image ${index + 1}`}
            aria-pressed={selectedImage === index}
            className={`group relative flex h-[78px] w-[78px] items-center justify-center overflow-hidden border bg-white transition-all duration-300 ${
              selectedImage === index
                ? "border-[#DA291C] shadow-[0_5px_15px_rgba(218,41,28,0.15)]"
                : "border-[#e5e5e5] hover:border-[#999]"
            }`}
          >
            <Image
              src={image}
              alt={`${product.name} thumbnail ${index + 1}`}
              width={90}
              height={90}
              unoptimized
              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
            />

            {selectedImage === index && (
              <span className="absolute bottom-0 left-0 h-[3px] w-full bg-[#DA291C]" />
            )}
          </button>
        </SwiperSlide>
      ))}
    </Swiper>

    {/* Right Arrow */}
    {productImages.length > 5 && (
      <button
        type="button"
        onClick={() => thumbsSwiper?.slideNext()}
        disabled={
          !thumbsSwiper ||
          thumbsSwiper.isEnd
        }
        className="absolute right-0 top-1/2 z-20 flex h-[30px] w-[20px] -translate-y-1/2 items-center justify-center rounded-full bg-white text-black shadow-sm transition-all duration-200 cursor-pointer "
        aria-label="Next thumbnails"
      >
        <span className="text-[36px] font-light leading-none">
          ›
        </span>
      </button>
    )}

  </div>
)}



            {/* WISHLIST BUTTON - BELOW THUMBNAILS */}
            <div className="mt-[30px] flex justify-end ">
              <button
                type="button"
                onClick={() => dispatch(toggleItem(product._id))}
                aria-label={
                  isWishlisted ? "Remove from wishlist" : "Add to wishlist"
                }
                className={`flex h-[42px] w-[42px] items-center justify-center border transition ${
                  isWishlisted
                    ? "border-[#DA291C] text-[#DA291C]"
                    : "border-[#ccc] text-[#444] hover:border-black hover:text-black"
                }`}
              >
                <Heart
                  size={20}
                  fill={isWishlisted ? "currentColor" : "none"}
                />
              </button>
            </div>
          </div>

          <div className="pt-[2px]">
            <h2 className="text-[34px] font-semibold leading-[40px] capitalize">
              {product.name}
            </h2>
            {product.subtitle && (
              <p className="mb-4 mt-1 text-[16px] leading-6 text-[#878787]">
                {product.subtitle}
              </p>
            )}

            {/* <p className="text-[16px] mb-2 font-light leading-[40px] text-[#878787]">
              {" "}
              SKU | {product.sku}
            </p> */}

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

            

            <div className="mb-2 flex items-center gap-[12px]">
              <span className="text-[28px] font-semibold text-[#464646]">
                ₹{selectedPrice.toFixed(2)}
              </span>

              {selectedOldPrice > 0 && (
                <span className="text-[20px] text-[#464646] line-through">
                  ₹{selectedOldPrice.toFixed(2)}
                </span>
              )}
            </div>

            {/* pack */}

            {availablePacks.length > 0 && (
              <fieldset className="mt-2">
                <legend className="mb-[10px] text-[16px] font-medium">
                  Choose Pack
                </legend>
                <div className="flex flex-wrap gap-3">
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
                        onClick={() => {
                          const nextPack = product.packOptions?.find(
                            (option) => option.name?.trim() === packName,
                          );
                          const colors = getAvailableColors(product, packName);
                          const nextColor = colors[0];
                          setSelectedPackName(packName);
                          setSelectedColorId(
                            nextColor ? getColorKey(nextColor) : "",
                          );
                          showVariantImage(
                            nextColor?.image || nextPack?.image,
                          );
                        }}
                        className={`flex min-w-[60px] flex-col border px-4 py-[16px] text-left transition ${
                          isSelected
                            ? "border-black bg-black text-white"
                            : "border-[#ddd] hover:border-[#777]"
                        }`}
                      >
                        <span className="text-[16px]  font-medium">
                          {packName} Pack
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              
            )}
{/* 
            <p className="text-[#878787] text-[16px] leading-[28px] mt-[20px]">
              Accessory Available | {product.accessoryAvailable ? "Yes" : "No"}
            </p> */}

         {availableColors.length > 0 && (
  <fieldset className="mt-[20px] capitalize">
    <legend className="mb-[10px] text-[16px] font-medium capitalize">
      Color : {selectedColor?.name}
    </legend>

    <div className="flex flex-wrap gap-3">
      {availableColors.map((color) => {
        const isSelected = getColorKey(color) === selectedColorId;

        return (
          <button
            key={getColorKey(color)}
            type="button"
            aria-pressed={isSelected}
            onClick={() => {
              setSelectedColorId(getColorKey(color));
              showVariantImage(color.image || selectedPack?.image);
            }}
         className={`flex min-w-[60px] capitalize items-center justify-center border px-3 py-3 text-center transition ${
  isSelected
    ? "border-black bg-black text-white"
    : "border-[#ddd] hover:border-[#777]"
}`}
          >
            <span className="text-[16px] text-center font-medium">
              {color.name}
            </span>
          </button>
        );
      })}
    </div>
  </fieldset>
)}
 




  








            {/* QUANTITY */}

            {selectedVariantOutOfStock && (
              <p
                role="status"
                className="mt-[20px] text-sm font-semibold text-[#DA291C]"
              >
                Out of stock
              </p>
            )}
            {/* {product.trackInventory !== false &&
              !selectedVariantOutOfStock &&
              selectedStock > 0 && (
                <p className="mt-2 text-xs text-[#666]">
                  {selectedStock} in stock
                </p>
              )} */}















            <div className="mt-[20px]">
              <p className="mb-[8px] text-[12px] font-medium">Quantity</p>

              <div className="flex h-[38px] w-[115px] items-center border border-[#ccc]">
                <button
                  disabled={selectedVariantOutOfStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-full w-[35px] items-center justify-center disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus size={12} />
                </button>

                <span className="flex flex-1 justify-center text-[14px]">
                  {quantity}
                </span>

                <button
                  disabled={selectedVariantOutOfStock}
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
              disabled={selectedVariantOutOfStock}
              onClick={handleAddToCart}
              className="mt-[20px] flex h-[54px] w-full items-center justify-center gap-2 border border-black text-[20px] font-semibold uppercase text-[#464646] transition hover:border-white hover:bg-[#DA291C] hover:text-white disabled:cursor-not-allowed disabled:border-gray-300 disabled:bg-gray-100 disabled:text-gray-500"
            >
              <span>{selectedVariantOutOfStock ? "Out of stock" : "Add to cart"}</span>
              {!selectedVariantOutOfStock && (
                <>
                  <span className="text-[18px] leading-none">•</span>
                  <span>Subtotal ₹{(selectedPrice * quantity).toFixed(2)}</span>
                </>
              )}
            </button>





 {/* Payment Methods */}
            <div className="mt-[20px] flex items-start justify-start">
              <Image
                src="/payment.png"
                alt="Payment Methods"
                width={300}
                height={106}
                className="object-contain"
              />
            </div>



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
                    <div
                      className="product-rich-content text-[18px] font-normal leading-[26px] text-[#4E4E4E] [&_h2]:text-[24px] [&_h2]:font-semibold [&_h3]:text-[21px] [&_h3]:font-semibold [&_h4]:text-[19px] [&_h4]:font-semibold [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:underline [&_a]:text-[#DA291C]"
                      dangerouslySetInnerHTML={{
                        __html:
                          product.shortDescription ||
                          product.description ||
                          "<p>Premium motorcycle communication headset designed for clear sound, reliable connectivity and comfortable long rides.</p>",
                      }}
                    />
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
                      <div className="product-rich-content space-y-[8px] text-[18px] font-normal leading-[26px] text-[#4E4E4E] [&_a]:text-[#DA291C] [&_a]:underline [&_ol]:!list-decimal [&_ol]:pl-6 [&_ul]:!list-disc [&_ul]:pl-6">
                        {product.whatsIncluded.map((item, index) =>
                          /<(ul|ol)\b/i.test(item || "") ? (
                            <div
                              key={index}
                              dangerouslySetInnerHTML={{ __html: item || "" }}
                            />
                          ) : (
                            <ul key={index} className="list-disc pl-6">
                              <li
                                dangerouslySetInnerHTML={{
                                  __html: item || "",
                                }}
                              />
                            </ul>
                          ),
                        )}
                      </div>
                    ) : (
                      <p className="text-[13px] leading-[1.7] text-[#555]">
                        Product contents will be updated soon.
                      </p>
                    )}
                  </div>
                )}
              </div>


            
{/* 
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
                    {visibleSpecifications.length > 0 ? (
                      <div className="divide-y divide-[#eee]">
                        {visibleSpecifications.map((spec) => (
                          <div
                            key={spec.key}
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
              </div> */}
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

      {frequentlyBoughtProducts.length > 0 && (
        <section className="mx-auto mb-20 mt-20 w-full max-w-[1400px] px-5">
          <div className="mb-10 text-center">
            <h2 className="text-[20px] font-semibold uppercase tracking-[-0.01em] text-[#333]">
              Frequently bought together
            </h2>
            <div className="mx-auto mt-5 h-px w-[34px] bg-[#ddd]" />
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {frequentlyBoughtProducts.map((item) => {
              const itemVariant = getDefaultStockVariant(item);
              const image =
                itemVariant.color?.image ||
                item.mainImage ||
                item.image ||
                item.images?.[0] ||
                "/singleprod/1.png";
              const itemPackName = itemVariant.packName;
              const itemColor = itemVariant.color;
              const itemStock = itemVariant.availableStock;
              const itemOutOfStock =
                isProductOutOfStock(item) ||
                (item.trackInventory !== false && itemStock <= 0);
              const price = getColorPrice(item, itemColor, itemPackName);

              return (
                <article
                  key={item._id}
                  className="flex min-w-0 flex-col border border-[#eee] bg-white p-3 sm:p-4"
                >
                  <div className="flex aspect-square w-full items-center justify-center bg-[#f7f7f7]">
                    <Image
                      src={image}
                      alt={item.name || "Product"}
                      width={320}
                      height={320}
                      unoptimized
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="flex flex-1 flex-col pt-3">
                    <p className="line-clamp-2 min-h-[40px] text-sm font-medium leading-5 text-[#333]">
                      {item.name}
                    </p>
                  
                    <p className="mt-2 text-sm font-semibold text-[#333]">
                      ₹{Number(price || 0).toFixed(2)}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleAddFrequentlyBoughtToCart(item)}
                      disabled={itemOutOfStock}
                      className="mt-4 flex h-10 w-full items-center justify-center bg-black px-2 text-xs font-semibold uppercase text-white transition-colors hover:bg-[#DA291C] disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                      {itemOutOfStock ? "Out of stock" : "Add to cart"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <section className="mx-auto w-full max-w-[1460px]">
        <div className="my-10 text-center">
          <h2 className="w-300 mx-auto text-[26px] font-semibold">
            {product.name}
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
                unoptimized
                className="h-auto w-full"
              />
            </div>
          ))}
        </div>
      </section>

      {relatedProducts.length > 0 && (
      <section className="mx-auto w-full max-w-[1480px] px-5 pb-[70px] pt-[55px]">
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
                        unoptimized
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>

                    {/* PRODUCT NAME */}
                    <p className="mt-[10px] min-h-[40px] text-[20px] font-bold leading-normal text-[#000]">
                      {item.name}
                    </p>
                    {/* {item.subtitle && (
                      <p className="mt-1 text-[13px] leading-5 text-[#777]">
                        {item.subtitle}
                      </p>
                    )} */}

                    {/* RATING */}
                    {/* <div className="mt-[7px] flex items-center gap-[7px]">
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
                    </div> */}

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
      )}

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
            . Reviews are published after admin approval.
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
