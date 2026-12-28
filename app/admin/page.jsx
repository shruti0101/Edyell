"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Banknote,
  Box,
  CalendarDays,
  CircleDollarSign,
  Layers3,
  PackageCheck,
  Search,
  ShoppingCart,
  Star,
  Users,
} from "lucide-react";
import { formatOrderNumber } from "@/lib/orderNumber";

const statusStyles = {
  paid: "bg-[#eaf9ef] text-[#177d3a]",
  payment_pending: "bg-[#fff3d6] text-[#a66b00]",
  payment_failed: "bg-[#ffe1e1] text-[#b42318]",
};

const statusLabels = {
  paid: "Paid",
  payment_pending: "Pending",
  payment_failed: "Failed",
};

function formatPrice(paise, currency = "INR") {
  const amount = Number(paise) || 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount / 100);
}

function getOrderStatusText(status) {
  return statusLabels[status] || "Unknown";
}

async function readJson(response, fallbackMessage) {
  try {
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.message || fallbackMessage);
    }
    return data;
  } catch (error) {
    if (error instanceof Error && error.message) {
      throw error;

    }
    throw new Error(fallbackMessage);
  }
}

function getDefaultSalesFilter() {
  const dateParts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
      .formatToParts(new Date())
      .map(({ type, value }) => [type, value]),
  );
  const month = `${dateParts.year}-${dateParts.month}`;
  const today = `${month}-${dateParts.day}`;

  return {
    month,
    dateFrom: `${month}-01`,
    dateTo: today,
  };
}

