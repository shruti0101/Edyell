"use client";

import { use, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, KeyRound, ShieldCheck } from "lucide-react";

export default function ForgotPasswordPage({ searchParams }) {
  const params = use(searchParams);
  const [email, setEmail] = useState(typeof params.email === "string" ? params.email : "");
  const [token, setToken] = useState(typeof params.token === "string" ? params.token : "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (token && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(
        token ? "/api/auth/password-reset/confirm" : "/api/auth/password-reset/request",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(token ? { email, token, password } : { email }),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        setError(data.message || "Unable to complete the request.");
        return;
      }

      if (token) {
        setMessage("Password updated. You can now sign in.");
        setToken("");
        setPassword("");
        setConfirmPassword("");
        window.history.replaceState(null, "", "/forgot-password");
      } else {
        setMessage(data.message);
      }
    } catch (requestError) {
      console.error("Password reset error:", requestError);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f6f6f5]">
      <div className="flex min-h-screen items-center justify-center px-4 py-10">
        <div className="grid w-full max-w-[1050px] overflow-hidden rounded-2xl border border-[#e5e5e5] bg-white shadow-[0_20px_60px_rgba(0,0,0,0.06)] lg:grid-cols-[0.9fr_1.1fr]">
          <section className="relative hidden bg-[#151515] p-10 lg:flex lg:flex-col lg:justify-between xl:p-12">
            <Link href="/" className="relative z-10 inline-flex w-fit rounded-lg px-5 py-3">
              <Image
                src="/edyell-logoo.png"
                alt="Edyell"
                width={400}
                height={55}
                className="h-auto w-[145px] object-contain"
                priority
              />
            </Link>
            <div className="relative z-10 max-w-[390px]">

              <h2 className="text-3xl font-semibold leading-tight text-white xl:text-4xl">
                Back into your
                <span className="block text-[#DA291C]">account, securely.</span>
              </h2> 
              
              <p className="mt-5 text-sm leading-6 text-white/55">
                Reset your password using a one-time link sent to your email.
              </p>
              <div className="mt-8 flex items-center gap-3 border-t border-white/10 pt-6">
                <ShieldCheck size={18} className="text-[#DA291C]" />
                <span className="text-xs text-white/60">Reset links expire after 30 minutes.</span>
              </div>
            </div>
            <p className="relative z-10 text-[11px] text-white/30">
              © Edyell {new Date().getFullYear()} All rights reserved.
            </p>
          </section>

          <section className="flex items-center px-6 py-10 sm:px-10 lg:px-14 xl:px-16">
            <div className="mx-auto w-full max-w-[430px]">
              <div className="mb-8 flex justify-center lg:hidden">
                <Image
                  src="/logo.png"
                  alt="Edyell"
                  width={170}
                  height={60}
                  className="h-auto w-[160px] object-contain"
                  priority
                />
              </div>

              <Link href="/login" className="mb-8 inline-flex items-center gap-2 text-sm text-[#777] hover:text-[#151515]">
                <ArrowLeft size={16} /> Back to sign in
              </Link>

              <div className="mb-7 mt-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#DA291C]">
                  {token ? "Choose a new password" : "Account recovery"}
                </p>
                <h1 className="text-[30px] font-semibold text-[#151515] sm:text-[34px]">
                  {token ? "Reset your password" : "Forgot your password?"}
                </h1>
                <p className="mt-2.5 text-sm leading-6 text-[#777]">
                  {token
                    ? `Create a new password for ${email}.`
                    : "Enter your account email and we will send you a reset link."}
                </p>
              </div>

              {error && (
                <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}
              {message && (
                <div role="status" className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                  {message}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="reset-email" className="mb-2 block text-[13px] font-medium text-[#222]">
                    Email Address
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    required
                    readOnly={Boolean(token)}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Enter your email"
                    className="h-[52px] w-full rounded-lg border border-[#d8d8d8] bg-white px-4 text-sm text-[#111] outline-none placeholder:text-[#aaa] focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/10 read-only:bg-[#f6f6f5]"
                  />
                </div>

                {token && (
                  <>
                    <div>
                      <label htmlFor="new-password" className="mb-2 block text-[13px] font-medium text-[#222]">
                        New Password
                      </label>
                      <input
                        id="new-password"
                        type="password"
                        autoComplete="new-password"
                        minLength={6}
                        required
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="At least 6 characters"
                        className="h-[52px] w-full rounded-lg border border-[#d8d8d8] bg-white px-4 text-sm text-[#111] outline-none placeholder:text-[#aaa] focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/10"
                      />
                    </div>
                    <div>
                      <label htmlFor="confirm-password" className="mb-2 block text-[13px] font-medium text-[#222]">
                        Confirm New Password
                      </label>
                      <input
                        id="confirm-password"
                        type="password"
                        autoComplete="new-password"
                        minLength={6}
                        required
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        placeholder="Enter your new password again"
                        className="h-[52px] w-full rounded-lg border border-[#d8d8d8] bg-white px-4 text-sm text-[#111] outline-none placeholder:text-[#aaa] focus:border-[#DA291C] focus:ring-2 focus:ring-[#DA291C]/10"
                      />
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={loading || (Boolean(token) && !email)}
                  className="group flex h-[52px] w-full items-center justify-center gap-2 rounded-lg bg-[#DA291C] text-sm font-semibold text-white transition hover:bg-[#b92117] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading
                    ? token ? "Updating password..." : "Sending reset link..."
                    : token ? "Update Password" : <>Send Reset Link<ArrowRight size={17} /></>}
                </button>
              </form>

              <p className="mt-7 text-center text-sm text-[#777]">
                Remembered it? <Link href="/login" className="font-semibold text-[#DA291C] hover:underline">Sign in</Link>
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}