// "use client";

// import Image from "next/image";

// const mainSections = [
//   {
//     number: "01",
//     title: "EDYELL’s Story",
//     text: `EDYELL is an Indian brand specializing in audio and electronic  products, including helmet headsets, earphones, speakers,  smartwatches, and hubs. It is recognized as the leading brand  for helmet wireless earbuds in India and ranks among the top 20  earwear brands on Amazon.`,
//     image: "/about/img2.webp",
//   },
//   {
//     number: "02",
//     title: (
//       <>
//         Created by Riders, <br></br> for Riders
        
      
//       </>
//     ),
//     text: `Our products are thoughtfully designed for optimal performance,  durability, and comfort, helping you stay connected and  energized. Committed to quality and customer satisfaction, we  offer innovative solutions tailored for fitness enthusiasts, tech  lovers, and busy professionals`,
//     image: "/about/img3.webp",
//   },
//   {
//     number: "03",
//     title: "EDYELL’s Goal",
//     text: `At EDYELL, we create convenience and safety while you ride. We aim to make every journey more enjoyable by combining reliable technology with sleek design, easy-to-use features, and innovative products.`,
 
//   },
// ];

// const productSections = [
//   {
//     label: "BLUETOOTH HEADPHONES",
//     title: "All Bluetooth headphones",
//     text: `This is a Bluetooth headset engineered for daily motorcycle commuting. Centered on three core strengths — steady signal connection, user-friendly controls, and lightweight comfortable wear — it enables riders to play audio and receive various voice alerts while riding, with no extra strain at all.`,
//     image: "/about/img4.webp",
//     reverse: false,
//   },
//   {
//     label: "INTERCOM HEADPHONES",
//     title: "All Intercom Headsets",
//     text: `A helmet intercom headset engineered for long-distance rides and team fleet coordination. We prioritize steady signal linkage, user-friendly operation, and extended battery endurance, delivering crisp, uninterrupted calls with hands-free, distraction-free control. Whether for city daily commutes, cross-country touring or group formation rides, EDYELL stands as your dependable riding partner on every mile.`,
//     image: "/about/img5.webp",
//     reverse: true,
//   },
//   {
//     label: "SPORTS HEADPHONES",
//     title: "All Cycling Headphones",
//     text: `A communication device engineered for riding and outdoor sports. We prioritize lightweight fit, intuitive operation and instant connection — enabling natural communication while you’re on the move. Whether for motorcycling, skiing or other outdoor activities, EDYELL keeps you freely mobile and connected at all times.`,
//     image: "/about/img6.webp",
//     reverse: false,
//   },
// ];

// export default function AboutPage() {
//   return (

//     <main className="w-full bg-white text-black">

//       {/*  HERO  */}
//       <section className="relative h-[180px] w-full overflow-hidden sm:h-[220px] lg:h-[300px]">
//         <Image
//           src="/about/img1.webp"
//           alt="EDYELL riders"
//           fill
//           priority
//           className="object-cover"
//         />
//       </section>

   
//       <section className="px-5 pt-[28px] sm:pt-20">
//         <h1 className="text-center font-inter text-[68px] font-semibold
//  leading-none ">
//           About Us
//         </h1>
//       </section>


//    <section className="mx-auto w-full max-w-[1298px] pt-[60px]">

//   {mainSections.map((section, index) => (
//     <div
//       key={section.number}
//       className={`${index !== 0 ? "mt-[65px]" : ""}`}
//     >

//       {/* NUMBER + TITLE + DESCRIPTION */}
//       <div
//         className="
//           grid
//           grid-cols-1
//           items-center
       
//           sm:grid-cols-[110px_450px_1fr]
     
//         "
//       >

//         {/* NUMBER */}
//         <div className="font-roboto text-[30px] font-normal leading-normal text-[#777]">
//           {section.number}
//         </div>

//         {/* TITLE */}
//         <h2 className="font-roboto text-[44px] font-semibold leading-normal text-black">
//           {section.title}
//         </h2>

//         {/* DESCRIPTION */}
//         <p className="max-w-[735px] gap-40 font-roboto text-[20px] font-normal leading-[44px] text-black">
//           {section.text}
//         </p>

//       </div>

//       {/* IMAGE */}
//  {/* IMAGE */}
// {section.image && (
//   <div className="relative my-25 h-full w-[1300px] overflow-hidden">
//     <Image
//       src={section.image}
//       alt={
//         typeof section.title === "string"
//           ? section.title
//           : "EDYELL riders"
//       }
//       width={1300}
//       height={1600}
//       priority
//       className="object-cover"
//     />
//   </div>
// )}

//     </div>
//   ))}












  

// </section>


// {/* PRODUCT SECTIONS */}
// <section className="mx-auto w-full my-30 max-w-[1298px] ">
//   {productSections.map((section, index) => (
//     <div
//       key={section.title}
//       className={`
//         grid grid-cols-1 items-center gap-[40px]
//         sm:grid-cols-2 sm:gap-[55px]
//         ${index !== 0 ? "mt-[70px]" : ""}
//       `}
//     >
//       {/* TEXT */}
//       <div
//         className={`${
//           section.reverse ? "sm:order-2" : "sm:order-1 "
//         }`}
//       >




//         <p className="font-roboto text-[20px] font-normal leading-[32px] text-uppercase text-[#999]">
//           {section.label}
//         </p>

//         <h2 className="mt-[20px] font-roboto text-[44px] font-semibold leading-[32px] text-black">
//           {section.title}
//         </h2>
// <p className="mt-[23px] font-roboto text-[18px] font-[200] leading-[32px] text-[#000]">
//   {section.text}
// </p>
//       </div>

