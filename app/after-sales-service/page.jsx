import React from "react";
import Image from "next/image";
const page = () => {
  return (
    <div>
      {/*  HERO  */}
      <section className="relative h-[180px] w-full overflow-hidden sm:h-[220px] lg:h-[300px]">
        <Image
          src="/after-sales.webp"
          alt="EDYELL riders"
          fill
          priority
          className="object-cover"
        />
      </section>

      <section className="px-5 py-[20px] sm:pt-16">
        <h1
          className="text-center font-inter text-[68px] font-semibold
       leading-none "
        >
          After-sales Service
        </h1>
      </section>

      <main className="w-full bg-white pb-[300px] text-black">
        <section className="mx-auto w-full max-w-[1000px] px-[40px] py-[28px]">
          {/* TITLE */}

          <h2 className="font-roboto text-[24px] font-semibold leading-[36px]">
            EDYELL After-sales Service Policy Standard
          </h2>

          {/* INTRO */}
          <div className="mt-[10px]  font-roboto text-[14px] font-normal  text-[#151515] leading-[36px]">
            <p>
              To guarantee your user experience, EDYELL provides standardized
              after-sales support for products under warranty. This policy
              applies to all EDYELL products sold through official channels
              (including but not limited to main units, microphones, speakers,
              bases and other components).
            </p>
          </div>

          {/* SECTION I */}
          <section className="mt-[14px]">
            <h2 className="font-roboto text-[24px] font-semibold leading-[36px]">
              I. Service Instructions
            </h2>

            <ul className="mt-[10px]   font-roboto text-[14px] font-extralight leading-[36px]">
              <li>
                EDYELL after-sales service follows the principle of **Inspection
                Confirmation & Standard Replacement**, and manual disassembly
                repair service is not available.
              </li>

              <li>
                If EDYELL inspection confirms a non-artificial quality defect
                within the warranty period, EDYELL will offer replacement of
                corresponding functional components.
              </li>

              <li>
                Replacement is limited to functional parts including but not
                limited to main units, microphones, speakers and bases. The
                final replaceable parts are subject to official inspection
                results.
              </li>
            </ul>
          </section>

          {/* SECTION II */}
          <section className="mt-[12px]">
            <h2 className="font-roboto text-[24px] font-semibold leading-[36px]">
              II. Warranty Period
            </h2>

            <ol className="mt-[10px] list-decimal pl-[16px] font-roboto text-[14px] font-extralight leading-[36px]">
              <li>
                EDYELL products come with a 1-year warranty starting from the
                original purchase date (the exact term shall be subject to the
                product model manual, outer package or official webpage
                marking).
              </li>

              <li>
                Users must provide valid purchase proof and product SN code when
                submitting an after-sales application.
              </li>

              <li>
                If complete purchase proof cannot be provided, EDYELL will
                calculate the warranty start date based on the production date
                indicated by the SN code.
              </li>

              <li>
                Replaced components inherit the remaining warranty period of the
                original order; no separate warranty extension will be granted.
              </li>
            </ol>
            <p className="text-[14px] mt-6 font-light leading-[24px]">
              Warm Reminder: Please properly keep your purchase invoice, order
              screenshots and other purchase vouchers to fully enjoy all
              warranty benefits.
            </p>
          </section>

          {/* SECTION III */}
          <section className="mt-[12px]">
            <h2 className="font-roboto text-[24px] font-semibold leading-[36px]">
              III. Logistics Cost Regulations
            </h2>

            <ul className="mt-[10px]   font-roboto text-[14px] font-normal leading-[36px]">
              <li>
                The after-sales service adopts the **Sender Bears Shipping Fee**
                rule:
              </li>

              <li>
                - Users shall cover all shipping fees when sending defective
                products back to EDYELL after-sales center.
              </li>

              <li>
                - EDYELL shall bear the return shipping fee only for products
                that pass inspection and qualify for free component replacement.
              </li>

              <p className="text-[14px] mt-6 font-light leading-[24px]">
                Note: If a product fails warranty inspection and is returned as
                original, the return freight shall still be borne by the user.
              </p>
            </ul>
          </section>

          {/* SECTION IV */}
          <section className="mt-[12px]">
            <h2 className="font-roboto text-[24px] font-semibold leading-[36px]">
              IV. Exclusions from Warranty Coverage
            </h2>

            <ul className="mt-[10px]   font-roboto text-[14px] font-normal leading-[36px]">
              <li>
                EDYELL reserves the right to reject free replacement for any of
                the following conditions:
              </li>

              <li>
                1. The product has expired its official stated warranty term.
              </li>

              <li>
                2. The device has been disassembled, modified or repaired by
                personnel without official EDYELL authorization.
              </li>

              <li>
                3. Functional failures caused by improper use, storage or
                maintenance against the User Manual requirements.
              </li>

              <li>
                4. Obvious man-made damage including but not limited to drops &
                impacts, liquid ingress, sand intrusion, high-temperature
                burning, high-voltage breakdown and other physical injuries.
              </li>

              <li>
                5. Cosmetic wear from daily use (scratches, dents, paint
                peeling, etc.) is not covered under this warranty.
              </li>

              <li>
                6. Valid SN code or complete purchase proof cannot be provided,
                or the vouchers show forgery, alteration or inconsistent
                information.
              </li>

              <p className="text-[14px] mt-6 font-light leading-[24px]">
                Note: If a product fails warranty inspection and is returned as
                original, the return freight shall still be borne by the user.
              </p>
            </ul>
          </section>

          {/* section V */}

          <section className="mt-[12px]">
            <h2 className="font-roboto text-[24px] font-semibold leading-[36px]">
              V. After-sales Process Guide
            </h2>



            <ol className="mt-[10px] list-decimal pl-[16px] font-roboto text-[14px] font-extralight leading-[36px]">
              <li>Customer Service Contact Channel</li>

              <p>
                Access the official WeChat Official Account 【EDYELL Helmet
                Intercom】 → Service Center → After-sales Service, or input the
                keyword "After-sales Service" in the chat box to connect online
                customer service and obtain operation guidelines.
              </p>

              <li>Submit After-sales Application</li>

              <p>
                Fill in product information and personal contact details as
                prompted on the system page. A dedicated after-sales work order
                will be automatically generated after submission.To speed up
                review, we recommend you communicate with EDYELL WeChat customer
                service before submission, or upload real photos and videos of
                device faults in advance as instructed, to help staff accurately
                verify warranty eligibility.
              </p>

              <li> Product Shipment</li>

              <p>
                After successful work order creation, the system will send the
                return address and packaging guidelines. Securely pack your
                device and ship it to the designated after-sales address. It is
                advised to inform customer service of your work order number
                before shipment to match logistics and order information
                correctly.
              </p>

              <li> Inspection & Return Shipment</li>

              <p>
               EDYELL after-sales center will conduct professional inspection upon receiving your device. Units eligible for free replacement will have components replaced and shipped back to users. <br /> Users may track real-time logistics status in the work order system, marking the completion of the full after-sales process.
              </p>
            </ol>
          
          </section>




{/* section VI */}




    <section className="mt-[12px]">
            <h2 className="font-roboto text-[24px] font-semibold leading-[36px]">
            VI. Special Statements
            </h2>

            <ol className="mt-[10px] list-decimal pl-[16px] font-roboto text-[14px] font-extralight leading-[36px]">
              <li>
               Scope of Application: This policy only applies to EDYELL devices sold via official authorized channels in Chinese Mainland and still within warranty. For products sold in Hong Kong, Macao and Taiwan regions of China, please refer to announcements issued by local authorized distributors.
              </li>

              <li>
                EDYELL reserves the right to supplement, adjust and interpret this after-sales policy based on operational demands. All updated terms shall prevail as published on official EDYELL channels.
              </li>

              <li>
               For special individual cases, EDYELL may provide personalized after-sales support according to actual conditions.
              </li>

              <li>
                Customers are advised to fully read and understand all clauses in this policy before submitting an after-sales request. Contact official EDYELL customer service for clarification if you have any doubts about service terms.
              </li>
            </ol>
         
          </section>





        </section>
      </main>
    </div>
  );
};

export default page;
