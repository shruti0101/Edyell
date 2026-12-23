
"use client";

import React from "react";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import Image from "next/image";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

const slides = [
  {
    image:
      "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/0_0-(2)%201.png",
    mobileImage: "/mob1.png",
    title: "Pleasant Sound",
    subtitle: "Clearer Audio · Richer Detail",
    description: (
      <>
        Enhanced soundstage and deeper bass for immersive
        <br className="hidden sm:block" />
        audio, even on the move.
      </>
    ),
  },
  {
    image:
      "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/0_0-(9)%201%201%20(1).png",
    mobileImage: "/mob3.png",
    title: "Powerful Performance",
    subtitle: "Built for Every Ride",
    description: (
      <>
        Premium performance and advanced technology for immersive
        <br className="hidden sm:block" />
        audio, even on the move.
      </>
    ),
  },
  {
    image:
      "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/2%2027.png",
    mobileImage: "/mob4.png",
    title: "Premium Experience",
    subtitle: "Designed for Adventure",
    description: (
      <>
        Exceptional quality and powerful features
        <br className="hidden sm:block" />
        wherever you go.
      </>
    ),
  },
  // {
  //   image:
  //     "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/sdadada%201.png",
  //   mobileImage: "/mob2.png",
  // },


  {
    image:

    
      "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/EDYELL_CHRISTMAS%20HOMPAGE_1920_800_20261222%20(%20EDYELL%20%E5%9C%A3%E8%AF%9E%E4%B8%BB%E9%A1%B5%201920_800_20261222%20_.png",
    mobileImage: "/mob2.png",
    link: "/shop",
  },


  
];