//       {/* IMAGE */}
//       <div
//         className={`${
//           section.reverse ? "sm:order-1" : "sm:order-2"
//         }`}
//       >
//         <Image
//           src={section.image}
//           alt={section.title}
//           width={600}
//           height={338}
//           className="h-[338px] w-full object-cover"
//         />
//       </div>
//     </div>
//   ))}
// </section>
















//     </main>
//   );
// }




































"use client";

import Image from "next/image";

const mainSections = [
  {
    number: "01",
    title: "01 EDYELL's Brand Story",
    text: `EDYELL is a global brand specializing in professional riding audio and smart equipment. Through acoustic innovation and intelligent technology, we deliver safe, clear, and comfortable riding experiences to riders worldwide`,
    image: "/about/img2.webp",
  },
  {
    number: "02",
    title: "Innovation Drives Every Ride",
    text: `Founded in 2020, Fenman Technologies is the company behind EDYELL. Our products include helmet Bluetooth intercom headsets, noise-canceling microphones, smart handlebar controllers, and waterproof audio accessories. Backed by professional acoustic R&D, outdoor testing, and localized support teams, we create high-quality smart equipment for motorcycle enthusiasts and touring riders worldwide.`,
    image: "/about/img3.webp",
  },
  {
    number: "03",
    title: "Our Mission",
    text: `Our mission is to deliver high-quality riding audio with clear communication and reliable performance, even against the wind. Through acoustic innovation, we make every journey more connected, intelligent, and enjoyable.`,
  },
];

const productSections = [
  {
    label: "BLUETOOTH HEADSETS",
    title: "Discover Riding Audio",
    text: `Designed for everyday motorcycle riding, featuring stable connectivity, easy controls, and comfortable wear for music, calls, and navigation`,
    image: "/about/img4.webp",
    reverse: false,
  },
  {
    label: "BLUETOOTH INTERCOM HEADSETS",
    title: "Experience Seamless Communication",
    text: `Built for long-distance touring and group rides, delivering stable connections, clear communication, and extended battery life.`,
    image: "/about/img5.webp",
    reverse: true,
  },
  {
    label: "RIDING AUDIO & ACCESSORIES",
    title: "Enhance Your Riding Experience",
    text: `Designed for riding and outdoor adventures, combining lightweight construction, smart controls, and outdoor durability to keep you connected.`,
    image: "/about/img6.webp",
    reverse: false,
  },
];

export default function AboutPage() {
  return (
    <main className="w-full overflow-hidden bg-white text-black">



        {/*  HERO  */}
       <section className="relative h-[180px] w-full overflow-hidden sm:h-[220px] lg:h-[300px]">
         <Image
          src="/about/img1.webp"
           alt="EDYELL riders"
          fill
           priority
           className="object-cover"
         />
      </section>

      {/* PAGE TITLE */}
      <section className="px-5 pt-8 sm:pt-12">
        <h1 className="text-center font-roboto text-[28px] font-semibold leading-tight sm:text-[50px]">
          About Us
        </h1>
      </section>

      {/* MAIN ABOUT SECTIONS */}
      <section className="mx-auto  max-w-7xl px-5 pt-8  sm:pt-15">

        {mainSections.map((section, index) => (
          <div
            key={section.number}
            className={`flex flex-col items-center ${
              index !== 0 ? "mt-10 sm:mt-16" : ""
            }`}
          >

            {/* NUMBER AND TITLE */}
            <h2 className="text-center font-roboto text-[19px] font-semibold leading-tight sm:text-[44px]">
             
              {section.title}
            </h2>

            {/* DESCRIPTION */}
            <p className="mx-auto mt-3 max-w-[950px] text-center font-roboto text-[20px] font-normal leading-[44px] text-black sm:mt-4 sm:text-[18px] sm:leading-[2]">
              {section.text}
            </p>

            {/* IMAGE */}
            {section.image && (
              <div className="relative mt-4 aspect-[2.4/1] w-full max-w-[900px] overflow-hidden sm:mt-6">
                <Image
                  src={section.image}
                  alt={section.title}
                  fill
                  sizes="(max-width: 640px) 100vw, 900px"
                  className="object-cover"
                />
              </div>
            )}

          </div>
        ))}

      </section>

      {/* PRODUCT SECTIONS */}
      <section className="mx-auto my-16 flex w-full max-w-[1100px] flex-col gap-10 px-5 sm:my-28 sm:gap-16 sm:px-8">

        {productSections.map((section, index) => (
          <div
            key={section.title}
            className="grid grid-cols-2 items-center gap-4 sm:gap-10"
          >

            {/* TEXT */}
            <div
              className={`min-w-0 ${
                section.reverse ? "order-2" : "order-1"
              }`}
            >
              <p className="font-roboto text-[8px] font-normal uppercase tracking-wide text-[#999] sm:text-[20px]">
                {section.label}
              </p>

              <h2 className="mt-2 font-roboto text-[15px] font-semibold leading-[1.2] sm:mt-3 sm:text-[44px] sm:leading-[1.3]">
                {section.title}
              </h2>

              <p className="mt-2 font-roboto text-[10px] font-normal leading-[1.6] text-black sm:mt-4 sm:text-[18px] sm:leading-[1.8]">
                {section.text}
              </p>
            </div>

            {/* IMAGE */}
            <div
              className={`relative aspect-[1.65/1] w-full overflow-hidden ${
                section.reverse ? "order-1" : "order-2"
              }`}
            >
              <Image
                src={section.image}
                alt={section.title}
                fill
                sizes="(max-width: 640px) 50vw, 500px"
                className="object-cover"
              />
            </div>

          </div>
        ))}

      </section>

    </main>
  );
}
