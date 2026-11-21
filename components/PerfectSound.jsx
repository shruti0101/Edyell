"use client";

import React, { useState } from "react";
import Image from "next/image";

const soundImages = [
  {
    type: "image",
    image:
      "https://res.cloudinary.com/t0tptukr/image/upload/v1790157064/445.png",
  },
  {
    type: "image",
    image:
      "https://res.cloudinary.com/t0tptukr/image/upload/v1790157068/435345.png",
  },
  {
    type: "image",
    image:
      "https://res.cloudinary.com/t0tptukr/image/upload/v1790157065/4445.png",
  },
  {
    type: "video",
    image:
      "https://pub-da778913068840c39f196604837715d5.r2.dev/uploads/landing-page/4.mp4",
  },
];

export default function PerfectSound() {
  // Video is active initially
  const [activeIndex, setActiveIndex] = useState(3);

  // RIGHT ARROW
  const handleNext = () => {
    setActiveIndex((prev) => {
      return (prev + 1) % soundImages.length;
    });
  };

  // LEFT ARROW
  const handlePrevious = () => {
    setActiveIndex((prev) => {
      return (prev - 1 + soundImages.length) % soundImages.length;
    });
  };

  return (
    <section className="w-full bg-white py-[70px] max-md:py-10 max-sm:py-8">
      <div className="mx-auto w-full max-w-[1432px] max-md:px-5 max-sm:px-4">

        {/* HEADER */}
        <div
          className="
            relative
            my-15
            flex
            items-center
            justify-center

            max-md:my-0
            max-md:mb-8
            max-md:flex-col
            max-md:gap-5

            max-sm:mb-6
            max-sm:gap-4
          "
        >
     <h2
  className="
    m-0
   text-[#000] font-[var(--font-roboto)] md:text-[58px]  md:font-medium md:leading-normal
    text-center

    max-md:w-full
    max-md:leading-tight
    max-md:text-[36px]

    max-sm:text-[30px]
    max-sm:px-2

    max-[380px]:text-[26px]
    max-[380px]:leading-snug
  "
>
  Perfect Sound, Anytime, Anywhere
</h2>

          {/* ARROWS */}
          <div
            className="
              absolute
              right-0
              flex
              items-center
              gap-[6px]

              max-md:static
              max-md:flex
              max-md:justify-center
              max-md:gap-2
            "
          >
            {/* PREVIOUS */}
            <button
              type="button"
              onClick={handlePrevious}
              aria-label="Previous"
              className="
                group
                flex
                h-[30px]
                w-[30px]
                items-center
                justify-center
                bg-[#F2F2F2]
                p-0
                transition
                duration-200
                hover:bg-[#DA291C]

                max-sm:h-[32px]
                max-sm:w-[32px]
              "
            >
              <svg
                width="6"
                height="12"
                viewBox="0 0 5 8"
                fill="none"
              >
                <path
                  d="M4 1L1 4L4 7"
                  stroke="black"
                  className="transition duration-200 group-hover:stroke-white"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {/* NEXT */}
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next"
              className="
                group
                flex
                h-[30px]
                w-[30px]
                items-center
                justify-center
                bg-[#F2F2F2]
                p-0
                transition
                duration-200
                hover:bg-[#DA291C]

                max-sm:h-[32px]
                max-sm:w-[32px]
              "
            >
              <svg
                width="6"
                height="12"
                viewBox="0 0 5 8"
                fill="none"
              >
                <path
                  d="M1 1L4 4L1 7"
                  stroke="black"
                  className="transition duration-200 group-hover:stroke-white"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* ACCORDION */}
        <div
          className="
            flex
            h-[500px]
            w-full
            gap-[20px]
            overflow-hidden

            max-md:h-[500px]
            
            max-md:flex-col
            max-md:gap-3

            max-sm:h-[460px]
            max-sm:gap-2.5

            max-[380px]:h-[420px]
          "
          onMouseLeave={() => setActiveIndex(3)}
        >
          {soundImages.map((item, index) => {
            const isActive = activeIndex === index;

            return (
              <div
                key={index}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => setActiveIndex(index)}
                className={`
                  relative
                  min-w-0
                  overflow-hidden
                  cursor-pointer
                  transition-[flex]
                  duration-500

                  ease-in-out

                  h-full

                  max-md:w-full
                  max-md:h-auto
                  max-md:min-h-0
                  max-md:transition-[flex]
                  max-md:duration-500

                  ${
                    isActive
                      ? "flex-[2.8]"
                      : "flex-[0.5]"
                  }
                `}
              >
                {/* IMAGE */}
                {item.type === "image" && (
                  <Image
                    src={item.image}
                    alt={`Sound product ${index + 1}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 1432px"
                    className="object-cover"
                  />
                )}

                {/* VIDEO */}
                {item.type === "video" && (
                  <video
                    src={item.image}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="
                      absolute
                      inset-0
                      h-full
                      w-full
                      object-cover
                    "
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}