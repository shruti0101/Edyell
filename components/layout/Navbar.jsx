"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Heart,
  Search,
  X,
  Menu,
  ChevronRight,
  UserRound,
  ShoppingBag,
} from "lucide-react";
import { useSelector } from "react-redux";

export default function Navbar() {
  const [navItems, setNavItems] = useState([]);
  const [navLinks, setNavLinks] = useState([]);
  const [products, setProducts] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeItem, setActiveItem] = useState("");
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileAccountOpen, setMobileAccountOpen] = useState(false);
  const [featuredCoupon, setFeaturedCoupon] = useState(null);

  const pathname = usePathname();

  const cartCount = useSelector((state) =>
    state.cart.reduce((total, item) => total + (Number(item.quantity) || 0), 0),
  );

  /* 
     FETCH CATEGORIES
   */


/*
  FETCH CATEGORIES - INSTANT CACHE + BACKGROUND UPDATE
*/

useEffect(() => {
  const CACHE_KEY = "edyell_nav_categories";

  const fetchCategories = async () => {
    try {
      // 1. Load cached categories immediately
      const cachedCategories = localStorage.getItem(CACHE_KEY);

      if (cachedCategories) {
        const cachedData = JSON.parse(cachedCategories);

        if (Array.isArray(cachedData) && cachedData.length > 0) {
          setNavItems(cachedData);
          
          if (cachedData[0]?._id) {
            setActiveItem(cachedData[0]._id);
          }
        }
      }

      // 2. Fetch latest categories in background
      const response = await fetch("/api/categories", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch categories");
      }

      const data = await response.json();

      if (!Array.isArray(data)) return;

      // 3. Update UI and cache
      setNavItems(data);

      localStorage.setItem(CACHE_KEY, JSON.stringify(data));

      if (data.length > 0) {
        setActiveItem(data[0]._id);
      }

    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  fetchCategories();
}, []);


  useEffect(() => {
    const fetchNavigationLinks = async () => {
      try {
        const response = await fetch("/api/navigation", {
          cache: "no-store",
        });
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch navigation links");
        }
        setNavLinks(
          Array.isArray(data.links)
            ? data.links.filter((link) => link.enabled)
            : [],
        );
      } catch (error) {
        console.error("Error fetching navigation links:", error);
      }
    };

    fetchNavigationLinks();
  }, []);

  /* 
     FETCH PRODUCTS
   */

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("/api/products", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        setProducts(
          Array.isArray(data)
            ? data.filter((product) => product.active !== false)
            : [],
        );
      } catch (error) {
        console.error("Error fetching products for search:", error);
      }
    };

    fetchProducts();
  }, []);

  /* 
     FETCH COUPON
   */

  useEffect(() => {
    fetch("/api/coupons", {
      cache: "no-store",
    })
      .then((response) => response.json())
      .then((data) => {
        const publicCoupons = Array.isArray(data.coupons)
          ? data.coupons.filter((coupon) => coupon.isPublic !== false)
          : [];
        setFeaturedCoupon(
          data.success ? publicCoupons[0] || null : null,
        );
      })
      .catch(() => setFeaturedCoupon(null));
  }, [pathname]);

  /* 
     LOCK BODY SCROLL WHEN MOBILE DRAWER IS OPEN
   */

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuOpen]);

  /* 
     CLOSE MOBILE MENU ON ROUTE CHANGE
   */

  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileAccountOpen(false);
  }, [pathname]);

  /* 
     SEARCH
   */

  const searchResults = searchQuery.trim()
    ? products
        .filter((product) =>
          `${product.name} ${product.shortDescription || ""} ${
            product.description || ""
          }`
            .toLowerCase()
            .includes(searchQuery.toLowerCase().trim()),
        )
        .slice(0, 5)
    : [];

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setMobileAccountOpen(false);
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setSearchQuery("");
  };

  return (
    <header className="w-full bg-white">
      {/* 
          OFFER BAR
       */}

      <div className="flex min-h-[40px] w-full items-center justify-center bg-[#DA291C] px-3 py-2 lg:h-[40px] lg:py-0">
        <p className="max-w-full text-center font-roboto text-[11px] font-normal leading-[1.4] text-white uppercase sm:text-[12px] lg:truncate lg:text-[14px] lg:leading-none">
          {featuredCoupon
            ? `${featuredCoupon.title} : ${
                featuredCoupon.discountType === "percent"
                  ? `${featuredCoupon.discountValue}% off`
                  : `₹${Number(featuredCoupon.discountValue).toFixed(0)} off`
              } - Use code "${featuredCoupon.code}" on Every Purchase`
            : "Shop EDYELL for the latest offers"}
        </p>
      </div>

      {/* 
          DESKTOP NAVBAR
          KEEPING DESKTOP DESIGN
       */}

      <nav className="hidden h-[80px] w-full border-b border-[#eeeeee] bg-white md:block">
        <div className="mx-auto flex h-full w-full max-w-[1555px] items-center justify-center gap-[30px] px-[20px]">
          {/* Logo */}

          <Link href="/">
            <div className="flex h-full w-[355px] shrink-0 items-center gap-2">
              <Image
                src="/navbar/logo.png"
                alt="EDYELL"
                width={52}
                height={53}
                priority
              />

              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="229.2049"
                height="32.64"
                viewBox="0 0 230 33"
                fill="none"
              >
                <path
                  d="M0 0H34.1914V6.92825H8.57276V13.2791H32.6297V19.4942H8.57276V25.913H34.1914V32.7394H0V0Z"
                  fill="black"
                />
                <path
                  d="M46.2197 7.47164V25.3017H65.0931C68.881 25.3017 69.6453 22.7885 69.6453 19.5621V14.6716C69.6453 13.1093 69.612 11.8867 69.5124 11.0377C69.2798 8.62635 67.3526 7.43768 65.1263 7.43768H46.2529L46.2197 7.47164ZM37.6802 0H67.7845C73.832 0 78.8826 3.6679 78.8826 10.2565V21.0564C78.8826 28.7319 75.5266 32.7394 67.9507 32.7394H37.6802V0Z"
                  fill="black"
                />
                <path
                  d="M79.3813 0H90.0807L101.544 14.1961L112.709 0H123.375L105.664 21.7017V32.7394H97.0585V21.7017L79.3813 0Z"
                  fill="black"
                />
                <path
                  d="M126.199 0H160.39V6.92825H134.771V13.2791H158.828V19.4942H134.771V25.913H160.39V32.7394H126.199V0Z"
                  fill="black"
                />
                <path
                  d="M164.079 0H172.784V25.3017H194.715V32.6375H164.079V0Z"
                  fill="black"
                />
                <path
                  d="M198.569 0H207.275V25.3017H229.205V32.6375H198.569V0Z"
                  fill="black"
                />
              </svg>
            </div>
          </Link>

          {/* Dynamic Navigation Links */}

          <div className="flex h-full flex-1 items-center justify-between">
            {navItems.map((category) => {
              const isActive =
                pathname === `/category/${category.slug || category._id}`;

              return (
                <Link
                  key={category._id}
                  href={`/category/${category.slug || category._id}`}
                  className={`
                    relative
                    flex
                    h-full
                    items-center
                    whitespace-nowrap
                    font-roboto
                    text-[16px]
                    font-medium
                    after:content-['']
                    after:absolute
                    after:left-0
                    after:bottom-3
                    after:h-[3px]
                    after:w-full
                    after:bg-[#DA291C]
                    ${
                      isActive
                        ? "text-[#DA291C] after:block"
                        : "text-black hover:text-[#DA291C] after:hidden hover:after:block"
                    }
                  `}
                >
                  {category.name}
                </Link>
              );
            })}
            {navLinks.map((item, index) => {
              const isActive = pathname === item.href;

              return (
                <Link
                  key={`${item.href}-${index}`}
                  href={item.href}
                  className={`
                relative
                flex
                h-full
                items-center
                whitespace-nowrap
                font-roboto
                text-[16px]
                font-medium
                after:content-['']
                after:absolute
                after:left-0
                after:bottom-3
                after:h-[3px]
                after:w-full
                after:bg-[#DA291C]
                ${
                  isActive
                    ? "text-[#DA291C] after:block"
                    : "text-black hover:text-[#DA291C] after:hidden hover:after:block"
                }
              `}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Desktop Actions */}

          <div className="flex h-full w-[260px] shrink-0 items-center justify-end gap-[32px]">
            {/* Search */}

            <div className="relative z-30 flex h-full items-center">
              <button
                type="button"
                aria-label="Search"
                aria-expanded={searchOpen}
                onClick={() => setSearchOpen((open) => !open)}
                className="flex h-10 w-10 cursor-pointer items-center justify-center text-black transition-colors hover:text-[#DA291C]"
              >
                <Search size={21} strokeWidth={2} />
              </button>

              {searchOpen && (
                <div
                  id="navbar-search-panel"
                  onKeyDown={(event) => {
                    if (event.key === "Escape") closeSearch();
                  }}
                  className="absolute right-[-120px] top-[80px] w-[520px] border border-black/10 bg-white shadow-[0_18px_48px_rgba(0,0,0,0.16)]"
                >
                  <div className="flex h-[58px] items-center border-b border-black/10 bg-[#fafafa] transition-colors focus-within:border-[#DA291C] focus-within:bg-white">
                    <Search
                      size={20}
                      strokeWidth={1.8}
                      className="ml-3 shrink-0 text-black/50"
                    />

                    <input
                      autoFocus
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search products"
                      aria-label="Search products"
                      className="h-full min-w-0 flex-1 bg-transparent px-4 font-roboto text-[15px] text-black outline-none placeholder:text-black/40"
                    />

                    <button
                      type="button"
                      aria-label={searchQuery ? "Clear search" : "Close search"}
                      onClick={() => {
                        if (searchQuery) {
                          setSearchQuery("");
                        } else {
                          closeSearch();
                        }
                      }}
                      className="mr-2 flex h-9 w-9 items-center justify-center text-black/50 transition-colors hover:text-[#DA291C]"
                    >
                      <X size={18} strokeWidth={1.8} />
                    </button>
                  </div>

                  {searchQuery && (
                    <div className="max-h-[min(60vh,400px)] overflow-y-auto bg-white">
                      {searchResults.length ? (
                        searchResults.map((product) => (
                          <Link
                            key={product._id}
                            href={`/product/${product.slug || product._id}`}
                            onClick={closeSearch}
                            className="flex items-center gap-4 border-b border-black/5 px-3 py-4 transition-colors hover:bg-[#f7f7f5]"
                          >
                            <div className="relative h-[55px] w-[55px] shrink-0 bg-[#f7f7f7]">
                              <Image
                                src={
                                  product.mainImage ||
                                  product.images?.[0] ||
                                  "/navbar/logo.png"
                                }
                                alt=""
                                fill
                                sizes="55px"
                                className="object-contain p-1"
                              />
                            </div>

                            <span className="line-clamp-2 text-[14px] font-medium text-black">
                              {product.name}
                            </span>
                          </Link>
                        ))
                      ) : (
                        <p className="px-3 py-5 text-[14px] text-black/55">
                          No products found.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Account */}

            <div
              className="relative flex h-full items-center"
              onMouseEnter={() => setAccountOpen(true)}
              onMouseLeave={() => setAccountOpen(false)}
            >
              <button
                type="button"
                aria-label="Account"
                aria-expanded={accountOpen}
                onClick={() => setAccountOpen((open) => !open)}
                className="flex h-[30px] w-[30px] items-center justify-center text-black"
              >
                <div className="flex flex-col items-center justify-center gap-[2px]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="10"
                    height="10"
                    viewBox="0 0 10 10"
                    fill="none"
                  >
                    <circle
                      cx="5"
                      cy="5"
                      r="4"
                      stroke="black"
                      strokeWidth="2"
                    />
                  </svg>

                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="9"
                    viewBox="0 0 20 9"
                    fill="none"
                  >
                    <path
                      d="M19 8V5C19 2.79086 17.2091 1 15 1H5C2.79086 1 1 2.79086 1 5V8"
                      stroke="black"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </button>

              {accountOpen && (
                <div
                  role="menu"
                  className="absolute -right-20 top-[60px] z-[999] w-[170px] overflow-hidden border border-[#eeeeee] bg-white shadow-[0_8px_25px_rgba(0,0,0,0.12)]"
                >
                  <Link
                    href="/account"
                    role="menuitem"
                    onClick={() => setAccountOpen(false)}
                    className="block px-5 py-3 font-roboto text-[15px] font-medium text-black transition hover:bg-[#f7f7f7] hover:text-[#DA291C]"
                  >
                    My Account
                  </Link>

                  <Link
                    href="/login"
                    role="menuitem"
                    onClick={() => setAccountOpen(false)}
                    className="block border-t border-[#eeeeee] px-5 py-3 font-roboto text-[15px] font-medium text-black transition hover:bg-[#f7f7f7] hover:text-[#DA291C]"
                  >
                    Login
                  </Link>

                  <Link
                    href="/register"
                    role="menuitem"
                    onClick={() => setAccountOpen(false)}
                    className="block border-t border-[#eeeeee] px-5 py-3 font-roboto text-[15px] font-medium text-black transition hover:bg-[#f7f7f7] hover:text-[#DA291C]"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>

            {/* Wishlist */}

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="flex items-center justify-center text-black transition"
            >
              <Heart size={24} strokeWidth={1.8} />
            </Link>

            {/* Cart */}

            <Link
              href="/cart"
              aria-label="Cart"
              className="relative flex h-[28px] w-[56px] items-center justify-center bg-[#DA291C] text-white"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="22"
                height="18"
                viewBox="0 0 22 18"
                fill="none"
              >
                <path
                  d="M21.617 0H18.6312C18.4201 0 18.1967 0.168506 18.1328 0.369708L14.3516 12.2984C14.2877 12.5022 14.0618 12.6682 13.8531 12.6682H3.42277C3.21161 12.6682 3.03973 12.8442 3.03973 13.0605V13.5333C3.03973 13.7496 3.21161 13.9257 3.42277 13.9257H14.7395C14.9507 13.9257 15.1741 13.7572 15.2379 13.556L19.0217 1.6247C19.0855 1.42099 19.3114 1.25499 19.5201 1.25499H21.617C21.8281 1.25499 22 1.07894 22 0.862652V0.389828C22 0.176051 21.8281 0 21.617 0ZM5.45826 14.3985C4.48594 14.3985 3.70022 15.2058 3.70022 16.1992C3.70022 17.1952 4.48839 18 5.45826 18C6.42812 18 7.21629 17.1927 7.21629 16.1992C7.21629 15.2058 6.43058 14.3985 5.45826 14.3985ZM12.8096 14.3985C11.8373 14.3985 11.0516 15.2058 11.0516 16.1992C11.0516 17.1952 11.8397 18 12.8096 18C13.7819 18 14.5676 17.1927 14.5676 16.1992ZM15.2723 4.0693C15.2723 4.28559 15.1004 4.46165 14.8893 4.46165H0.383036C0.171875 4.46165 0 4.28559 0 3.59648V3.59648C0 3.38019 0.171875 3.20414 0.383036 3.20414H14.8917C15.1029 3.20414 15.2748 3.38019 15.2748 3.59648L15.2723 4.0693ZM14.6094 6.27749C14.6094 6.49378 14.4375 6.66983 14.2263 6.66983H1.16875C0.957589 6.66983 0.785714 6.49378 0.785714 6.27749V5.80467C0.785714 5.58838 0.957589 5.41232 1.16875 5.41232H14.2288C14.44 5.41232 14.6118 5.58838 14.6094 6.27749ZM13.858 8.65419C13.858 8.87048 13.6862 9.04653 13.475 9.04653H2.00848C1.79732 9.04653 1.62545 8.87048 1.62545 8.65419V8.18136C1.62545 7.96507 1.79732 7.78902 2.00848 7.78902H13.475C13.6862 7.78902 13.858 7.96507 13.858 8.65419ZM13.2 10.8775C13.2 11.0938 13.0281 11.2698 12.817 11.2698H2.64196C2.4308 11.2698 2.25893 11.0938 2.25893 10.8775V10.4046C2.25893 10.1883 2.4308 10.0123 2.64196 10.0123H12.817C13.0281 10.0123 13.2 10.1883 13.2 10.8775ZM12.817 11.2698C13.0281 11.2698 13.2 11.0938 13.2 10.8775"
                  fill="white"
                />
              </svg>

              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-[10px] font-bold leading-none text-white animate-pulse">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      {/* 
          MOBILE NAVBAR
       */}

      <nav className="relative z-[100] flex h-[68px] w-full items-center border-b border-[#eeeeee] bg-white md:hidden">
        <div className="flex h-full w-full items-center justify-between px-4">
          {/* 
        MOBILE LOGO
     */}

          <Link href="/" className="flex min-w-0 shrink items-center gap-[6px]">
            {/* Logo Icon */}

            <Image
              src="/navbar/logo.png"
              alt="EDYELL"
              width={39}
              height={40}
              priority
              className="h-[38px] w-auto shrink-0 object-contain"
            />

            {/* EDYELL SVG */}

            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="229.2049"
              height="32.64"
              viewBox="0 0 230 33"
              fill="none"
              className="h-auto w-[clamp(125px,38vw,180px)]"
            >
              <path
                d="M0 0H34.1914V6.92825H8.57276V13.2791H32.6297V19.4942H8.57276V25.913H34.1914V32.7394H0V0Z"
                fill="black"
              />

              <path
                d="M46.2197 7.47164V25.3017H65.0931C68.881 25.3017 69.6453 22.7885 69.6453 19.5621V14.6716C69.6453 13.1093 69.612 11.8867 69.5124 11.0377C69.2798 8.62635 67.3526 7.43768 65.1263 7.43768H46.2529L46.2197 7.47164ZM37.6802 0H67.7845C73.832 0 78.8826 3.6679 78.8826 10.2565V21.0564C78.8826 28.7319 75.5266 32.7394 67.9507 32.7394H37.6802V0Z"
                fill="black"
              />

              <path
                d="M79.3813 0H90.0807L101.544 14.1961L112.709 0H123.375L105.664 21.7017V32.7394H97.0585V21.7017L79.3813 0Z"
                fill="black"
              />

              <path
                d="M126.199 0H160.39V6.92825H134.771V13.2791H158.828V19.4942H134.771V25.913H160.39V32.7394H126.199V0Z"
                fill="black"
              />

              <path
                d="M164.079 0H172.784V25.3017H194.715V32.6375H164.079V0Z"
                fill="black"
              />

              <path
                d="M198.569 0H207.275V25.3017H229.205V32.6375H198.569V0Z"
                fill="black"
              />
            </svg>
          </Link>

          {/* 
        MOBILE ACTIONS
        Search → Cart → Hamburger
     */}

          <div className="ml-3 flex shrink-0 items-center gap-0">
            {/* Search */}

            <button
              type="button"
              aria-label="Search"
              onClick={() => setSearchOpen(true)}
              className="flex h-11 w-10 items-center justify-center text-black"
            >
              <Search size={21} strokeWidth={1.8} />
            </button>

            {/* Cart */}

            <Link
              href="/cart"
              aria-label="Cart"
              className="relative flex h-11 w-10 items-center justify-center text-black"
            >
              <ShoppingBag size={22} strokeWidth={1.8} />

              {cartCount > 0 && (
                <span className="absolute right-0.5 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#DA291C] px-1 text-[9px] font-bold leading-none text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {/* Hamburger */}

            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-11 w-10 items-center justify-center text-black"
            >
              <Menu size={25} strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </nav>

      {/* ==================================================
          MOBILE DRAWER
      ================================================== */}

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[9999] md:hidden">
          {/* Backdrop */}

          <button
            type="button"
            aria-label="Close menu"
            onClick={closeMobileMenu}
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
          />

          {/* Drawer */}

          <aside className="absolute left-0 top-0 flex h-[100dvh] w-[min(88vw,390px)] flex-col bg-white shadow-[12px_0_40px_rgba(0,0,0,0.18)]">
            {/* Drawer Header */}

            <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-[#eeeeee] px-5">
              {/* Logo */}
              <Link
                href="/"
                onClick={closeMobileMenu}
                className="flex min-w-0 items-center gap-2"
              >
                <Image
                  src="/navbar/logo.png"
                  alt="EDYELL"
                  width={43}
                  height={44}
                  priority
                  className="h-[43px] w-auto shrink-0 object-contain"
                />

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="229.2049"
                  height="32.64"
                  viewBox="0 0 230 33"
                  fill="none"
                  className="h-auto w-[clamp(125px,38vw,180px)]"
                >
                  <path
                    d="M0 0H34.1914V6.92825H8.57276V13.2791H32.6297V19.4942H8.57276V25.913H34.1914V32.7394H0V0Z"
                    fill="black"
                  />
                  <path
                    d="M46.2197 7.47164V25.3017H65.0931C68.881 25.3017 69.6453 22.7885 69.6453 19.5621V14.6716C69.6453 13.1093 69.612 11.8867 69.5124 11.0377C69.2798 8.62635 67.3526 7.43768 65.1263 7.43768H46.2529L46.2197 7.47164ZM37.6802 0H67.7845C73.832 0 78.8826 3.6679 78.8826 10.2565V21.0564C78.8826 28.7319 75.5266 32.7394 67.9507 32.7394H37.6802V0Z"
                    fill="black"
                  />
                  <path
                    d="M79.3813 0H90.0807L101.544 14.1961L112.709 0H123.375L105.664 21.7017V32.7394H97.0585V21.7017L79.3813 0Z"
                    fill="black"
                  />
                  <path
                    d="M126.199 0H160.39V6.92825H134.771V13.2791H158.828V19.4942H134.771V25.913H160.39V32.7394H126.199V0Z"
                    fill="black"
                  />
                  <path
                    d="M164.079 0H172.784V25.3017H194.715V32.6375H164.079V0Z"
                    fill="black"
                  />
                  <path
                    d="M198.569 0H207.275V25.3017H229.205V32.6375H198.569V0Z"
                    fill="black"
                  />
                </svg>
              </Link>

              {/* Close button */}
              <button
                type="button"
                aria-label="Close menu"
                onClick={closeMobileMenu}
                className="ml-3 flex h-10 w-10 shrink-0 items-center justify-center text-black transition hover:text-[#DA291C]"
              >
                <X size={25} strokeWidth={1.7} />
              </button>
            </div>

            {/* Drawer Search */}

            <div className="shrink-0 px-5 pb-5 pt-5">
              <button
                type="button"
                onClick={() => {
                  closeMobileMenu();
                  setSearchOpen(true);
                }}
                className="flex h-[48px] w-full items-center border border-[#dddddd] bg-[#fafafa] px-4 text-left transition hover:border-[#DA291C]"
              >
                <Search
                  size={19}
                  strokeWidth={1.7}
                  className="mr-3 text-black/60"
                />

                <span className="font-roboto text-[14px] text-black/50">
                  Search products
                </span>
              </button>
            </div>

            {/* Drawer Navigation */}

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <div className="px-5">
                <p className="mb-2 font-roboto text-[11px] font-semibold uppercase tracking-[2px] text-black/40">
                  Shop
                </p>

                <div className="border-t border-[#eeeeee]">
                  {navItems.map((category) => {
                    const isActive =
                      pathname === `/category/${category.slug || category._id}`;

                    return (
                      <Link
                        key={category._id}
                        href={`/category/${category.slug || category._id}`}
                        onClick={closeMobileMenu}
                        className={`group flex min-h-[57px] items-center justify-between border-b border-[#eeeeee] font-roboto text-[16px] transition ${
                          isActive
                            ? "font-semibold text-[#DA291C]"
                            : "font-medium text-black"
                        }`}
                      >
                        <span>{category.name}</span>

                        <ChevronRight
                          size={17}
                          strokeWidth={1.6}
                          className={`transition-transform ${
                            isActive
                              ? "text-[#DA291C]"
                              : "text-black/30 group-hover:translate-x-1"
                          }`}
                        />
                      </Link>
                    );
                  })}
                  {navLinks.map((item, index) => {
                    const isActive = pathname === item.href;

                    return (
                      <Link
                        key={`${item.href}-${index}`}
                        href={item.href}
                        onClick={closeMobileMenu}
                        className={`group flex min-h-[57px] items-center justify-between border-b border-[#eeeeee] font-roboto text-[16px] transition ${
                          isActive
                            ? "font-semibold text-[#DA291C]"
                            : "font-medium text-black"
                        }`}
                      >
                        <span>{item.label}</span>

                        <ChevronRight
                          size={17}
                          strokeWidth={1.6}
                          className={`transition-transform ${
                            isActive
                              ? "text-[#DA291C]"
                              : "text-black/30 group-hover:translate-x-1"
                          }`}
                        />
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Account */}

              <div className="mt-7 px-5 pb-5">
                <p className="mb-2 font-roboto text-[11px] font-semibold uppercase tracking-[2px] text-black/40">
                  Account
                </p>

                <div className="overflow-hidden border border-[#eeeeee]">
                  <button
                    type="button"
                    onClick={() => setMobileAccountOpen((open) => !open)}
                    className="flex min-h-[57px] w-full items-center justify-between px-4 font-roboto text-[16px] font-medium text-black"
                  >
                    <span className="flex items-center gap-3">
                      <UserRound size={19} strokeWidth={1.7} />
                      My Account
                    </span>

                    <ChevronRight
                      size={17}
                      strokeWidth={1.6}
                      className={`transition-transform ${
                        mobileAccountOpen ? "rotate-90" : ""
                      }`}
                    />
                  </button>

                  {mobileAccountOpen && (
                    <div className="border-t border-[#eeeeee] bg-[#fafafa]">
                      <Link
                        href="/account"
                        onClick={closeMobileMenu}
                        className="block border-b border-[#eeeeee] px-4 py-3.5 font-roboto text-[14px] text-black"
                      >
                        My Account
                      </Link>

                      <Link
                        href="/login"
                        onClick={closeMobileMenu}
                        className="block border-b border-[#eeeeee] px-4 py-3.5 font-roboto text-[14px] text-black"
                      >
                        Login
                      </Link>

                      <Link
                        href="/register"
                        onClick={closeMobileMenu}
                        className="block px-4 py-3.5 font-roboto text-[14px] text-black"
                      >
                        Register
                      </Link>
                    </div>
                  )}
                </div>

                {/* Wishlist */}

                <Link
                  href="/wishlist"
                  onClick={closeMobileMenu}
                  className="mt-3 flex min-h-[57px] items-center justify-between border border-[#eeeeee] px-4 font-roboto text-[16px] font-medium text-black transition hover:border-[#DA291C] hover:text-[#DA291C]"
                >
                  <span className="flex items-center gap-3">
                    <Heart size={19} strokeWidth={1.7} />
                    Wishlist
                  </span>

                  <ChevronRight
                    size={17}
                    strokeWidth={1.6}
                    className="text-black/30"
                  />
                </Link>

                {/* Cart */}

                <Link
                  href="/cart"
                  onClick={closeMobileMenu}
                  className="mt-3 flex min-h-[57px] items-center justify-between bg-[#DA291C] px-4 font-roboto text-[16px] font-medium text-white"
                >
                  <span className="flex items-center gap-3">
                    <ShoppingBag size={19} strokeWidth={1.7} />
                    Cart
                  </span>

                  <span className="flex items-center gap-2">
                    {cartCount > 0 && (
                      <span className="text-[13px]">
                        {cartCount > 99 ? "99+" : cartCount} items
                      </span>
                    )}

                    <ChevronRight size={17} strokeWidth={1.6} />
                  </span>
                </Link>
              </div>
            </div>

            {/* Drawer Footer */}

            <div className="shrink-0 border-t border-[#eeeeee] px-5 py-4">
              <p className="font-roboto text-[11px] uppercase tracking-[1.5px] text-black/40">
                EDYELL
              </p>

              <p className="mt-1 font-roboto text-[12px] text-black/50">
                Discover something you love.
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* ==================================================
          MOBILE SEARCH OVERLAY
      ================================================== */}

      {searchOpen && (
        <div className="fixed inset-0 z-[10000] bg-white md:hidden">
          {/* Search Header */}

          <div className="flex h-[68px] items-center border-b border-[#eeeeee] px-4">
            <button
              type="button"
              aria-label="Close search"
              onClick={closeSearch}
              className="mr-2 flex h-11 w-11 items-center justify-center text-black"
            >
              <X size={23} strokeWidth={1.8} />
            </button>

            <div className="flex h-[46px] flex-1 items-center border border-black/15 bg-[#fafafa] transition focus-within:border-[#DA291C] focus-within:bg-white">
              <Search
                size={19}
                strokeWidth={1.8}
                className="ml-3 shrink-0 text-black/50"
              />

              <input
                autoFocus
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search products"
                aria-label="Search products"
                className="h-full min-w-0 flex-1 bg-transparent px-3 font-roboto text-[15px] text-black outline-none placeholder:text-black/40"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="mr-1 flex h-9 w-9 items-center justify-center text-black/50"
                >
                  <X size={17} strokeWidth={1.8} />
                </button>
              )}
            </div>
          </div>

          {/* Search Results */}

          <div className="h-[calc(100dvh-68px)] overflow-y-auto">
            {!searchQuery.trim() ? (
              <div className="px-5 py-8">
                <p className="font-roboto text-[11px] font-semibold uppercase tracking-[2px] text-black/40">
                  Search
                </p>

                <p className="mt-2 font-roboto text-[14px] leading-6 text-black/50">
                  Search for products, categories and more.
                </p>
              </div>
            ) : searchResults.length ? (
              <div>
                {searchResults.map((product) => (
                  <Link
                    key={product._id}
                    href={`/product/${product.slug || product._id}`}
                    onClick={closeSearch}
                    className="flex items-center gap-4 border-b border-black/5 px-4 py-4"
                  >
                    <div className="relative h-[64px] w-[64px] shrink-0 bg-[#f7f7f7]">
                      <Image
                        src={
                          product.mainImage ||
                          product.images?.[0] ||
                          "/navbar/logo.png"
                        }
                        alt=""
                        fill
                        sizes="64px"
                        className="object-contain p-1"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 font-roboto text-[14px] font-medium text-black">
                        {product.name}
                      </p>

                      {product.shortDescription && (
                        <p className="mt-1 line-clamp-1 font-roboto text-[12px] text-black/45">
                          {product.shortDescription}
                        </p>
                      )}
                    </div>

                    <ChevronRight
                      size={17}
                      strokeWidth={1.5}
                      className="shrink-0 text-black/30"
                    />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="px-5 py-12 text-center">
                <Search
                  size={30}
                  strokeWidth={1.3}
                  className="mx-auto text-black/20"
                />

                <p className="mt-4 font-roboto text-[15px] font-medium text-black">
                  No products found
                </p>

                <p className="mt-1 font-roboto text-[13px] text-black/45">
                  Try searching with a different keyword.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

// "use client";

// import Link from "next/link";
// import { useEffect, useState } from "react";
// import Image from "next/image";
// import { usePathname } from "next/navigation";
// import { Heart, Search, ShoppingBag, X } from "lucide-react";
// import { useSelector } from "react-redux";

// export default function Navbar() {
//   const [navItems, setNavItems] = useState([]);
//   const [products, setProducts] = useState([]);
//   const [searchOpen, setSearchOpen] = useState(false);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [activeItem, setActiveItem] = useState("");
//   const pathname = usePathname();
//   const cartCount = useSelector((state) =>
//     state.cart.reduce((total, item) => total + (Number(item.quantity) || 0), 0),
//   );

//   // Fetch categories from admin panel
//   useEffect(() => {
//     const fetchCategories = async () => {
//       try {
//         const response = await fetch("/api/categories", {
//           cache: "no-store",
//         });

//         if (!response.ok) {
//           throw new Error("Failed to fetch categories");
//         }

//         const data = await response.json();
//         setNavItems(data);

//         // Set first category as active
//         if (data.length > 0) {
//           setActiveItem(data[0]._id);
//         }
//       } catch (error) {
//         console.error("Error fetching categories:", error);
//       }
//     };

//     fetchCategories();
//   }, []);

//   useEffect(() => {
//     const fetchProducts = async () => {
//       try {
//         const response = await fetch("/api/products", { cache: "no-store" });
//         if (!response.ok) throw new Error("Failed to fetch products");
//         const data = await response.json();
//         setProducts(
//           Array.isArray(data)
//             ? data.filter((product) => product.active !== false)
//             : [],
//         );
//       } catch (error) {
//         console.error("Error fetching products for search:", error);
//       }
//     };

//     fetchProducts();
//   }, []);

//   const searchResults = searchQuery.trim()
//     ? products
//         .filter((product) =>
//           `${product.name} ${product.shortDescription || ""} ${product.description || ""}`
//             .toLowerCase()
//             .includes(searchQuery.toLowerCase().trim()),
//         )
//         .slice(0, 5)
//     : [];

//   return (
//     <header className="w-full bg-white ">
//       {/* Offer Bar */}
//       <div className="flex h-[40px] w-full items-center justify-center bg-[#DA291C]">
//         <p className="font-roboto text-center text-[14px] font-normal leading-none text-white">
//           Welcome Offer - Rs.100/- Off On Every Purchase !! Use Coupon "Welcome"
//         </p>
//       </div>

//       {/* Main Navbar */}
//       <nav className="h-[80px] w-full border-b border-[#eeeeee] bg-white">
//         <div className="mx-auto flex h-full w-full max-w-[1555px] items-center justify-center gap-[30px] px-[20px]">
//           {/* Logo */}
//           <Link href="/">
//             <div className="flex h-full w-[355px] shrink-0 items-center gap-2">
//               <Image
//                 src="/navbar/logo.png"
//                 alt="EDYELL"
//                 width={52}
//                 height={53}
//                 priority
//               />

//               <svg
//                 xmlns="http://www.w3.org/2000/svg"
//                 width="229.2049"
//                 height="32.64"
//                 viewBox="0 0 230 33"
//                 fill="none"
//               >
//                 <path
//                   d="M0 0H34.1914V6.92825H8.57276V13.2791H32.6297V19.4942H8.57276V25.913H34.1914V32.7394H0V0Z"
//                   fill="black"
//                 />
//                 <path
//                   d="M46.2197 7.47164V25.3017H65.0931C68.881 25.3017 69.6453 22.7885 69.6453 19.5621V14.6716C69.6453 13.1093 69.612 11.8867 69.5124 11.0377C69.2798 8.62635 67.3526 7.43768 65.1263 7.43768H46.2529L46.2197 7.47164ZM37.6802 0H67.7845C73.832 0 78.8826 3.6679 78.8826 10.2565V21.0564C78.8826 28.7319 75.5266 32.7394 67.9507 32.7394H37.6802V0Z"
//                   fill="black"
//                 />
//                 <path
//                   d="M79.3813 0H90.0807L101.544 14.1961L112.709 0H123.375L105.664 21.7017V32.7394H97.0585V21.7017L79.3813 0Z"
//                   fill="black"
//                 />
//                 <path
//                   d="M126.199 0H160.39V6.92825H134.771V13.2791H158.828V19.4942H134.771V25.913H160.39V32.7394H126.199V0Z"
//                   fill="black"
//                 />
//                 <path
//                   d="M164.079 0H172.784V25.3017H194.715V32.6375H164.079V0Z"
//                   fill="black"
//                 />
//                 <path
//                   d="M198.569 0H207.275V25.3017H229.205V32.6375H198.569V0Z"
//                   fill="black"
//                 />
//               </svg>
//             </div>
//           </Link>

//           {/* Dynamic Navigation Links */}
//           <div className="flex h-full flex-1 items-center justify-between">
//             {navItems.map((category) => {
//               const isActive =
//                 pathname === `/category/${category.slug || category._id}`;

//               return (
//                 <Link
//                   key={category._id}
//                   href={`/category/${category.slug || category._id}`}
//                   className={`
//                     relative
//                     flex
//                     h-full
//                     items-center
//                     whitespace-nowrap
//                     font-roboto
//                     text-[16px]
//                     font-medium
//                     after:content-['']
//                     after:absolute
//                     after:left-0
//                     after:bottom-3
//                     after:h-[3px]
//                     after:w-full
//                     after:bg-[#DA291C]
//                     ${
//                       isActive
//                         ? "text-[#DA291C] after:block"
//                         : "text-black hover:text-[#DA291C] after:hidden hover:after:block"
//                     }
//                   `}
//                 >
//                   {category.name}
//                 </Link>
//               );
//             })}
//           </div>

//           <div className="flex h-full w-[260px] shrink-0 items-center justify-end gap-[40px] ">
//             {/* Search */}
//             <div
//               className="relative z-30 flex items-center"
//               onMouseEnter={() => setSearchOpen(true)}
//               onMouseLeave={() => {
//                 if (!searchQuery) setSearchOpen(false);
//               }}
//             >
//               {searchOpen ? (
//                 <div className="absolute right-0 top-1/2 w-[280px] translate-y-1/2 bg-white shadow-[0_8px_25px_rgba(0,0,0,0.12)]">
//                   <div className="flex h-11 items-center border border-black/15 px-3">
//                     <Search size={18} className="shrink-0 text-black/50" />
//                     <input
//                       autoFocus
//                       value={searchQuery}
//                       onChange={(event) => setSearchQuery(event.target.value)}
//                       onFocus={() => setSearchOpen(true)}
//                       placeholder="Search products"
//                       aria-label="Search products"
//                       className="min-w-0 flex-1 px-2 text-sm outline-none"
//                     />
//                     {searchQuery && (
//                       <button
//                         type="button"
//                         aria-label="Clear search"
//                         onClick={() => setSearchQuery("")}
//                         className="text-black/45 hover:text-black"
//                       >
//                         <X size={16} />
//                       </button>
//                     )}
//                   </div>
//                   {searchQuery && (
//                     <div className="border-x border-b border-black/10 bg-white">
//                       {searchResults.length ? (
//                         searchResults.map((product) => (
//                           <Link
//                             key={product._id}
//                             href={`/product/${product.slug || product._id}`}
//                             onClick={() => {
//                               setSearchOpen(false);
//                               setSearchQuery("");
//                             }}
//                             className="flex items-center gap-3 border-b border-black/5 px-3 py-3 transition hover:bg-[#f7f7f5]"
//                           >
//                             <div className="relative h-10 w-10 shrink-0 bg-[#f0f0ee]">
//                               <Image
//                                 src={
//                                   product.mainImage ||
//                                   product.images?.[0] ||
//                                   "/navbar/logo.png"
//                                 }
//                                 alt=""
//                                 fill
//                                 sizes="40px"
//                                 className="object-contain p-1"
//                               />
//                             </div>
//                             <span className="line-clamp-2 text-xs font-medium text-black">
//                               {product.name}
//                             </span>
//                           </Link>
//                         ))
//                       ) : (
//                         <p className="px-3 py-4 text-xs text-black/55">
//                           No products found.
//                         </p>
//                       )}
//                     </div>
//                   )}
//                 </div>
//               ) : (
//                 <button
//                   type="button"
//                   aria-label="Search"
//                   onFocus={() => setSearchOpen(true)}
//                   className="flex cursor-pointer items-center justify-center"
//                 >
//                   <Search size={21} strokeWidth={2} />
//                 </button>
//               )}
//             </div>

//             {/* Account */}
//             <button
//               type="button"
//               aria-label="Account"
//               className="flex h-[7px] w-[18px] items-center justify-center text-black"
//             >
//               <div className="flex flex-col items-center justify-center gap-[2px]">
//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   width="10"
//                   height="10"
//                   viewBox="0 0 10 10"
//                   fill="none"
//                 >
//                   <circle cx="5" cy="5" r="4" stroke="black" strokeWidth="2" />
//                 </svg>

//                 <svg
//                   xmlns="http://www.w3.org/2000/svg"
//                   width="20"
//                   height="9"
//                   viewBox="0 0 20 9"
//                   fill="none"
//                 >
//                   <path
//                     d="M19 8V5C19 2.79086 17.2091 1 15 1H5C2.79086 1 1 2.79086 1 5V8"
//                     stroke="black"
//                     strokeWidth="2"
//                     strokeLinecap="round"
//                   />
//                 </svg>
//               </div>
//             </button>

//             {/* Wishlist */}
//             <Link
//               href="/wishlist"
//               aria-label="Wishlist"
//               className="flex items-center justify-center text-black transition "
//             >
//               <Heart size={24} strokeWidth={1.8} />
//             </Link>

//             {/* Cart */}

//             <Link
//               href="/cart"
//               aria-label="Cart"
//               className="relative flex h-[28px] w-[56px] items-center justify-center bg-[#DA291C] text-white"
//             >
//               <svg
//                 xmlns="http://www.w3.org/2000/svg"
//                 width="22"
//                 height="18"
//                 viewBox="0 0 22 18"
//                 fill="none"
//               >
//                 <path
//                   d="M21.617 0H18.6312C18.4201 0 18.1967 0.168506 18.1328 0.369708L14.3516 12.2984C14.2877 12.5022 14.0618 12.6682 13.8531 12.6682H3.42277C3.21161 12.6682 3.03973 12.8442 3.03973 13.0605V13.5333C3.03973 13.7496 3.21161 13.9257 3.42277 13.9257H14.7395C14.9507 13.9257 15.1741 13.7572 15.2379 13.556L19.0217 1.6247C19.0855 1.42099 19.3114 1.25499 19.5201 1.25499H21.617C21.8281 1.25499 22 1.07894 22 0.862652V0.389828C22 0.176051 21.8281 0 21.617 0ZM5.45826 14.3985C4.48594 14.3985 3.70022 15.2058 3.70022 16.1992C3.70022 17.1952 4.48839 18 5.45826 18C6.42812 18 7.21629 17.1927 7.21629 16.1992C7.21875 15.2058 6.43058 14.3985 5.45826 14.3985ZM12.8096 14.3985C11.8373 14.3985 11.0516 15.2058 11.0516 16.1992C11.0516 17.1952 11.8397 18 12.8096 18C13.7819 18 14.5676 17.1927 14.5676 16.1992C14.5701 15.2058 13.7819 14.3985 12.8096 14.3985ZM15.2723 4.0693C15.2723 4.28559 15.1004 4.46165 14.8893 4.46165H0.383036C0.171875 4.46165 0 4.28559 0 4.0693V3.59648C0 3.38019 0.171875 3.20414 0.383036 3.20414H14.8917C15.1029 3.20414 15.2748 3.38019 15.2748 3.59648L15.2723 4.0693ZM14.6094 6.27749C14.6094 6.49378 14.4375 6.66983 14.2263 6.66983H1.16875C0.957589 6.66983 0.785714 6.49378 0.785714 6.27749V5.80467C0.785714 5.58838 0.957589 5.41232 1.16875 5.41232H14.2288C14.44 5.41232 14.6118 5.58838 14.6118 5.80467L14.6094 6.27749ZM13.858 8.65419C13.858 8.87048 13.6862 9.04653 13.475 9.04653H2.00848C1.79732 9.04653 1.62545 8.87048 1.62545 8.65419V8.18136C1.62545 7.96507 1.79732 7.78902 2.00848 7.78902H13.475C13.6862 7.78902 13.858 7.96507 13.858 8.18136V8.65419ZM13.2 10.8775C13.2 11.0938 13.0281 11.2698 12.817 11.2698H2.64196C2.4308 11.2698 2.25893 11.0938 2.25893 10.8775V10.4046C2.25893 10.1883 2.4308 10.0123 2.64196 10.0123H12.817C13.0281 10.0123 13.2 10.1883 13.2 10.4046V10.8775Z"
//                   fill="white"
//                 />
//               </svg>
//               {cartCount > 0 && (
//                 <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-[10px] font-bold leading-none text-white animate-pulse">
//                   {cartCount > 99 ? "99+" : cartCount}
//                 </span>
//               )}
//             </Link>
//           </div>
//         </div>
//       </nav>
//     </header>
//   );
// }
