"use client";

import { useEffect, useState } from "react";
import { formatOrderNumber } from "@/lib/orderNumber";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Download,
  LoaderCircle,
  Mail,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Send,
  Search,
  ShoppingBag,
  Trash2,
  Truck,
  UserRound,
  X,
} from "lucide-react";

const STATUS_LABELS = {
  payment_pending: "Payment pending",
  paid: "Paid",
  payment_failed: "Payment failed",
};

const FULFILLMENT_STATUS_LABELS = {
  processing: "Processing",
  completed: "Completed",
  refunded: "Refunded",
};

function formatDate(value) {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatPrice(paise, currency = "INR") {
  const amount = Number(paise);
  if (!Number.isFinite(amount)) return "Not available";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
  }).format(amount / 100);
}

function getStatusClass(status) {
  if (status === "paid") return "border-green-200 bg-green-50 text-green-800";
  if (status === "payment_failed")
    return "border-red-200 bg-red-50 text-red-800";
  return "border-amber-200 bg-amber-50 text-amber-800";
}

function getFulfillmentStatusClass(status) {
  if (status === "completed")
    return "border-green-200 bg-green-50 text-green-800";
  if (status === "refunded")
    return "border-purple-200 bg-purple-50 text-purple-800";
  return "border-amber-200 bg-amber-50 text-amber-800";
}

