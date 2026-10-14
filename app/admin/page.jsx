"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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

export default function AdminDashboard() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [salesTrend, setSalesTrend] = useState([]);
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

        const revenue = allOrders.reduce((sum, order) => {
          if (order?.status === "paid") {
            return sum + (Number(order.totalPaise) || 0);
          }
          return sum;
        }, 0);

        const salesTrendData = Array.from({ length: 7 }, (_, index) => {
          const date = new Date();
          date.setHours(0, 0, 0, 0);
          date.setDate(date.getDate() - (6 - index));

          const dayKey = date.toISOString().slice(0, 10);
          const total = allOrders.reduce((sum, order) => {
            if (order?.status !== "paid") {
              return sum;
            }

            const orderDate = order?.createdAt ? new Date(order.createdAt) : null;
            if (!orderDate) {
              return sum;
            }

            return orderDate.toISOString().slice(0, 10) === dayKey
              ? sum + (Number(order.totalPaise) || 0)
              : sum;
          }, 0);

          return {
            label: date.toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
            total,
          };
        });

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
        setSalesTrend(salesTrendData);
        setLowStockProducts(lowStock);
        setCategoryBreakdown(categoryTotals);
        setTotalProducts(allProducts.length);
        setTotalOrders(Number(orderData.pagination?.total ?? allOrders.length ?? 0));
        setTotalCustomers(Number(customerData.pagination?.total ?? allCustomers.length ?? 0));
        setPendingReviews(allReviews.filter((review) => review.status === "pending").length);
        setTotalRevenue(revenue);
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

  const stats = [
    {
      title: "Total Products",
      value: loading ? "..." : totalProducts.toLocaleString("en-IN"),
      description: "Products in store",
      icon: "📦",
      href: "/admin/products",
    },
    {
      title: "Total Orders",
      value: loading ? "..." : totalOrders.toLocaleString("en-IN"),
      description: "Orders received",
      icon: "🛒",
      href: "/admin/orders",
    },
    {
      title: "Revenue",
      value: loading ? "..." : formatPrice(totalRevenue),
      description: "Paid sales",
      icon: "₹",
      href: "/admin/orders",
    },
    {
      title: "Customers",
      value: loading ? "..." : totalCustomers.toLocaleString("en-IN"),
      description: "Registered customers",
      icon: "👤",
      href: "/admin/customers",
    },
    {
      title: "Categories",
      value: loading ? "..." : categories.length.toLocaleString("en-IN"),
      description: "Active categories",
      icon: "▦",
      href: "/admin/categories",
    },
    {
      title: "Review Approval",
      value: loading ? "..." : pendingReviews.toString(),
      description: pendingReviews > 0 ? "Pending approvals" : "All reviews approved",
      icon: "★",
      href: "/admin/reviews",
    },
  ];

  const maxSalesValue = Math.max(...salesTrend.map((entry) => entry.total), 1);

  return (
    <div className="min-h-screen p-5 md:p-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[28px] font-semibold text-black">Dashboard</h1>
          <p className="mt-1 text-[14px] text-[#777]">Manage your EDYELL store from here.</p>
        </div>

        <Link
          href="/"
          className="flex h-[42px] items-center justify-center bg-[#DA291C] px-6 text-[13px] font-medium text-white transition hover:bg-[#b91f15]"
        >
          View Store
        </Link>
      </div>

      {error ? (
        <div className="mb-6 rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link
            href={stat.href}
            key={stat.title}
            className="group rounded-[6px] border border-[#e7e7e7] bg-white p-6 transition hover:-translate-y-[2px] hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] text-[#777]">{stat.title}</p>
                <p className="mt-3 text-[30px] font-semibold text-black">{stat.value}</p>
                <p className="mt-1 text-[11px] text-[#999]">{stat.description}</p>
              </div>

              <div className="flex h-[45px] w-[45px] items-center justify-center rounded-[5px] bg-[#f8e9e7] text-[20px]">
                {stat.icon}
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-[6px] border border-[#e7e7e7] bg-white xl:col-span-2">
          <div className="flex items-center justify-between border-b border-[#eee] px-6 py-5">
            <div>
              <h2 className="text-[17px] font-semibold">Recent Orders</h2>
              <p className="mt-1 text-[12px] text-[#999]">Latest orders from your store</p>
            </div>

            <Link href="/admin/orders" className="text-[12px] font-medium text-[#DA291C]">
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-[#eee] text-left">
                  <th className="px-6 py-4 text-[11px] font-medium uppercase text-[#999]">Order</th>
                  <th className="px-6 py-4 text-[11px] font-medium uppercase text-[#999]">Customer</th>
                  <th className="px-6 py-4 text-[11px] font-medium uppercase text-[#999]">Amount</th>
                  <th className="px-6 py-4 text-[11px] font-medium uppercase text-[#999]">Status</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-8 text-center text-[13px] text-[#999]">
                      Loading orders...
                    </td>
                  </tr>
                ) : recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-8 text-center text-[13px] text-[#999]">
                      No recent orders found.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((order) => (
                    <tr key={order._id} className="border-b border-[#f2f2f2] last:border-0">
                      <td className="px-6 py-5 text-[13px] font-medium">
                        {formatOrderNumber(order.orderNumber ?? order._id)}
                      </td>

                      <td className="px-6 py-5 text-[13px] text-[#555]">
                        {order.customer?.name || "Guest user"}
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

        <div className="rounded-[6px] border border-[#e7e7e7] bg-white">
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
        <div className="rounded-[6px] border border-[#e7e7e7] bg-white xl:col-span-2 p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-[17px] font-semibold">Sales Overview</h2>
              <p className="mt-1 text-[12px] text-[#999]">Revenue in the last 7 days</p>
            </div>
            <span className="text-[12px] font-medium text-[#DA291C]">{formatPrice(Math.max(...salesTrend.map((entry) => entry.total), 0))}</span>
          </div>

          <div className="flex h-[170px] items-end gap-3 overflow-hidden rounded-[6px] border border-[#f0f0f0] bg-[#fafafa] px-4 py-4">
            {salesTrend.map((entry) => (
              <div key={entry.label} className="flex flex-1 flex-col items-center justify-end gap-2">
                <div className="flex h-full w-full items-end justify-center">
                  <span
                    className="block w-full rounded-t-[6px] bg-[#DA291C]"
                    style={{ height: `${Math.max((entry.total / maxSalesValue) * 100, 10)}%` }}
                    title={`${entry.label}: ${formatPrice(entry.total)}`}
                  />
                </div>
                <span className="text-[10px] text-[#777]">{entry.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[6px] border border-[#e7e7e7] bg-white p-6">
          <h2 className="text-[17px] font-semibold">Low Stock</h2>
          <p className="mt-1 text-[12px] text-[#999]">Products needing attention</p>

          <div className="mt-5 space-y-3">
            {loading ? (
              <p className="text-[13px] text-[#999]">Checking inventory...</p>
            ) : lowStockProducts.length === 0 ? (
              <p className="text-[13px] text-[#999]">All products are stocked well.</p>
            ) : (
              lowStockProducts.map((product) => (
                <div key={product._id} className="flex items-center justify-between rounded-[4px] bg-[#f7f7f7] px-3 py-3">
                  <div>
                    <p className="text-[13px] font-medium">{product.name}</p>
                    <p className="mt-1 text-[11px] text-[#999]">{product.category?.name || "Uncategorized"}</p>
                  </div>
                  <span className="rounded-full bg-[#fff3d6] px-2 py-1 text-[10px] font-medium text-[#a66b00]">
                    {Number(product.stock ?? 0)} left
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-[6px] border border-[#e7e7e7] bg-white p-6">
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

        <div className="rounded-[6px] border border-[#e7e7e7] bg-white p-6">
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

      <div className="mt-6 rounded-[6px] border border-[#e7e7e7] bg-white p-6">
        <h2 className="text-[17px] font-semibold">Quick Actions</h2>

        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Link href="/admin/categories" className="flex h-[70px] flex-col items-center justify-center border border-[#eee] text-center transition hover:border-[#DA291C]">
            <span className="text-[20px]">＋</span>
            <span className="mt-1 text-[12px]">Add Category</span>
          </Link>

          <Link href="/admin/products" className="flex h-[70px] flex-col items-center justify-center border border-[#eee] text-center transition hover:border-[#DA291C]">
            <span className="text-[20px]">📦</span>
            <span className="mt-1 text-[12px]">Add Product</span>
          </Link>

          <Link href="/admin/banners" className="flex h-[70px] flex-col items-center justify-center border border-[#eee] text-center transition hover:border-[#DA291C]">
            <span className="text-[20px]">🖼</span>
            <span className="mt-1 text-[12px]">Manage Banners</span>
          </Link>

          <Link href="/admin/orders" className="flex h-[70px] flex-col items-center justify-center border border-[#eee] text-center transition hover:border-[#DA291C]">
            <span className="text-[20px]">🛒</span>
            <span className="mt-1 text-[12px]">View Orders</span>
          </Link>
        </div>
      </div>
    </div>
  );
}