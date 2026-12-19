




"use client";
import React from "react";

const features = [
  {
    icon: "/icons/1.svg",
    title: "12 Months",
    subtitle: "Warranty",
    inner: "12",
    innerClass: "left-[12px] top-[15px] text-[20px]",
  },
  {
    icon: "/icons/5.svg",
    title: "Free Express",
    subtitle: "Delivery",
    inner: "FREE",
    innerClass: "left-[24px] top-[13px] text-[10px]",
  },
  {
    icon: "/icons/4.svg",
    title: "7-day",
    subtitle: "Replacement",
  },
  {
    icon: "/icons/3.svg",
    title: "ToP",
    subtitle: "Top Brand",
  },
  {
    icon: "/icons/2.svg",
    title: "Cash/Pay on",
    subtitle: "Delivery",
    inner: "$",
    innerClass: "left-[20px] top-[22px] text-[16px] rotate-[20deg]",
  },
];

function FeatureItem({ feature }) {
  return (
    <div className="flex items-center justify-center gap-[7px] md:gap-[10px] mt-13 max-w-[1500]">
      <div className="relative h-[30px] md:h-[50px] w-[30px] md:w-[50px] shrink-0">
        <img
          src={feature.icon}
          alt={feature.title}
          className="h-full w-full object-contain"
        />

        {feature.inner && (
          <span
            className={`hidden md:block absolute z-10 font-roboto font-bold leading-none text-white ${feature.innerClass}`}
          >
            {feature.inner}
          </span>
        )}
      </div>

      <div className="flex flex-col font-roboto text-[10px] md:text-[18px] leading-[1.2] text-black">
        <span className="whitespace-nowrap font-bold">
          {feature.title}
        </span>
        <span className="whitespace-nowrap font-medium">
          {feature.subtitle}
        </span>
      </div>
    </div>
  );
}

export default function Features() {
  return (
    <section className="my-10 w-full bg-white md:my-16">
      <div className="mx-auto w-full max-w-[1200px] px-3 sm:px-6">

        {/* Mobile: First row - 3 features */}
        <div className="grid grid-cols-3 items-center gap-2 md:hidden">
          {features.slice(0, 3).map((feature, index) => (
            <div key={index} className="min-w-0">
              <FeatureItem feature={feature} />
            </div>
          ))}
        </div>

        {/* Mobile: Second row - 2 centered features */}
        <div className="mx-auto mt-8 grid w-[70%] grid-cols-2 items-center gap-2 md:hidden">
          {features.slice(3).map((feature, index) => (
            <div key={index} className="min-w-0">
              <FeatureItem feature={feature} />
            </div>
          ))}
        </div>

        {/* Tablet and Desktop: All 5 features in one row */}
        <div className="hidden md:grid md:grid-cols-5 md:items-center md:gap-3">
          {features.map((feature, index) => (
            <div key={index} className="min-w-0">
              <FeatureItem feature={feature} />
            </div>
          ))}
        </div>

        {/* Bottom divider */}
        <div className="mt-12 h-px w-full bg-[#D9D9D9]" />
      </div>
    </section>
  );
}
























































