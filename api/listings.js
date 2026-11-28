const { redis } = require("./_redis");
const crypto = require("crypto");

module.exports = async (req, res) => {
  try {
    if (req.method === "GET") {
      const flat = (await redis(["HGETALL", "listings"])) || [];
      const out = [];
      for (let i = 1; i < flat.length; i += 2) {
        try {
          const v = JSON.parse(flat[i]);
          out.push({ id: v.id, seller: v.seller, name: v.name, price: v.price, img: v.img, at: v.at });
        } catch (e) {}
      }
      out.sort((a, b) => a.at - b.at);
      return res.status(200).json(out);
    }

    if (req.method === "POST") {
      const b = req.body || {};
      const seller = String(b.seller || "").trim().slice(0, 30);
      const name = String(b.name || "").trim().slice(0, 40);
      const price = parseInt(b.price, 10);
      const img = String(b.img || "");
      if (!seller || !name || isNaN(price) || price < 0 || price > 99999)
        return res.status(400).json({ error: "Eksik bilgi" });
      if (!img.startsWith("data:image/jpeg;base64,") || img.length > 150000)
        return res.status(400).json({ error: "Fotoğraf geçersiz" });

      const flat = (await redis(["HGETALL", "listings"])) || [];
      let total = 0, mine = 0;
      for (let i = 1; i < flat.length; i += 2) {
        total++;
        try { if (JSON.parse(flat[i]).seller.toLowerCase() === seller.toLowerCase()) mine++; } catch (e) {}
      }
      if (total >= 100) return res.status(400).json({ error: "Mağaza dolu" });
      if (mine >= 4) return res.status(400).json({ error: "En fazla 4 ürün koyabilirsin" });

      const id = crypto.randomBytes(6).toString("hex");
      const key = crypto.randomBytes(12).toString("hex");
      const item = { id, key, seller, name, price: "₺" + price, img, at: Date.now() };
      await redis(["HSET", "listings", id, JSON.stringify(item)]);
      return res.status(200).json({ id, key });
    }

    if (req.method === "DELETE") {
      const b = req.body || {};
      const raw = await redis(["HGET", "listings", String(b.id || "")]);
      if (!raw) return res.status(404).json({ error: "Bulunamadı" });
      if (JSON.parse(raw).key !== b.key) return res.status(403).json({ error: "İzin yok" });
      await redis(["HDEL", "listings", String(b.id)]);
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: "Yöntem desteklenmiyor" });
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
};
