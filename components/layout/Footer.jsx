"use client";
import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  const handleScrollTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer className="w-full bg-black text-white">
      {/* Main Footer */}
      <div className="mx-auto flex min-h-[500px] max-w-[1500px] flex-col justify-between px-6 py-[45px] lg:px-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <Image
              src="/edyell-logoo.png"
              alt="Edyell"
              width={105}
              height={105}
              className="mb-[18px] object-contain"
            />

   

            <div className="flex flex-col gap-[9px] text-[12px]  text-white">
            Stay connected, ride smarter. EDYELL delivers innovative motorcycle communication solutions designed to keep you connected through every journey.
            </div>

            <div className="mt-[16px] flex items-center gap-[15px]">
              <Link href="www.facebook.com/edyellofficial1" aria-label="Facebook">
                <Image src="/fb.png" alt="Facebook" width={26} height={26} />
              </Link>

              <Link href="www.instagram.com/edyellofficial/" aria-label="Instagram">
                <Image
                  src="/insta.png"
                  alt="Instagram"
                  width={26}
                  height={26}
                />
              </Link>

              <Link href="www.youtube.com/@edyellindia" aria-label="YouTube">
                <Image src="/yt.png" alt="YouTube" width={32} height={32} />
              </Link>

              {/* <Link href="in.pinterest.com/Edyellindia/" aria-label="LinkedIn">
                <Image
                  src="/linkedin.webp"
                  alt="LinkedIn"
                  width={26}
                  height={26}
                  className="object-contain"
                />
              </Link> */}

              <Link href="www.threads.com/@edyellofficial" aria-label="Threads">
                <Image
                  src="/thread.png"
                  alt="Threads"
                  width={30}
                  height={30}
                  className="object-contain"
                />
              </Link>

              <Link href="in.pinterest.com/Edyellindia/" aria-label="Pinterest">
                <Image
                  src="/pinterest.png"
                  alt="Pinterest"
                  width={26}
                  height={26}
                  className="object-contain"
                />
              </Link>
            </div>
          </div>

          {/* Why Buy From Us */}
          <div>
            <h3 className="mb-[18px] text-[16px] font-normal uppercase">
              WHY BUY FROM US
            </h3>

            <div className="flex flex-col gap-[10px] text-[13px] capitalize">
              <Link
                className="transition-colors hover:text-[#DA291C]"
                href="/after-sales-service"
              >
                after sales service Policy
              </Link>

              {/* <Link className="transition-colors hover:text-[#DA291C]" href="#">
                Terms and Conditions
              </Link>
              <Link className="transition-colors hover:text-[#DA291C]" href="#">
                E-Waste
              </Link>
              <Link className="transition-colors hover:text-[#DA291C]" href="#">
                Our Dealers
              </Link> */}
            </div>
          </div>

          {/* My Account */}
          <div>
            <h3 className="mb-[18px] text-[16px] font-normal uppercase">
              MY ACCOUNT
            </h3>

            <div className="flex flex-col gap-[10px] text-[13px]">
              <Link className="transition-colors hover:text-[#DA291C]" href="/account">
                My Account
              </Link>
              <Link
                className="transition-colors hover:text-[#DA291C]"
                href="/cart"
              >
                Cart
              </Link>
              <Link
                className="transition-colors hover:text-[#DA291C]"
                href="/shop"
              >
                Shop
              </Link>
              <Link
                className="transition-colors hover:text-[#DA291C]"
                href="/warranty-terms"
              >
                Warranty Terms
              </Link>
              {/* <Link className="transition-colors hover:text-[#DA291C]" href="#">
                Become A Edyell Dealer
              </Link> */}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-[18px] text-[16px] font-normal ">QUICK LINKS</h3>

            <div className="flex flex-col gap-[10px] text-[13px] capitalize">
              <Link
                className="transition-colors hover:text-[#DA291C]"
                href="/about-us"
              >
                about us
              </Link>

              <Link
                className="transition-colors hover:text-[#DA291C]"
                href="/support"
              >
                support
              </Link>
              <Link
                className="transition-colors hover:text-[#DA291C]"
                href="/user-manual"
              >
                user manual
              </Link>
              <Link
                className="transition-colors hover:text-[#DA291C]"
                href="/blog"
              >
                Articles
              </Link>
              <Link
                className="transition-colors hover:text-[#DA291C]"
                href="/tutorial-videos"
              >
                tutorial videos
              </Link>
              {/* <Link
                className="transition-colors hover:text-[#DA291C]"
                href="/edyell-app"
              >
                Edyell apps
              </Link> */}
              {/* <Link
                className="transition-colors hover:text-[#DA291C]"
                href="/blog"
              >
                Stories &amp; Guides
              </Link> */}
            </div>
          </div>

          {/* Company Details */}
          <div className="text-[13px] leading-normal">
            <h3 className="mb-[5px] uppercase">
              FENMAN TECHNOLOGIES INDIA
              <br />
              PRIVATE LIMITED
            </h3>

            <Link
              className="transition-colors hover:text-[#DA291C]"
              href="mailto:support@fenman.in"
            >
              support@fenman.in
            </Link>

            <Link
              href="tel:+918882786235"
              className="mt-[8px] block underline transition-colors hover:text-[#DA291C]"
            >
              +91 8882786235
            </Link>

            <p className="mt-[8px] max-w-[180px]">
              184 - Ground Floor, G Block, Sector 63 Noida,
              <br />
              Uttar Pradesh 201309
            </p>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-auto pt-[80px]">
          <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-center">
            {/* Copyright */}
            <div className="flex items-center gap-[18px] text-[10px] text-white">
              <span>
                © {new Date().getFullYear()} EDYELL BY FENMAN TECHNOLOGIES PVT.
                LTD.
              </span>

              {/* <Link href="#" className="underline">
                PRIVACY POLICY
              </Link>

              <span>|</span>

              <Link href="#" className="underline">
                TERMS OF USE
              </Link> */}
            </div>

            {/* Payment Methods */}
            <div>
              <Image
                src="/payment.png"
                alt="Payment Methods"
                width={400}
                height={106}
                className="h-auto w-full"
              />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
