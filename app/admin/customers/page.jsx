"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Mail,
  Phone,
  Search,
  UserRound,
  X,
} from "lucide-react";

function formatDate(value) {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ page: String(page), limit: "25", search });

    fetch(`/api/admin/customers?${params}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load customers.");
        }
        setCustomers(data.customers || []);
        setPagination(data.pagination || { page: 1, pages: 0, total: 0 });
        setError("");
      })
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError") {
          setError(fetchError.message || "Unable to load customers.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [page, search]);

  function updateSearch(value) {
    setSearch(value);
    setPage(1);
    setLoading(true);
    setSelectedCustomer(null);
  }

  function changePage(nextPage) {
    setPage(nextPage);
    setLoading(true);
    setSelectedCustomer(null);
  }

  return (
    <div className="min-h-screen bg-[#f5f6f8] px-4 py-7 text-[#17191d] sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-330">
        <header className="mb-7 flex flex-col justify-between gap-4 border-b border-[#dfe2e7] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#DA291C]">Customer management</p>
            <h1 className="mt-2 text-3xl font-semibold">Customers</h1>
            <p className="mt-2 text-sm text-[#69707c]">Customer profiles and account contact details.</p>
          </div>
          <p className="text-sm text-[#69707c]">
            {loading ? "Loading customers..." : `${pagination.total} ${pagination.total === 1 ? "customer" : "customers"}`}
          </p>
        </header>

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <section className="min-w-0">
            <label className="mb-4 flex h-11 items-center gap-3 border border-[#dfe2e7] bg-white px-3 focus-within:border-[#DA291C]">
              <Search size={17} className="shrink-0 text-[#818894]" />
              <input
                type="search"
                value={search}
                onChange={(event) => updateSearch(event.target.value)}
                placeholder="Search name, email or phone"
                aria-label="Search customers by name, email or phone"
                className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#9aa0a9]"
              />
              {search && (
                <button type="button" aria-label="Clear customer search" onClick={() => updateSearch("")} className="flex h-8 w-8 items-center justify-center text-[#777e89] hover:text-black">
                  <X size={16} />
                </button>
              )}
            </label>

            {error && (
              <div role="alert" className="mb-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                {error}
              </div>
            )}

            <div className="overflow-x-auto border border-[#e1e4e9] bg-white">
              <table className="w-full min-w-175 border-collapse text-left text-sm">
                <thead className="bg-[#f8f9fa] text-[11px] uppercase tracking-[0.08em] text-[#747b86]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Customer</th>
                    <th className="px-4 py-3 font-semibold">Phone</th>
                    <th className="px-4 py-3 font-semibold">Joined</th>
                    <th className="px-4 py-3 font-semibold">Account</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceef1]">
                  {customers.map((customer) => (
                    <tr key={customer._id} className={selectedCustomer?._id === customer._id ? "bg-[#fff8f7]" : "hover:bg-[#fafafa]"}>
                      <td className="px-4 py-4">
                        <button type="button" onClick={() => setSelectedCustomer(customer)} className="text-left">
                          <span className="block font-semibold hover:text-[#DA291C]">{customer.name}</span>
                          <span className="mt-1 block text-xs text-[#737985]">{customer.email}</span>
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-[#5e6570]">{customer.phone || "Not provided"}</td>
                      <td className="whitespace-nowrap px-4 py-4 text-[#5e6570]">{formatDate(customer.createdAt)}</td>
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center border border-green-200 bg-green-50 px-2 py-1 text-[11px] font-semibold text-green-800">Customer</span>
                      </td>
                    </tr>
                  ))}
                  {!loading && customers.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-14 text-center">
                        <UserRound size={24} className="mx-auto text-[#9298a2]" />
                        <p className="mt-3 text-sm font-semibold">No customers found</p>
                        <p className="mt-1 text-xs text-[#737985]">Try a different name, email address or phone number.</p>
                      </td>
                    </tr>
                  )}
                  {loading && customers.length === 0 && (
                    <tr><td colSpan={4} className="px-6 py-14 text-center text-sm text-[#737985]">Loading customer records...</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between gap-4">
              <p className="text-xs text-[#737985]">
                Page {pagination.pages ? pagination.page : 0} of {pagination.pages}
              </p>
              <div className="flex gap-2">
                <button type="button" disabled={loading || page <= 1} onClick={() => changePage(page - 1)} aria-label="Previous customer page" className="flex h-9 w-9 items-center justify-center border border-[#dfe2e7] bg-white text-[#4d535e] disabled:cursor-not-allowed disabled:opacity-40">
                  <ChevronLeft size={17} />
                </button>
                <button type="button" disabled={loading || page >= pagination.pages} onClick={() => changePage(page + 1)} aria-label="Next customer page" className="flex h-9 w-9 items-center justify-center border border-[#dfe2e7] bg-white text-[#4d535e] disabled:cursor-not-allowed disabled:opacity-40">
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </section>

          <aside className="border border-[#e1e4e9] bg-white">
            {selectedCustomer ? (
              <>
                <div className="flex items-start justify-between border-b border-[#eceef1] p-5">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#f3f4f6] text-[#555d68]">
                      <UserRound size={20} />
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-semibold">{selectedCustomer.name}</h2>
                      <p className="mt-0.5 text-xs text-[#737985]">Customer profile</p>
                    </div>
                  </div>
                  <button type="button" aria-label="Close customer details" onClick={() => setSelectedCustomer(null)} className="flex h-8 w-8 shrink-0 items-center justify-center text-[#737985] hover:text-black">
                    <X size={17} />
                  </button>
                </div>

                <div className="space-y-5 p-5">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-[#8a9099]">Contact details</p>
                    <a href={`mailto:${selectedCustomer.email}`} className="mt-3 flex items-start gap-3 text-sm hover:text-[#DA291C]">
                      <Mail size={16} className="mt-0.5 shrink-0 text-[#737985]" />
                      <span className="break-all">{selectedCustomer.email}</span>
                    </a>
                    {selectedCustomer.phone ? (
                      <a href={`tel:${selectedCustomer.phone}`} className="mt-3 flex items-start gap-3 text-sm hover:text-[#DA291C]">
                        <Phone size={16} className="mt-0.5 shrink-0 text-[#737985]" />
                        <span>{selectedCustomer.phone}</span>
                      </a>
                    ) : (
                      <p className="mt-3 flex items-start gap-3 text-sm text-[#737985]">
                        <Phone size={16} className="mt-0.5 shrink-0" /> Phone number not provided
                      </p>
                    )}
                  </div>

                  <div className="border-t border-[#eceef1] pt-5">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-[#8a9099]">Account details</p>
                    <div className="mt-3 space-y-3 text-sm">
                      <div className="flex items-start gap-3">
                        <UserRound size={16} className="mt-0.5 shrink-0 text-[#737985]" />
                        <span>Role: Customer</span>
                      </div>
                      <div className="flex items-start gap-3">
                        <CalendarDays size={16} className="mt-0.5 shrink-0 text-[#737985]" />
                        <span>Registered {formatDate(selectedCustomer.createdAt)}</span>
                      </div>
                      <div className="flex items-start gap-3">
                        <CalendarDays size={16} className="mt-0.5 shrink-0 text-[#737985]" />
                        <span>Last updated {formatDate(selectedCustomer.updatedAt)}</span>
                      </div>
                      <p className="break-all text-xs text-[#8a9099]">Customer ID: {selectedCustomer._id}</p>
                    </div>
                  </div>

                  <div className="border-t border-[#eceef1] pt-5">
                    <p className="flex items-center gap-2 text-sm font-semibold"><CircleHelp size={16} /> Orders and addresses</p>
                    <p className="mt-2 text-xs leading-5 text-[#737985]">
                      Order history and saved addresses aren’t stored in the current system yet.
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="px-6 py-12 text-center">
                <UserRound size={24} className="mx-auto text-[#9298a2]" />
                <h2 className="mt-3 text-sm font-semibold">Customer details</h2>
                <p className="mt-1 text-xs leading-5 text-[#737985]">Select a customer to view their stored profile and account details.</p>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}