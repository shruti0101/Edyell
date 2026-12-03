"use client";

import Image from "next/image";
import React from "react";
import Link from "next/link";
const hotPicks = [
  {
    title: "Music, Calls",
    subtitle: "Communication System",
    image:
      "https://res.cloudinary.com/t0tptukr/image/upload/v1790156878/hotpicks3.png",
  },
  {
    title: "Cycling",
    subtitle: "Communication System",
    image:
      "https://res.cloudinary.com/t0tptukr/image/upload/v1790156877/hotpicks1.png",
  },
  {
    title: "Warning light",
    subtitle: "Smart Brake Flash",
    image:
      "https://res.cloudinary.com/t0tptukr/image/upload/v1790156877/hotpicks2.png",
  },
];

export default function HotPicks() {
  return (
    <section className="w-full bg-white py-10 md:py-[80px]">
      {/* CONTAINER */}
      <div className="mx-auto w-[1432px] max-lg:w-full max-lg:px-5 max-sm:px-4">
        {/* HEADING */}
        <h2
          className="
            mb-[55px]
            text-center
            heading-size

            max-md:mb-[35px]
            max-sm:text-[32px]
          "
        >
          Hot Picks
        </h2>

        {/* CARDS */}
        <div
          className="
            flex items-start justify-center gap-[32px]

            max-lg:grid
            max-lg:grid-cols-1
            max-lg:gap-5

            max-[600px]:grid-cols-1
            max-[600px]:gap-6
          "
        >
          {hotPicks.map((product, index) => (
            <div
              key={index}
              className="
                relative
                h-[606px]
                w-[460px]
                shrink-0
                overflow-hidden

                max-lg:h-[520px]
                max-lg:w-full
                max-lg:min-w-0

                max-md:h-[480px]

                max-[600px]:h-[460px]

                max-sm:h-[430px]

                max-[380px]:h-[400px]
              "
              style={{
                backgroundColor: "#EDEFF4",
                zIndex: 1,
              }}
            >
              {/* TITLE AREA */}
              <div
                className="
                  absolute
                  left-[38px]
                  top-[38px]
                  z-10
                  flex
                  items-start

                  max-md:left-6
                  max-md:top-6

                  max-sm:left-5
                  max-sm:top-5

                  max-[380px]:left-4
                  max-[380px]:top-4
                "
              >
                {/* RED LINE */}
                <div
                  className="
                    mr-[12px]
                    mt-[2px]
                    h-[60px]
                    w-[2px]
                    shrink-0
                    bg-[#DA291C]

                    max-md:h-[48px]

                    max-sm:mr-2
                    max-sm:h-[40px]

                    
                    max-[380px]:h-[36px]
                  "
                />

                {/* TITLE + SUBTITLE */}
                <div className="flex min-w-0 flex-col">
                  <h3
                    className="
                      m-0
                      whitespace-nowrap
                      font-roboto
                      text-[46px]
                      font-medium
                      leading-normal
                      text-black

                      max-lg:text-[36px]
                      max-md:text-[32px]
                      max-sm:text-[27px]
                      max-[380px]:text-[23px]
                    "
                  >
                    {product.title}
                  </h3>

                  <p
                    className="
                      m-0
                      whitespace-nowrap
                      font-roboto
                      text-[24px]
                      font-normal
                      leading-normal
                      text-black

                      max-lg:text-[20px]
                      max-md:text-[18px]
                      max-sm:text-[16px]
                      max-[380px]:text-[14px]
                    "
                  >
                    {product.subtitle}
                  </p>
                </div>
              </div>

              {/* PRODUCT IMAGE */}
              <div
                className="
                  absolute
                  left-1/2
                  top-[150px]
                  flex
                  h-[330px]
                  w-[330px]
                  -translate-x-1/2
                  items-center
                  justify-center

                  max-lg:top-[125px]
                  max-lg:h-[300px]
                  max-lg:w-[300px]

                  max-md:top-[115px]
                  max-md:h-[280px]
                  max-md:w-[280px]

                  max-sm:top-[105px]
                  max-sm:h-[250px]
                  max-sm:w-[250px]

                  max-[380px]:top-[95px]
                  max-[380px]:h-[230px]
                  max-[380px]:w-[230px]
                "
              >
                <Image
                  src={product.image}
                  alt={product.title}
                  width={294}
                  height={314}
                  className="
                    absolute
                    left-1/2
                    top-[33px]
                    w-[294px]
                    aspect-[147/157]
                    -translate-x-1/2
                    object-contain

                    max-lg:w-[260px]
                    max-md:w-[240px]

                    max-sm:top-[20px]
                    max-sm:w-[220px]

                    max-[380px]:w-[200px]
                  "
                />
              </div>

              {/* BUY NOW BUTTON */}


<Link href="/shop">

  <button
                className="
                cursor-pointer
                  absolute
                  bottom-[24px]
                  right-[30px]
                  flex
                  h-[30px]
                  min-w-[105px]
                  items-center
                  justify-center
                  gap-[7px]
                  bg-[#DA291C]
                  px-[12px]
                  font-roboto
                  text-[11px]
                  font-normal
                  leading-none
                  text-white
                  transition
                  duration-200
                  hover:bg-[#b82016]

                  max-md:bottom-5
                  max-md:right-5

                  max-sm:bottom-4
                  max-sm:right-4
                "
              >
                Buy Now

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="6"
                  height="10"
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

</Link>


            
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}