# Ege'yi Keşfet — Supabase Kurulum Rehberi

Uygulama, ortam değişkenleri tanımlı olmadığında otomatik olarak **Yerel Depolama (`localStorage`)** modunda sorunsuz çalışır. Gerçek veritabanı, kurumsal e-posta ile Magic Link girişi, canlı liderlik tablosu ve gerçek zamanlı kampüs sohbeti için aşağıdaki adımları izleyebilirsin.

---

## 1. Supabase Projesi Oluşturma
1. [Supabase](https://supabase.com) üzerinde yeni bir proje oluştur (bölge olarak İzmir/Avrupa için `eu-central-1` önerilir).
2. Proje hazır olduğunda **Project Settings → API** bölümünden şu iki değeri kopyala:
   - **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`)
   - **anon / public key** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)

---

## 2. Veritabanı Şemasını Uygulama
1. Supabase Dashboard'da **SQL Editor → New Query** sekmesini aç.
2. Proje kökündeki [`supabase/schema.sql`](supabase/schema.sql) dosyasının tüm içeriğini yapıştırıp **Run** butonuna tıkla.
3. Bu betik şu yapıları otomatik oluşturur:
   - `profiles` (Ege e-posta doğrulaması ve fakülte profili)
   - `game_states` (puan, kilitli/açık mekanlar, alt görevler, aylık finaller, ödüller)
   - `point_transactions` (puan hareket geçmişi)
   - `chat_messages` (kampüs sohbet kanalları ve Realtime yayını)
   - `leaderboard_view` & `faculty_standings_view` (öğrenci ve fakülte sıralamaları)
   - `handle_new_user` tetikleyicisi ve tüm tablolar için **RLS (Row Level Security)** politikaları

---

## 3. Ortam Değişkenlerini (`.env.local`) Tanımlama
Proje kökünde `.env.example` dosyasını kopyalayarak `.env.local` oluştur:

```bash
cp .env.example .env.local
```

İçini kendi proje bilgilerinle doldur:

```env
NEXT_PUBLIC_SUPABASE_URL=https://SENIN-PROJE-ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=SENIN-ANON-KEYIN
```

---

## 4. Auth ve Realtime Ayarları
1. **Authentication → Providers → Email** altında Magic Link / OTP girişini aktif tut.
2. **Authentication → URL Configuration** bölümüne geliştirme adresini (`http://localhost:3000`) ve canlı alan adını ekle.
3. `schema.sql` içindeki `ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;` komutu `chat_messages` tablosunu Realtime yayınına otomatik ekler.

---

## 5. Doğrulama
1. Geliştirme sunucusunu yeniden başlat: `npm run dev`
2. Uygulama üst çubuğundaki **Ayarlar (dişli ikonu)** penceresini aç ve **Veri & Supabase Durumu** bölümünde **"Supabase Bağlı"** etiketini gör.
