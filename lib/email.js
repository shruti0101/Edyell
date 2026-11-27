import nodemailer from "nodemailer";
import { createOrderInvoicePdf } from "@/lib/invoice";
import { formatOrderNumber } from "@/lib/orderNumber";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

function formatOrderAmount(paise, currency) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
  }).format(paise / 100);
}

function createTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } =
    process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD || !SMTP_FROM) {
    throw new Error("Email delivery is not configured.");
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: Number(SMTP_PORT || 587) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
  });
}

export async function sendLoginCode(email, code) {
  const transporter = createTransporter();

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: "Your Edyell sign-in code",
    text: `Your Edyell sign-in code is ${code}. It expires in 10 minutes.`,
    html: `<p>Your Edyell sign-in code is <strong>${code}</strong>.</p><p>It expires in 10 minutes. If you did not request this code, you can ignore this email.</p>`,
  });
}

export async function sendPasswordResetLink(email, resetUrl) {
  const transporter = createTransporter();

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: "Reset your Edyell password",
    text: `Use this link to reset your Edyell password. It expires in 30 minutes: ${resetUrl}`,
    html: `<p>Use the link below to reset your Edyell password. It expires in 30 minutes.</p><p><a href="${resetUrl}">Reset password</a></p><p>If you did not request this, you can ignore this email.</p>`,
  });
}

export async function sendStockEnquiry(enquiry) {
  const transporter = createTransporter();
  const variant = [
    enquiry.packName && `${enquiry.packName} pack`,
    enquiry.colorName,
  ]
    .filter(Boolean)
    .join(" · ");

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: "account@fenman.in",
    replyTo: enquiry.email,
    subject: `Stock enquiry — ${enquiry.productName}`,
    text: [
      `Name: ${enquiry.name}`,
      `Email: ${enquiry.email}`,
      `City: ${enquiry.city}`,
      `Required quantity: ${enquiry.requirement}`,
      `Product: ${enquiry.productName}`,
      `Product ID: ${enquiry.productId}`,
      `SKU: ${enquiry.sku || "-"}`,
      `Variant: ${variant || "-"}`,
      `Pack: ${enquiry.packName || "-"}`,
      `Color ID: ${enquiry.colorId || "-"}`,
      `Available stock: ${enquiry.availableStock}`,
    ].join("\n"),
    html: `
      <h2>Stock enquiry</h2>
      <p><strong>Name:</strong> ${escapeHtml(enquiry.name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(enquiry.email)}</p>
      <p><strong>City:</strong> ${escapeHtml(enquiry.city)}</p>
      <p><strong>Required quantity:</strong> ${escapeHtml(enquiry.requirement)}</p>
      <hr />
      <p><strong>Product:</strong> ${escapeHtml(enquiry.productName)}</p>
      <p><strong>Product ID:</strong> ${escapeHtml(enquiry.productId)}</p>
      <p><strong>SKU:</strong> ${escapeHtml(enquiry.sku || "-")}</p>
      <p><strong>Variant:</strong> ${escapeHtml(variant || "-")}</p>
      <p><strong>Pack:</strong> ${escapeHtml(enquiry.packName || "-")}</p>
      <p><strong>Color ID:</strong> ${escapeHtml(enquiry.colorId || "-")}</p>
      <p><strong>Available stock:</strong> ${escapeHtml(enquiry.availableStock)}</p>
    `,
  });
}