function DetailSection({ title, icon: Icon, children }) {
  return (
    <section className="border-t border-[#eceef1] pt-5 first:border-0 first:pt-0">
      <h3 className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-widest text-[#8a9099]">
        <Icon size={15} />
        {title}
      </h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [month, setMonth] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [view, setView] = useState("orders");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [movingToBin, setMovingToBin] = useState(null);
  const [permanentlyDeleting, setPermanentlyDeleting] = useState(null);
  const [updatingOrderStatus, setUpdatingOrderStatus] = useState(null);
  const [downloadingInvoice, setDownloadingInvoice] = useState(null);
  const [trackingNumber, setTrackingNumber] = useState("");
  const [sendingTrackingEmail, setSendingTrackingEmail] = useState(null);
  const [trackingNotice, setTrackingNotice] = useState("");
  const [shipwayEwaybill, setShipwayEwaybill] = useState("");
  const [pushingToShipway, setPushingToShipway] = useState(null);
  const [shipwayNotice, setShipwayNotice] = useState("");

  async function handleDownloadInvoice(order) {
    setDownloadingInvoice(order._id);
    setError("");

    try {
      const response = await fetch(`/api/admin/orders/${order._id}/invoice`);

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Unable to download invoice.");
      }

      const invoice = await response.blob();
      const downloadUrl = URL.createObjectURL(invoice);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `invoice-${formatOrderNumber(
        order.orderNumber ?? order._id,
      ).replace("#", "")}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    } catch (downloadError) {
      setError(downloadError.message || "Unable to download invoice.");
    } finally {
      setDownloadingInvoice(null);
    }
  }

  function selectOrder(order) {
    setSelectedOrder(order);
    setTrackingNumber(order.trackingNumber || "");
    setShipwayEwaybill(order.shipway?.ewaybill || "");
    setTrackingNotice("");
    setShipwayNotice("");
  }

  async function handlePushToShipway() {
    if (!selectedOrder) return;

    const order = selectedOrder;
    setPushingToShipway(order._id);
    setShipwayNotice("");
    setError("");

    try {
      const response = await fetch(`/api/admin/orders/${order._id}/shipway`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ewaybill: shipwayEwaybill.trim() }),
      });
      const data = await response.json();
      if (data.shipway) {
        setOrders((previousOrders) =>
          previousOrders.map((item) =>
            item._id === order._id ? { ...item, shipway: data.shipway } : item,
          ),
        );
        setSelectedOrder((previousOrder) =>
          previousOrder?._id === order._id
            ? { ...previousOrder, shipway: data.shipway }
            : previousOrder,
        );
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to push this order to Shipway.");
      }

      setShipwayNotice(data.message || "Order added to Shipway.");
    } catch (pushError) {
      setError(pushError.message || "Unable to push this order to Shipway.");
    } finally {
      setPushingToShipway(null);
    }
  }

  function saveTrackingNumberInState(orderId, value) {
    setOrders((previousOrders) =>
      previousOrders.map((order) =>
        order._id === orderId ? { ...order, trackingNumber: value } : order,
      ),
    );
    setSelectedOrder((previousOrder) =>
      previousOrder?._id === orderId
        ? { ...previousOrder, trackingNumber: value }
        : previousOrder,
    );
    setTrackingNumber(value);
  }

  async function handleUpdateOrderStatus(order, fulfillmentStatus) {
    setUpdatingOrderStatus(order._id);
    setError("");

    try {
      const response = await fetch(`/api/admin/orders/${order._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fulfillmentStatus }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update the order status.");
      }

      const updatedStatus = data.fulfillmentStatus;
      setOrders((previousOrders) =>
        previousOrders.map((item) =>
          item._id === order._id
            ? { ...item, fulfillmentStatus: updatedStatus }
            : item,
        ),
      );
      setSelectedOrder((previousOrder) =>
        previousOrder?._id === order._id
          ? { ...previousOrder, fulfillmentStatus: updatedStatus }
          : previousOrder,
      );
    } catch (updateError) {
      setError(updateError.message || "Unable to update the order status.");
    } finally {
      setUpdatingOrderStatus(null);
    }
  }

  async function handleUpdatePaymentStatus(order, paymentStatus) {
    setUpdatingOrderStatus(order._id);
    setError("");

    try {
      const response = await fetch(`/api/admin/orders/${order._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update the payment status.");
      }

      setOrders((previousOrders) =>
        previousOrders.map((item) =>
          item._id === order._id
            ? { ...item, status: data.paymentStatus }
            : item,
        ),
      );
      setSelectedOrder((previousOrder) =>
        previousOrder?._id === order._id
          ? { ...previousOrder, status: data.paymentStatus }
          : previousOrder,
      );
    } catch (updateError) {
      setError(updateError.message || "Unable to update the payment status.");
    } finally {
      setUpdatingOrderStatus(null);
    }
  }

  async function handleSendTrackingEmail() {
    if (!selectedOrder) return;

    const order = selectedOrder;
    const value = trackingNumber.trim();
    if (!value) return;

    setSendingTrackingEmail(order._id);
    setTrackingNotice("");
    setError("");

    try {
      const response = await fetch(`/api/admin/orders/${order._id}/tracking`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackingNumber: value }),
      });
      const data = await response.json();

      if (data.trackingNumberSaved) {
        saveTrackingNumberInState(order._id, data.trackingNumber || value);
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to send the tracking email.");
      }

      setTrackingNotice(data.message);
    } catch (sendError) {
      setError(sendError.message || "Unable to send the tracking email.");
    } finally {
      setSendingTrackingEmail(null);
    }
  }

  async function handleMoveToBin(order) {
    const orderNumber = formatOrderNumber(order.orderNumber ?? order._id);

    const confirmed = window.confirm(`Move order ${orderNumber} to Bin?`);




    if (!confirmed) return;



    setMovingToBin(order._id);
    setError("");

    try {
      const response = await fetch(`/api/admin/orders/${order._id}/bin`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to move order to Bin.");
      }

      setOrders((previousOrders) =>
        previousOrders.filter((item) => item._id !== order._id),
      );

      setPagination((previous) => ({
        ...previous,
        total: Math.max(0, previous.total - 1),
      }));

      setSelectedOrder((previous) =>
        previous?._id === order._id ? null : previous,
      );
    } catch (error) {
      setError(error.message || "Unable to move order to Bin.");
    } finally {
      setMovingToBin(null);
    }
  }

  async function handlePermanentlyDelete(order) {
    const orderNumber = formatOrderNumber(order.orderNumber ?? order._id);
    const confirmed = window.confirm(
      `Permanently delete order ${orderNumber}? This cannot be undone.`,
    );
    if (!confirmed) return;

    setPermanentlyDeleting(order._id);
    setError("");

    try {
      const response = await fetch(`/api/admin/orders/${order._id}/bin`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to permanently delete this order.",
        );
      }

      setOrders((previousOrders) =>
        previousOrders.filter((item) => item._id !== order._id),
      );
      setPagination((previous) => ({
        ...previous,
        total: Math.max(0, previous.total - 1),
      }));
      setSelectedOrder((previous) =>
        previous?._id === order._id ? null : previous,
      );
    } catch (deleteError) {
      setError(
        deleteError.message ||
          "Unable to permanently delete this order.",
      );
    } finally {
      setPermanentlyDeleting(null);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      page: String(page),
      limit: "25",
      search,
      status,
      month,
      dateFrom,
      dateTo,
      view,
    });

    fetch(`/api/admin/orders?${params}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load orders.");
        }
        setOrders(data.orders || []);
        setPagination(data.pagination || { page: 1, pages: 0, total: 0 });
        setError("");
      })
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError") {
          setError(fetchError.message || "Unable to load orders.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [page, search, status, month, dateFrom, dateTo, view]);

  function updateSearch(value) {
    setSearch(value);
    setPage(1);
    setLoading(true);
    setSelectedOrder(null);
  }

  function updateStatus(value) {
    setStatus(value);
    setPage(1);
    setLoading(true);
    setSelectedOrder(null);
  }

  function updateDateFilter(setFilter, value) {
    setFilter(value);
    setPage(1);
    setLoading(true);
    setSelectedOrder(null);
  }

  function clearDateFilters() {
    setMonth("");
    setDateFrom("");
    setDateTo("");
    setPage(1);
    setLoading(true);
    setSelectedOrder(null);
  }

  function updateView(value) {
    setView(value);
    setPage(1);
    setLoading(true);
    setSelectedOrder(null);
  }

  function changePage(nextPage) {
    setPage(nextPage);
    setLoading(true);
    setSelectedOrder(null);
  }

  const shippingAddress = selectedOrder?.shippingAddress;
  const addressLines = shippingAddress
    ? [
        shippingAddress.addressLine1,
        shippingAddress.addressLine2,
        [
          shippingAddress.city,
          shippingAddress.state,
          shippingAddress.postalCode,
        ]
          .filter(Boolean)
          .join(", "),
        shippingAddress.country,
      ].filter(Boolean)
    : [];

  return (
    <div className="min-h-screen bg-[#f5f6f8] px-4 py-7 text-[#17191d] sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto w-full px-4">
        <header className="mb-7 flex flex-col justify-between gap-4 border-b border-[#dfe2e7] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#DA291C]">
              Order management
            </p>
            <h1 className="mt-2 text-3xl font-semibold">Orders</h1>
            <p className="mt-2 text-sm text-[#69707c]">
              Payment, customer, delivery, and item details for each order.
            </p>
          </div>
          <p className="text-sm text-[#69707c]">
            {loading
              ? view === "bin"
                ? "Loading bin..."
                : "Loading orders..."
              : `${pagination.total} ${view === "bin" ? "in bin" : pagination.total === 1 ? "order" : "orders"}`}
          </p>
        </header>

        {error && (
          <div
            role="alert"
            className="mb-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <div className="grid items-start gap-6 2xl:grid-cols-[minmax(0,1fr)_390px]">
          <section className="min-w-0">
            <div className="mb-4 flex gap-2" aria-label="Order views">
              <button
                type="button"
                aria-pressed={view === "orders"}
                onClick={() => updateView("orders")}
                className={`h-10 border px-4 text-sm font-medium transition-colors ${
                  view === "orders"
                    ? "border-[#17191d] bg-[#17191d] text-white"
                    : "border-[#dfe2e7] bg-white text-[#4d535e] hover:bg-[#f8f9fa]"
                }`}
              >
                All Orders
              </button>
              <button
                type="button"
                aria-pressed={view === "bin"}
                onClick={() => updateView("bin")}
                className={`inline-flex h-10 items-center gap-2 border px-4 text-sm font-medium transition-colors ${
                  view === "bin"
                    ? "border-gray-400 bg-red-500 text-white"
                    : "border-[#dfe2e7] bg-white text-[#4d535e] hover:bg-[#f8f9fa]"
                }`}
              >
                <Trash2 size={15} />
                Recently Deleted
              </button>
            </div>
            <div className="mb-4 flex flex-col gap-3 sm:flex-row">
              <label className="flex h-11 min-w-0 flex-1 items-center gap-3 border border-[#dfe2e7] bg-white px-3 focus-within:border-[#DA291C]">
                <Search size={17} className="shrink-0 text-[#818894]" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => updateSearch(event.target.value)}
                  placeholder="Search order, customer, email or payment ID"
                  aria-label="Search orders"
                  className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#9aa0a9]"
                />
                {search && (
                  <button
                    type="button"
                    aria-label="Clear order search"
                    onClick={() => updateSearch("")}
                    className="flex h-8 w-8 items-center justify-center text-[#777e89] hover:text-black"
                  >
                    <X size={16} />
                  </button>
                )}
              </label>
              <select
                value={status}
                onChange={(event) => updateStatus(event.target.value)}
                aria-label="Filter orders by payment status"
                className="h-11 border border-[#dfe2e7] bg-white px-3 text-sm text-[#454b55] outline-none focus:border-[#DA291C]"
              >
                <option value="">All statuses</option>
                <option value="payment_pending">Payment pending</option>
                <option value="paid">Paid</option>
                <option value="payment_failed">Payment failed</option>
              </select>
            </div>
            <div className="mb-4 flex flex-col gap-3 border border-[#e1e4e9] bg-white p-3 sm:flex-row sm:items-end">
              <label className="flex flex-col gap-1 text-xs font-medium text-[#69707c]">
                Month
                <input
                  type="month"
                  value={month}
                  onChange={(event) =>
                    updateDateFilter(setMonth, event.target.value)
                  }
                  aria-label="Filter orders by month"
                  className="h-10 border border-[#dfe2e7] px-3 text-sm text-[#454b55] outline-none focus:border-[#DA291C]"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-[#69707c]">
                From date
                <input
                  type="date"
                  value={dateFrom}
                  max={dateTo || undefined}
                  onChange={(event) =>
                    updateDateFilter(setDateFrom, event.target.value)
                  }
                  aria-label="Filter orders from date"
                  className="h-10 border border-[#dfe2e7] px-3 text-sm text-[#454b55] outline-none focus:border-[#DA291C]"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-[#69707c]">
                To date
                <input
                  type="date"
                  value={dateTo}
                  min={dateFrom || undefined}
                  onChange={(event) =>
                    updateDateFilter(setDateTo, event.target.value)
                  }
                  aria-label="Filter orders to date"
                  className="h-10 border border-[#dfe2e7] px-3 text-sm text-[#454b55] outline-none focus:border-[#DA291C]"
                />
              </label>
              {(month || dateFrom || dateTo) && (
                <button
                  type="button"
                  onClick={clearDateFilters}
                  className="h-10 px-3 text-sm font-medium text-[#69707c] hover:text-[#DA291C]"
                >
                  Clear dates
                </button>
              )}
            </div>

            <div className="overflow-x-auto border border-[#e1e4e9] bg-white">
              <table className="w-full min-w-[950px] border-collapse text-left text-sm">
                <thead className="bg-[#f8f9fa] text-[11px] uppercase tracking-[0.08em] text-[#747b86]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Order</th>
                    <th className="px-4 py-3 font-semibold">Customer</th>
                    <th className="px-4 py-3 font-semibold">
                      {view === "bin" ? "Deleted" : "Date"}
                    </th>
                    <th className="px-4 py-3 font-semibold">SKU</th>  
                    
                    <th className="px-4 py-3 font-semibold">Total</th>
                    <th className="px-4 py-3 font-semibold">Payment status</th>
                    <th className="px-4 py-3 font-semibold">Order status</th>
                    <th className="px-4 py-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eceef1]">
                  {orders.map((order) => (



                    <tr
                      key={order._id}
                      className={
                        selectedOrder?._id === order._id
                          ? "bg-[#fff8f7]"
                          : "hover:bg-[#fafafa]"
                      }
                    >
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() => selectOrder(order)}
                          className="text-left font-semibold text-[#17191d] hover:text-[#DA291C]"
                        >
                          {formatOrderNumber(order.orderNumber ?? order._id)}
                        </button>
                      </td>
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() => selectOrder(order)}
                          className="text-left"
                        >
                          <span className="block font-medium">
                            {order.customer?.name}
                          </span>
                          <span className="mt-1 block text-xs text-[#737985]">
                            {order.customer?.email}
                          </span>
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-[#5e6570]">
                        {formatDate(
                          view === "bin" ? order.deletedAt : order.createdAt,
                        )}
                      </td>
                      <td className="px-4 py-4 text-[#5e6570]">
                        <div className="max-w-[280px] space-y-1">
                          {(order.items || []).map((item, index) => (
                            <div
                              key={`${item.productId}-${index}`}
                              className="text-xs leading-5"
                            >
                              
                              {item.sku && (
                                <span className="ml-1 font-medium text-[#737985]">
                                    {item.sku}
                                </span>
                              )}
                              {item.quantity > 1 && (
                                <span className="ml-1 text-[#737985]">
                                  × {item.quantity}
                                </span>
                              )}
                            </div>
                          ))}
                          {(order.items || []).length === 0 && (
                            <span>0 items</span>
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-medium">
                        {formatPrice(order.totalPaise, order.currency)}
                      </td>

                      <td className="px-4 py-4">
                        {view === "bin" ? (
                          <span
                            className={`inline-flex whitespace-nowrap border px-2 py-1 text-[13px] font-bold ${getStatusClass(order.status)}`}
                          >
                            {STATUS_LABELS[order.status] || order.status}
                          </span>
                        ) : (
                          <select
                            value={order.status}
                            onChange={(event) =>
                              handleUpdatePaymentStatus(order, event.target.value)
                            }
                            disabled={updatingOrderStatus === order._id}
                            aria-label={`Payment status for ${formatOrderNumber(
                              order.orderNumber ?? order._id,
                            )}`}
                            className={`h-9 border px-2 text-xs font-semibold outline-none focus:border-[#DA291C] disabled:cursor-wait disabled:opacity-60 ${getStatusClass(order.status)}`}
                          >
                            {Object.entries(STATUS_LABELS).map(
                              ([value, label]) => (
                                <option key={value} value={value}>
                                  {label}
                                </option>
                              ),
                            )}
                          </select>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        {view === "bin" ? (
                          <span
                            className={`inline-flex whitespace-nowrap border px-2 py-1 text-xs font-semibold ${getFulfillmentStatusClass(order.fulfillmentStatus || "processing")}`}
                          >
                            {
                              FULFILLMENT_STATUS_LABELS[
                                order.fulfillmentStatus || "processing"
                              ]
                            }
                          </span>
                        ) : (
                          <select
                            value={order.fulfillmentStatus || "processing"}
                            onChange={(event) =>
                              handleUpdateOrderStatus(order, event.target.value)
                            }
                            disabled={updatingOrderStatus === order._id}
                            aria-label={`Order status for ${formatOrderNumber(
                              order.orderNumber ?? order._id,
                            )}`}
                            className={`h-9 border px-2 text-xs font-semibold outline-none focus:border-[#DA291C] disabled:cursor-wait disabled:opacity-60 ${getFulfillmentStatusClass(order.fulfillmentStatus || "processing")}`}
                          >
                            {Object.entries(FULFILLMENT_STATUS_LABELS).map(
                              ([value, label]) => (
                                <option key={value} value={value}>
                                  {label}
                                </option>
                              ),
                            )}
                          </select>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        {view === "bin" ? (
                          <button
                            type="button"
                            onClick={() => handlePermanentlyDelete(order)}
                            disabled={permanentlyDeleting === order._id}
                            title="Permanently Delete"
                            aria-label={`Permanently delete order ${formatOrderNumber(
                              order.orderNumber ?? order._id,
                            )}`}
                            className="inline-flex h-9 items-center justify-center gap-2 border border-red-300 bg-red-50 px-3 text-xs font-medium text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {permanentlyDeleting === order._id ? (
                              <LoaderCircle
                                size={15}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={15} />
                            )}
                            <span>Permanently Delete</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleMoveToBin(order)}
                            disabled={movingToBin === order._id}
                            title="Move to Bin"
                            aria-label={`Move order ${formatOrderNumber(
                              order.orderNumber ?? order._id,
                            )} to Bin`}
                            className="inline-flex h-9 items-center justify-center gap-2 border border-red-200 px-3 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {movingToBin === order._id ? (
                              <LoaderCircle
                                size={15}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={15} />
                            )}
                            <span>Move to Bin</span>
                          </button>
                        )}
                      </td>
                    </tr>



                  ))}
                  {!loading && orders.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-6 py-14 text-center">
                        {view === "bin" ? (
                          <Trash2
                            size={24}
                            className="mx-auto text-[#9298a2]"
                          />
                        ) : (
                          <ShoppingBag
                            size={24}
                            className="mx-auto text-[#9298a2]"
                            
                          />
                        )}
                        <p className="mt-3 text-sm font-semibold">
                          {view === "bin" ? "Bin is empty" : "No orders found"}
                        </p>
                        <p className="mt-1 text-xs text-[#737985]">
                          {view === "bin"
                            ? "Orders moved to the bin will appear here."
                            : "Try another search or payment status."}
                        </p>
                      </td>
                    </tr>
                  )}
                  {loading && orders.length === 0 && (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-6 py-14 text-center text-sm text-[#737985]"
                      >
                        {view === "bin"
                          ? "Loading deleted orders..."
                          : "Loading order records..."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between gap-4">
              <p className="text-xs text-[#737985]">
                Page {pagination.pages ? pagination.page : 0} of{" "}
                {pagination.pages}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={loading || page <= 1}
                  onClick={() => changePage(page - 1)}
                  aria-label="Previous order page"
                  className="flex h-9 w-9 items-center justify-center border border-[#dfe2e7] bg-white text-[#4d535e] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={17} />
                </button>
                <button
                  type="button"
                  disabled={loading || page >= pagination.pages}
                  onClick={() => changePage(page + 1)}
                  aria-label="Next order page"
                  className="flex h-9 w-9 items-center justify-center border border-[#dfe2e7] bg-white text-[#4d535e] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </section>

          <aside className="border border-[#e1e4e9] bg-white">
            {selectedOrder ? (
              <>
                <div className="flex items-start justify-between border-b border-[#eceef1] p-5">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-[#8a9099]">
                      Order details
                    </p>
                    <h2 className="mt-1 break-all text-lg font-semibold">
                      {formatOrderNumber(
                        selectedOrder.orderNumber ?? selectedOrder._id,
                      )}
                    </h2>
                    {view === "bin" ? (
                      <span
                        className={`mt-2 inline-flex border px-2 py-1 text-[11px] font-semibold ${getStatusClass(selectedOrder.status)}`}
                      >
                        {STATUS_LABELS[selectedOrder.status] ||
                          selectedOrder.status}
                      </span>
                    ) : (
                      <select
                        value={selectedOrder.status}
                        onChange={(event) =>
                          handleUpdatePaymentStatus(
                            selectedOrder,
                            event.target.value,
                          )
                        }
                        disabled={updatingOrderStatus === selectedOrder._id}
                        aria-label={`Payment status for ${formatOrderNumber(
                          selectedOrder.orderNumber ?? selectedOrder._id,
                        )}`}
                        className={`mt-2 h-9 border px-2 text-[11px] font-semibold outline-none focus:border-[#DA291C] disabled:cursor-wait disabled:opacity-60 ${getStatusClass(selectedOrder.status)}`}
                      >
                        {Object.entries(STATUS_LABELS).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    )}
                    <span
                      className={`ml-2 mt-2 inline-flex border px-2 py-1 text-[11px] font-semibold ${getFulfillmentStatusClass(selectedOrder.fulfillmentStatus || "processing")}`}
                    >
                      {
                        FULFILLMENT_STATUS_LABELS[
                          selectedOrder.fulfillmentStatus || "processing"
                        ]
                      }
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label="Close order details"
                    onClick={() => setSelectedOrder(null)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center text-[#737985] hover:text-black"
                  >
                    <X size={17} />
                  </button>
                </div>

                <div className="space-y-5 p-5">
                  <DetailSection title="Order timeline" icon={CalendarDays}>
                    <dl className="space-y-2 text-sm">
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#737985]">Placed</dt>
                        <dd className="text-right">
                          {formatDate(selectedOrder.createdAt)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#737985]">Last updated</dt>
                        <dd className="text-right">
                          {formatDate(selectedOrder.updatedAt)}
                        </dd>
                      </div>
                    </dl>
                  </DetailSection>

                  <DetailSection title="Customer" icon={UserRound}>
                    <p className="text-sm font-semibold">
                      {selectedOrder.customer?.name}
                    </p>
                    <a
                      href={`mailto:${selectedOrder.customer?.email || ""}`}
                      className="mt-2 flex items-start gap-2 break-all text-sm hover:text-[#DA291C]"
                    >
                      <Mail
                        size={15}
                        className="mt-0.5 shrink-0 text-[#737985]"
                      />
                      {selectedOrder.customer?.email || "Email not available"}
                    </a>
                    <a
                      href={`tel:${selectedOrder.customer?.phone || ""}`}
                      className="mt-2 flex items-start gap-2 text-sm hover:text-[#DA291C]"
                    >
                      <Phone
                        size={15}
                        className="mt-0.5 shrink-0 text-[#737985]"
                      />
                      {selectedOrder.customer?.phone || "Phone not available"}
                    </a>
                  </DetailSection>

                  <DetailSection title="Shipping address" icon={MapPin}>
                    <address className="space-y-1 text-sm not-italic leading-5 text-[#4f5661]">
                      {addressLines.length ? (
                        addressLines.map((line, index) => (
                          <p key={`${index}-${line}`}>{line}</p>
                        ))
                      ) : (
                        <p>Address not available</p>
                      )}
                    </address>
                  </DetailSection>

                  <DetailSection title="Shipment tracking" icon={Truck}>
                    <label
                      htmlFor="order-tracking-number"
                      className="mb-2 block text-xs font-medium text-[#69707c]"
                    >
                      Tracking number
                    </label>
                    <input
                      id="order-tracking-number"
                      type="text"
                      value={trackingNumber}
                      maxLength={100}
                      onChange={(event) => {
                        setTrackingNumber(event.target.value);
                        setTrackingNotice("");
                      }}
                      placeholder="Enter tracking number"
                      className="h-10 w-full border border-[#dfe2e7] px-3 text-sm outline-none focus:border-[#DA291C]"
                    />
                    <button
                      type="button"
                      onClick={handleSendTrackingEmail}
                      disabled={
                        !trackingNumber.trim() ||
                        sendingTrackingEmail === selectedOrder._id
                      }
                      className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 border border-[#17191d] bg-[#17191d] px-4 text-sm font-medium text-white transition-colors hover:border-[#DA291C] hover:bg-[#DA291C] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {sendingTrackingEmail === selectedOrder._id ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <Send size={15} />
                      )}
                      {sendingTrackingEmail === selectedOrder._id
                        ? "Sending email..."
                        : "Save and send email"}
                    </button>
                    {trackingNotice && (
                      <p role="status" className="mt-2 text-xs text-green-700">
                        {trackingNotice}
                      </p>
                    )}
                  </DetailSection>

                  <DetailSection title="Shipway order sync" icon={RefreshCw}>
                    <p className="text-sm text-[#4f5661]">
                      Status:{" "}
                      <span className="font-semibold text-[#17191d]">
                        {selectedOrder.shipway?.status === "sent"
                          ? "Imported to Shipway"
                          : selectedOrder.shipway?.status === "syncing"
                            ? "Sync in progress"
                            : selectedOrder.shipway?.status === "failed"
                              ? "Sync failed"
                              : "Waiting to sync"}
                      </span>
                    </p>
                    {selectedOrder.shipway?.status === "sent" &&
                      selectedOrder.shipway.orderId && (
                      <p className="mt-2 break-all text-xs text-[#69707c]">
                        Shipway order ID:{" "}
                        <span className="font-semibold text-[#17191d]">
                          {selectedOrder.shipway.orderId}
                        </span>
                      </p>
                      )}
                    {selectedOrder.shipway?.message && (
                      <p
                        role={
                          selectedOrder.shipway.status === "failed"
                            ? "alert"
                            : "status"
                        }
                        className={`mt-2 text-xs ${
                          selectedOrder.shipway.status === "failed"
                            ? "text-red-700"
                            : "text-[#69707c]"
                        }`}
                      >
                        {selectedOrder.shipway.message}
                      </p>
                    )}
                    {Number(selectedOrder.totalPaise) > 5_000_000 && (
                      <label className="mt-3 block text-xs font-medium text-[#69707c]">
                        E-waybill (required above ₹50,000)
                        <input
                          type="text"
                          value={shipwayEwaybill}
                          maxLength={50}
                          onChange={(event) =>
                            setShipwayEwaybill(event.target.value)
                          }
                          className="mt-1 h-10 w-full border border-[#dfe2e7] px-3 text-sm font-normal text-[#17191d] outline-none focus:border-[#DA291C]"
                        />
                      </label>
                    )}
                    {selectedOrder.shipway?.status !== "sent" && (
                      <button
                        type="button"
                        onClick={handlePushToShipway}
                        disabled={
                          selectedOrder.status !== "paid" ||
                          selectedOrder.shipway?.status === "syncing" ||
                          pushingToShipway === selectedOrder._id
                        }
                        className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 border border-[#17191d] bg-white px-4 text-sm font-medium text-[#17191d] transition-colors hover:border-[#DA291C] hover:text-[#DA291C] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {pushingToShipway === selectedOrder._id ? (
                          <LoaderCircle size={16} className="animate-spin" />
                        ) : (
                          <RefreshCw size={15} />
                        )}
                        {pushingToShipway === selectedOrder._id
                          ? "Pushing order..."
                          : selectedOrder.shipway?.status === "failed"
                            ? "Retry Shipway push"
                            : "Push order to Shipway"}
                      </button>
                    )}
                    {shipwayNotice && (
                      <p role="status" className="mt-2 text-xs text-green-700">
                        {shipwayNotice}
                      </p>
                    )}
                 
                  </DetailSection>

                  <DetailSection title="Items" icon={Package}>
                    <div className="space-y-4">
                      {(selectedOrder.items || []).map((item, index) => (
                        <div
                          key={`${item.productId}-${index}`}
                          className="border-b border-[#f0f1f3] pb-3 last:border-0 last:pb-0"
                        >
                          <div className="flex justify-between gap-3 text-sm">
                            <div>
                              <p className="font-medium">
                                {item.name}
                                {item.sku && (
                                  <span className="ml-2 whitespace-nowrap text-xs font-semibold text-[#737985]">
                                    · SKU {item.sku}
                                  </span>
                                )}
                              </p>
                              {item.packName && (
                                <p className="mt-1 text-xs text-[#737985]">
                                  {item.packName} Pack
                                </p>
                              )}
                            </div>
                            <p className="shrink-0 font-medium">
                              {formatPrice(
                                item.lineTotalPaise,
                                selectedOrder.currency,
                              )}
                            </p>
                          </div>
                          <p className="mt-1 text-xs text-[#737985]">
                            {item.quantity} ×{" "}
                            {formatPrice(
                              item.unitPricePaise,
                              selectedOrder.currency,
                            )}
                          </p>
                          <p className="mt-1 break-all text-[10px] text-[#9298a2]">
                            Product ID: {item.productId}
                          </p>
                        </div>
                      ))}
                      {(selectedOrder.items || []).length === 0 && (
                        <p className="text-sm text-[#737985]">
                          No items recorded.
                        </p>
                      )}
                    </div>
                  </DetailSection>

                  <DetailSection title="Payment and totals" icon={CreditCard}>
                    <dl className="space-y-2 text-sm">
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#737985]">Subtotal</dt>
                        <dd>
                          {formatPrice(
                            selectedOrder.subtotalPaise,
                            selectedOrder.currency,
                          )}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#737985]">
                          Discount
                          {selectedOrder.couponCode
                            ? ` (${selectedOrder.couponCode})`
                            : ""}
                        </dt>
                        <dd>
                          -
                          {formatPrice(
                            selectedOrder.discountPaise,
                            selectedOrder.currency,
                          )}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3 border-t border-[#eceef1] pt-3 font-semibold">
                        <dt>Total paid / due</dt>
                        <dd>
                          {formatPrice(
                            selectedOrder.totalPaise,
                            selectedOrder.currency,
                          )}
                        </dd>
                      </div>
                    </dl>
                    <div className="mt-4 space-y-2 border-t border-[#eceef1] pt-4 text-xs">
                      <p>
                        <span className="text-[#737985]">Gateway: </span>
                        {selectedOrder.payment?.gateway || "Not available"}
                      </p>
                      <p className="break-all">
                        <span className="text-[#737985]">
                          Razorpay order ID:{" "}
                        </span>
                        {selectedOrder.payment?.razorpayOrderId ||
                          "Not available"}
                      </p>
                      <p className="break-all">
                        <span className="text-[#737985]">
                          Razorpay payment ID:{" "}
                        </span>
                        {selectedOrder.payment?.razorpayPaymentId ||
                          "Not available"}
                      </p>
                    </div>
                  </DetailSection>

                  <button
                    type="button"
                    onClick={() => handleDownloadInvoice(selectedOrder)}
                    disabled={downloadingInvoice === selectedOrder._id}
                    className="inline-flex h-10 w-full items-center justify-center gap-2 bg-[#17191d] px-4 text-sm font-medium text-white transition-colors hover:bg-[#DA291C] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {downloadingInvoice === selectedOrder._id ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <Download size={16} />
                    )}
                    {downloadingInvoice === selectedOrder._id
                      ? "Preparing invoice..."
                      : "Download invoice"}
                  </button>
                </div>
              </>
            ) : (
              <div className="px-6 py-12 text-center">
                <ShoppingBag size={24} className="mx-auto text-[#9298a2]" />
                <h2 className="mt-3 text-sm font-semibold">Order details</h2>
                <p className="mt-1 text-xs leading-5 text-[#737985]">
                  Select an order to view customer, shipping, items, payment,
                  and total details.
                </p>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
