"use client";

import React from "react";
import Link from "next/link";
const categories = [
  {
    image:
      "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/1.png",
    title: "Motorcycle",
  },
  {
    image:
      "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/2.png",
    title: "Cycling",
  },
  {
    image:
      "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/3.png",
    title: "Outdoor",
  },
  {
    image:
      "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/4.png",
    title: "Off-Road Vehicles",
  },
  {
    image:
      "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/5.png",
    title: "Snowmobiles",
  },
];

const riderTypes = [
  {
    image:
      "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/6.png",
    title: "Solo Riders",
  },
  {
    image:
      "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/7.png",
    title: "Group Riders",
  },
  {
    image:
      "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/8.png",
    title: "Daily Commuters",
  },
  {
    image:
      "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/9.png",
    title: "Cycling Users",
  },
];

export default function PerfectRide() {
  return (
    <>
      {/* 
          YOUR PERFECT RIDE
       */}

      {/* <section className="bg-white md:py-[60px]">
    
        <div className="mx-auto w-[1000px] max-lg:w-full max-lg:px-5">
       
          <h2
            className="
              mb-[55px]
              text-center
              md:heading-size
text-[42px]
              max-md:mb-[35px]
            "
          >
            Your Perfect Ride
          </h2>

       
<div
  className="
    flex
    items-start
    justify-center
    gap-[30px]

    max-lg:grid
    max-lg:grid-cols-3
    max-lg:gap-x-5
    max-lg:gap-y-10

    max-md:grid-cols-2
    max-md:gap-x-4
    max-md:gap-y-8

    max-[480px]:grid-cols-2
    max-[480px]:gap-x-4
    max-[480px]:gap-y-9
  "
>
  {categories.map((category, index) => (
    <div
      key={index}
      className={`
        flex
        h-[460px]
        w-[345px]
        flex-col
        items-center

        max-lg:h-auto
        max-lg:w-full

        ${
          index === categories.length - 1
            ? "max-[480px]:col-span-2 max-[480px]:w-full"
            : ""
        }
      `}
    >
     
      <div
        className="
          h-[350px]
          w-[261px]
          overflow-hidden
          bg-gray-200

          max-lg:h-[320px]
          max-lg:w-full
          max-lg:max-w-[261px]

          max-md:h-[300px]
          max-md:max-w-[220px]

          max-sm:h-[285px]
          max-sm:max-w-[210px]

          max-[480px]:h-[350px]
          max-[480px]:w-[261px]
          max-[480px]:max-w-full
        "
      >
        <img
          src={category.image}
          alt={category.title}
          className="h-full w-full object-cover"
        />
      </div>

      
      <h3
        className="
          mt-[28px]
          text-center
          perfect-ride-subtitle
          max-md:mt-5
        "
      >
        {category.title}
      </h3>
    </div>
  ))}
</div>
        </div>
      </section> */}

      <section className="bg-white md:py-[60px]">
        <div className="mx-auto w-[1000px] max-lg:w-full max-lg:px-5">
          <h2
            className="
              mb-[55px]
              text-center
             
text-[42px] 
              max-md:mb-[35px]




text-[#000] font-[var(--font-roboto)] md:text-[58px]  md:font-medium md:leading-normal



            "
          >
            Your Perfect Ride
          </h2>

          <div
            className="
    flex
    items-start
    justify-center
    gap-[30px]

    max-lg:grid
    max-lg:grid-cols-3
    max-lg:gap-x-5
    max-lg:gap-y-10

    max-md:grid-cols-2
    max-md:gap-x-4
    max-md:gap-y-8

    max-[480px]:grid-cols-2
    max-[480px]:gap-x-4
    max-[480px]:gap-y-9
  "
          >
            {categories.map((category, index) => (
              <div
                key={index}
                className={`
        flex
        h-[460px]
        w-[345px]
        flex-col
        items-center

        max-lg:h-auto
        max-lg:w-full

        ${
          index === categories.length - 1
            ? "max-[480px]:col-span-2 max-[480px]:w-full"
            : ""
        }
      `}
              >
                <div
                  className="
          h-[350px]
          w-[261px]
          overflow-hidden
          bg-gray-200

          max-lg:h-[320px]
          max-lg:w-full
          max-lg:max-w-[261px]

          max-md:h-[300px]
          max-md:max-w-[220px]

          max-sm:h-[285px]
          max-sm:max-w-[210px]

          max-[480px]:h-[350px]
          max-[480px]:w-[261px]
          max-[480px]:max-w-full
        "
                >
                  <img
                    src={category.image}
                    alt={category.title}
                    className="h-full w-full object-cover"
                  />
                </div>

                <h3
                  className="
          mt-[28px]
          text-center
          perfect-ride-subtitle
          max-md:mt-5
        "
                >
                  {category.title}
                </h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          RIDER TYPES
      ========================================================= */}

      <section className="w-full bg-white py-[80px] max-md:py-[50px] max-sm:py-[40px]">
        <div
          className="
            mx-auto
            grid
            w-full
            max-w-[1440px]
            grid-cols-2
            gap-[30px]

            max-lg:px-5

            max-md:grid-cols-1
            max-md:gap-5
            max-md:px-4

            max-sm:gap-4
            max-sm:px-3
          "
        >
          {riderTypes.map((rider, index) => (
            <div
              key={index}
              className="
                group
                relative
                h-[487px]
                w-full
                overflow-hidden

                max-md:h-[430px]

                max-sm:h-[360px]

                max-[380px]:h-[330px]
              "
            >
              {/* BACKGROUND IMAGE */}
              <img
                src={rider.image}
                alt={rider.title}
                className="
                  absolute
                  inset-0
                  h-full
                  w-full
                  object-cover
                  transition-transform
                  duration-500
                  group-hover:scale-[1.02]
                "
              />

              {/* OVERLAY */}
              <div
                className="
                  absolute
                  inset-0
                  bg-gradient-to-t
                  from-black/80
                  via-black/20
                  to-transparent
                "
              />

              {/* CONTENT */}
              <div
                className="
                  absolute
                  bottom-[35px]
                  left-0
                  flex
                  w-full
                  flex-col
                  items-center
                  justify-center

                  max-md:bottom-7

                  max-sm:bottom-6
                "
              >
                {/* TITLE */}
                <h2
                  className={`
                    m-0
                    text-center
                    font-semibold
                    uppercase
                    leading-normal
                    text-white
                    text-[42px]
                    drop-shadow-md

                    max-lg:text-[36px]

                    max-md:text-[34px]

                    max-sm:px-3
                    max-sm:text-[28px]

                    max-[380px]:text-[24px]
                  `}
                >
                  {rider.title}
                </h2>

                {/* BUTTON */}

                <Link href="/shop">
                  <button
                    type="button"
                    className="
                    mt-[18px]
                    flex
                    h-[30px]
                    min-w-[107px]
                    cursor-pointer
                    items-center
                    justify-center
                    bg-[#DA291C]
                    text-[12px]
                    font-semibold
                    text-white
                    transition-all
                    duration-300
                    hover:bg-[#b92117]
                    hover:scale-105

                    max-sm:mt-4
                  "
                  >
                    <span>Buy Now</span>

                    <span className="ml-2 flex items-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="5"
                        height="8"
                        viewBox="0 0 8 14"
                        fill="none"
                      >
                        <path
                          d="M1 13L6.29289 7.70711C6.68342 7.31658 6.68342 6.68342 6.29289 6.29289L1 1"
                          stroke="white"
                          strokeWidth="2"
                          strokeMiterlimit="10"
                          strokeLinecap="round"
                        />
                      </svg>

                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="5"
                        height="8"
                        viewBox="0 0 8 14"
                        fill="none"
                      >
                        <path
                          d="M1 13L6.29289 7.70711C6.68342 7.31658 6.68342 6.68342 6.29289 6.29289L1 1"
                          stroke="white"
                          strokeWidth="2"
                          strokeMiterlimit="10"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
