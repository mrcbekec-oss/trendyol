const { redis } = require("./_redis");

// Üretici paneli: kod sunucuda kontrol edilir (varsayılan 1590, PRODUCER_PIN ile değiştirilebilir)
module.exports = async (req, res) => {
  const pin = process.env.PRODUCER_PIN || "1590";
  if ((req.headers["x-pin"] || "") !== pin) return res.status(401).json({ error: "Kod yanlış" });
  try {
    const rows = (await redis(["LRANGE", "orders", "0", "199"])) || [];
    res.status(200).json(rows.map((r) => { try { return JSON.parse(r); } catch (e) { return null; } }).filter(Boolean));
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
};
