import { requireAdmin } from "@/lib/adminAuth";
import Order from "@/models/Order";
import Product from "@/models/product";

const INDIA_TIME_ZONE_OFFSET = "+05:30";

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function startOfIndiaDay(value) {
  return new Date(`${value}T00:00:00.000${INDIA_TIME_ZONE_OFFSET}`);
}

export async function GET(request) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) {
      return Response.json(
        { success: false, message: "Administrator access is required." },
        { status: auth.status },
      );
    }

    const { searchParams } = new URL(request.url);
    const month = searchParams.get("month") || "";
    const dateFrom = searchParams.get("dateFrom") || "";
    const dateTo = searchParams.get("dateTo") || "";
    let rangeStart;
    let rangeEnd;
    let periodStartDate;
    let periodEndDate;

    if (month) {
      const match = month.match(/^(\d{4})-(\d{2})$/);
      if (!match || Number(match[2]) < 1 || Number(match[2]) > 12) {
        return Response.json(
          { success: false, message: "Choose a valid month." },
          { status: 400 },
        );
      }

      const year = Number(match[1]);
      const monthNumber = Number(match[2]);
      const firstDay = `${match[1]}-${match[2]}-01`;
      if (
        year < 1 ||
        !isValidDate(firstDay) ||
        new Date(`${firstDay}T00:00:00.000Z`).getUTCMonth() !== monthNumber - 1
      ) {
        return Response.json(
          { success: false, message: "Choose a valid month." },
          { status: 400 },
        );
      }

      periodStartDate = firstDay;
      rangeStart = startOfIndiaDay(firstDay);
      const nextMonth = new Date(Date.UTC(year, monthNumber, 1));
      const nextMonthStart = [
        nextMonth.getUTCFullYear(),
        String(nextMonth.getUTCMonth() + 1).padStart(2, "0"),
        "01",
      ].join("-");
      const lastDay = new Date(Date.UTC(year, monthNumber, 0));
      periodEndDate = lastDay.toISOString().slice(0, 10);
      rangeEnd = startOfIndiaDay(nextMonthStart);
    } else {
      if (!dateFrom || !dateTo || !isValidDate(dateFrom) || !isValidDate(dateTo)) {
        return Response.json(
          { success: false, message: "Choose a valid start and end date." },
          { status: 400 },
        );
      }

      periodStartDate = dateFrom;
      periodEndDate = dateTo;
      rangeStart = startOfIndiaDay(dateFrom);
      const endDay = startOfIndiaDay(dateTo);
      if (endDay < rangeStart) {
        return Response.json(
          { success: false, message: "The end date must be on or after the start date." },
          { status: 400 },
        );
      }
      endDay.setUTCDate(endDay.getUTCDate() + 1);
      rangeEnd = endDay;
    }

    const match = {
      status: "paid",
      fulfillmentStatus: { $ne: "refunded" },
      deletedAt: null,
      createdAt: { $gte: rangeStart, $lt: rangeEnd },
    };

    const [result = {}] = await Order.aggregate([
      { $match: match },
      {
        $set: {
          salesDate: {
            $dateToString: {
              date: "$createdAt",
              format: "%Y-%m-%d",
              timezone: "Asia/Kolkata",
            },
          },
        },
      },
      {
        $facet: {
          summary: [
            {
              $set: {
                quantitySold: {
                  $reduce: {
                    input: { $ifNull: ["$items", []] },
                    initialValue: 0,
                    in: {
                      $add: ["$$value", { $ifNull: ["$$this.quantity", 0] }],
                    },
                  },
                },
              },
            },
            {
              $group: {
                _id: null,
                orderCount: { $sum: 1 },
                quantitySold: { $sum: "$quantitySold" },
                revenuePaise: { $sum: "$totalPaise" },
              },
            },
            { $project: { _id: 0, orderCount: 1, quantitySold: 1, revenuePaise: 1 } },
          ],
          products: [
            { $unwind: "$items" },
            {
              $group: {
                _id: {
                  productId: "$items.productId",
                  packName: "$items.packName",
                },
                itemName: { $first: "$items.name" },
                itemSku: { $first: "$items.sku" },
                quantitySold: { $sum: "$items.quantity" },
                orderIds: { $addToSet: "$_id" },
              },
            },
            {
              $lookup: {
                from: Product.collection.name,
                localField: "_id.productId",
                foreignField: "_id",
                as: "product",
              },
            },
            {
              $project: {
                _id: 0,
                productId: "$_id.productId",
                packName: { $ifNull: ["$_id.packName", ""] },
                name: {
                  $ifNull: [{ $arrayElemAt: ["$product.name", 0] }, "$itemName"],
                },
                sku: {
                  $cond: [
                    { $ne: [{ $ifNull: ["$itemSku", ""] }, ""] },
                    "$itemSku",
                    { $ifNull: [{ $arrayElemAt: ["$product.sku", 0] }, ""] },
                  ],
                },
                quantitySold: 1,
                orderCount: { $size: "$orderIds" },
              },
            },
            { $sort: { quantitySold: -1, name: 1, packName: 1 } },
          ],
          byDate: [
            {
              $set: {
                quantitySold: {
                  $reduce: {
                    input: { $ifNull: ["$items", []] },
                    initialValue: 0,
                    in: {
                      $add: ["$$value", { $ifNull: ["$$this.quantity", 0] }],
                    },
                  },
                },
              },
            },
            {
              $group: {
                _id: "$salesDate",
                orderCount: { $sum: 1 },
                quantitySold: { $sum: "$quantitySold" },
                revenuePaise: { $sum: "$totalPaise" },
              },
            },
            { $project: { _id: 0, date: "$_id", orderCount: 1, quantitySold: 1, revenuePaise: 1 } },
            { $sort: { date: 1 } },
          ],
        },
      },
    ]);

    const dailySales = result.byDate || [];
    const dailySalesByDate = new Map(
      dailySales.map((entry) => [entry.date, entry]),
    );
    const firstDate = new Date(`${periodStartDate}T00:00:00.000Z`);
    const lastDate = new Date(`${periodEndDate}T00:00:00.000Z`);
    const dayCount =
      Math.round((lastDate.getTime() - firstDate.getTime()) / 86400000) + 1;
    const completeDailySales =
      dayCount > 0 && dayCount <= 366
        ? Array.from({ length: dayCount }, (_, index) => {
            const date = new Date(firstDate);
            date.setUTCDate(date.getUTCDate() + index);
            const dateKey = date.toISOString().slice(0, 10);
            return (
              dailySalesByDate.get(dateKey) || {
                date: dateKey,
                orderCount: 0,
                quantitySold: 0,
                revenuePaise: 0,
              }
            );
          })
        : dailySales;

    return Response.json({
      success: true,
      summary: result.summary?.[0] || {
        orderCount: 0,
        quantitySold: 0,
        revenuePaise: 0,
      },
      products: result.products || [],
      byDate: completeDailySales,
    });
  } catch (error) {
    console.error("ADMIN SALES OVERVIEW ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to load sales overview." },
      { status: 500 },
    );
  }
}
