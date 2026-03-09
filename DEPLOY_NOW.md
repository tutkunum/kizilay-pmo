# GitHub Deploy Komutları

## 🚀 GitHub'a Yükleme Adımları

### **1. GitHub Desktop ile Yükleme (En Kolay)**

#### **Adım 1: Repository'yi Ekle**
1. 📂 GitHub Desktop'ı aç
2. 📁 **"File" → "Add Local Repository"**
3. 📂 **"Choose..."** → `c:\MyApps\CascadeProjects\PMO Kritik Yol2\kizilay-pmo`
4. ✅ **"Add Repository"**

#### **Adım 2: GitHub'a Yayınlama**
1. 🚀 Sol üst **"Publish repository"** butonuna tıkla
2. ⚙️ Ayarlar:
   - **Name**: `kizilay-pmo`
   - **Description**: `Kızılay Proje Yönetim Ofisi - Enterprise PMO Tool`
   - **Private**: ❌ (Public yap)
3. 📤 **"Publish repository"**

#### **Adım 3: İlk Commit**
1. 📝 **Summary**: "Add GitHub Pages deployment with premium features"
2. 📋 **Description**: "CPM, PERT, Gantt, Network Diagram, Resource Management, Cost Analysis"
3. ✅ **"Commit to main"**
4. 🚀 **"Publish branch"**

### **2. GitHub Actions Otomatik Deploy**

#### **Deploy Sonrası:**
1. GitHub repository'de **"Actions"** tab'ı
2. **"Deploy to GitHub Pages"** workflow'u bekle
3. ✅ Yeşil işaret gördüğünüzde deploy tamam

#### **Site URL:**
`https://[kullanici-adiniz].github.io/kizilay-pmo/`

---

## 🔧 Manuel Deploy (Alternatif)

### **GitHub Web Arayüzü:**
1. 🌐 [GitHub.com](https://github.com) giriş yap
2. ➕ **"+" → "New repository"**
3. 📝 **Repository name**: `kizilay-pmo`
4. ✅ **Public**, **README**, **.gitignore** (Node), **License** (MIT)
5. 🚀 **"Create repository"**
6. 📁 **"uploading an existing file"** → Tüm dosyaları sürükle
7. ✅ **"Commit changes"**

---

## 🎯 Deploy Edilecek Dosyalar

### **Yeni Eklenenler:**
- ✅ `.github/workflows/deploy.yml` - GitHub Actions
- ✅ `vite.config.js` - GitHub Pages config
- ✅ `src/components/` - Premium component'ler
- ✅ `src/data/` - Kaynak verileri
- ✅ `src/utils/` - Utility fonksiyonları
- ✅ `Dockerfile` - Production deploy
- ✅ `docker-compose.yml` - Container orchestrasyon

### **Özellikler:**
- 🎯 **Network Diagram** - React Flow
- 👥 **Resource Management** - 10 kaynak
- 💰 **Cost Analysis** - Bütçe & ROI
- 📊 **Gantt Charts** - Timeline
- 📈 **PERT Analysis** - İstatistiksel
- 📤 **Export** - Excel/PDF

---

## 🚀 Hızlı Deploy Script

### **PowerShell ile:**
```powershell
# GitHub Desktop yoksa
cd "C:\MyApps\CascadeProjects\PMO Kritik Yol2\kizilay-pmo"

# Git init (yoksa)
git init
git add .
git commit -m "Initial commit - Kızılay PMO v2.0.0"

# GitHub remote ekle
git remote add origin https://github.com/[kullanici-adiniz]/kizilay-pmo.git

# Push to GitHub
git branch -M main
git push -u origin main
```

---

## 🌐 Deploy Sonrası

### **GitHub Pages Ayarları:**
1. Repository'de **"Settings"**
2. **"Pages"** menüsü
3. **Source**: "Deploy from a branch"
4. **Branch**: `gh-pages` (GitHub Actions oluşturacak)
5. **Folder**: `/ (root)`

### **Sonuç:**
- 🌐 **Live Site**: `https://[kullanici-adiniz].github.io/kizilay-pmo/`
- ⚡ **Otomatik Deploy** - Her push'ta güncellenir
- 🔄 **Preview** - Pull request'lerde test
- 📱 **Responsive** - Mobil uyumlu

---

## 🎉 Başarılı Deploy

### **Kontrol Listesi:**
- ✅ **GitHub Desktop** ile yükle
- ✅ **GitHub Actions** çalışıyor mu?
- ✅ **Site açılıyor mu?**
- ✅ **Premium özellikler çalışıyor mu?**

**Hemen GitHub Desktop'ı açın ve repository'nizi yayınlayın!** 🚀
