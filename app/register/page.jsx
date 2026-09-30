
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import {
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (
      !formData.name ||
      !formData.email ||
      !formData.phone ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      setError("Please fill in all fields.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to create your account.");
        return;
      }

      router.push("/login");
    } catch (error) {
      console.error("Registration error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f6f6f5]">

      <div className="flex min-h-screen items-center justify-center px-4 py-5">

        <div className="grid w-full max-w-[1050px] overflow-hidden rounded-2xl border border-[#e5e5e5] bg-white shadow-[0_20px_60px_rgba(0,0,0,0.06)] lg:grid-cols-[0.9fr_1.1fr]">

          {/* =========================================
              BRAND SECTION
          ========================================== */}
          <div className="relative hidden bg-[#151515] p-10 lg:flex lg:flex-col xl:p-12">

            {/* Subtle Accent */}
            <div className="absolute right-0 top-0 h-[220px] w-[220px] rounded-full bg-[#DA291C]/10 blur-[90px]" />

            {/* Logo */}
            <div className="relative z-10">

              <Link href="/" className="inline-flex">
                <div className="rounded-lg px-5 py-3 mb-15  ">
                  <Image
                  src="/edyell-logoo.png"
                    alt="Company Logo"
                    width={400}
                    height={55}
                    className="h-auto w-[145px] object-contain"
                    priority
                  />
                </div>
              </Link>

            </div>

            {/* Main Content */}
            <div className="relative z-10 max-w-[390px]">

              <div className="mb-5 h-[3px] w-10 bg-[#DA291C]" />

              <h2 className="text-3xl font-semibold leading-tight tracking-tight text-white xl:text-4xl">
                Get started with
                <span className="block text-[#DA291C]">
                  your account.
                </span>
              </h2>

              <p className="mt-5 text-sm leading-6 text-white/55">
                Create your account to access our services and manage
                everything from one secure location.
              </p>

              {/* Benefits */}
              <div className="mt-8 space-y-4 border-t border-white/10 pt-6">

                <div className="flex items-center gap-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/5">
                    <ShieldCheck
                      size={17}
                      className="text-[#DA291C]"
                    />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-white">
                      Secure Account
                    </p>

                    <p className="mt-0.5 text-[11px] text-white/40">
                      Your information is protected.
                    </p>
                  </div>

                </div>

                <div className="flex items-center gap-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/5">
                    <ArrowRight
                      size={17}
                      className="text-[#DA291C]"
                    />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-white">
                      Easy Access
                    </p>

                    <p className="mt-0.5 text-[11px] text-white/40">
                      Manage your account in one place.
                    </p>
                  </div>

                </div>

              </div>

            </div>

            {/* Footer */}
            <p className="relative z-10 mt-10 text-[11px] text-white/30">
              © Edyell {new Date().getFullYear()} All rights reserved.
            </p>

          </div>

          {/* =========================================
              REGISTER SECTION
          ========================================== */}
          <div className="flex items-center px-6 py-10 sm:px-10 lg:px-14 xl:px-16">

            <div className="mx-auto w-full max-w-[430px]">

              {/* Mobile Logo */}
              <div className="mb-8 flex justify-center lg:hidden">

                <Link href="/">
                  <Image
                    src="/logo.png"
                    alt="Company Logo"
                    width={170}
                    height={60}
                    className="h-auto w-[160px] object-contain"
                    priority
                  />
                </Link>

              </div>

              {/* Heading */}
              <div className="mb-7">

                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#DA291C]">
                  Create Account
                </p>

                <h1 className="text-[30px] font-semibold tracking-[-0.025em] text-[#151515] sm:text-[34px]">
                  Create your account
                </h1>

                <p className="mt-2 text-sm leading-6 text-[#777]">
                  Enter your details below to get started.
                </p>

              </div>

              {/* Error */}
              {error && (
                <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              {/* Form */}
              <form
                onSubmit={handleSubmit}
                className="space-y-4"
              >

                {/* Full Name */}
                <div>

                  <label
                    htmlFor="name"
                    className="mb-2 block text-[13px] font-medium text-[#222]"
                  >
                    Full Name
                  </label>

                  <input
                    id="name"
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    autoComplete="name"
                    className="h-[52px] w-full rounded-lg border border-[#d8d8d8] bg-white px-4 text-sm text-[#111] outline-none transition duration-200 placeholder:text-[#aaa] hover:border-[#bbb] focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/10"
                  />

                </div>

                {/* Email */}
                <div>

                  <label
                    htmlFor="email"
                    className="mb-2 block text-[13px] font-medium text-[#222]"
                  >
                    Email Address
                  </label>

                  <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    className="h-[52px] w-full rounded-lg border border-[#d8d8d8] bg-white px-4 text-sm text-[#111] outline-none transition duration-200 placeholder:text-[#aaa] hover:border-[#bbb] focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/10"
                  />

                </div>

                {/* Mobile Number */}
                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-[13px] font-medium text-[#222]"
                  >
                    Mobile Number
                  </label>

                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    required
                    minLength={7}
                    maxLength={20}
                    pattern="[+]?[0-9() -]{7,20}"
                    placeholder="Enter your mobile number"
                    value={formData.phone}
                    onChange={handleChange}
                    autoComplete="tel"
                    className="h-[52px] w-full rounded-lg border border-[#d8d8d8] bg-white px-4 text-sm text-[#111] outline-none transition duration-200 placeholder:text-[#aaa] hover:border-[#bbb] focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/10"
                  />
                </div>

                {/* Password */}
                <div>

                  <label
                    htmlFor="password"
                    className="mb-2 block text-[13px] font-medium text-[#222]"
                  >
                    Password
                  </label>

                  <div className="relative">

                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Create a password"
                      value={formData.password}
                      onChange={handleChange}
                      autoComplete="new-password"
                      className="h-[52px] w-full rounded-lg border border-[#d8d8d8] bg-white px-4 pr-12 text-sm text-[#111] outline-none transition duration-200 placeholder:text-[#aaa] hover:border-[#bbb] focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/10"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#888] transition hover:text-[#222]"
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>

                  </div>

                </div>

                {/* Confirm Password */}
                <div>

                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-[13px] font-medium text-[#222]"
                  >
                    Confirm Password
                  </label>

                  <div className="relative">

                    <input
                      id="confirmPassword"
                      type={
                        showConfirmPassword
                          ? "text"
                          : "password"
                      }
                      name="confirmPassword"
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      autoComplete="new-password"
                      className="h-[52px] w-full rounded-lg border border-[#d8d8d8] bg-white px-4 pr-12 text-sm text-[#111] outline-none transition duration-200 placeholder:text-[#aaa] hover:border-[#bbb] focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/10"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(
                          !showConfirmPassword
                        )
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#888] transition hover:text-[#222]"
                      aria-label={
                        showConfirmPassword
                          ? "Hide password"
                          : "Show password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>

                  </div>

                </div>

                {/* Register Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="group mt-2 flex h-[52px] w-full items-center justify-center gap-2 rounded-lg bg-[#DA291C] text-sm font-semibold text-white transition duration-200 hover:bg-[#b92117] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    "Creating Account..."
                  ) : (
                    <>
                      Create Account

                      <ArrowRight
                        size={17}
                        className="transition-transform duration-200 group-hover:translate-x-1"
                      />
                    </>
                  )}
                </button>

              </form>

              <div className="my-4 flex items-center gap-4 text-xs text-[#999]">
                <span className="h-px flex-1 bg-[#e8e8e8]" />
                <span>OR</span>
                <span className="h-px flex-1 bg-[#e8e8e8]" />
              </div>

              <GoogleSignInButton
                onError={setError}
                onSuccess={(user) => router.push(user.role === "admin" ? "/admin" : "/")}
              />

              {/* Login */}
              <div className="mt-3 border-t border-[#eeeeee] pt-6 text-center">

                <p className="text-sm text-[#777]">
                  Already have an account?{" "}

                  <Link
                    href="/login"
                    className="font-semibold text-[#DA291C] transition hover:text-[#b92117] hover:underline"
                  >
                    Sign In
                  </Link>
                </p>

              </div>

              {/* Security */}
              <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-[#999]">

                <ShieldCheck size={14} />

                <span>
                  Your information is securely protected
                </span>

              </div>

            </div>

          </div>

        </div>

      </div>
    </main>
  );
}

