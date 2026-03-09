# Supabase Kurulumu ve Kullanımı

## 🚀 Supabase Kurulum Adımları

### 1. Supabase Projesi Oluşturma
1. [Supabase.com](https://supabase.com) adresine gidin
2. Ücretsiz hesap oluşturun veya giriş yapın
3. "New Project" butonuna tıklayın
4. Proje bilgilerini girin:
   - **Organization**: Kızılay PMO
   - **Project Name**: kizilay-pmo
   - **Database Password**: Güçlü bir şifre belirleyin
5. "Create new project" tıklayın

### 2. Database Schema Kurulumu
1. Proje oluşturulduktan sonra "SQL Editor" gidin
2. `database/schema.sql` dosyasındaki SQL kodunu kopyalayın
3. SQL Editor'de kodu yapıştırın ve "Run" tıklayın

### 3. Environment Variables Ayarlama
1. Proje Settings > API bölümüne gidin
2. **Project URL** ve **Anon Key** değerlerini kopyalayın
3. `.env.example` dosyasını `.env.local` olarak kopyalayın
4. `.env.local` dosyasında aşağıdaki değerleri güncelleyin:

```bash
REACT_APP_SUPABASE_URL=https://your-project-id.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Authentication Ayarları
1. Supabase projenizde "Authentication" bölümüne gidin
2. "Site URL" olarak uygulamanızın adresini girin (örn: http://localhost:5173)
3. "Enable email confirmations" seçeneğini kapatın (geliştirme için)
4. "Enable phone confirmations" seçeneğini kapatın

## 📋 Database Tabloları

### Ana Tablolar:
- **users** - Kullanıcı bilgileri
- **projects** - Projeler
- **activities** - Aktiviteler
- **resources** - Kaynaklar (personel, ekipman)
- **resource_assignments** - Kaynak atamaları
- **templates** - Proje şablonları
- **project_members** - Proje üyeleri
- **activity_logs** - Değişiklik logları
- **comments** - Yorumlar
- **notifications** - Bildirimler

## 🔐 Güvenlik Özellikleri

### Row Level Security (RLS):
- Kullanıcılar sadece kendi projelerini görebilir
- Proje üyeleri yetkilerine göre erişim seviyeleri
- Tüm veri değişiklikleri loglanır

### Roller:
- **owner** - Proje sahibi (tüm yetkiler)
- **manager** - Proje yöneticisi (aktivite yönetimi)
- **member** - Ekip üyesi (görüntüleme, yorum)
- **viewer** - İzleyici (sadece görüntüleme)

## 🚀 Uygulamayı Çalıştırma

### Geliştirme Ortamı:
```bash
npm start
```

### Production Deploy:
```bash
npm run build
# Build dosyalarını sunucunuza yükleyin
```

## 🔄 Real-time Özellikler

Uygulama şu anlık güncellemeler için hazırlıklı:
- Aktivite değişiklikleri anlık olarak paylaşılır
- Kaynak atamaları gerçek zamanlı güncellenir
- Yorumlar anında görünür

## 📱 Mobil Uyum

Supabase mobil uygulamalarla da tam uyumlu çalışır:
- React Native
- Flutter
- Ionic

## 🛠️ Geliştirme İpuçları

### Debug Modu:
```javascript
// Supabase client'ı debug modunda çalıştır
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(url, key, {
  auth: { debug: true }
});
```

### Local Development:
```bash
# Supabase CLI ile lokal geliştirme
supabase start
supabase db push
```

## 🆘 Yardım

Sorun yaşarsanız:
1. Supabase dokümantasyonunu kontrol edin
2. Console'daki hata mesajlarını kontrol edin
3. Network sekmesinde API çağrılarını kontrol edin

## 📊 Performans

Supabase otomatik olarak:
- Connection pooling
- Caching
- CDN entegrasyonu
- Auto-scaling

sağlar.
