"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Copy,
  Gift,
  Headphones,
  LogIn,
  LogOut,
  Package,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";

const accountSections = [
  { id: "profile", label: "Profile", icon: UserRound },
  { id: "orders", label: "Orders", icon: Package },
  { id: "rewards", label: "Rewards", icon: Gift },
  { id: "help", label: "Help center", icon: Headphones },
  { id: "policies", label: "Policies", icon: ShieldCheck },
];

const fieldClass =
  "mt-2 h-12 w-full border border-black/15 bg-white px-3 text-sm outline-none transition focus:border-[#DA291C]";

export default function AccountPage() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [activeSection, setActiveSection] = useState("profile");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [coupons, setCoupons] = useState([]);
  const [couponsLoading, setCouponsLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const [logoutNotice, setLogoutNotice] = useState("");

  useEffect(() => {
    async function loadAccount() {
      try {
        const [response, couponsResponse] = await Promise.all([
          fetch("/api/auth/me", { cache: "no-store" }),
          fetch("/api/coupons", { cache: "no-store" }),
        ]);

        if (couponsResponse.ok) {
          const couponData = await couponsResponse.json();
          setCoupons(couponData.success ? couponData.coupons || [] : []);
        }

        if (!response.ok) return;
        const data = await response.json();
        if (!data.success || !data.user) return;

        const account = {
          name: data.user.name || "",
          email: data.user.email || "",
          phone: data.user.phone || "",
        };
        setUser(account);
        setForm(account);
      } catch {
        setError("We couldn't load your account. Please refresh the page.");
      } finally {
        setCouponsLoading(false);
        setLoading(false);
      }
    }

    loadAccount();
  }, []);

  async function saveProfile(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || "Unable to save your profile.");
        return;
      }

      setUser(data.user);
      setForm(data.user);
      setMessage("Your profile has been updated.");
    } catch {
      setError("Unable to save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    setSigningOut(true);
    setError("");

    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      const data = await response.json();
      if (!response.ok || !data.success) {
        setError(data.message || "Unable to sign out. Please try again.");
        return;
      }

      setUser(null);
      setForm({ name: "", email: "", phone: "" });
      setActiveSection("profile");
      setLogoutNotice("You have been signed out.");
    } catch {
      setError("Unable to sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  async function copyCoupon(code) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(""), 1800);
    } catch {
      setError(`Copy isn't available here. Use coupon code ${code} at checkout.`);
    }
  }

  const activeItem = accountSections.find((item) => item.id === activeSection);

  return (
    <main className="min-h-[65vh] bg-[#f6f6f4] px-4 py-10 text-[#171717] sm:px-8 sm:py-14">
      <div className="mx-auto max-w-295">
        <div className="flex flex-col justify-between gap-5 border-b border-black/10 pb-7 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#DA291C]">
              EDYELL / CUSTOMER ACCOUNT
            </p>
            <h1 className="mt-3 text-[32px] font-semibold leading-tight sm:text-[40px]">
              {user ? `Hello, ${user.name.split(" ")[0]}` : "Your account"}
            </h1>
            <p className="mt-2 text-sm text-black/55">
              Your details, orders and customer care in one place.
            </p>
          </div>
          {user && (
            <div className="flex flex-col items-start gap-3 sm:items-end">
              <p className="text-sm text-black/55">Signed in as {user.email}</p>
              <button
                type="button"
                onClick={signOut}
                disabled={signingOut}
                className="inline-flex h-10 items-center gap-2 border border-black/15 bg-white px-4 text-sm font-semibold transition hover:border-[#DA291C] hover:text-[#DA291C] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut size={16} /> {signingOut ? "Signing out..." : "Sign out"}
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="py-16 text-sm text-black/55">Loading your account...</div>
        ) : !user ? (
          <section className="mx-auto max-w-130 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center border border-black/10 bg-white">
              <UserRound size={23} strokeWidth={1.6} />
            </div>
            <h2 className="mt-5 text-2xl font-semibold">Sign in to continue</h2>
            <p className="mt-2 text-sm leading-6 text-black/55">
              Your profile and order information are available after you sign in.
            </p>
            <Link
              href="/login"
              className="mt-6 inline-flex h-11 items-center justify-center gap-2 bg-[#DA291C] px-5 text-sm font-semibold text-white transition hover:bg-black"
            >
              <LogIn size={16} /> Sign in
            </Link>
            <p className="mt-4 text-sm text-black/55">
              New to EDYELL? <Link className="text-[#DA291C] underline" href="/register">Create an account</Link>
            </p>
            {error && <p className="mt-4 text-sm text-[#DA291C]">{error}</p>}
            {logoutNotice && <p role="status" className="mt-4 text-sm text-green-700">{logoutNotice}</p>}
          </section>
        ) : (
          <div className="grid gap-8 py-8 md:grid-cols-[220px_minmax(0,1fr)] md:gap-12 md:py-10">
            <nav aria-label="Account sections" className="flex gap-2 overflow-x-auto md:block md:space-y-1">
              {accountSections.map((item) => {
                const Icon = item.icon;
                const selected = item.id === activeSection;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(item.id);
                      setMessage("");
                      setError("");
                    }}
                    aria-current={selected ? "page" : undefined}
                    className={`flex h-11 shrink-0 items-center gap-3 border-l-2 px-3 text-left text-sm transition md:w-full ${selected ? "border-[#DA291C] bg-white font-semibold text-black" : "border-transparent text-black/60 hover:bg-white hover:text-black"}`}
                  >
                    <Icon size={17} strokeWidth={1.7} />
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <section className="min-w-0">
              <div className="mb-7 flex items-center gap-3 border-b border-black/10 pb-5">
                {activeItem && <activeItem.icon size={20} strokeWidth={1.7} className="text-[#DA291C]" />}
                <h2 className="text-xl font-semibold">{activeItem?.label}</h2>
              </div>

              {activeSection === "profile" && (
                <form onSubmit={saveProfile} className="max-w-155">
                  <p className="mb-6 text-sm leading-6 text-black/55">
                    Keep your contact details up to date so we can help with your purchases.
                  </p>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <label className="text-xs font-semibold text-black/65">
                      Full name
                      <input required autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={fieldClass} />
                    </label>
                    <label className="text-xs font-semibold text-black/65">
                      Email address
                      <input required type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={fieldClass} />
                    </label>
                    <label className="text-xs font-semibold text-black/65 sm:col-span-2">
                      Phone number
                      <input type="tel" autoComplete="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className={fieldClass} placeholder="Add a phone number" />
                    </label>
                  </div>
                  {message && <p role="status" className="mt-4 text-sm text-green-700">{message}</p>}
                  {error && <p role="alert" className="mt-4 text-sm text-[#DA291C]">{error}</p>}
                  <button disabled={saving} type="submit" className="mt-6 inline-flex h-11 items-center gap-2 bg-black px-5 text-sm font-semibold text-white transition hover:bg-[#DA291C] disabled:cursor-not-allowed disabled:opacity-60">
                    <Save size={16} /> {saving ? "Saving..." : "Save changes"}
                  </button>
                </form>
              )}

              {activeSection === "orders" && (
                <div className="max-w-155 border border-black/10 bg-white px-6 py-10 text-center sm:px-10">
                  <Package size={28} strokeWidth={1.5} className="mx-auto text-black/45" />
                  <h3 className="mt-4 text-lg font-semibold">No orders to show yet</h3>
                  <p className="mx-auto mt-2 max-w-97.5 text-sm leading-6 text-black/55">
                    Order history will appear here once orders are available on your account.
                  </p>
                  <Link href="/shop" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#DA291C] hover:text-black">
                    Explore the shop <ArrowUpRight size={16} />
                  </Link>
                </div>
              )}

              {activeSection === "rewards" && (
                <div className="max-w-190">
                  {couponsLoading ? (
                    <p className="py-8 text-sm text-black/55">Loading current offers...</p>
                  ) : coupons.length === 0 ? (
                    <div className="border border-black/10 bg-white px-6 py-10">
                      <Gift size={25} className="text-[#DA291C]" />
                      <h3 className="mt-4 text-lg font-semibold">No active offers right now</h3>
                      <p className="mt-2 text-sm text-black/55">New coupon offers will appear here when available.</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-black/10 border-y border-black/10">
                      {coupons.map((coupon) => (
                        <article key={coupon._id || coupon.code} className="grid gap-5 bg-white px-5 py-5 sm:grid-cols-[1fr_auto] sm:items-center sm:px-6">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#DA291C]">{coupon.code}</p>
                            <h3 className="mt-1 text-lg font-semibold">{coupon.title}</h3>
                            <p className="mt-1 text-sm leading-6 text-black/55">
                              {coupon.description || `Save ${coupon.discountType === "percent" ? `${coupon.discountValue}%` : `₹${Number(coupon.discountValue).toFixed(2)}`} on your order.`}
                            </p>
                            {Number(coupon.minimumOrderAmount) > 0 && (
                              <p className="mt-2 text-xs text-black/45">Minimum order ₹{Number(coupon.minimumOrderAmount).toFixed(2)}</p>
                            )}
                          </div>
                          <button type="button" onClick={() => copyCoupon(coupon.code)} className="inline-flex h-10 items-center justify-center gap-2 border border-black/15 px-4 text-sm font-semibold transition hover:border-[#DA291C] hover:text-[#DA291C]">
                            {copiedCode === coupon.code ? <Check size={16} /> : <Copy size={16} />}
                            {copiedCode === coupon.code ? "Copied" : "Copy code"}
                          </button>
                        </article>
                      ))}
                    </div>
                  )}
                  {error && <p role="alert" className="mt-4 text-sm text-[#DA291C]">{error}</p>}
                </div>
              )}

              {activeSection === "help" && (
                <div className="grid max-w-190 gap-4 sm:grid-cols-2">
                  <a href="tel:+919321935357" className="border border-black/10 bg-white p-5 transition hover:border-[#DA291C]">
                    <Headphones size={21} className="text-[#DA291C]" />
                    <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-black/45">Call EDYELL customer care</p>
                    <p className="mt-1 text-lg font-semibold">+91 9321935357</p>
                    <p className="mt-2 text-xs text-black/50">Monday to Friday, 9:00 to 20:00</p>
                  </a>
                  <Link href="/contact-us" className="border border-black/10 bg-white p-5 transition hover:border-[#DA291C]">
                    <ArrowUpRight size={21} className="text-[#DA291C]" />
                    <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-black/45">Need more help?</p>
                    <p className="mt-1 text-lg font-semibold">Contact our team</p>
                    <p className="mt-2 text-xs text-black/50">Email and support options</p>
                  </Link>
                  <Link href="/faqs" className="border border-black/10 bg-white p-5 text-sm font-semibold transition hover:border-[#DA291C] sm:col-span-2">
                    Browse frequently asked questions <ArrowUpRight size={15} className="ml-1 inline" />
                  </Link>
                </div>
              )}

              {activeSection === "policies" && (
                <div className="max-w-175 divide-y divide-black/10 border-y border-black/10">
                  {[
                    { title: "Warranty terms", description: "Coverage, eligibility and service terms.", href: "/warranty-terms" },
                    { title: "After-sales service", description: "Service instructions, warranty period and logistics.", href: "/after-sales-service" },
                    { title: "FAQs", description: "Answers to common product and support questions.", href: "/faqs" },
                  ].map((policy) => (
                    <Link key={policy.href} href={policy.href} className="flex items-center justify-between gap-4 py-5 transition hover:text-[#DA291C]">
                      <span>
                        <span className="block text-sm font-semibold">{policy.title}</span>
                        <span className="mt-1 block text-xs text-black/50">{policy.description}</span>
                      </span>
                      <ArrowUpRight size={18} className="shrink-0" />
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}