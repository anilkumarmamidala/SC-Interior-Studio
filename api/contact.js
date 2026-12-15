const DESTINATION = "hello@scdesignstudio.co.in";
const MAX_LENGTHS = { name: 120, email: 254, phone: 40, type: 100, budget: 100, message: 3000 };

function clean(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function senderAddressWithName(configuredFrom, senderName) {
  const address = configuredFrom.match(/<([^<>]+)>/)?.[1]?.trim() || configuredFrom.trim();
  const safeName = senderName.replace(/[\r\n<>\"]/g, " ").replace(/\s+/g, " ").trim();
  return `${safeName} <${address}>`;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ message: "Use the enquiry form to send a message." });
  }

  const body = req.body && typeof req.body === "object" ? req.body : {};
  // Quietly accept bot submissions without sending email.
  if (clean(body.website, 200)) {
    return res.status(200).json({ message: "Thank you. Your enquiry has been received." });
  }

  const enquiry = Object.fromEntries(
    Object.entries(MAX_LENGTHS).map(([key, limit]) => [key, clean(body[key], limit)])
  );
  if (!enquiry.name || !enquiry.email || !enquiry.phone || !enquiry.type || !enquiry.budget) {
    return res.status(400).json({ message: "Please complete the required fields and try again." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.email)) {
    return res.status(400).json({ message: "Please enter a valid email address." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) {
    console.error("Contact email is not configured: RESEND_API_KEY or RESEND_FROM_EMAIL is missing.");
    return res.status(503).json({ message: "Enquiry email is temporarily unavailable. Please contact us on WhatsApp or phone." });
  }

  const text = [
    "A new enquiry was submitted through the SC Design Studio contact page.", "",
    `Name: ${enquiry.name}`, `Email: ${enquiry.email}`, `Phone: ${enquiry.phone}`,
    `Project type: ${enquiry.type}`, `Approximate budget: ${enquiry.budget}`, "",
    "Project details:", enquiry.message || "No additional details provided.",
  ].join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: senderAddressWithName(from, enquiry.name), to: [DESTINATION], reply_to: enquiry.email, subject: `Website enquiry from ${enquiry.name}`, text }),
    });
    if (!response.ok) {
      console.error("Resend rejected a contact enquiry with status", response.status);
      return res.status(502).json({ message: "We couldn’t send your enquiry just now. Please try again or contact us on WhatsApp." });
    }
    return res.status(200).json({ message: "Thank you. Your enquiry has been sent. We’ll be in touch soon." });
  } catch (error) {
    console.error("Contact enquiry email request failed:", error.message);
    return res.status(502).json({ message: "We couldn’t send your enquiry just now. Please try again or contact us on WhatsApp." });
  }
};