export async function sendOrderConfirmation(order) {
  const transporter = createTransporter();
  const orderReference = formatOrderNumber(order.orderNumber ?? order._id);
  const total = formatOrderAmount(order.totalPaise, order.currency);
  const items = Array.isArray(order.items) ? order.items : [];
  const textItems = items
    .map(
      (item) =>
        `${item.name}${item.packName ? ` (${item.packName} Pack)` : ""} (qty ${item.quantity}) - ${formatOrderAmount(item.lineTotalPaise, order.currency)}`,
    )
    .join("\n");
  const htmlItems = items

    .map(
      (item) =>
        `<tr><td style="padding:12px 0; font-size:13px; color:#222; border-bottom:1px solid #eee;"><div style="font-weight:600;">${escapeHtml(item.name)}${item.packName ? ` · ${escapeHtml(item.packName)} Pack` : ""}</div><div style="color:#666; font-size:11px; margin-top:4px;">Qty ${escapeHtml(item.quantity)}</div></td><td align="right" style="padding:12px 0; font-size:13px; color:#222; border-bottom:1px solid #eee;">${escapeHtml(formatOrderAmount(item.lineTotalPaise, order.currency))}</td></tr>`,
    )
    .join("");

  const invoicePdf = await createOrderInvoicePdf(order);

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: order.customer.email,
    subject: `Order Confirmed — ${orderReference} | Edyell`,
    text: `Hi ${order.customer.name || "there"},\n\nThank you for shopping with Edyell. Your order has been placed successfully.\n\nOrder: ${orderReference}\n\n${textItems}\n\nTotal Paid: ${total}\n\nYour invoice PDF is attached to this email.\n\nThank you for choosing Edyell.\n\nWarm regards,\nTeam Edyell`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Order Confirmation</title>
      </head>
      <body style="margin:0; padding:0; background:#f5f5f5; font-family:Arial, Helvetica, sans-serif; color:#151515;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f5f5f5; padding:40px 15px;">
          <tr>
            <td align="center">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:620px; background:#ffffff;">
                <tr>
                  <td style="background:#151515; padding:28px 35px; text-align:center;">
                    
<img
  src="https://res.cloudinary.com/jyio7x6m/image/upload/v1792143495/invoice.png"
  alt="Edyell Logo"
  width="130"
  style="display:block; width:130px; max-width:100%; height:auto; margin:0 auto; border:0;"
/>

                    
                    <div style="margin-top:8px; color:#bdbdbd; font-size:11px; letter-spacing:2px; text-transform:uppercase;">Order Confirmation</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:40px 35px 30px;">
                    <div style="width:52px; height:52px; line-height:52px; background:#f1f8f3; border-radius:50%; text-align:center; color:#16803c; font-size:25px; margin-bottom:22px;">✓</div>
                    <h1 style="margin:0 0 12px; font-size:26px; line-height:1.3; font-weight:600; color:#151515;">Your order is confirmed!</h1>
                    <p style="margin:0 0 25px; font-size:15px; line-height:1.7; color:#666666;">
                      Hi ${escapeHtml(order.customer.name || "there")},<br /><br />
                      Thank you for shopping with Edyell. Your order has been successfully placed and the payment has been received.
                    </p>
                    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f8f8f8; margin-bottom:25px;">
                      <tr>
                        <td style="padding:18px 20px;">
                          <div style="font-size:10px; color:#777777; text-transform:uppercase; letter-spacing:1.5px; margin-bottom:6px;">Order Number</div>
                          <div style="font-size:17px; font-weight:600; color:#151515;">${escapeHtml(orderReference)}</div>
                        </td>
                      </tr>
                    </table>
                    <h2 style="margin:0 0 15px; font-size:16px; font-weight:600; color:#151515;">Order Summary</h2>
                    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #e5e5e5; border-bottom:1px solid #e5e5e5;">
                      <tbody>
                        ${htmlItems}
                      </tbody>
                    </table>
                    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px;">
                      <tr>
                        <td style="padding:12px 0; font-size:15px; color:#666666;">Total Paid</td>
                        <td align="right" style="padding:12px 0; font-size:20px; font-weight:700; color:#151515;">${escapeHtml(total)}</td>
                      </tr>
                    </table>
                    <div style="margin-top:25px; padding:20px; background:#fafafa; border-left:3px solid #DA291C;">
                      <div style="font-size:14px; font-weight:600; color:#151515; margin-bottom:7px;">Invoice attached</div>
                      <div style="font-size:13px; line-height:1.7; color:#666666;">
                        Your invoice PDF is attached here for your records. You can also download it anytime from your account order history.
                      </div>
                    </div>
                    <p style="margin:28px 0 0; font-size:13px; line-height:1.7; color:#777777;">Have a question about your order? Simply reply to this email and our support team will be happy to assist you.</p>
                    <p style="margin:25px 0 0; font-size:14px; line-height:1.6; color:#151515;">Thank you for choosing <strong>Edyell</strong>.</p>
                  </td>
                </tr>
                <tr>
                  <td style="background:#151515; padding:25px 35px; text-align:center;">
                    <div style="color:#ffffff; font-size:16px; font-weight:600; letter-spacing:2px;">EDYELL</div>
                    <p style="margin:10px 0 0; color:#999999; font-size:11px; line-height:1.6;">Thank you for shopping with us.</p>
                    <p style="margin:12px 0 0; color:#666666; font-size:10px;">This is an automated order confirmation email.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
    attachments: [
      {
        filename: `invoice-${orderReference}.pdf`,
        content: invoicePdf,
        contentType: "application/pdf",
      },
    ],
  });
}

