export function formatOrderNumber(value) {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return `#${String(Math.trunc(value)).padStart(4, "0")}`;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    const numeric = Number(trimmed);
    if (Number.isFinite(numeric) && numeric > 0) {
      return `#${String(Math.trunc(numeric)).padStart(4, "0")}`;
    }

    const digits = trimmed.match(/\d/g);
    if (digits && digits.length > 0) {
      return `#${digits.slice(-4).join("").padStart(4, "0")}`;
    }
  }

  return "#0000";
}

export async function getNextOrderNumber(OrderModel) {
  const latestOrder = await OrderModel.findOne({}, { orderNumber: 1 })




    


    .sort({orderNumber: -1})
    .lean();


  
  return (latestOrder?.orderNumber ?? 0) + 1;
}


