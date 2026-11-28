const { redis } = require("./_redis");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Yöntem desteklenmiyor" });
  try {
    const b = req.body || {};
    const cid = String(b.cid || "").trim().slice(0, 30);
    const product = String(b.product || "").trim().slice(0, 80);
    const price = String(b.price || "").slice(0, 12);
    if (!cid || !product) return res.status(400).json({ error: "Eksik bilgi" });

    const order = { cid, product, price, at: Date.now() };
    await redis(["LPUSH", "orders", JSON.stringify(order)]);
    await redis(["LTRIM", "orders", "0", "499"]);

    // Telegram bildirimi (telefonuna anında gelir)
    const bot = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
    if (bot && chat) {
      try {
        await fetch("https://api.telegram.org/bot" + bot + "/sendMessage", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: chat, text: "🔔 Yeni sipariş!\n" + cid + " → " + product + " (" + price + ")" }),
        });
      } catch (e) {}
    }
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
};
