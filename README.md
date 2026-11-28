# Blind Box Mağaza — Kurulum (Vercel + GitHub)

## 1) GitHub'a yükle
1. github.com → **New repository** → adı: `blindbox-magaza` → Create.
2. "uploading an existing file" linkine tıkla, bu klasördeki **her şeyi** (api, img, index.html, package.json) sürükle → Commit.

## 2) Vercel'e bağla
1. vercel.com → **Add New → Project** → GitHub'dan `blindbox-magaza`'yı seç → **Deploy** (ayar değiştirme).

## 3) Veritabanı ekle (siparişler ve satıcı ürünleri için)
1. Vercel'de projeni aç → **Storage** (veya Marketplace) → **Upstash Redis** → Create (ücretsiz plan) → projene bağla.
2. Bu işlem `KV_REST_API_URL` ve `KV_REST_API_TOKEN` değişkenlerini kendiliğinden ekler.

## 4) Telegram bildirimi (telefonuna anında gelir)
1. Telegram'da **@BotFather**'a yaz → `/newbot` → isim ver → sana bir **TOKEN** verir.
2. Yeni botuna girip **Başlat**'a bas, ona bir mesaj yaz.
3. Tarayıcıda şunu aç (TOKEN yerine kendi token'ın): `https://api.telegram.org/botTOKEN/getUpdates`
   Çıkan yazıda `"chat":{"id":123456789` kısmındaki sayı senin **CHAT_ID**'n.
4. Vercel → Settings → **Environment Variables** → ekle:
   - `TELEGRAM_BOT_TOKEN` = token
   - `TELEGRAM_CHAT_ID` = chat id
   - (isteğe bağlı) `PRODUCER_PIN` = üretici kodu (yazmazsan 1590)
5. **Deployments → Redeploy** yap.

Hazır! Biri sipariş verince Telegram'a mesaj gelir. Üretici girişi: kod 1590 (sunucuda kontrol edilir).
