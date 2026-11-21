"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Eye, EyeOff, ArrowRight, ArrowLeft, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loginMethod, setLoginMethod] = useState("password");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpMessage, setOtpMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Invalid email or password.");
        return;
      }

      toast.success(`Welcome ${data.user.name || "back"}!`);
      if (data.user.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/");
      }
    } catch (error) {
      console.error("Login error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    setError("");
    setOtpMessage("");
    if (!email) {
      setError("Enter your email address first.");
      return;
    }

    try {
      setOtpLoading(true);
      const response = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.message || "Unable to send a sign-in code.");
        return;
      }
      setOtpSent(true);
      setOtpMessage(data.message);
    } catch (error) {
      console.error("OTP request error:", error);
      setError("Unable to send a sign-in code. Please try again.");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setError("");


    try {
      setOtpLoading(true);
      const response = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: otpCode }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.message || "That code is invalid or expired.");
        return;
      }
      toast.success(`Welcome ${data.user.name || "back"}!`);
      router.push(data.user.role === "admin" ? "/admin" : "/");
    } catch (error) {
      console.error("OTP verification error:", error);
      setError("Unable to verify the code. Please try again.");
    } finally {
      setOtpLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f6f6f5]">
      <div className="flex min-h-screen items-center justify-center px-4 py-10">
        <div className="grid w-full max-w-[1050px] overflow-hidden rounded-2xl border border-[#e5e5e5] bg-white shadow-[0_20px_60px_rgba(0,0,0,0.06)] lg:grid-cols-[0.9fr_1.1fr]">
          {/* 
              BRAND SECTION
           */}
          <div className="relative hidden bg-[#151515] p-10 lg:flex lg:flex-col lg:justify-between xl:p-12">
            {/* Subtle red accent */}
            <div className="absolute right-0 top-0 h-[220px] w-[220px] rounded-full bg-[#DA291C]/10 blur-[90px]" />

            {/* Logo */}
            <div className="relative z-10">
              <Link href="/" className="">
                <Image
                  src="/edyell-logoo.png"
                  alt="Company Logo"
                  width={200}
                  height={55}
                  className=" object-contain"
                  priority
                />
              </Link>
            </div>

            {/* Content */}
            <div className="relative z-10 max-w-[390px]">
              <h2 className="text-3xl font-semibold leading-tight tracking-tight text-white xl:text-4xl">
                Welcome to your
                <span className="block text-[#DA291C]">account portal.</span>
              </h2>

              <p className="mt-5 text-sm leading-6 text-white/55">
                Access your account and manage your services securely from one
                convenient location.
              </p>

              <div className="mt-8 flex items-center gap-3 border-t border-white/10 pt-6">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5">
                  <ShieldCheck size={17} className="text-[#DA291C]" />
                </div>

                <div>
                  <p className="text-xs font-medium text-white">
                    Secure Access
                  </p>

                  <p className="mt-0.5 text-[11px] text-white/40">
                    Your information is protected with us.
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <p className="relative z-10 text-[11px] text-white/30">
              © Edyell {new Date().getFullYear()} All rights reserved.
            </p>
          </div>

          {/* 
              LOGIN SECTION
           */}
          <div className="flex items-center px-6 py-10 sm:px-10 lg:px-14 xl:px-16">
            <div className="w-full max-w-[430px] mx-auto">
              {/* Mobile Logo */}
              <div className="mb-8 flex justify-center lg:hidden">
                <Image
                  src="/invoice.png"
                  alt="Company Logo"
                  width={170}
                  height={60}
                  className="h-auto w-[160px] object-contain"

                  priority
                />
              </div>

              {/* Heading */}
              <div className="mb-8">
                <p className="hidden md:block mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#DA291C]">
                  Account Login
                </p>

                <h1 className="text-center md:text-start text-[30px] font-semibold tracking-[-0.025em] text-[#151515] sm:text-[34px]">
                  Sign in to your account
                </h1>

                <p
                  className="text-center md:text-start mt-2.5 text-sm leading-6 tex
                t-[#777]"
                >
                  Enter your credentials to continue.
                </p>
              </div>

              {/* Error */}
              <div className="mb-5 grid grid-cols-2 rounded-lg bg-[#f3f3f2] p-1">
                <button
                  type="button"
                  aria-pressed={loginMethod === "password"}
                  onClick={() => setLoginMethod("password")}
                  className={`h-10 rounded-md text-sm font-medium transition ${loginMethod === "password" ? "bg-white text-[#151515] shadow-sm" : "text-[#777]"}`}
                >
                  Password
                </button>
                <button
                  type="button"
                  aria-pressed={loginMethod === "otp"}
                  onClick={() => setLoginMethod("otp")}
                  className={`h-10 rounded-md text-sm font-medium transition ${loginMethod === "otp" ? "bg-white text-[#151515] shadow-sm" : "text-[#777]"}`}
                >
                  Email code
                </button>
              </div>

              {error && (
                <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}
              {otpMessage && !error && (
                <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                  {otpMessage}
                </div>
              )}



              {/* Form */}
              <form
                onSubmit={
                  loginMethod === "password" ? handleSubmit : handleOtpSubmit
                }
                className="space-y-5"
              >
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
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    autoComplete="email"
                    className="h-[52px] w-full rounded-lg border border-[#d8d8d8] bg-white px-4 text-sm text-[#111] outline-none transition duration-200 placeholder:text-[#aaa] hover:border-[#bbb] focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/10"
                  />
                </div>

                {loginMethod === "password" ? (
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label
                        htmlFor="password"
                        className="text-[13px] font-medium text-[#222]"
                      >
                        Password
                      </label>

                      <Link
                        href="/forgot-password"
                        className="text-xs font-medium text-[#DA291C] transition hover:text-[#b82016]"
                      >
                        Forgot Password?
                      </Link>
                    </div>

                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        className="h-[52px] w-full rounded-lg border border-[#d8d8d8] bg-white px-4 pr-12 text-sm text-[#111] outline-none transition duration-200 placeholder:text-[#aaa] hover:border-[#bbb] focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/10"
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#888] transition hover:text-[#222]"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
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
                ) : (
                  <div>
                    <label
                      htmlFor="otpCode"
                      className="mb-2 block text-[13px] font-medium text-[#222]"
                    >
                      Email verification code
                    </label>
                    <input
                      id="otpCode"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) =>
                        setOtpCode(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="Enter 6-digit code"
                      disabled={!otpSent}
                      className="h-[52px] w-full rounded-lg border border-[#d8d8d8] bg-white px-4 text-sm tracking-[0.2em] text-[#111] outline-none placeholder:tracking-normal placeholder:text-[#aaa] focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/10 disabled:bg-[#f6f6f5]"
                    />
                  </div>
                )}

                {/* Login Button */}
                {loginMethod === "password" ? (
                  <button
                    type="submit"
                    disabled={loading}
                    className="group flex h-[52px] w-full items-center justify-center gap-2 rounded-lg bg-[#DA291C] text-sm font-semibold text-white transition duration-200 hover:bg-[#b92117] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      "Signing in..."
                    ) : (
                      <>
                        Sign In
                        <ArrowRight
                          size={17}
                          className="transition-transform duration-200 group-hover:translate-x-1"
                        />
                      </>
                    )}
                  </button>
                ) : otpSent ? (
                  <button
                    type="submit"
                    disabled={otpLoading || otpCode.length !== 6}
                    className="flex h-[52px] w-full items-center justify-center gap-2 rounded-lg bg-[#DA291C] text-sm font-semibold text-white transition hover:bg-[#b92117] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {otpLoading ? "Verifying..." : "Verify and sign in"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={otpLoading}
                    className="flex h-[52px] w-full items-center justify-center gap-2 rounded-lg
                    
                    bg-[#DA291C] text-sm font-semibold text-white transition hover:bg-[#b92117] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {otpLoading ? "Sending code..." : "Send email code"}
                  </button>
                )}
              </form>

              {/* Register */}
              <div className="mt-5 border-t border-[#eeeeee] pt-6 text-center">
                <p className="text-sm text-[#777]">
                  Don&apos;t have an account?{" "}
                  <Link
                    href="/register"
                    className="font-semibold text-[#DA291C] hover:underline"
                  >
                    Create Account
                  </Link>
                </p>

                <Link
                  href="/"
                  className=" mt-3 z-50 inline-flex items-center gap-2 rounded-lg border border-[#e5e5e5] bg-white px-4 py-2.5 text-sm font-medium text-[#333] shadow-sm transition-all duration-200 hover:border-[#DA291C] hover:text-[#DA291C] sm:left-8 sm:top-8"
                >
                  <ArrowLeft size={17} />
                  Back to Home
                </Link>
              </div>

              {/* Security */}
              <div className="mt-6 flex items-center justify-center gap-2 text-[11px] text-[#999]">
                <ShieldCheck size={14} />

                <span>Secure and encrypted login</span>
              </div>

              
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