export async function sendTrackingEmail(order, trackingNumber) {
  const transporter = createTransporter();
  const orderReference = formatOrderNumber(order.orderNumber ?? order._id);
  const customerName = order.customer.name || "there";
  const escapedName = escapeHtml(customerName);
  const escapedOrderReference = escapeHtml(orderReference);
  const escapedTrackingNumber = escapeHtml(trackingNumber);

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: order.customer.email,
    subject: `Your order has shipped — ${orderReference} | Edyell`,
    text: `Hi ${customerName},\n\nYour Edyell order ${orderReference} is on its way.\n\n  Tracking number: ${trackingNumber}\n\nThank you for choosing Edyell.\n\nWarm regards,\nTeam Edyell`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Your order has shipped</title>
      </head>
      <body style="margin:0; padding:0; background:#f5f5f5; font-family:Arial, Helvetica, sans-serif; color:#151515;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f5f5f5; padding:40px 15px;">
          <tr>
            <td align="center">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:620px; background:#ffffff;">
                <tr>
                  <td style="background:#151515; padding:28px 35px; text-align:center;">
                  
<img
  src="https://res.cloudinary.com/jyio7x6m/image/upload/v1792143495/invoice.png"
  alt="Edyell Logo"
  width="130"
  style="display:block; width:130px; max-width:100%; height:auto; margin:0 auto; border:0;"
/>

                    <div style="margin-top:8px; color:#bdbdbd; font-size:11px; letter-spacing:2px; text-transform:uppercase;">Shipping update</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:40px 35px 30px;">
                    <h1 style="margin:0 0 16px; font-size:26px; line-height:1.3; font-weight:600; color:#151515;">Your order is on its way!</h1>
                    <p style="margin:0 0 24px; font-size:15px; line-height:1.7; color:#666666;">Hi ${escapedName},  We are happy to let you know that your Edyell item(s) have been shipped from our warehouse </p>
                    <div style="margin-bottom:16px; padding:18px 20px; background:#f8f8f8;">
                      <div style="font-size:10px; color:#777777; text-transform:uppercase; letter-spacing:1.5px; margin-bottom:6px;">Order Number</div>
                      <div style="font-size:17px; font-weight:600; color:#151515;">${escapedOrderReference}</div>
                    </div>
                    <div style="padding:18px 20px; background:#fafafa; border-left:3px solid #DA291C;">
                      <div style="font-size:10px; color:#777777; text-transform:uppercase; letter-spacing:1.5px; margin-bottom:6px;">
Track your package - Tracking Number</div>
                      <div style="font-size:17px; font-weight:600; color:#151515; word-break:break-all;">${escapedTrackingNumber}</div>
                    </div>
                    <p style="margin:28px 0 0; font-size:13px; line-height:1.7; color:#777777;">If you have any questions about your delivery, simply reply to this email and our support team will be happy to assist you.</p>
                    <p style="margin:25px 0 0; font-size:14px; line-height:1.6; color:#151515;">Thank you for choosing <strong>Edyell</strong>.</p>
                  </td>
                </tr>
                <tr>
                  <td style="background:#151515; padding:25px 35px; text-align:center;">
                    <div style="color:#ffffff; font-size:16px; font-weight:600; letter-spacing:2px;">EDYELL</div>
                    <p style="margin:10px 0 0; color:#999999; font-size:11px; line-height:1.6;">Thank you for shopping with us.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  });
}
