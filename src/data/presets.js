// Project presets data
export const PRESETS = [
  {
    id: "insaat",
    name: "İnşaat Projesi",
    desc: "Tipik bir bina inşaat süreci",
    category: "İnşaat",
    activities: [
      { id: "A", name: "Proje Planlama", duration: 5, predecessors: "", lag: "0" },
      { id: "B", name: "İzin Alımı", duration: 10, predecessors: "A", lag: "0" },
      { id: "C", name: "Temel Kazı", duration: 7, predecessors: "B", lag: "0" },
      { id: "D", name: "Temel Betonu", duration: 3, predecessors: "C", lag: "0" },
      { id: "E", name: "Çatı Yapımı", duration: 15, predecessors: "D", lag: "0" },
      { id: "F", name: "Dış Cephe", duration: 12, predecessors: "E", lag: "0" },
      { id: "G", name: "İç Tadilat", duration: 20, predecessors: "E", lag: "0" },
      { id: "H", name: "Elektrik Tesisatı", duration: 8, predecessors: "G", lag: "0" },
      { id: "I", name: "Su Tesisatı", duration: 6, predecessors: "G", lag: "0" },
      { id: "J", name: "Final Kontrol", duration: 3, predecessors: "H,I", lag: "0" }
    ]
  },
  {
    id: "yazilim",
    name: "Yazılım Geliştirme",
    desc: "Agile yazılım proje yönetimi",
    category: "IT",
    activities: [
      { id: "A", name: "İhtiyaç Analizi", duration: 5, predecessors: "", lag: "0" },
      { id: "B", name: "Tasarım", duration: 8, predecessors: "A", lag: "0" },
      { id: "C", name: "Veritabanı Tasarımı", duration: 4, predecessors: "B", lag: "0" },
      { id: "D", name: "Backend Geliştirme", duration: 15, predecessors: "C", lag: "0" },
      { id: "E", name: "Frontend Geliştirme", duration: 12, predecessors: "B", lag: "0" },
      { id: "F", name: "API Entegrasyon", duration: 6, predecessors: "D,E", lag: "0" },
      { id: "G", name: "Test", duration: 8, predecessors: "F", lag: "0" },
      { id: "H", name: "Deploy", duration: 2, predecessors: "G", lag: "0" },
      { id: "I", name: "Dokümantasyon", duration: 5, predecessors: "H", lag: "0" }
    ]
  },
  {
    id: "etkinlik",
    name: "Etkinlik Organizasyonu",
    desc: "Konferans veya etkinlik planlama",
    category: "Organizasyon",
    activities: [
      { id: "A", name: "Bütçe Planlama", duration: 3, predecessors: "", lag: "0" },
      { id: "B", name: "Mekan Seçimi", duration: 5, predecessors: "A", lag: "0" },
      { id: "C", name: "Konuşmacı Daveti", duration: 7, predecessors: "B", lag: "0" },
      { id: "D", name: "Tanıtım Materyalleri", duration: 10, predecessors: "A", lag: "0" },
      { id: "E", name: "Bilet Satışları", duration: 14, predecessors: "D", lag: "0" },
      { id: "F", name: "Lojistik Planlama", duration: 8, predecessors: "B", lag: "0" },
      { id: "G", name: "Katering", duration: 4, predecessors: "F", lag: "0" },
      { id: "H", name: "Son Kontroller", duration: 2, predecessors: "C,E,G", lag: "0" },
      { id: "I", name: "Etkinlik Günü", duration: 1, predecessors: "H", lag: "0" }
    ]
  },
  {
    id: "arastirma",
    name: "Araştırma Projesi",
    desc: "Akademik veya bilimsel araştırma",
    category: "Akademik",
    activities: [
      { id: "A", name: "Literatür Taraması", duration: 15, predecessors: "", lag: "0" },
      { id: "B", name: "Hipotez Geliştirme", duration: 5, predecessors: "A", lag: "0" },
      { id: "C", name: "Metodoloji Tasarımı", duration: 8, predecessors: "B", lag: "0" },
      { id: "D", name: "Veri Toplama", duration: 20, predecessors: "C", lag: "0" },
      { id: "E", name: "Veri Analizi", duration: 12, predecessors: "D", lag: "0" },
      { id: "F", name: "Sonuçların Yorumu", duration: 7, predecessors: "E", lag: "0" },
      { id: "G", name: "Rapor Yazımı", duration: 10, predecessors: "F", lag: "0" },
      { id: "H", name: "Hakem Değerlendirmesi", duration: 14, predecessors: "G", lag: "0" },
      { id: "I", name: "Yayın", duration: 3, predecessors: "H", lag: "0" }
    ]
  },
  {
    id: "pazarlama",
    name: "Pazarlama Kampanyası",
    desc: "Ürün lansmanı veya marka kampanyası",
    category: "Pazarlama",
    activities: [
      { id: "A", name: "Pazar Araştırması", duration: 6, predecessors: "", lag: "0" },
      { id: "B", name: "Hedef Kitle Belirleme", duration: 3, predecessors: "A", lag: "0" },
      { id: "C", name: "Mesaj Geliştirme", duration: 4, predecessors: "B", lag: "0" },
      { id: "D", name: "Tasarım Hazırlığı", duration: 8, predecessors: "C", lag: "0" },
      { id: "E", name: "İçerik Üretimi", duration: 10, predecessors: "D", lag: "0" },
      { id: "F", name: "Medya Planlama", duration: 5, predecessors: "C", lag: "0" },
      { id: "G", name: "Reklam Yayını", duration: 14, predecessors: "E,F", lag: "0" },
      { id: "H", name: "Sosyal Medya", duration: 21, predecessors: "E", lag: "0" },
      { id: "I", name: "Performans Analizi", duration: 7, predecessors: "G,H", lag: "0" }
    ]
  }
];