export default function Hero() {
  return (
    <section className="relative w-full h-auto overflow-hidden">

      <Swiper
        modules={[Navigation, Pagination, Autoplay]}

        navigation={{
          prevEl: ".hero-prev",
          nextEl: ".hero-next",
        }}

        pagination={{
          clickable: true,
          el: ".hero-pagination",
        }}

        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
        }}

        loop={true}

        className="hero-swiper relative w-full h-auto overflow-hidden"
      >
        {slides.map((slide, index) => (
          <SwiperSlide key={index} className="!h-auto">

            <div className="relative h-auto w-full overflow-hidden bg-white">

              {/* Responsive Banner Image */}
              {slide.link ? (
                <Link
                  href={slide.link}
                  aria-label="Shop EDYELL products"
                  className="block w-full"
                >
                  <picture className="block w-full">
                    <source
                      media="(max-width: 639px)"
                      srcSet={slide.mobileImage}
                    />
                    <Image
                      src={slide.image}
                      alt={slide.title || "EDYELL Banner"}
                      width={1920}
                      height={800}
                      sizes="100vw"
                      quality={85}
                      priority={index === 0}
                      loading={index === 0 ? "eager" : "lazy"}
                      fetchPriority={index === 0 ? "high" : "auto"}
                      decoding="async"
                      className="block h-auto w-full max-w-full object-contain"
                    />
                  </picture>
                </Link>
              ) : (
                <picture className="block w-full">
                  <source
                    media="(max-width: 639px)"
                    srcSet={slide.mobileImage}
                  />
                  <Image
                    src={slide.image}
                    alt={slide.title || "EDYELL Banner"}
                    width={1920}
                    height={800}
                    sizes="100vw"
                    quality={85}
                    priority={index === 0}
                    loading={index === 0 ? "eager" : "lazy"}
                    fetchPriority={index === 0 ? "high" : "auto"}
                    decoding="async"
                    className="block h-auto w-full max-w-full object-contain"
                  />
                </picture>
              )}

              {/* Gradient Overlay */}
              {/* {index !== 3 && (
                <div
                  className="
                    absolute
                    inset-0
                    bg-gradient-to-r
                    from-black/35
                    via-black/25
                    to-transparent
                    max-sm:from-black/45
                    max-sm:via-black/25
                    max-sm:to-transparent
                  "
                />
              )} */}

              {/* Banner Content */}
              {index !== 3 && (
                <div
                  className="
                    absolute
                    inset-0
                    bg-gradient-to-r
                    from-black/35
                    via-black/25
                    to-transparent
                    max-sm:from-black/45
                    max-sm:via-black/25
                    max-sm:to-transparent
                  "
                />
              )}

              <div
                className="
                  absolute
                  z-10
                  text-white
                  left-[17.4%]
                  top-[31.5%]
                  max-lg:left-[10%]
                  max-lg:top-[30%]
                  max-sm:left-[6%]
                  max-sm:right-[6%]
                  max-sm:top-1/2
                  max-sm:-translate-y-1/2
                  max-sm:max-w-[88%]
                  max-sm:[overflow-wrap:anywhere]
                  max-[400px]:top-[48%]
                "
              >

                {slide.title && (
                  <h1
                    className="
                      m-0
                      font-roboto
                      text-[68px]
                      font-bold
                      leading-normal
                      text-white
                      max-lg:text-[52px]
                      max-sm:text-[38px]
                      max-[400px]:text-[30px]
                      max-sm:leading-[1.15]
                      max-sm:tracking-[-0.5px]
                    "
                  >
                    {slide.title}
                  </h1>
                )}

                {slide.subtitle && (
                  <h2
                    className="
                      font-roboto
                      text-[32px]
                      font-bold
                      leading-normal
                      text-white
                      max-lg:text-[27px]
                      max-sm:mt-2
                      max-sm:text-[22px]
                      max-[400px]:text-[17px]
                      max-sm:leading-[1.3]
                    "
                  >
                    {slide.subtitle}
                  </h2>
                )}

                {slide.description && (
                  <p
                    className="
                      my-4
                      font-roboto
                      text-[24px]
                      font-normal
                      leading-normal
                      text-white
                      max-lg:text-[20px]
                      max-sm:my-3
                      max-sm:max-w-[420px]
                      max-sm:text-[17px]
                      max-sm:leading-[1.5]
                      max-[400px]:text-[14px]
                      max-[400px]:leading-[1.45]
                    "
                  >
                    {slide.description}
                  </p>
                )}

                {index !== slides.length - 1 && slide.title && (
                  <button
                    className="
                      mt-10
                      flex
                      h-[44px]
                      min-w-[171px]
                      cursor-pointer
                      items-center
                      justify-center
                      gap-3
                      bg-[#DA291C]
                      font-roboto
                      text-[24px]
                      font-normal
                      text-white
                      transition
                      hover:bg-[#b92117]
                      max-lg:mt-8
                      max-lg:text-[21px]
                      max-sm:mt-7
                      max-sm:h-[42px]
                      max-sm:min-w-[145px]
                      max-sm:text-[19px]
                      max-[400px]:mt-5
                      max-[400px]:h-[38px]
                      max-[400px]:min-w-[125px]
                      max-[400px]:text-[16px]
                    "
                  >
                    Buy Now

                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="9"
                      height="14"
                      viewBox="0 0 9 14"
                      fill="none"
                    >
                      <path
                        d="M1 13L7 7L1 1"
                        stroke="white"
                        strokeWidth="2"
                        strokeMiterlimit="10"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                )}

              </div>
            </div>

          </SwiperSlide>
        ))}

        {/* Previous Arrow */}
        <button
          aria-label="Previous slide"
          className="
            hero-prev
            group
            absolute
            left-[5.2%]
            top-1/2
            z-20
            flex
            h-[75px]
            w-[75px]
            -translate-y-1/2
            cursor-pointer
            items-center
            justify-center
            rounded-full
            bg-black/40
            text-white
            transition-all
            duration-300
            ease-out
            hover:scale-110
            hover:bg-black/60
            hover:shadow-lg
            active:scale-95
            max-lg:left-[3%]
            max-lg:h-[60px]
            max-lg:w-[60px]
            max-sm:h-[42px]
            max-sm:w-[42px]
            max-[400px]:h-[34px]
            max-[400px]:w-[34px]
          "
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="75"
            height="75"
            viewBox="0 0 75 75"
            fill="none"
            className="
              max-lg:h-[60px]
              max-lg:w-[60px]
              max-sm:h-[42px]
              max-sm:w-[42px]
              max-[400px]:h-[34px]
              max-[400px]:w-[34px]
            "
          >
            <circle
              cx="37.5"
              cy="37.5"
              r="37.5"
              fill="black"
              fillOpacity="0.5"
              className="transition-all duration-300 group-hover:fillOpacity-70"
            />
            <path
              d="M45 22L30.7071 36.2929C30.3166 36.6834 30.3166 37.3166 30.7071 37.7071L45 52"
              stroke="white"
              strokeWidth="3"
              strokeMiterlimit="10"
              strokeLinecap="round"
              className="transition-all duration-300 group-hover:-translate-x-1"
            />
          </svg>
        </button>

        {/* Next Arrow */}
        <button
          aria-label="Next slide"
          className="
            hero-next
            group
            absolute
            right-[5.2%]
            top-1/2
            z-20
            flex
            h-[75px]
            w-[75px]
            -translate-y-1/2
            cursor-pointer
            items-center
            justify-center
            rounded-full
            bg-black/40
            text-white
            transition-all
            duration-300
            ease-out
            hover:scale-110
            hover:bg-black/60
            hover:shadow-lg
            active:scale-95
            max-lg:right-[3%]
            max-lg:h-[60px]
            max-lg:w-[60px]
            max-sm:h-[42px]
            max-sm:w-[42px]
            max-[400px]:h-[34px]
            max-[400px]:w-[34px]
          "
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="75"
            height="75"
            viewBox="0 0 75 75"
            fill="none"
            className="
              max-lg:h-[60px]
              max-lg:w-[60px]
              max-sm:h-[42px]
              max-sm:w-[42px]
              max-[400px]:h-[34px]
              max-[400px]:w-[34px]
            "
          >
            <circle
              cx="37.5"
              cy="37.5"
              r="37.5"
              fill="black"
              fillOpacity="0.5"
              className="transition-all duration-300"
            />
            <path
              d="M30 52L44.2929 37.7071C44.6834 37.3166 44.6834 36.6834 44.2929 36.2929L30 22"
              stroke="white"
              strokeWidth="3"
              strokeMiterlimit="10"
              strokeLinecap="round"
              className="transition-all duration-300 group-hover:translate-x-1"
            />
          </svg>
        </button>

        {/* Responsive Pagination */}
        <div
          className="
            hero-pagination
            absolute
           
            bottom-[15px]
            left-1/2
            z-30
            flex
            w-auto
            -translate-x-1/2
            items-center
            justify-center
            gap-3
            max-lg:bottom-[12px]
            max-sm:bottom-[10px]
            max-sm:gap-2
            max-[400px]:bottom-[8px]
          "
        />

      </Swiper>
    </section>
  );
}
