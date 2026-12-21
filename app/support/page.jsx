"use client";
import Link from "next/link";
import {
  FileText,
  Play,
  Smartphone,
  Heart,
  ShieldCheck,
  CircleHelp,
} from "lucide-react";
import Image from "next/image";

const supportItems = [
  {
    title: "User Manual",
    description: "Download Product User Manual",
    icon: FileText,
    button: "Learn More",
    link: "/user-manual",
  },
  {
    title: "Tutorial Video",
    description: "Watch Product Operation Tutorial Videos",
    icon: Play,
    button: "Learn More",
    link: "/tutorial-videos",
  },
  {
    title: "EDYELL Apps",
    description: "Download Application",
    icon: Smartphone,
    button: "Learn More",
    link: "/edyell-apps",
  },
  {
    title: "After-sales Service",
    description: "Considerate Safeguard, Worry-Free Assurance",
    icon: Heart,
    button: "Learn More",
    link: "/after-sales-service",
  },
  {
    title: "Warranty Terms",
    description: "Warranty-related rules",
    icon: ShieldCheck,
    button: "Learn More",
    link: "/warranty-terms",
  },
  {
    title: "FAQs",
    description: "Find you the best solution",
    icon: CircleHelp,
    button: "Learn More",
    link: "/faqs",
  },
];

export default function SupportSection() {
  return (
    <>
      <section className="relative h-[180px] w-full overflow-hidden sm:h-[220px] lg:h-[300px]">
        <Image
          src="/support.png"
          alt="EDYELL riders"
          fill
          priority
          className="object-cover"
        />
      </section>

      <section className="w-full bg-[#F4F4F4]  py-[8px] ">
        <section className=" my-[30px] ">
          <h1
            className="text-center font-inter text-[68px] font-semibold
       leading-none "
          >
            Support
          </h1>
        </section>

        <div className="mx-auto grid w-full max-w-[1200px] mb-[230px] grid-cols-1 justify-items-center gap-3 py-10 sm:grid-cols-2">
          {supportItems.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="relative h-[249px] w-[537px] bg-white px-[10px] pt-[28px]"
              >
                {/* TEXT */}
                <div className="">
                  <h3 className="font-roboto text-[28px] font-semibold leading-[18px] text-black">
                    {item.title}
                  </h3>

                  <p className="mt-5 max-w-[283px] font-roboto text-[18px] font-normal leading-normal text-[#5C5C5C]">
                    {item.description}
                  </p>
                </div>

                {/* ICON */}
                <div className="absolute right-[25px] top-[25px] flex h-[77px] w-[77px] items-center justify-center rounded-full bg-black">
                  <Icon
                    size={19}
                    strokeWidth={1.5}
                    className="text-white"
                    width={40}
                    height={40}
                  />
                </div>

                {/* BUTTON */}

                <Link
                  href={item.link}
                  className="group absolute bottom-[29px] left-[29px] flex h-[37px] w-[133px] cursor-pointer items-center justify-center gap-[8px] rounded-full border border-[#D2D2D2] bg-white font-roboto text-[10px] font-normal text-black transition hover:border-[#DA291C] hover:bg-[#DA291C] hover:text-white"
                >
                  <span className="text-[10px] font-semibold leading-none">
                    {item.button}
                  </span>

                  <span className="flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="5"
                      height="8"
                      viewBox="0 0 5 8"
                      fill="none"
                    >
                      <path
                        d="M0.599609 6.60001L3.59961 3.59999L0.599609 0.600006"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </Link>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
