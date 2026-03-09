# GitHub Pages Debug Guide

## 🔍 Sayfa Boş Geliyorsa Çözüm Adımları

### **1. GitHub Pages Ayarlarını Kontrol Et**
1. GitHub repository'nize gidin
2. **"Settings"** tab'ı
3. **"Pages"** menüsü
4. **Source** ayarları kontrol et:
   - ✅ **Deploy from a branch**
   - ✅ **Branch**: `main` (veya `master`)
   - ✅ **Folder**: `/ (root)`

### **2. Build İşlemi Kontrol**
GitHub Pages React uygulamaları için build gerektirir. **GitHub Actions** ekleyelim:

#### **`.github/workflows/deploy.yml` oluştur:**
```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout
      uses: actions/checkout@v4
      
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '20'
        cache: 'npm'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Build
      run: npm run build
      
    - name: Deploy to GitHub Pages
      uses: peaceiris/actions-gh-pages@v3
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./dist
```

### **3. Vite Config Güncelleme**
#### **`vite.config.js` oluştur:**
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/kizilay-pmo/',  // Repository adınız
  build: {
    outDir: 'dist',
    assetsDir: 'assets'
  }
})
```

### **4. GitHub Pages URL**
Deploy sonrası URL: `https://[kullanici-adiniz].github.io/kizilay-pmo/`

### **5. Hata Ayıklama**
#### **Console'u Kontrol Et:**
1. Siteyi aç
2. **F12** → **Console**
3. Hataları kontrol et:
   - 404 hataları (dosya bulunamadı)
   - JavaScript hataları
   - Network hataları

#### **Common Hatalar:**
- ❌ **404 for assets** → `base: '/kizilay-pmo/'` eksik
- ❌ **JS errors** → Import hataları
- ❌ **Blank page** → Build hatası

### **6. Manuel Deploy**
GitHub Actions çalışmazsa manuel deploy:

```bash
# Local'de build et
npm run build

# dist klasörünü GitHub'a yükle
# GitHub'da: 
# 1. main branch'e geç
# 2. dist klasörünü yükle
# 3. Pages ayarlarından gh-pages branch'ini seç
```

### **7. Alternatif: Netlify Deploy**
GitHub Pages sorun çıkarsa Netlify daha kolay:

#### **Netlify Adımları:**
1. [Netlify.com](https://netlify.com) üyelik
2. GitHub bağla
3. Repository seç: `kizilay-pmo`
4. Build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
5. **Deploy**

### **8. Hızlı Test**
#### **Local Test:**
```bash
npm run build
npm run preview
# http://localhost:4173'de test et
```

---

## 🚀 **En Hızlı Çözüm: GitHub Actions**

### **Adım 1: `.github/workflows/deploy.yml` oluştur**
Yukarıdaki YAML kodunu kopyala ve bu dosyaya yapıştır.

### **Adım 2: `vite.config.js` oluştur**
Yukarıdaki JavaScript kodunu kopyala.

### **Adım 3: GitHub'a push et**
```bash
git add .
git commit -m "Add GitHub Pages deployment"
git push origin main
```

### **Adım 4: Bekle**
GitHub Actions otomatik build ve deploy yapacak (2-3 dakika).

---

## 🎯 **Sonuç**

### **Çalışan URL:**
`https://[kullanici-adiniz].github.io/kizilay-pmo/`

### **Özellikler:**
- ✅ **Otomatik deploy** - Her push'ta güncellenir
- ✅ **HTTPS** - Güvenli bağlantı
- ✅ **CDN** - Hızlı yükleme
- ✅ **Preview** - Pull request'lerde preview

---

## 📱 **Alternatif Platformlar**

### **Netlify:**
- 🚀 **Daha kolay** - Sürükle-bırak
- ⚡ **Daha hızlı** - Global CDN
- 🔄 **Otomatik deploy** - GitHub entegrasyonu
- 🌐 **Custom domain** - Ücretsiz

### **Vercel:**
- ⚡ **En hızlı** - Next.js optimize
- 🔄 **GitHub entegrasyonu**
- 📊 **Analytics** - Ücretsiz
- 🌐 **Edge functions**

---

## 🔧 **Sorun Çözüldüğünde**

### **Kontrol Listesi:**
- ✅ **GitHub Pages ayarları** doğru mu?
- ✅ **Build başarılı** mı?
- ✅ **URL doğru** mu?
- ✅ **Console'da hata** var mı?

**Hala sorun varsa GitHub Actions loglarını paylaşın!** 🚀