export default function AdminDashboard() {
  const [salesFilterDefaults] = useState(getDefaultSalesFilter);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [salesOverview, setSalesOverview] = useState({
    summary: { orderCount: 0, quantitySold: 0, revenuePaise: 0 },
    products: [],
    byDate: [],
  });
  const [salesFilterMode, setSalesFilterMode] = useState("month");
  const [salesPreset, setSalesPreset] = useState("month");
  const [salesMonthInput, setSalesMonthInput] = useState(salesFilterDefaults.month);
  const [salesDateFromInput, setSalesDateFromInput] = useState(salesFilterDefaults.dateFrom);
  const [salesDateToInput, setSalesDateToInput] = useState(salesFilterDefaults.dateTo);
  const [selectedSalesDate, setSelectedSalesDate] = useState("");
  const [selectedDateProducts, setSelectedDateProducts] = useState([]);
  const [selectedDateLoading, setSelectedDateLoading] = useState(false);
  const [selectedDateError, setSelectedDateError] = useState("");
  const [productSalesSearch, setProductSalesSearch] = useState("");
  const [productSalesSort, setProductSalesSort] = useState("quantity");
  const selectedDateRequestId = useRef(0);
  const [appliedSalesFilter, setAppliedSalesFilter] = useState({
    mode: "month",
    month: salesFilterDefaults.month,
  });
  const [salesLoading, setSalesLoading] = useState(true);
  const [salesError, setSalesError] = useState("");
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [pendingReviews, setPendingReviews] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadDashboardData = async () => {
      setLoading(true);
      setError("");

      try {
        const [categoriesResponse, productsResponse, customersResponse, ordersResponse, reviewsResponse] = await Promise.all([
          fetch("/api/categories", { cache: "no-store" }),
          fetch("/api/products", { cache: "no-store" }),
          fetch("/api/admin/customers?page=1&limit=1", { cache: "no-store" }),
          fetch("/api/admin/orders?page=1&limit=5", { cache: "no-store" }),


        
          fetch("/api/reviews", { cache: "no-store" }),
        ]);

        const categoryData = await readJson(categoriesResponse, "Unable to load categories.");
        const productsData = await readJson(productsResponse, "Unable to load products.");
        const customerData = await readJson(customersResponse, "Unable to load customers.");
        const orderData = await readJson(ordersResponse, "Unable to load orders.");
        const reviewsData = await readJson(reviewsResponse, "Unable to load reviews.");

        const allCategories = Array.isArray(categoryData) ? categoryData : [];
        const allProducts = Array.isArray(productsData) ? productsData : [];
        const allCustomers = Array.isArray(customerData.customers) ? customerData.customers : [];
        const allOrders = Array.isArray(orderData.orders) ? orderData.orders : [];
        const allReviews = Array.isArray(reviewsData) ? reviewsData : [];

        const lowStock = allProducts
          .filter((product) => Number(product.stock ?? 0) <= 10 && product.active !== false)
          .sort((first, second) => Number(first.stock ?? 0) - Number(second.stock ?? 0))
          .slice(0, 5);

        const categoryTotals = allCategories
          .map((category) => {
            const count = allProducts.filter((product) => {
              const categoryValue = product.category;
              if (!categoryValue) return false;

              if (typeof categoryValue === "string") {
                return categoryValue === String(category._id);
              }

              return String(categoryValue._id || categoryValue) === String(category._id);
            }).length;

            return {
              name: category.name,
              count,
            };
          })
          .filter((category) => category.count > 0)
          .sort((first, second) => second.count - first.count)
          .slice(0, 5);

        if (!isMounted) return;

        setCategories(allCategories);
        setProducts(allProducts);
        setRecentOrders(allOrders.slice(0, 5));
        setLowStockProducts(lowStock);
        setCategoryBreakdown(categoryTotals);
        setTotalProducts(allProducts.length);
        setTotalOrders(Number(orderData.pagination?.total ?? allOrders.length ?? 0));
        setTotalCustomers(Number(customerData.pagination?.total ?? allCustomers.length ?? 0));
        setPendingReviews(allReviews.filter((review) => review.status === "pending").length);
      } catch (error) {
        if (!isMounted) return;
        console.error("Failed to load admin dashboard data", error);
        setError(error.message || "Unable to load dashboard data.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadDashboardData();
    const refreshInterval = window.setInterval(loadDashboardData, 30000);

    return () => {
      isMounted = false;
      window.clearInterval(refreshInterval);
    };
  }, []);

  useEffect(() => {
    if (!appliedSalesFilter) return;

    let isMounted = true;
    const loadSalesOverview = async () => {
      if (isMounted) {
        setSalesLoading(true);
        setSalesError("");
      }

      try {
        const params = new URLSearchParams();
        if (appliedSalesFilter.mode === "month") {
          params.set("month", appliedSalesFilter.month);
        } else {
          params.set("dateFrom", appliedSalesFilter.dateFrom);
          params.set("dateTo", appliedSalesFilter.dateTo);
        }

        const response = await fetch(
          `/api/admin/sales-overview?${params.toString()}`,
          { cache: "no-store" },
        );
        const data = await readJson(response, "Unable to load sales overview.");
        if (
          !data.summary ||
          !Array.isArray(data.products) ||
          !Array.isArray(data.byDate)
        ) {
          throw new Error("The sales overview response was invalid.");
        }

        if (!isMounted) return;
        setSalesOverview(data);
        setTotalRevenue(Number(data.summary.revenuePaise) || 0);
      } catch (error) {
        if (!isMounted) return;
        console.error("Failed to load sales overview", error);
        setSalesError(error.message || "Unable to load sales overview.");
      } finally {
        if (isMounted) setSalesLoading(false);
      }
    };

    loadSalesOverview();
    const refreshInterval = window.setInterval(loadSalesOverview, 30000);

    return () => {
      isMounted = false;
      window.clearInterval(refreshInterval);
    };
  }, [appliedSalesFilter]);

  const applySalesFilter = (event) => {
    event.preventDefault();
    setSalesPreset(salesFilterMode === "month" ? "month" : "custom");
    clearSelectedSalesDate();
    setAppliedSalesFilter(
      salesFilterMode === "month"
        ? { mode: "month", month: salesMonthInput }
        : {
            mode: "dates",
            dateFrom: salesDateFromInput,
            dateTo: salesDateToInput,
          },
    );
  };

  const applySalesPreset = (preset) => {
    setSalesPreset(preset);
    clearSelectedSalesDate();
    if (preset === "custom") {
      setSalesFilterMode("dates");
      return;
    }

    const today = getDefaultSalesFilter().dateTo;
    if (preset === "month") {
      const month = today.slice(0, 7);
      setSalesFilterMode("month");
      setSalesMonthInput(month);
      setAppliedSalesFilter({ mode: "month", month });
      return;
    }

    setSalesFilterMode("dates");
    const startDate = new Date(`${today}T00:00:00.000Z`);
    if (preset === "week") {
      startDate.setUTCDate(startDate.getUTCDate() - 6);
    }
    const dateFrom =
      preset === "today" ? today : startDate.toISOString().slice(0, 10);
    setSalesDateFromInput(dateFrom);
    setSalesDateToInput(today);
    setAppliedSalesFilter({ mode: "dates", dateFrom, dateTo: today });
  };

  const clearSelectedSalesDate = () => {
    selectedDateRequestId.current += 1;
    setSelectedSalesDate("");
    setSelectedDateProducts([]);
    setSelectedDateLoading(false);
    setSelectedDateError("");
  };

  const selectSalesDate = async (date) => {
    if (selectedSalesDate === date) {
      clearSelectedSalesDate();
      return;
    }

    const requestId = selectedDateRequestId.current + 1;
    selectedDateRequestId.current = requestId;
    setSelectedSalesDate(date);
    setSelectedDateProducts([]);
    setSelectedDateLoading(true);
    setSelectedDateError("");

    try {
      const params = new URLSearchParams({ dateFrom: date, dateTo: date });
      const response = await fetch(
        `/api/admin/sales-overview?${params.toString()}`,
        { cache: "no-store" },
      );
      const data = await readJson(response, "Unable to load sales for this date.");
      if (!data.summary || !Array.isArray(data.products)) {
        throw new Error("The daily sales response was invalid.");
      }

      if (requestId !== selectedDateRequestId.current) return;
      setSelectedDateProducts(data.products);
    } catch (error) {
      if (requestId !== selectedDateRequestId.current) return;
      console.error("Failed to load sales for selected date", error);
      setSelectedDateError(error.message || "Unable to load sales for this date.");
    } finally {
      if (requestId === selectedDateRequestId.current) {
        setSelectedDateLoading(false);
      }
    }
  };

  const selectedDateSummary = salesOverview.byDate.find(
    (entry) => entry.date === selectedSalesDate,
  );
  const productsForDisplay = selectedSalesDate
    ? selectedDateProducts
    : salesOverview.products;
  const visibleProductSales = productsForDisplay
    .filter((item) => {
      const search = productSalesSearch.trim().toLowerCase();
      return (
        !search ||
        item.name.toLowerCase().includes(search) ||
        (item.packName || "").toLowerCase().includes(search) ||
        (item.sku || "").toLowerCase().includes(search)
      );
    })
    .slice()
    .sort((first, second) => {
      if (productSalesSort === "name") {
        return first.name.localeCompare(second.name);
      }
      if (productSalesSort === "orders") {
        return second.orderCount - first.orderCount;
      }
      return second.quantitySold - first.quantitySold;
    });

  const stats = [
    {
      title: "Total Products",
      value: loading ? "..." : totalProducts.toLocaleString("en-IN"),
      description: "Products in store",
      icon: Box,
      tone: "bg-[#fff1ef] text-[#d92d20]",
      href: "/admin/products",
    },
    {
      title: "Total Orders",
      value: loading ? "..." : totalOrders.toLocaleString("en-IN"),
      description: "Orders Received",
      icon: ShoppingCart,
      tone: "bg-[#eef3ff] text-[#4c67a5]",
      href: "/admin/orders",
    },
    {
      title: "Revenue",
      value: loading || salesLoading
        ? "..."
        : salesError
          ? "Unavailable"
          : formatPrice(totalRevenue),
      description: "Paid sales in selected period",
      icon: CircleDollarSign,
      tone: "bg-[#edf8f1] text-[#2f7d4c]",
      href: "/admin/orders",
    },
    {
      title: "Customers",
      value: loading ? "..." : totalCustomers.toLocaleString("en-IN"),
      description: "Registered customers",
      icon: Users,
      tone: "bg-[#f3efff] text-[#7156a6]",
      href: "/admin/customers",
    },
    {
      title: "Categories",
      value: loading ? "..." : categories.length.toLocaleString("en-IN"),
      description: "Active categories",
      icon: Layers3,
      tone: "bg-[#fff5df] text-[#9a6a12]",
      href: "/admin/categories",
    },
    {
      title: "Review Approval",
      value: loading ? "..." : pendingReviews.toString(),
      description: pendingReviews > 0 ? "Pending approvals" : "All reviews approved",
      icon: Star,
      tone: "bg-[#edf7f8] text-[#3c7d82]",
      href: "/admin/reviews",
    },
  ];

  const maxSalesValue = Math.max(
    ...salesOverview.byDate.map((entry) => Number(entry.quantitySold) || 0),
    1,
  );

  return (
    <div className="min-h-screen bg-[#f8f9fb] p-5 md:p-8">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#da291c]">
            Store overview
          </p>
          <h1 className="text-[30px] font-semibold tracking-tight text-[#171717]">Dashboard</h1>
          <p className="mt-1 text-[14px] text-[#777]">A live snapshot of your EDYELL store.</p>
        </div>

        <Link
          href="/"
          className="group flex h-[44px] items-center justify-center gap-2 rounded-full bg-[#171717] px-5 text-[13px] font-medium text-white shadow-[0_8px_20px_rgba(0,0,0,0.12)] transition hover:-translate-y-0.5 hover:bg-[#da291c]"
        >
          View Store
          <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      {error ? (
        <div className="mb-6 rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              href={stat.href}
              key={stat.title}
              className="group relative overflow-hidden rounded-[14px] border border-[#eceef2] bg-white p-5 shadow-[0_6px_22px_rgba(20,20,20,0.035)] transition duration-300 hover:-translate-y-1 hover:border-[#dfdfdf] hover:shadow-[0_14px_30px_rgba(20,20,20,0.09)]"
            >
              <div className="absolute right-0 top-0 h-16 w-16 translate-x-8 -translate-y-8 rounded-full bg-[#fafafa] transition-transform duration-300 group-hover:scale-[1.8]" />
              <div className="relative flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-medium text-[#777]">{stat.title}</p>
                  <p className="mt-3 text-[27px] font-semibold tracking-tight text-[#171717]">{stat.value}</p>
                  <p className="mt-1 text-[10px] text-[#9a9a9a]">{stat.description}</p>
                </div>
                <div className={`flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[12px] ${stat.tone}`}>
                  <Icon size={19} strokeWidth={1.8} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="overflow-hidden rounded-[14px] border border-[#eceef2] bg-white shadow-[0_6px_22px_rgba(20,20,20,0.035)] xl:col-span-2">
          <div className="flex items-center justify-between border-b border-[#eee] px-6 py-5">
            <div>
              <h2 className="text-[17px] font-semibold">Recent Orders</h2>
              <p className="mt-1 text-[12px] text-[#999]">Latest orders from your store</p>
            </div>

            <Link href="/admin/orders" className="group flex items-center gap-1 text-[12px] font-semibold text-[#DA291C]">
              View All
              <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-[#eee] text-left">
                  <th className="px-6 py-4 text-[11px] font-medium uppercase text-[#999]">Order</th>
                  <th className="px-6 py-4 text-[11px] font-medium uppercase text-[#999]">Customer</th>
                  <th className="px-6 py-4 text-[11px] font-medium uppercase text-[#999]">SKU</th>
                  <th className="px-6 py-4 text-[11px] font-medium uppercase text-[#999]">Amount</th>
                  <th className="px-6 py-4 text-[11px] font-medium uppercase text-[#999]">Status</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-[13px] text-[#999]">
                      Loading orders...
                    </td>
                  </tr>
                ) : recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-[13px] text-[#999]">
                      No recent orders found.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((order) => (
                    <tr key={order._id} className="border-b border-[#f2f2f2] transition-colors last:border-0 hover:bg-[#fafafa]">
                      <td className="px-6 py-5 text-[13px] font-medium">
                        {formatOrderNumber(order.orderNumber ?? order._id)}
                      </td>

                      <td className="px-6 py-5 text-[13px] text-[#555]">
                        {order.customer?.name || "Guest user"}
                      </td>
 
                      <td className="px-6 py-5 text-[13px] text-[#555]">
                        {[...new Set((order.items || []).map((item) => item.sku).filter(Boolean))].join(", ") || "—"}
                      </td>

                      <td className="px-6 py-5 text-[13px] font-medium">
                        {formatPrice(order.totalPaise ?? 0)}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-medium ${statusStyles[order.status] || "bg-[#f2f2f2] text-[#666]"}`}
                        >
                          {getOrderStatusText(order.status)}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="overflow-hidden rounded-[14px] border border-[#eceef2] bg-white shadow-[0_6px_22px_rgba(20,20,20,0.035)]">
          <div className="flex items-center justify-between border-b border-[#eee] px-6 py-5">
            <div>
              <h2 className="text-[17px] font-semibold">Categories</h2>
              <p className="mt-1 text-[12px] text-[#999]">Your store categories</p>
            </div>

            <Link
              href="/admin/categories"
              className="flex h-[34px] w-[34px] items-center justify-center bg-[#DA291C] text-[20px] text-white"
            >
              +
            </Link>
          </div>

          <div className="p-5">
            {loading ? (
              <p className="py-8 text-center text-[13px] text-[#999]">Loading categories...</p>
            ) : categories.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-[13px] text-[#999]">No categories added yet.</p>

                <Link href="/admin/categories" className="mt-4 inline-block text-[12px] font-medium text-[#DA291C]">
                  Add Category
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {categories.slice(0, 6).map((category) => (
                  <div key={category._id} className="flex items-center justify-between rounded-[4px] bg-[#f7f7f7] px-4 py-3">
                    <span className="text-[13px] font-medium">{category.name}</span>
                    <span className="text-[11px] text-[#999]">Active</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-[14px] border border-[#eceef2] bg-white p-5 shadow-[0_8px_24px_rgba(20,20,20,0.035)] xl:col-span-2 md:p-6">
          <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div>
              <h2 className="text-[18px] font-semibold">Sales Overview</h2>
              <p className="mt-1 text-[12px] text-[#999]">
                Review paid orders and quantities sold by product and pack.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  { id: "today", label: "Today" },
                  { id: "week", label: "Last 7 days" },
                  { id: "month", label: "This month" },
                  { id: "custom", label: "Custom dates" },
                ].map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={salesPreset === preset.id}
                    onClick={() => applySalesPreset(preset.id)}
                    className={`rounded-full border px-3 py-1.5 text-[11px] font-medium transition ${
                      salesPreset === preset.id
                        ? "border-[#DA291C] bg-[#DA291C] text-white shadow-sm"
                        : "border-[#e5e5e5] bg-white text-[#666] hover:border-[#DA291C] hover:text-[#DA291C]"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={applySalesFilter}                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  
              className="flex flex-wrap items-end gap-2 rounded-md bg-[#fafafa] p-2"
            >
              {salesFilterMode === "month" ? (
                <div className="flex items-end gap-2">
                  <label className="text-[11px] font-medium text-[#666]">
                    Month
                    <span className="relative mt-1 block">
                      <CalendarDays
                        size={14}
                        className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#999]"
                      />
                      <input
                        type="month"
                        required
                        value={salesMonthInput}
                        onChange={(event) =>
                          setSalesMonthInput(event.target.value)
                        }
                        className="block h-[36px] rounded border border-[#ddd] bg-white py-1 pl-8 pr-2 text-[12px]"
                      />
                    </span>
                  </label>
                  <button
                    type="submit"
                    className="h-[36px] rounded bg-[#222] px-4 text-[12px] font-medium text-white transition hover:bg-[#444]"
                  >
                    Apply
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-end gap-2">
                  <label className="text-[11px] font-medium text-[#666]">
                    From
                    <input
                      type="date"
                      required
                      value={salesDateFromInput}
                      onChange={(event) =>
                        setSalesDateFromInput(event.target.value)
                      }
                      className="mt-1 block h-[36px] rounded border border-[#ddd] bg-white px-2 text-[12px]"
                    />
                  </label>
                  <label className="text-[11px] font-medium text-[#666]">
                    To
                    <input
                      type="date"
                      required
                      value={salesDateToInput}
                      onChange={(event) =>
                        setSalesDateToInput(event.target.value)
                      }
                      className="mt-1 block h-[36px] rounded border border-[#ddd] bg-white px-2 text-[12px]"
                    />
                  </label>
                  <button
                    type="submit"
                    className="h-[36px] rounded bg-[#222] px-4 text-[12px] font-medium text-white transition hover:bg-[#444]"
                  >
                    Apply
                  </button>
                </div>
              )}
            </form>
          </div>

          {salesError ? (
            <p className="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
              {salesError}
            </p>
          ) : null}

          <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-md border border-[#f0e2e0] bg-gradient-to-br from-[#fffafa] to-white p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] text-[#777]">Items Sold</p>
                  <p className="mt-2 text-[24px] font-semibold tracking-tight text-[#222]">
                {salesLoading ? "..." : Number(salesOverview.summary.quantitySold || 0).toLocaleString("en-IN")}
                  </p>
                </div>
                <span className="rounded-md bg-[#f8e9e7] p-2 text-[#DA291C]">
                  <PackageCheck size={17} />
                </span>
              </div>
            </div>
            <div className="rounded-md border border-[#e5eaf4] bg-gradient-to-br from-[#f8faff] to-white p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] text-[#777]">Paid Orders</p>
                  <p className="mt-2 text-[24px] font-semibold tracking-tight text-[#222]">
                {salesLoading ? "..." : Number(salesOverview.summary.orderCount || 0).toLocaleString("en-IN")}
                  </p>

                </div>
                <span className="rounded-md bg-[#eaf0fb] p-2 text-[#4968a8]">
                  <ShoppingCart size={17} />
                </span>
              </div>
            </div>
            <div className="rounded-md border border-[#e4efe8] bg-gradient-to-br from-[#f8fcf9] to-white p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] text-[#777]">Sales Revenue</p>
                  <p className="mt-2 text-[24px] font-semibold tracking-tight text-[#222]">
                {salesLoading ? "..." : formatPrice(salesOverview.summary.revenuePaise)}
                  </p>
                </div>
                <span className="rounded-md bg-[#eaf5ee] p-2 text-[#368353]">
                  <Banknote size={17} />
                </span>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="mb-2 text-[13px] font-semibold">Items Sold by Date</h3>
            {salesLoading && salesOverview.byDate.length === 0 ? (
              <p className="py-8 text-center text-[12px] text-[#999]">
                Loading sales...
              </p>
            ) : Number(salesOverview.summary.orderCount) === 0 ? (
              <p className="rounded border border-[#f0f0f0] bg-[#fafafa] py-8 text-center text-[12px] text-[#999]">
                No paid sales for this period.
              </p>
            ) : (
              <div className="overflow-x-auto rounded border border-[#f0f0f0] bg-[#fafafa] px-3 py-4">
                <div
                  className="flex h-[170px] items-end gap-2"
                  style={{
                    minWidth: `${Math.max(700, salesOverview.byDate.length * 34)}px`,
                  }}
                >
                  {salesOverview.byDate.map((entry) => {
                    const quantity = Number(entry.quantitySold) || 0;
                    const label = new Date(
                      `${entry.date}T00:00:00`,
                    ).toLocaleDateString("en-IN", {
                      month: "short",
                      day: "numeric",
                    });

                    return (
                      <button
                        type="button"
                        key={entry.date}
                        aria-pressed={selectedSalesDate === entry.date}
                        aria-label={`Show product sales on ${label}: ${quantity} items sold`}
                        onClick={() => selectSalesDate(entry.date)}
                        disabled={!Number(entry.orderCount)}
                        className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2 rounded-sm outline-none transition focus-visible:ring-2 focus-visible:ring-[#DA291C] disabled:cursor-default"
                      >
                        <div className="flex h-full w-full items-end justify-center">
                          <span
                            className={`block w-full rounded-t-[6px] transition-all duration-300 group-hover:scale-x-[1.08] group-hover:bg-[#b91f15] ${
                              selectedSalesDate === entry.date
                                ? "bg-gradient-to-t from-[#7e1710] to-[#d93427] ring-2 ring-[#f1b4ae] ring-offset-1"
                                : "bg-gradient-to-t from-[#d82c20] to-[#ed6a5f]"
                            }`}
                            style={{
                              height: quantity
                                ? `${Math.max((quantity / maxSalesValue) * 100, 3)}%`
                                : "0%",
                            }}
                            title={`${label}: ${quantity} items, ${formatPrice(entry.revenuePaise)}`}
                          />
                        </div>
                        <span className="whitespace-nowrap text-[10px] text-[#777]">
                          {label}
                        </span>
                      </button>
                    );
                    
                  })}
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-[13px] font-semibold">
                  {selectedSalesDate ? "Product Sales for Selected Date" : "Product Sales"}
                </h3>
                {selectedDateSummary ? (
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#777]">
                    <span>
                      {new Date(`${selectedSalesDate}T00:00:00`).toLocaleDateString(
                        "en-IN",
                        { day: "numeric", month: "short", year: "numeric" },
                      )}
                    </span>
                    <span>{Number(selectedDateSummary.quantitySold || 0)} items</span>
                    <span>{Number(selectedDateSummary.orderCount || 0)} orders</span>
                    <span>{formatPrice(selectedDateSummary.revenuePaise)}</span>
                  </div>
                ) : null}
              </div>
              {selectedSalesDate ? (
                <button
                  type="button"
                  onClick={clearSelectedSalesDate}
                  className="self-start text-[11px] font-medium text-[#DA291C] hover:underline sm:self-auto"
                >
                  Show full period
                </button>
                
              ) : null}
            </div>

            <div className="mb-3 flex flex-col gap-2 sm:flex-row">
              <label className="relative flex-1">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#999]"
                />
                <input
                  type="search"
                  value={productSalesSearch}
                  onChange={(event) => setProductSalesSearch(event.target.value)}
                  placeholder="Search products or packs"
                  aria-label="Search product sales"
                  className="h-[38px] w-full rounded border border-[#e5e5e5] bg-white pl-9 pr-3 text-[12px] outline-none transition focus:border-[#DA291C]"
                />
              </label>
              <label className="flex items-center gap-2 text-[11px] text-[#777]">
                Sort
                <select
                  value={productSalesSort}
                  onChange={(event) => setProductSalesSort(event.target.value)}
                  aria-label="Sort product sales"
                  className="h-[38px] rounded border border-[#e5e5e5] bg-white px-2 text-[12px] text-[#444] outline-none focus:border-[#DA291C]"
                >
                  <option value="quantity">Most sold</option>
                  <option value="orders">Most orders</option>
                  <option value="name">Name A–Z</option>
                </select>
              </label>
            </div>

            <div className="max-h-[360px] overflow-auto rounded border border-[#eee]">
              <table className="w-full min-w-[520px]">
                <thead className="sticky top-0 bg-[#fafafa]">
                  <tr className="border-b border-[#eee] text-left">
                    <th className="px-3 py-3 text-[10px] font-medium uppercase text-[#999]">
                      Product
                    </th>
                    <th className="px-3 py-3 text-[10px] font-medium uppercase text-[#999]">
                      SKU
                    </th>
                    <th className="px-3 py-3 text-[10px] font-medium uppercase text-[#999]">
                      Pack
                    </th>
                    <th className="px-3 py-3 text-right text-[10px] font-medium uppercase text-[#999]">
                      Orders
                    </th>
                    <th className="px-3 py-3 text-right text-[10px] font-medium uppercase text-[#999]">
                      Qty Sold
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {selectedDateLoading ||
                  (salesLoading && salesOverview.products.length === 0) ? (
                    <tr>
                      <td colSpan="5" className="px-3 py-8 text-center text-[12px] text-[#999]">
                        {selectedDateLoading
                          ? "Loading sales for this date..."
                          : "Loading product sales..."}
                      </td>
                    </tr>
                  ) : visibleProductSales.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-3 py-8 text-center text-[12px] text-[#999]">
                        {selectedDateError
                          ? selectedDateError
                          : productSalesSearch.trim()
                          ? "No products match your search."
                          : selectedSalesDate
                            ? "No product sales on this date."
                            : "No products sold during this period."}
                      </td>
                    </tr>
                  ) : (
                    visibleProductSales.map((item) => (
                      <tr
                        key={`${item.productId || item.name}-${item.packName}`}
                        className="border-b border-[#f2f2f2] last:border-0"
                      >
                        <td className="px-3 py-3 text-[12px] font-medium">
                          {item.name}
                        </td>
                        <td className="px-3 py-3 text-[12px] text-[#666]">
                          {item.sku || "—"}
                        </td>
                        <td className="px-3 py-3 text-[12px] text-[#666]">
                          {item.packName || "—"}
                        </td>
                        <td className="px-3 py-3 text-right text-[12px] text-[#666]">
                          {Number(item.orderCount || 0).toLocaleString("en-IN")}
                        </td>
                        <td className="px-3 py-3 text-right text-[12px] font-semibold">
                          {Number(item.quantitySold || 0).toLocaleString("en-IN")}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              
            </div>
          </div>
        </div>

        <div className="rounded-[14px] border border-[#eceef2] bg-white p-6 shadow-[0_6px_22px_rgba(20,20,20,0.035)]">
          <h2 className="text-[17px] font-semibold">Low Stock</h2>
          <p className="mt-1 text-[12px] text-[#999]">Products needing attention</p>

          <div className="mt-5 space-y-3">
            {loading ? (
              <p className="text-[13px] text-[#999]">Checking inventory...</p>
            ) : lowStockProducts.length === 0 ? (
              <p className="text-[13px] text-[#999]">All products are stocked well.</p>
            ) : (
              lowStockProducts.map((product) => (
                <div key={product._id} className="group flex items-center justify-between rounded-[10px] border border-transparent bg-[#f7f7f7] px-3 py-3 transition hover:border-[#eee] hover:bg-white hover:shadow-sm">
                  <div>
                    <p className="text-[13px] font-medium">{product.name}</p>
                    <p className="mt-1 text-[11px] text-[#999]">{product.category?.name || "Uncategorized"}</p>
                  </div>
                  <span className="rounded-full bg-[#fff3d6] px-2.5 py-1 text-[10px] font-semibold text-[#a66b00] transition group-hover:bg-[#ffe8ad]">
                    {Number(product.stock ?? 0)} left
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
        
      </div>


      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-[14px] border border-[#eceef2] bg-white p-6 shadow-[0_6px_22px_rgba(20,20,20,0.035)]">
          <h2 className="text-[17px] font-semibold">Top Categories</h2>
          <p className="mt-1 text-[12px] text-[#999]">Best represented product groups</p>

          <div className="mt-5 space-y-3">
            {categoryBreakdown.length === 0 ? (
              <p className="text-[13px] text-[#999]">No category data available yet.</p>
            ) : (
              categoryBreakdown.map((category) => (
                <div key={category.name} className="space-y-2">
                  <div className="flex items-center justify-between text-[12px] text-[#555]">
                    <span>{category.name}</span>
                    <span>{category.count} items</span>
                  </div>
                  <div className="h-[8px] overflow-hidden rounded-full bg-[#f0f0f0]">
                    <div
                      className="h-full rounded-full bg-[#DA291C]"
                      style={{ width: `${Math.max((category.count / Math.max(categoryBreakdown[0].count, 1)) * 100, 12)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-[14px] border border-[#eceef2] bg-white p-6 shadow-[0_6px_22px_rgba(20,20,20,0.035)]">
          <h2 className="text-[17px] font-semibold">Inventory Snapshot</h2>
          <p className="mt-1 text-[12px] text-[#999]">Current stock health</p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-[6px] bg-[#f9f9f9] p-4">
              <p className="text-[11px] uppercase tracking-wide text-[#777]">In stock</p>
              <p className="mt-3 text-[28px] font-semibold text-black">
                {loading ? "..." : products.filter((product) => Number(product.stock ?? 0) > 10).length}
              </p>
            </div>

            <div className="rounded-[6px] bg-[#f9f9f9] p-4">
              <p className="text-[11px] uppercase tracking-wide text-[#777]">Low stock</p>
              <p className="mt-3 text-[28px] font-semibold text-black">
                {loading ? "..." : lowStockProducts.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-[14px] border border-[#eceef2] bg-white p-6 shadow-[0_6px_22px_rgba(20,20,20,0.035)]">
        <h2 className="text-[17px] font-semibold">Quick Actions</h2>
        <p className="mt-1 text-[12px] text-[#999]">Jump directly to common tasks</p>

        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Link href="/admin/categories" className="group flex h-[82px] flex-col items-center justify-center rounded-[10px] border border-[#eee] text-center transition duration-300 hover:-translate-y-0.5 hover:border-[#da291c] hover:bg-[#fffafa] hover:shadow-md">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#fff1ef] text-[20px] text-[#da291c] transition group-hover:rotate-90">＋</span>
            <span className="mt-2 text-[12px] font-medium">Add Category</span>
          </Link>

          <Link href="/admin/products" className="group flex h-[82px] flex-col items-center justify-center rounded-[10px] border border-[#eee] text-center transition duration-300 hover:-translate-y-0.5 hover:border-[#da291c] hover:bg-[#fffafa] hover:shadow-md">
            <Box size={19} className="text-[#da291c] transition-transform group-hover:-translate-y-1" />
            <span className="mt-2 text-[12px] font-medium">Add Product</span>
          </Link>

          <Link href="/admin/banners" className="group flex h-[82px] flex-col items-center justify-center rounded-[10px] border border-[#eee] text-center transition duration-300 hover:-translate-y-0.5 hover:border-[#da291c] hover:bg-[#fffafa] hover:shadow-md">
            <Layers3 size={19} className="text-[#da291c] transition-transform group-hover:scale-110" />
            <span className="mt-2 text-[12px] font-medium">Manage Banners</span>
          </Link>

          <Link href="/admin/orders" className="group flex h-[82px] flex-col items-center justify-center rounded-[10px] border border-[#eee] text-center transition duration-300 hover:-translate-y-0.5 hover:border-[#da291c] hover:bg-[#fffafa] hover:shadow-md">
            <ShoppingCart size={19} className="text-[#da291c] transition-transform group-hover:-translate-x-1" />
            <span className="mt-2 text-[12px] font-medium">View Orders</span>
          </Link>
        </div>
      </div>
    </div>
  );
}