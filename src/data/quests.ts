import type {
  BadgeDefinition,
  BaseFacultyScore,
  CampusCategory,
  CampusLocation,
  CampusReward,
  Coordinates,
  LeaderboardEntry,
  LevelThreshold,
  MonthChapter,
  MonthNumber,
  MonthSpecialFinale,
} from "@/types/quest";

export const BORNOVA_CAMPUS_CENTER: Coordinates = {
  lat: 38.4566,
  lng: 27.2225,
};

export const CAMPUS_CATEGORIES: readonly CampusCategory[] = [
  "Fakülteler",
  "Kütüphane",
  "Havuz",
  "Spor Salonu",
  "Yemekhane",
  "Satış Noktaları",
  "Kültür & Müze",
  "Doğa & Yaşam",
] as const;

export const EGE_FACULTIES: readonly string[] = [
  "Mühendislik Fakültesi",
  "Tıp Fakültesi",
  "Edebiyat Fakültesi",
  "İletişim Fakültesi",
  "Fen Fakültesi",
  "İktisadi ve İdari Bilimler Fakültesi",
  "Ziraat Fakültesi",
  "Eğitim Fakültesi",
  "Eczacılık Fakültesi",
  "Diş Hekimliği Fakültesi",
  "Spor Bilimleri Fakültesi",
  "Hemşirelik Fakültesi",
] as const;

export const LEVEL_THRESHOLDS: readonly LevelThreshold[] = [
  { level: 1, title: "Yeni Kaşif", minPoints: 0 },
  { level: 2, title: "Kampüs Gezgini", minPoints: 300 },
  { level: 3, title: "Bornova İz Sürücüsü", minPoints: 700 },
  { level: 4, title: "Ege Pusulası", minPoints: 1250 },
  { level: 5, title: "Kampüs Ustası", minPoints: 1950 },
  { level: 6, title: "Efsane Egeli", minPoints: 2800 },
] as const;

export const MONTHLY_BADGES: BadgeDefinition[] = [
  {
    id: "badge-month-1",
    title: "Ocak İlk Adım Rozeti",
    description: "Bornova Kampüsü keşfine Ocak bölümüyle güçlü bir başlangıç yaptın.",
    iconName: "Compass",
    color: "#2D2B6B",
    kind: "monthly",
    month: 1,
  },
  {
    id: "badge-month-2",
    title: "Şubat Kampüs Lezzeti",
    description: "Kampüsün sosyal ve akademik duraklarını Şubat ayında tamamladın.",
    iconName: "Utensils",
    color: "#0EA5E9",
    kind: "monthly",
    month: 2,
  },
  {
    id: "badge-month-3",
    title: "Mart Bilgi & Enerji",
    description: "Merkez Kütüphane ve Büyük Spor Salonu görevlerini başarıyla bitirdin.",
    iconName: "BookOpen",
    color: "#2563EB",
    kind: "monthly",
    month: 3,
  },
  {
    id: "badge-month-4",
    title: "Nisan Bahar Dalgası",
    description: "Olimpik Havuz ve İletişim Fakültesi duraklarında baharı yakaladın.",
    iconName: "Waves",
    color: "#06B6D4",
    kind: "monthly",
    month: 4,
  },
  {
    id: "badge-month-5",
    title: "Mayıs Bilim & Kültür",
    description: "Fen Fakültesi ve kampüs kültür standı görevlerini tamamladın.",
    iconName: "FlaskConical",
    color: "#10B981",
    kind: "monthly",
    month: 5,
  },
  {
    id: "badge-month-6",
    title: "Haziran Sağlık Öncüsü",
    description: "Tıp Fakültesi keşfiyle ilk yarıyılın zirvesine ulaştın.",
    iconName: "HeartPulse",
    color: "#EF4444",
    kind: "monthly",
    month: 6,
  },
  {
    id: "badge-month-7",
    title: "Temmuz Yaz Serinliği",
    description: "Yaz kampüsünde Olimpik Havuz teras görevlerini tamamladın.",
    iconName: "Sun",
    color: "#F59E0B",
    kind: "monthly",
    month: 7,
  },
  {
    id: "badge-month-8",
    title: "Ağustos Sessiz Arşiv",
    description: "Dijital arşiv ve okuma salonu keşfiyle Ağustos rozetini kazandın.",
    iconName: "Library",
    color: "#6366F1",
    kind: "monthly",
    month: 8,
  },
  {
    id: "badge-month-9",
    title: "Eylül Bereketi",
    description: "Ziraat Fakültesi ve yeşil Bornova rotasıyla yeni dönemi açtın.",
    iconName: "Sprout",
    color: "#16A34A",
    kind: "monthly",
    month: 9,
  },
  {
    id: "badge-month-10",
    title: "Ekim Akademi & Sosyal",
    description: "İİBF ve Sosyal Tesis duraklarını eksiksiz tamamladın.",
    iconName: "Landmark",
    color: "#8B5CF6",
    kind: "monthly",
    month: 10,
  },
  {
    id: "badge-month-11",
    title: "Kasım Eğitim Işığı",
    description: "Eğitim Fakültesi sergi ve amfi keşfini başarıyla tamamladın.",
    iconName: "GraduationCap",
    color: "#EC4899",
    kind: "monthly",
    month: 11,
  },
  {
    id: "badge-month-12",
    title: "Aralık Büyük Final",
    description: "50. Yıl Spor Salonu finaliyle 12 aylık yıl döngüsünü taçlandırdın.",
    iconName: "Trophy",
    color: "#D97706",
    kind: "monthly",
    month: 12,
  },
  {
    id: "streak-3",
    title: "3 Aylık Ege Serisi",
    description: "Art arda 3 aylık kampüs görevini tamamlayarak seri bonusu kazandın!",
    iconName: "Flame",
    color: "#F59E0B",
    kind: "streak",
    streakMilestone: 3,
  },
];

export const EXTRA_STREAK_BADGES: BadgeDefinition[] = [
  {
    id: "streak-6",
    title: "6 Aylık Ege Serisi",
    description: "Yarım yıl boyunca kesintisiz kampüs keşfi gerçekleştirdin!",
    iconName: "Zap",
    color: "#F97316",
    kind: "streak",
    streakMilestone: 6,
  },
  {
    id: "streak-9",
    title: "9 Aylık Ege Serisi",
    description: "Akademik yıl boyunca 9 ay kesintisiz keşif başarısı gösterdin!",
    iconName: "Award",
    color: "#0284C7",
    kind: "streak",
    streakMilestone: 9,
  },
  {
    id: "streak-12",
    title: "12 Aylık Efsane Seri",
    description: "Tüm yılı kesintisiz tamamlayarak Ege Kampüs Efsanesi oldun!",
    iconName: "Crown",
    color: "#2D2B6B",
    kind: "streak",
    streakMilestone: 12,
  },
];

export const ALL_BADGES: BadgeDefinition[] = [
  ...MONTHLY_BADGES,
  ...EXTRA_STREAK_BADGES,
];

export const CAMPUS_LOCATIONS: CampusLocation[] = [
  // ===================== MONTH 1: OCAK =====================
  {
    id: "muhendislik-fakultesi",
    month: 1,
    name: "Mühendislik Fakültesi",
    shortName: "Mühendislik",
    category: "Fakülteler",
    description:
      "Bilgisayar, elektrik-elektronik, makine, kimya ve gıda mühendisliği başta olmak üzere kampüsün teknoloji ve tasarım üssü.",
    coordinates: { lat: 38.453, lng: 27.229 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Fakülteler / Mühendislik",
    previewFact:
      "Mühendislik Fakültesi blokları Bornova Kampüsü'nün doğu ekseninde, geniş yeşil avlular ve modern laboratuvarlarla çevrilidir.",
    riddle: {
      question:
        "Kodların, devrelerin ve laboratuvar projelerinin yükseldiği, kampüsün teknoloji ve tasarım üssü hangi fakültedir?",
      hint: "Bilgisayar, Makine ve Elektrik-Elektronik bölümlerini barındıran fakülte.",
      answer: "Mühendislik Fakültesi",
      acceptedKeywords: [
        "muhendislik",
        "muhendislik fakultesi",
        "mühendislik",
        "mühendislik fakültesi",
      ],
      choices: [
        "Mühendislik Fakültesi",
        "Edebiyat Fakültesi",
        "İletişim Fakültesi",
        "Ziraat Fakültesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "muh-geo-1",
        title: "Fakülte bahçesi konum doğrulaması",
        description:
          "Mühendislik Fakültesi ana giriş bahçesine ulaş ve kampüs konum doğrulamasını tamamla.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 120 },
      },
      {
        id: "muh-qr-2",
        title: "Amfi panosu QR kodunu okut",
        description:
          "Mühendislik Fakültesi amfi girişindeki öğrenci toplulukları panosunda yer alan QR kodu okut.",
        verificationType: "qr",
        points: 45,
        qrCodeHint: "EGE-MUHENDISLIK-AMFI-01",
      },
      {
        id: "muh-vote-3",
        title: "Favori mühendislik kulübünü oyla",
        description:
          "Fakülte içi teknoloji ve tasarım toplulukları arasında ilgini en çok çeken kulüp alanını oyla.",
        verificationType: "vote",
        points: 30,
        meta: {
          voteOptions: [
            "Yapay Zeka & Veri Topluluğu",
            "IEEE Ege Öğrenci Kolu",
            "Ege Roket & İHA Takımı",
            "Gıda & Biyomühendislik Kulübü",
          ],
        },
      },
    ],
  },
  {
    id: "ege-store-merkez",
    month: 1,
    name: "Ege Store Merkez",
    shortName: "Ege Store",
    category: "Satış Noktaları",
    description:
      "Ege Üniversitesi logolu sweatshirtler, termoslar, defterler ve kurumsal kampüs ürünlerinin resmi satış noktası.",
    coordinates: { lat: 38.4563, lng: 27.2277 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Satış Noktaları / Ege Store",
    previewFact:
      "Ege Store Merkez, kampüs meydanının tam kalbinde yer alır ve öğrencilere özel kurumsal koleksiyonlar sunar.",
    riddle: {
      question:
        "Lacivert-turkuaz logolu sweatshirtleri, defterleri ve kurumsal hediyelikleri bulabileceğin resmi kampüs mağazası neresidir?",
      hint: "Kampüs meydanındaki resmi Ege Üniversitesi ürün mağazası.",
      answer: "Ege Store Merkez",
      acceptedKeywords: ["ege store", "ege store merkez", "store", "egestore"],
      choices: [
        "Ege Store Merkez",
        "Merkez Kütüphane",
        "Merkez Yemekhane",
        "Büyük Spor Salonu",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "store-geo-1",
        title: "Konum doğrulaması yap",
        description:
          "Ege Store Merkez vitrini önüne gelerek GPS tabanlı konum doğrulamasını tamamla.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 100 },
      },
      {
        id: "store-qr-2",
        title: "Stand/kasa QR kodunu okut",
        description:
          "Mağaza kasası veya yeni sezon standı üzerindeki kampüs keşif QR kodunu okut.",
        verificationType: "qr",
        points: 40,
        qrCodeHint: "EGE-STORE-KASA-01",
      },
    ],
  },
  {
    id: "yabanci-diller-yuksekokulu",
    month: 1,
    name: "Yabancı Diller Yüksekokulu",
    shortName: "Yabancı Diller",
    category: "Fakülteler",
    description:
      "Hazırlık sınıfları, çok dilli konuşma kulüpleri ve uluslararası değişim programlarıyla pek çok Egeli öğrencinin kampüsteki ilk durağı.",
    coordinates: { lat: 38.4568, lng: 27.2196 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Fakülteler / Yabancı Diller Yüksekokulu",
    previewFact:
      "Yabancı Diller Yüksekokulu, Bornova Kampüsü merkez aksında hazırlık eğitimini ve yabancı dil konuşma atölyelerini bir araya getirir.",
    riddle: {
      question:
        "Pek çok öğrencinin üniversite hayatına hazırlık sınıflarıyla ilk adımını attığı, çok dilli eğitim birimi hangisidir?",
      hint: "İngilizce ve diğer yabancı dillerde hazırlık eğitimi verilen yüksekokul.",
      answer: "Yabancı Diller Yüksekokulu",
      acceptedKeywords: [
        "yabanci diller",
        "yabanci diller yuksekokulu",
        "hazirlik",
        "yabancı diller",
        "yabancı diller yüksekokulu",
      ],
      choices: [
        "Yabancı Diller Yüksekokulu",
        "Edebiyat Fakültesi",
        "Mühendislik Fakültesi",
        "Merkez Kütüphane",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "ydy-geo-1",
        title: "Hazırlık binası konum doğrulaması",
        description:
          "Yabancı Diller Yüksekokulu ana giriş avlusunda konum doğrulamasını tamamla.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 120 },
      },
      {
        id: "ydy-qr-2",
        title: "Konuşma kulübü panosu QR kodunu okut",
        description:
          "Giriş fuayesindeki dil kulüpleri ve Erasmus duyuru panosu QR kodunu okut.",
        verificationType: "qr",
        points: 40,
        qrCodeHint: "EGE-YDY-PANO-01",
      },
    ],
  },

  // ===================== MONTH 2: ŞUBAT =====================
  {
    id: "merkez-yemekhane",
    month: 2,
    name: "Merkez Yemekhane",
    shortName: "Yemekhane",
    category: "Yemekhane",
    description:
      "Her gün binlerce Egeli öğrenciyi sıcak ve dengeli öğünlerde buluşturan kampüsün merkezi yemekhanesi.",
    coordinates: { lat: 38.4571, lng: 27.2288 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Yemekhane / Merkez Yemekhane",
    previewFact:
      "Merkez Yemekhane geniş öğrenci salonları ve günlük kalori hesaplı menüleriyle Bornova Kampüsü'nün en hareketli buluşma noktasıdır.",
    riddle: {
      question:
        "Öğle arasında tüm fakültelerden öğrencilerin sıcak çorba ve günün menüsü için buluştuğu merkezi alan neresidir?",
      hint: "Öğrenci kartınla günlük öğün yediğin kampüs merkezi.",
      answer: "Merkez Yemekhane",
      acceptedKeywords: ["yemekhane", "merkez yemekhane", "ogrenci yemekhanesi"],
      choices: [
        "Merkez Yemekhane",
        "Olimpik Yüzme Havuzu",
        "Ege Store Merkez",
        "Fen Fakültesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "yem-geo-1",
        title: "Giriş konum/QR check-in yap",
        description:
          "Merkez Yemekhane turnike giriş alanında konum veya giriş QR check-in'ini tamamla.",
        verificationType: "geo",
        points: 40,
        qrCodeHint: "EGE-YEMEKHANE-GIRIS-02",
        meta: { geoRadiusMeters: 100 },
      },
      {
        id: "yem-vote-2",
        title: "Günün menüsünü oyla",
        description:
          "Öğrenci yemek memnuniyeti anketinde günün favori menüsünü seçerek oyunu kaydet.",
        verificationType: "vote",
        points: 30,
        meta: {
          voteOptions: [
            "Ezogelin Çorbası & Hünkar Beğendi",
            "Mercimek Çorbası & İzmir Köfte",
            "Tarhana Çorbası & Tavuk Sote",
            "Sebze Çorbası & Zeytinyağlı Enginar",
          ],
        },
      },
    ],
  },
  {
    id: "edebiyat-fakultesi",
    month: 2,
    name: "Edebiyat Fakültesi",
    shortName: "Edebiyat",
    category: "Fakülteler",
    description:
      "Tarih, psikoloji, sosyoloji, arkeoloji ve edebiyatın köklü geleneğini yaşatan, kampüsün kültürel hafıza durağı.",
    coordinates: { lat: 38.4576, lng: 27.2262 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Fakülteler / Edebiyat",
    previewFact:
      "Edebiyat Fakültesi, ağaçlıklı iç avlusu ve konferans salonlarıyla kültür-sanat etkinliklerinin vazgeçilmez adresidir.",
    riddle: {
      question:
        "Tarih, felsefe, psikoloji ve arkeolojinin buluştuğu; köklü sosyal bilimler geleneğine ev sahipliği yapan fakülte hangisidir?",
      hint: "Şiir, roman, tarih ve insan bilimleri burada incelenir.",
      answer: "Edebiyat Fakültesi",
      acceptedKeywords: ["edebiyat", "edebiyat fakultesi", "edebiyat fakültesi"],
      choices: [
        "Edebiyat Fakültesi",
        "Mühendislik Fakültesi",
        "Tıp Fakültesi",
        "Fen Fakültesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "edb-geo-1",
        title: "Fakülte bahçesi konum doğrulaması",
        description:
          "Edebiyat Fakültesi ağaçlıklı bahçesinde konum doğrulamasını gerçekleştir.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 120 },
      },
      {
        id: "edb-qr-2",
        title: "Pano/amfi QR kodunu okut",
        description:
          "Nuri Bilgin Konferans Salonu giriş panosundaki QR kodu okut.",
        verificationType: "qr",
        points: 40,
        qrCodeHint: "EGE-EDEBIYAT-PANO-02",
      },
      {
        id: "edb-act-3",
        title: "Avlu okuma molası check-in'ini onayla",
        description:
          "Edebiyat Fakültesi ağaçlıklı avlusunda günün edebi alıntısını seçip okuma molası check-in'i yap.",
        verificationType: "action",
        points: 30,
        meta: {
          actionButtonLabel: "Avlu Okuma Check-in'ini Tamamla",
          rulesSummary: [
            "Edebiyat Fakültesi avlusu kampüsün en sessiz açık hava okuma alanlarından biridir.",
            "Her ay düzenlenen açık hava söyleşi ve kitap takası panosuna göz atabilirsin.",
          ],
        },
      },
    ],
  },
  {
    id: "devlet-konservatuvari",
    month: 2,
    name: "Devlet Türk Musikisi Konservatuarı",
    shortName: "Konservatuar",
    category: "Kültür & Müze",
    description:
      "Türk halk müziği, klasik Türk müziği, halk oyunları ve çalgı yapımı alanlarında kampüse ezgiler taşıyan sanat durağı.",
    coordinates: { lat: 38.4572, lng: 27.2187 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Kültür & Sanat / Konservatuar",
    previewFact:
      "Ege Üniversitesi Devlet Türk Musikisi Konservatuarı, 1984'ten bu yana konserleri, halk dansları ve çalgı atölyeleriyle kampüsün kültürel sesidir.",
    riddle: {
      question:
        "Türk müziği ezgilerinin, bağlama-ud seslerinin ve geleneksel halk oyunları provalarının yükseldiği kampüs sanat kurumu hangisidir?",
      hint: "İçinde müzik ve halk dansları eğitimi verilen konservatuar.",
      answer: "Devlet Türk Musikisi Konservatuarı",
      acceptedKeywords: [
        "konservatuar",
        "konservatuvar",
        "turk musikisi",
        "devlet turk musikisi konservatuari",
        "devlet türk musikisi konservatuarı",
      ],
      choices: [
        "Devlet Türk Musikisi Konservatuarı",
        "İletişim Fakültesi",
        "Edebiyat Fakültesi",
        "Eğitim Fakültesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "kon-geo-1",
        title: "Konservatuar bahçesi konum doğrulaması",
        description:
          "Devlet Türk Musikisi Konservatuarı giriş meydanında konum doğrulamasını yap.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 110 },
      },
      {
        id: "kon-qr-2",
        title: "Konser salonu fuaye QR kodunu okut",
        description:
          "Etkinlik ve dinleti takvimi panosundaki keşif QR kodunu okut.",
        verificationType: "qr",
        points: 45,
        qrCodeHint: "EGE-KONSERVATUAR-02",
      },
      {
        id: "kon-vote-3",
        title: "Favori kampüs dinleti türünü oyla",
        description:
          "Bahar dönemi açık hava konserlerinde en çok dinlemek istediğin müzik türünü oyla.",
        verificationType: "vote",
        points: 30,
        meta: {
          voteOptions: [
            "Türk Halk Müziği Topluluğu",
            "Klasik Türk Müziği Dinletisi",
            "Akustik Enstrüman Atölyesi",
            "Halk Oyunları & Ritim Gösterisi",
          ],
        },
      },
    ],
  },

  // ===================== MONTH 3: MART (DEMO ACTIVE MONTH!) =====================
  {
    id: "merkez-kutuphane",
    month: 3,
    name: "Merkez Kütüphane",
    shortName: "Kütüphane",
    category: "Kütüphane",
    description:
      "Yüz binlerce basılı kitap, elektronik veri tabanı ve 7/24 açık okuma salonlarıyla Ege Üniversitesi'nin bilgi kalbi.",
    coordinates: { lat: 38.4559, lng: 27.2274 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Kütüphane / Merkez Kütüphane",
    previewFact:
      "Merkez Kütüphane, geniş sessiz okuma katları, grup çalışma odaları ve zengin süreli yayın koleksiyonuyla vize-final dönemlerinin gözdesidir.",
    riddle: {
      question:
        "Binlerce kaynağın ve sessiz çalışma odalarının kalbi, kampüsün bilgi merkezi nerededir?",
      hint: "Kitap ödünç alabileceğin ve sessizce çalışabileceğin ana bina.",
      answer: "Merkez Kütüphane",
      acceptedKeywords: [
        "kutuphane",
        "merkez kutuphane",
        "kütüphane",
        "merkez kütüphane",
      ],
      choices: [
        "Merkez Kütüphane",
        "Merkez Yemekhane",
        "Edebiyat Fakültesi",
        "Ege Store Merkez",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "kut-act-1",
        title: "Kütüphane üyeliğini aktif et",
        description:
          "Ege öğrenci kimliğinle dijital kütüphane üyelik ve erişim kaydını doğrula.",
        verificationType: "action",
        points: 30,
        meta: {
          actionButtonLabel: "Üyeliği Aktif Et & Onayla",
          rulesSummary: [
            "Öğrenci kartı ile aynı anda 10 kitaba kadar ödünç alınabilir.",
            "Elektronik veritabanlarına @ogrenci.ege.edu.tr ile uzaktan erişilebilir.",
          ],
        },
      },
      {
        id: "kut-act-2",
        title: "Bir kitap ödünç al (barkod onayı)",
        description:
          "Ödünç bankosunda veya kioskta aldığın kitabın barkod numarasını girerek işlemi doğrula.",
        verificationType: "action",
        points: 40,
        meta: {
          barcodePrompt: "Kitap barkodunu gir (örn. EGE-LIB-978605)",
          actionButtonLabel: "Kitap Ödünç İşlemini Onayla",
        },
      },
      {
        id: "kut-qr-3",
        title: "Çalışma masasındaki QR kodu okut",
        description:
          "Okuma salonu çalışma masalarından birindeki rezervasyon/keşif QR kodunu okut.",
        verificationType: "qr",
        points: 50,
        qrCodeHint: "EGE-KUTUPHANE-MASA-01",
      },
    ],
  },
  {
    id: "buyuk-spor-salonu",
    month: 3,
    name: "Büyük Spor Salonu",
    shortName: "Spor Salonu",
    category: "Spor Salonu",
    description:
      "Basketbol, voleybol, badminton ve üniversite takımlarının maçlarına ev sahipliği yapan çok amaçlı spor kompleksi.",
    coordinates: { lat: 38.4558, lng: 27.2289 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Spor Salonu / Büyük Spor Salonu",
    previewFact:
      "Büyük Spor Salonu, tribünlü parke sahası ve öğrenci spor topluluklarının antrenman alanlarıyla yıl boyu aktiftir.",
    riddle: {
      question:
        "Parke zeminde basketbol ve voleybol turnuvalarının coşkusunun yankılandığı kapalı spor kompleksi neresidir?",
      hint: "Üniversite takımlarının maçlarını oynadığı ana kapalı salon.",
      answer: "Büyük Spor Salonu",
      acceptedKeywords: [
        "spor salonu",
        "buyuk spor salonu",
        "büyük spor salonu",
        "kapali spor salonu",
      ],
      choices: [
        "Büyük Spor Salonu",
        "Olimpik Yüzme Havuzu",
        "Merkez Kütüphane",
        "Mühendislik Fakültesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "spor-qr-1",
        title: "Salon giriş QR kodunu okut",
        description:
          "Büyük Spor Salonu ana fuaye girişindeki sporcu keşif QR kodunu okut.",
        verificationType: "qr",
        points: 40,
        qrCodeHint: "EGE-SPOR-GIRIS-01",
      },
      {
        id: "spor-geo-2",
        title: "Antrenman alanı check-in'i yap",
        description:
          "Ana parke saha veya ısınma koridoru konum check-in'ini tamamla.",
        verificationType: "geo",
        points: 40,
        meta: { geoRadiusMeters: 110 },
      },
      {
        id: "spor-vote-3",
        title: "Kampüs turnuvası favori branşını oyla",
        description:
          "Bahar dönemi fakülteler arası spor şöleninde en çok izlemek istediğin branşı oyla.",
        verificationType: "vote",
        points: 35,
        meta: {
          voteOptions: [
            "3x3 Sokak Basketbolu",
            "Fakülteler Voleybol Ligi",
            "Badminton & Masa Tenisi",
            "Okçuluk & Atletizm",
          ],
        },
      },
    ],
  },
  {
    id: "ege-universitesi-stadyumu",
    month: 3,
    name: "Ege Üniversitesi Stadyumu & Atletizm Pisti",
    shortName: "Ege Stadyumu",
    category: "Spor Salonu",
    description:
      "Açık hava tartan atletizm pisti, yeşil çim sahası ve tribünleriyle üniversiteler arası spor şölenlerinin kalbi.",
    coordinates: { lat: 38.4546, lng: 27.2294 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Spor / Ege Üniversitesi Stadyumu",
    previewFact:
      "Ege Üniversitesi Stadyumu, sabah koşusu yapan öğrencilere ve fakülteler arası atletizm müsabakalarına açık geniş bir açık hava spor alanıdır.",
    riddle: {
      question:
        "Tartan atletizm pistinde koşup çim sahada fakülteler arası maçların heyecanını yaşayabileceğin açık hava spor kompleksi neresidir?",
      hint: "Olimpik Havuz'un güneyindeki açık stadyum ve koşu pisti.",
      answer: "Ege Üniversitesi Stadyumu & Atletizm Pisti",
      acceptedKeywords: [
        "stadyum",
        "ege stadyumu",
        "atletizm pisti",
        "ege universitesi stadyumu",
        "ege üniversitesi stadyumu & atletizm pisti",
      ],
      choices: [
        "Ege Üniversitesi Stadyumu & Atletizm Pisti",
        "Büyük Spor Salonu",
        "Merkez Kütüphane",
        "Ege Store Merkez",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "stad-geo-1",
        title: "Atletizm pisti konum doğrulaması",
        description:
          "Ege Üniversitesi Stadyumu koşu pisti kenarında konum check-in'ini tamamla.",
        verificationType: "geo",
        points: 40,
        meta: { geoRadiusMeters: 140 },
      },
      {
        id: "stad-qr-2",
        title: "Tribün girişi QR kodunu okut",
        description:
          "Ana tribün giriş kapısındaki açık hava spor keşif QR kodunu okut.",
        verificationType: "qr",
        points: 40,
        qrCodeHint: "EGE-STADYUM-PIST-03",
      },
    ],
  },

  // ===================== MONTH 4: NİSAN =====================
  {
    id: "olimpik-yuzme-havuzu",
    month: 4,
    name: "Olimpik Yüzme Havuzu",
    shortName: "Olimpik Havuz",
    category: "Havuz",
    description:
      "Uluslararası standartlardaki kulvarlarıyla öğrencilere dört mevsim yüzme ve su sporları imkanı sunan tesis.",
    coordinates: { lat: 38.4569, lng: 27.2297 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Havuz / Olimpik Yüzme Havuzu",
    previewFact:
      "Ege Üniversitesi Olimpik Yüzme Havuzu, 50 metrelik kulvarları ve öğrenci seanslarıyla İzmir'in en kapsamlı üniversite su sporları tesislerinden biridir.",
    riddle: {
      question:
        "50 metrelik mavi kulvarlarda kulaç atabileceğin, Ege'nin deniz ruhunu kampüse taşıyan su sporları tesisi neresidir?",
      hint: "Bone ve terlik ile girilen olimpik su sporları tesisi.",
      answer: "Olimpik Yüzme Havuzu",
      acceptedKeywords: [
        "havuz",
        "yuzme havuzu",
        "olimpik havuz",
        "olimpik yuzme havuzu",
        "olimpik yüzme havuzu",
      ],
      choices: [
        "Olimpik Yüzme Havuzu",
        "Büyük Spor Salonu",
        "Merkez Yemekhane",
        "Tıp Fakültesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "havuz-qr-1",
        title: "Tesis girişindeki QR kodu okut",
        description:
          "Olimpik Yüzme Havuzu danışma ve giriş turnikesindeki QR kodu okut.",
        verificationType: "qr",
        points: 40,
        qrCodeHint: "EGE-HAVUZ-GIRIS-01",
      },
      {
        id: "havuz-act-2",
        title: "Seans/kurallar check-in'ini tamamla",
        description:
          "Öğrenci yüzme seansı hijyen ve güvenlik kurallarını inceleyip check-in onayı ver.",
        verificationType: "action",
        points: 30,
        meta: {
          actionButtonLabel: "Kuralları Onayla & Seans Check-in Yap",
          rulesSummary: [
            "Bone, mayo ve temiz havuz terliği kullanımı zorunludur.",
            "Havuza girmeden önce duş alınmalıdır.",
            "Seans saatinden en az 10 dakika önce giriş yapılmalıdır.",
          ],
        },
      },
    ],
  },
  {
    id: "iletisim-fakultesi",
    month: 4,
    name: "İletişim Fakültesi",
    shortName: "İletişim",
    category: "Fakülteler",
    description:
      "Radyo Ege Kampüs, televizyon stüdyoları, gazetecilik ve reklamcılık atölyeleriyle kampüsün sesi ve kamerası.",
    coordinates: { lat: 38.4571, lng: 27.2253 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Fakülteler / İletişim",
    previewFact:
      "İletişim Fakültesi bünyesinde Radyo Ege Kampüs, Ege Ajans ve profesyonel kurgu-çekim stüdyoları bulunur.",
    riddle: {
      question:
        "Radyo yayınlarının, kampüs haber ajansının ve sinema stüdyolarının kalbinin attığı fakülte hangisidir?",
      hint: "Gazetecilik, Radyo-TV-Sinema ve Halkla İlişkiler bölümleri buradadır.",
      answer: "İletişim Fakültesi",
      acceptedKeywords: [
        "iletisim",
        "iletisim fakultesi",
        "iletişim",
        "iletişim fakültesi",
      ],
      choices: [
        "İletişim Fakültesi",
        "Eğitim Fakültesi",
        "Fen Fakültesi",
        "Ziraat Fakültesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "ilt-geo-1",
        title: "Fakülte bahçesi konum doğrulaması",
        description:
          "İletişim Fakültesi ön bahçesinde konum doğrulamasını tamamla.",
        verificationType: "geo",
        points: 40,
        meta: { geoRadiusMeters: 120 },
      },
      {
        id: "ilt-qr-2",
        title: "Pano/amfi QR kodunu okut",
        description:
          "Stüdyo koridoru medya etkinlik panosundaki QR kodu okut.",
        verificationType: "qr",
        points: 45,
        qrCodeHint: "EGE-ILETISIM-PANO-04",
      },
      {
        id: "ilt-act-3",
        title: "Radyo Ege Kampüs yayın check-in'i",
        description:
          "100.8 Radyo Ege Kampüs stüdyosu yayın akışını incele ve kampüs sesi check-in'ini onayla.",
        verificationType: "action",
        points: 35,
        meta: {
          actionButtonLabel: "Radyo Ege Kampüs Check-in Onayla",
          rulesSummary: [
            "Radyo Ege Kampüs, İletişim Fakültesi öğrencilerinin canlı programlarına ev sahipliği yapar.",
            "Kampüs içi kültür-sanat duyurularını yayın akışından takip edebilirsin.",
          ],
        },
      },
    ],
  },
  {
    id: "motbe-kultur-merkezi",
    month: 4,
    name: "Prof. Dr. Yusuf Vardar (MÖTBE) Kültür Merkezi",
    shortName: "MÖTBE Kültür",
    category: "Kültür & Müze",
    description:
      "Tiyatro gösterimleri, film festivali gösterimleri, sempozyumlar ve öğrenci kültür etkinliklerinin Bornova'daki en büyük sahnesi.",
    coordinates: { lat: 38.4578, lng: 27.2317 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Kültür & Müze / MÖTBE Kültür Merkezi",
    previewFact:
      "MÖTBE Kültür Merkezi, yıl boyunca yüzlerce tiyatro oyunu, konser ve akademik konferansa ev sahipliği yapan simge kültür kompleksidir.",
    riddle: {
      question:
        "Kısaltması MÖTBE olan, tiyatro oyunları ve büyük kampüs festivallerinin sahnelendiği merkezi kültür kompleksi neresidir?",
      hint: "Prof. Dr. Yusuf Vardar adını taşıyan kültür merkezi.",
      answer: "Prof. Dr. Yusuf Vardar (MÖTBE) Kültür Merkezi",
      acceptedKeywords: [
        "motbe",
        "mötbe",
        "yusuf vardar",
        "kultur merkezi",
        "prof. dr. yusuf vardar (mötbe) kültür merkezi",
      ],
      choices: [
        "Prof. Dr. Yusuf Vardar (MÖTBE) Kültür Merkezi",
        "Olimpik Yüzme Havuzu",
        "Merkez Kütüphane",
        "Fen Fakültesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "motbe-geo-1",
        title: "MÖTBE fuaye önü konum doğrulaması",
        description:
          "Prof. Dr. Yusuf Vardar Kültür Merkezi ana giriş meydanında konum doğrulamasını yap.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 120 },
      },
      {
        id: "motbe-qr-2",
        title: "Büyük salon etkinlik panosu QR kodu",
        description:
          "MÖTBE sergi fuayesindeki aylık kültür takvimi QR kodunu okut.",
        verificationType: "qr",
        points: 45,
        qrCodeHint: "EGE-MOTBE-FUAYE-04",
      },
      {
        id: "motbe-act-3",
        title: "Kültür etkinliği katılım check-in'i",
        description:
          "MÖTBE sahne ve sergi salonu ziyaretçi kurallarını onaylayarak kültür check-in'ini tamamla.",
        verificationType: "action",
        points: 30,
        meta: {
          actionButtonLabel: "Kültür Merkezi Check-in'ini Onayla",
          rulesSummary: [
            "Ege Üniversitesi öğrencileri MÖTBE etkinliklerinin çoğuna öğrenci kimliği ile ücretsiz katılabilir.",
            "Bahar Şenliği ve kültür toplulukları gösterileri ana salonda düzenlenir.",
          ],
        },
      },
    ],
  },

  // ===================== MONTH 5: MAYIS =====================
  {
    id: "fen-fakultesi",
    month: 5,
    name: "Fen Fakültesi",
    shortName: "Fen Fakültesi",
    category: "Fakülteler",
    description:
      "Matematik, fizik, kimya, biyoloji, biyokimya ve astronomi alanlarında temel bilimlerin merkezi.",
    coordinates: { lat: 38.4581, lng: 27.2307 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Fakülteler / Fen Fakültesi",
    previewFact:
      "Fen Fakültesi, temel bilim laboratuvarları ve bahar şenliklerine komşu yeşil meydanlarıyla kampüsün simge noktalarındandır.",
    riddle: {
      question:
        "Astronomiden biyolojiye, fizikten matematiğe kadar evrenin temel yasalarının araştırıldığı fakülte hangisidir?",
      hint: "Temel bilim dallarını bir araya getiren fakülte.",
      answer: "Fen Fakültesi",
      acceptedKeywords: ["fen", "fen fakultesi", "fen fakültesi"],
      choices: [
        "Fen Fakültesi",
        "Tıp Fakültesi",
        "İktisadi ve İdari Bilimler Fakültesi",
        "Edebiyat Fakültesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "fen-geo-1",
        title: "Fakülte bahçesi konum doğrulaması",
        description:
          "Fen Fakültesi ana blok meydanında konum doğrulamasını yap.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 120 },
      },
      {
        id: "fen-qr-2",
        title: "Pano/amfi QR kodunu okut",
        description:
          "Fen Fakültesi konferans amfisi giriş panosundaki QR kodu okut.",
        verificationType: "qr",
        points: 45,
        qrCodeHint: "EGE-FEN-AMFI-05",
      },
    ],
  },
  {
    id: "kultur-kirtasiye-standi",
    month: 5,
    name: "Kampüs Kültür & Kırtasiye Standı",
    shortName: "Kültür Standı",
    category: "Satış Noktaları",
    description:
      "Ders notları, üniversite yayınları, kültür etkinlik biletleri ve kırtasiye ihtiyaçlarının karşılandığı kampüs noktası.",
    coordinates: { lat: 38.458, lng: 27.2295 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Satış Noktaları / Kültür & Kırtasiye",
    previewFact:
      "Kampüs Kültür & Kırtasiye Standı, özellikle vize ve bahar şenliği dönemlerinde öğrencilerin en sık uğradığı satış noktasıdır.",
    riddle: {
      question:
        "Ege Üniversitesi yayınlarını, kırtasiye malzemelerini ve kültür-sanat duyurularını bir arada bulabileceğin stand hangisidir?",
      hint: "Defter, kalem ve kampüs kültür yayınlarının satıldığı nokta.",
      answer: "Kampüs Kültür & Kırtasiye Standı",
      acceptedKeywords: [
        "kultur",
        "kirtasiye",
        "kultur kirtasiye",
        "kampus kultur",
        "kampus kultur kirtasiye standi",
        "kampüs kültür & kırtasiye standı",
      ],
      choices: [
        "Kampüs Kültür & Kırtasiye Standı",
        "Ege Store Merkez",
        "Merkez Kütüphane",
        "Merkez Yemekhane",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "stand-geo-1",
        title: "Konum doğrulaması yap",
        description:
          "Kampüs Kültür & Kırtasiye Standı çevresinde konum doğrulamasını tamamla.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 100 },
      },
      {
        id: "stand-qr-2",
        title: "Stand/kasa QR kodunu okut",
        description:
          "Kırtasiye standı ödeme bankosundaki QR kodu okut.",
        verificationType: "qr",
        points: 40,
        qrCodeHint: "EGE-STAND-KASA-05",
      },
    ],
  },
  {
    id: "botanik-bahcesi",
    month: 5,
    name: "Botanik Bahçesi ve Herbaryum",
    shortName: "Botanik Bahçesi",
    category: "Doğa & Yaşam",
    description:
      "Binlerce bitki türü, egzotik ağaçlar, nilüfer havuzları ve Ege Herbaryumu ile kampüsün doğa koruma ve araştırma vahası.",
    coordinates: { lat: 38.4593, lng: 27.2334 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Doğa & Yaşam / Botanik Bahçesi",
    previewFact:
      "1960'larda kurulan Ege Üniversitesi Botanik Bahçesi, Türkiye'nin en köklü üniversite botanik bahçelerinden biridir.",
    riddle: {
      question:
        "Yüzlerce endemik bitkiye, seralara ve nilüfer göletine ev sahipliği yapan doğu kampüs doğa vahası neresidir?",
      hint: "Bitki bilimi ve doğa yürüyüşleri için özel botanik alanı.",
      answer: "Botanik Bahçesi ve Herbaryum",
      acceptedKeywords: [
        "botanik",
        "botanik bahcesi",
        "herbaryum",
        "botanik bahçesi",
        "botanik bahçesi ve herbaryum",
      ],
      choices: [
        "Botanik Bahçesi ve Herbaryum",
        "Fen Fakültesi",
        "Ege Çiftlik Süt & Tarım Ürünleri Satış Noktası",
        "Kampüs Sosyal Tesisleri & Öğrenci Yemekhanesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "bot-geo-1",
        title: "Botanik parkuru konum doğrulaması",
        description:
          "Botanik Bahçesi ve Herbaryum ana gezi yolunda konum doğrulamasını tamamla.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 130 },
      },
      {
        id: "bot-qr-2",
        title: "Endemik bitkiler tabelası QR kodu",
        description:
          "Sera girişindeki Ege florası bilgilendirme tabelası QR kodunu okut.",
        verificationType: "qr",
        points: 45,
        qrCodeHint: "EGE-BOTANIK-SERA-05",
      },
      {
        id: "bot-vote-3",
        title: "Bahar doğası favori köşeni oyla",
        description:
          "Botanik Bahçesi içinde en çok fotoğraf çekmek istediğin noktayı oyla.",
        verificationType: "vote",
        points: 30,
        meta: {
          voteOptions: [
            "Nilüfer & Su Bitkileri Göleti",
            "Kaktüs & Sukulent Serası",
            "Endemik Ege Flora Yolu",
            "Çınarlar Altı Dinlenme Terası",
          ],
        },
      },
    ],
  },

  // ===================== MONTH 6: HAZİRAN =====================
  {
    id: "tip-fakultesi",
    month: 6,
    name: "Tıp Fakültesi",
    shortName: "Tıp Fakültesi",
    category: "Fakülteler",
    description:
      "1955'ten bu yana Ege Bölgesi'nin sağlık öncüsü, köklü eğitim amfileri ve hastane yerleşkesiyle kampüsün gururu.",
    coordinates: { lat: 38.4571, lng: 27.2115 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Fakülteler / Tıp Fakültesi",
    previewFact:
      "Ege Üniversitesi'nin 1955'te kurulan ilk iki fakültesinden biri olan Tıp Fakültesi, Muhiddin Erel Amfisi ile tanınır.",
    riddle: {
      question:
        "1955 yılında Ege Üniversitesi ile birlikte kurulan, beyaz önlüklerin ve Muhiddin Erel Amfisi'nin ev sahibi fakülte hangisidir?",
      hint: "Hekimlerin yetiştiği, hastane yerleşkesine komşu köklü fakülte.",
      answer: "Tıp Fakültesi",
      acceptedKeywords: ["tip", "tip fakultesi", "tıp", "tıp fakültesi"],
      choices: [
        "Tıp Fakültesi",
        "Fen Fakültesi",
        "Ziraat Fakültesi",
        "Eğitim Fakültesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "tip-geo-1",
        title: "Fakülte bahçesi konum doğrulaması",
        description:
          "Tıp Fakültesi dekanlık önü bahçesinde konum doğrulamasını yap.",
        verificationType: "geo",
        points: 40,
        meta: { geoRadiusMeters: 130 },
      },
      {
        id: "tip-qr-2",
        title: "Pano/amfi QR kodunu okut",
        description:
          "Muhiddin Erel Amfisi girişindeki bilimsel etkinlik panosu QR kodunu okut.",
        verificationType: "qr",
        points: 45,
        qrCodeHint: "EGE-TIP-AMFI-06",
      },
    ],
  },
  {
    id: "eczacilik-fakultesi",
    month: 6,
    name: "Eczacılık Fakültesi",
    shortName: "Eczacılık",
    category: "Fakülteler",
    description:
      "Tıbbi bitkiler, farmakoloji ve ilaç AR-GE laboratuvarlarıyla sağlık yerleşkesinin bilim odaklı durağı.",
    coordinates: { lat: 38.4579, lng: 27.226 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Fakülteler / Eczacılık Fakültesi",
    previewFact:
      "Eczacılık Fakültesi, herbaryum koleksiyonu ve aromatik bitki araştırmalarıyla Ege Bölgesi sağlık ekosistemine öncülük eder.",
    riddle: {
      question:
        "Şifalı bitkiler herbaryumu ve farmasötik laboratuvarlarıyla Tıp yerleşkesinin hemen yanında yer alan fakülte hangisidir?",
      hint: "İlaç bilimi ve eczacıların yetiştiği fakülte.",
      answer: "Eczacılık Fakültesi",
      acceptedKeywords: [
        "eczacilik",
        "eczacilik fakultesi",
        "eczacılık",
        "eczacılık fakültesi",
      ],
      choices: [
        "Eczacılık Fakültesi",
        "Edebiyat Fakültesi",
        "İletişim Fakültesi",
        "Mühendislik Fakültesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "ecz-geo-1",
        title: "Fakülte girişi konum doğrulaması",
        description:
          "Eczacılık Fakültesi ön bahçesinde konum doğrulamasını tamamla.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 120 },
      },
      {
        id: "ecz-qr-2",
        title: "Herbaryum panosu QR kodunu okut",
        description:
          "Fakülte sergi koridorundaki şifalı bitkiler panosu QR kodunu okut.",
        verificationType: "qr",
        points: 45,
        qrCodeHint: "EGE-ECZACILIK-PANO-06",
      },
      {
        id: "ecz-act-3",
        title: "Bitki bilimi keşif notunu onayla",
        description:
          "Ege florasına ait tıbbi bitkiler bilgi kartını inceleyerek keşif onayını ver.",
        verificationType: "action",
        points: 30,
        meta: {
          actionButtonLabel: "Herbaryum Keşfini Onayla",
          rulesSummary: [
            "Eczacılık Fakültesi herbaryumu Türkiye florasından binlerce örnek barındırır.",
            "Sürdürülebilir ilaç ve doğa araştırmaları öğrenci projeleriyle desteklenir.",
          ],
        },
      },
    ],
  },

  // ===================== MONTH 7: TEMMUZ =====================
  {
    id: "havuz-yaz-terasi",
    month: 7,
    name: "Olimpik Havuz Yaz Terası",
    shortName: "Havuz Terası",
    category: "Havuz",
    description:
      "İzmir yazında açık hava dinlenme alanı ve yaz okulu yüzme seanslarıyla öğrencilere ferahlık sunan havuz bölümü.",
    coordinates: { lat: 38.4565, lng: 27.2302 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Havuz / Yaz Seansı Terası",
    previewFact:
      "Temmuz sıcağında Bornova'nın en serin kampüs durağı olan havuz terası, yaz okulu öğrencilerinin favori dinlenme noktasıdır.",
    riddle: {
      question:
        "Temmuz sıcağında İzmir güneşi altında serinleyip yaz okulu yüzme seanslarına katılabileceğin açık havuz alanı neresidir?",
      hint: "Olimpik Havuz kompleksinin yaz dönemine özel teras bölümü.",
      answer: "Olimpik Havuz Yaz Terası",
      acceptedKeywords: [
        "havuz terasi",
        "yaz terasi",
        "olimpik havuz yaz terasi",
        "olimpik havuz yaz terası",
        "havuz",
      ],
      choices: [
        "Olimpik Havuz Yaz Terası",
        "Büyük Spor Salonu",
        "Ege Store Merkez",
        "Merkez Yemekhane",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "ter-qr-1",
        title: "Teras giriş QR kodunu okut",
        description:
          "Yaz terası geçiş kapısındaki kampüs keşif QR kodunu okut.",
        verificationType: "qr",
        points: 40,
        qrCodeHint: "EGE-HAVUZ-TERAS-07",
      },
      {
        id: "ter-act-2",
        title: "Yaz seansı güvenlik onayını tamamla",
        description:
          "Güneşten korunma ve kulvar kullanım kurallarını onaylayarak yaz seansı check-in'i yap.",
        verificationType: "action",
        points: 35,
        meta: {
          actionButtonLabel: "Yaz Seansı Check-in Tamamla",
          rulesSummary: [
            "Güneş kremi kullanımı sonrası havuza girmeden önce duş alınmalıdır.",
            "Hızlı ve yavaş yüzme kulvar tabelalarına uyulmalıdır.",
          ],
        },
      },
    ],
  },
  {
    id: "spor-bilimleri-fakultesi",
    month: 7,
    name: "Spor Bilimleri Fakültesi",
    shortName: "Spor Bilimleri",
    category: "Fakülteler",
    description:
      "Atletizm pisti, açık tenis kortları ve performans laboratuvarlarıyla olimpik ruhu kampüste yaşatan fakülte.",
    coordinates: { lat: 38.4593, lng: 27.2238 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Fakülteler / Spor Bilimleri",
    previewFact:
      "Olimpik Havuz'a komşu olan Spor Bilimleri Fakültesi, milli sporculara ve açık hava atletizm antrenmanlarına ev sahipliği yapar.",
    riddle: {
      question:
        "Olimpik Yüzme Havuzu ve atletizm pistiyle yan yana yer alan, antrenörlük ve beden eğitimi uzmanlarının yetiştiği fakülte hangisidir?",
      hint: "Milli sporcuların ve spor akademisyenlerinin yuvası.",
      answer: "Spor Bilimleri Fakültesi",
      acceptedKeywords: [
        "spor bilimleri",
        "spor bilimleri fakultesi",
        "spor bilimleri fakültesi",
        "besyo",
      ],
      choices: [
        "Spor Bilimleri Fakültesi",
        "Fen Fakültesi",
        "İktisadi ve İdari Bilimler Fakültesi",
        "Eğitim Fakültesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "sbf-geo-1",
        title: "Atletizm pisti konum doğrulaması",
        description:
          "Spor Bilimleri Fakültesi açık pist kenarında konum doğrulamasını tamamla.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 120 },
      },
      {
        id: "sbf-qr-2",
        title: "Tesis panosu QR kodunu okut",
        description:
          "Spor Bilimleri Fakültesi ana giriş panosundaki QR kodu okut.",
        verificationType: "qr",
        points: 40,
        qrCodeHint: "EGE-SPORBILIM-PANO-07",
      },
      {
        id: "sbf-vote-3",
        title: "Yaz kampüsü açık hava aktivitesini oyla",
        description:
          "Yaz akşamlarında kampüste en çok katılmak istediğin açık hava sporunu seç.",
        verificationType: "vote",
        points: 30,
        meta: {
          voteOptions: [
            "Akşam Koşusu & Atletizm",
            "Açık Kort Tenis",
            "Plaj Voleybolu Turnuvası",
            "Sabah Yoga & Esneme",
          ],
        },
      },
    ],
  },

  // ===================== MONTH 8: AĞUSTOS =====================
  {
    id: "kutuphane-dijital-arsiv",
    month: 8,
    name: "Kütüphane Dijital Arşiv & Okuma Salonu",
    shortName: "Dijital Arşiv",
    category: "Kütüphane",
    description:
      "Nadir eserler, açık erişim tez arşivi ve multimedya araştırma istasyonlarının bulunduğu sessiz keşif salonu.",
    coordinates: { lat: 38.4556, lng: 27.227 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Kütüphane / Dijital Arşiv",
    previewFact:
      "Ege Üniversitesi Açık Erişim Arşivi binlerce yüksek lisans ve doktora tezini araştırmacıların kullanımına sunar.",
    riddle: {
      question:
        "Akademik tezlerin, nadir belgelerin ve çevrimiçi katalog terminallerinin yer aldığı sessiz araştırma bölümü neresidir?",
      hint: "Kütüphane bünyesindeki dijital katalog ve arşiv salonu.",
      answer: "Kütüphane Dijital Arşiv & Okuma Salonu",
      acceptedKeywords: [
        "dijital arsiv",
        "okuma salonu",
        "kutuphane dijital arsiv",
        "kütüphane dijital arşiv",
        "kütüphane dijital arşiv & okuma salonu",
      ],
      choices: [
        "Kütüphane Dijital Arşiv & Okuma Salonu",
        "İletişim Fakültesi",
        "Fen Fakültesi",
        "Kampüs Kültür & Kırtasiye Standı",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "ars-geo-1",
        title: "Sessiz okuma salonu konum doğrulaması",
        description:
          "Dijital Arşiv ve Okuma Salonu girişinde konum doğrulamasını gerçekleştir.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 100 },
      },
      {
        id: "ars-qr-2",
        title: "Katalog terminalindeki QR kodu okut",
        description:
          "Kütüphane dijital tarama terminali yanındaki QR kodu okut.",
        verificationType: "qr",
        points: 45,
        qrCodeHint: "EGE-KUTUPHANE-ARSIV-08",
      },
    ],
  },
  {
    id: "saglik-bilimleri-kutuphanesi",
    month: 8,
    name: "Sağlık Bilimleri Şube Kütüphanesi",
    shortName: "Sağlık Kütüphanesi",
    category: "Kütüphane",
    description:
      "Tıp, eczacılık, hemşirelik ve diş hekimliği kaynaklarını bir araya getiren uzmanlık okuma salonu.",
    coordinates: { lat: 38.4551, lng: 27.2133 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Kütüphane / Sağlık Bilimleri Şubesi",
    previewFact:
      "Sağlık Bilimleri Şube Kütüphanesi, klinik veri tabanları ve sessiz etüt masalarıyla sağlık yerleşkesindeki araştırmacıların ilk durağıdır.",
    riddle: {
      question:
        "Sağlık yerleşkesinde tıbbi dergilerin, anatomi atlaslarının ve klinik veri tabanlarının bulunduğu şube kütüphanesi neresidir?",
      hint: "Merkez Kütüphane'nin sağlık bilimleri alanındaki özel şubesi.",
      answer: "Sağlık Bilimleri Şube Kütüphanesi",
      acceptedKeywords: [
        "saglik bilimleri kutuphanesi",
        "saglik kutuphanesi",
        "tip kutuphanesi",
        "sağlık bilimleri şube kütüphanesi",
        "sağlık bilimleri kütüphanesi",
      ],
      choices: [
        "Sağlık Bilimleri Şube Kütüphanesi",
        "Ege Store Merkez",
        "Olimpik Havuz Yaz Terası",
        "Ziraat Fakültesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "sbk-geo-1",
        title: "Şube kütüphanesi konum doğrulaması",
        description:
          "Sağlık Bilimleri Şube Kütüphanesi girişinde konum doğrulamasını yap.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 100 },
      },
      {
        id: "sbk-qr-2",
        title: "Süreli yayın rafı QR kodunu okut",
        description:
          "Tıbbi süreli yayınlar ve atlas bölümü QR kodunu okut.",
        verificationType: "qr",
        points: 45,
        qrCodeHint: "EGE-SAGLIK-KUTUPHANE-08",
      },
      {
        id: "sbk-act-3",
        title: "Akademik veri tabanı erişimini onayla",
        description:
          "Uzaktan erişim ve açık bilim kaynakları bilgilendirmesini inceleyerek check-in yap.",
        verificationType: "action",
        points: 30,
        meta: {
          actionButtonLabel: "Veri Tabanı Erişimini Doğrula",
          rulesSummary: [
            "PubMed, ClinicalKey ve UpToDate erişimleri öğrenci hesabıyla aktiftir.",
            "Sessiz etüt alanında bireysel çalışma kabinleri rezerve edilebilir.",
          ],
        },
      },
    ],
  },
  {
    id: "kagit-kitap-muzesi",
    month: 8,
    name: "Ege Üniversitesi Kağıt ve Kitap Sanatları Müzesi",
    shortName: "Kağıt & Kitap Müzesi",
    category: "Kültür & Müze",
    description:
      "Tarihi Levanten köşkünde yer alan, el yapımı kağıt, ebru, tezhip, matbaa ve nadir kitap koleksiyonlarını barındıran özel müze.",
    coordinates: { lat: 38.462, lng: 27.2186 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Kültür & Müze / Kağıt ve Kitap Müzesi",
    previewFact:
      "Türkiye'nin ilk Kağıt ve Kitap Sanatları Müzesi olma özelliğini taşıyan müze, Bornova'daki tarihi beyaz köşkte ziyaretçilerini ağırlar.",
    riddle: {
      question:
        "Tarihi bir köşkte el yapımı kağıtları, ebru sanatını ve matbaa tarihini sergileyen Türkiye'deki öncü kampüs müzesi hangisidir?",
      hint: "Kağıt üretimi, kitap ciltleme ve minyatür sanatlarının müzesi.",
      answer: "Ege Üniversitesi Kağıt ve Kitap Sanatları Müzesi",
      acceptedKeywords: [
        "kagit ve kitap",
        "kagit muzesi",
        "kitap sanatlari muzesi",
        "kağıt ve kitap sanatları müzesi",
        "ege üniversitesi kağıt ve kitap sanatları müzesi",
      ],
      choices: [
        "Ege Üniversitesi Kağıt ve Kitap Sanatları Müzesi",
        "Merkez Kütüphane",
        "Edebiyat Fakültesi",
        "Ege Store Merkez",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "kkm-geo-1",
        title: "Tarihi köşk bahçesi konum doğrulaması",
        description:
          "Kağıt ve Kitap Sanatları Müzesi bahçe girişinde konum doğrulamasını yap.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 120 },
      },
      {
        id: "kkm-qr-2",
        title: "Nadir kitap galerisi QR kodunu okut",
        description:
          "Müze karşılama bankosu yanındaki sergi rehberi QR kodunu okut.",
        verificationType: "qr",
        points: 45,
        qrCodeHint: "EGE-KAGIT-MUZE-08",
      },
      {
        id: "kkm-act-3",
        title: "El yapımı kağıt atölyesi ziyaret onayı",
        description:
          "Kağıt ve kitap sanatları sergi salonu ziyaret kurallarını onaylayarak müze damganı al.",
        verificationType: "action",
        points: 30,
        meta: {
          actionButtonLabel: "Müze Ziyaretini Onayla",
          rulesSummary: [
            "Ege Üniversitesi öğrencileri müzeyi hafta içi mesai saatlerinde ücretsiz gezebilir.",
            "El yapımı kağıt ve ebru atölyesi galerileri fotoğraf çekimine uygundur.",
          ],
        },
      },
    ],
  },

  // ===================== MONTH 9: EYLÜL =====================
  {
    id: "ziraat-fakultesi",
    month: 9,
    name: "Ziraat Fakültesi",
    shortName: "Ziraat Fakültesi",
    category: "Fakülteler",
    description:
      "1955'te kurulan bir diğer öncü fakülte; seraları, botanik dokusu ve sürdürülebilir tarım araştırmalarıyla kampüsün yeşil kalbi.",
    coordinates: { lat: 38.4553, lng: 27.2264 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Fakülteler / Ziraat Fakültesi",
    previewFact:
      "Ziraat Fakültesi, Tıp Fakültesi ile birlikte Ege Üniversitesi'nin 1955 yılındaki kurucu iki fakültesinden biridir.",
    riddle: {
      question:
        "Seraları, zeytinlikleri ve sürdürülebilir tarım laboratuvarlarıyla kampüsün en yeşil kurucu fakültesi hangisidir?",
      hint: "Tıp ile birlikte 1955'te kurulan, toprak ve bitki bilimleri fakültesi.",
      answer: "Ziraat Fakültesi",
      acceptedKeywords: ["ziraat", "ziraat fakultesi", "ziraat fakültesi"],
      choices: [
        "Ziraat Fakültesi",
        "Edebiyat Fakültesi",
        "Tıp Fakültesi",
        "İktisadi ve İdari Bilimler Fakültesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "zir-geo-1",
        title: "Fakülte bahçesi konum doğrulaması",
        description:
          "Ziraat Fakültesi yeşil bahçesi ve sera girişinde konum doğrulaması yap.",
        verificationType: "geo",
        points: 40,
        meta: { geoRadiusMeters: 130 },
      },
      {
        id: "zir-qr-2",
        title: "Pano/amfi QR kodunu okut",
        description:
          "Ziraat Fakültesi Feyzi Önder Konferans Salonu panosundaki QR kodu okut.",
        verificationType: "qr",
        points: 40,
        qrCodeHint: "EGE-ZIRAAT-PANO-09",
      },
    ],
  },
  {
    id: "ege-ciftlik-satis-noktasi",
    month: 9,
    name: "Ege Çiftlik Süt & Tarım Ürünleri Satış Noktası",
    shortName: "Ege Çiftlik",
    category: "Satış Noktaları",
    description:
      "Ziraat Fakültesi uygulama çiftliğinde üretilen taze süt, yoğurt, zeytinyağı ve doğal ürünlerin kampüs içi satış durağı.",
    coordinates: { lat: 38.4552, lng: 27.2281 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Satış Noktaları / Ege Çiftlik",
    previewFact:
      "Ege Çiftlik ürünleri, üniversitenin Menemen ve Bornova uygulama alanlarında akademik denetimle üretilen doğal lezzetlerdir.",
    riddle: {
      question:
        "Ziraat Fakültesi uygulama alanlarından gelen taze yoğurt, süt ve zeytinyağının kampüste satışa sunulduğu doğal lezzet noktası neresidir?",
      hint: "Ziraat Fakültesi yakınındaki doğal süt ve tarım ürünleri satış mağazası.",
      answer: "Ege Çiftlik Süt & Tarım Ürünleri Satış Noktası",
      acceptedKeywords: [
        "ege ciftlik",
        "ciftlik",
        "ziraat satis",
        "ege çiftlik",
        "ege çiftlik süt & tarım ürünleri satış noktası",
      ],
      choices: [
        "Ege Çiftlik Süt & Tarım Ürünleri Satış Noktası",
        "Ege Store Merkez",
        "Merkez Kütüphane",
        "Büyük Spor Salonu",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "cft-geo-1",
        title: "Satış noktası konum doğrulaması",
        description:
          "Ege Çiftlik Satış Noktası bahçesinde konum doğrulamasını tamamla.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 110 },
      },
      {
        id: "cft-qr-2",
        title: "Ürün reyonu QR kodunu okut",
        description:
          "Doğal tarım ürünleri reyonundaki sürdürülebilirlik QR kodunu okut.",
        verificationType: "qr",
        points: 40,
        qrCodeHint: "EGE-CIFTLIK-REYON-09",
      },
      {
        id: "cft-vote-3",
        title: "Favori Ege Çiftlik ürününü oyla",
        description:
          "Yeni dönem öğrenci kahvaltı paketinde görmek istediğin Ege Çiftlik lezzetini oyla.",
        verificationType: "vote",
        points: 30,
        meta: {
          voteOptions: [
            "Ege Çiftlik Tava Yoğurdu",
            "Bornova Erken Hasat Zeytinyağı",
            "Doğal Çiçek Balı & Reçel",
            "Günlük Pastörize Süt & Kefir",
          ],
        },
      },
    ],
  },
  {
    id: "ogrenci-koyu",
    month: 9,
    name: "Öğrenci Köyü Meydanı",
    shortName: "Öğrenci Köyü",
    category: "Doğa & Yaşam",
    description:
      "Kampüs içi öğrenci yaşam alanı, yeşil yürüyüş yolları, bisiklet durakları ve akşam sosyalleşme meydanı.",
    coordinates: { lat: 38.4515, lng: 27.2164 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Doğa & Yaşam / Öğrenci Köyü",
    previewFact:
      "Ege Üniversitesi Öğrenci Köyü, yeşil peyzajı, etüt alanları ve kafe-sosyal mekanlarıyla kampüs yaşamının 24 saat atan kalbidir.",
    riddle: {
      question:
        "Kampüsün güneyinde binlerce öğrencinin yaşadığı, yürüyüş parkurları ve akşam buluşmalarıyla bilinen yaşam alanı neresidir?",
      hint: "Öğrencilerin kampüs içi barınma ve yaşam köyü.",
      answer: "Öğrenci Köyü Meydanı",
      acceptedKeywords: [
        "ogrenci koyu",
        "ogrenci koyu meydani",
        "öğrenci köyü",
        "öğrenci köyü meydanı",
      ],
      choices: [
        "Öğrenci Köyü Meydanı",
        "Ege Store Merkez",
        "Ziraat Fakültesi",
        "Merkez Kütüphane",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "koy-geo-1",
        title: "Meydan çınarları konum doğrulaması",
        description:
          "Öğrenci Köyü merkezi meydanında GPS konum doğrulamasını tamamla.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 130 },
      },
      {
        id: "koy-qr-2",
        title: "Sosyal yaşam panosu QR kodunu okut",
        description:
          "Öğrenci Köyü etkinlik ve bisiklet paylaşım istasyonu panosundaki QR kodu okut.",
        verificationType: "qr",
        points: 40,
        qrCodeHint: "EGE-OGRENCIKOYU-09",
      },
      {
        id: "koy-vote-3",
        title: "Akşam kampüs yaşam aktivitesini oyla",
        description:
          "Yeni dönemde Öğrenci Köyü meydanında en çok görmek istediğin akşam etkinliğini oyla.",
        verificationType: "vote",
        points: 30,
        meta: {
          voteOptions: [
            "Açık Hava Sinema Gecesi",
            "Akustik Kampüs Konseri",
            "Gece Bisiklet Turu",
            "Masa Oyunları & Kahve Buluşması",
          ],
        },
      },
    ],
  },

  // ===================== MONTH 10: EKİM =====================
  {
    id: "iibf-fakultesi",
    month: 10,
    name: "İktisadi ve İdari Bilimler Fakültesi",
    shortName: "İİBF",
    category: "Fakülteler",
    description:
      "İktisat, işletme ve uluslararası ilişkiler alanlarında analitik düşüncenin ve öğrenci kariyer zirvelerinin merkezi.",
    coordinates: { lat: 38.457, lng: 27.2151 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Fakülteler / İİBF",
    previewFact:
      "İİBF, kariyer günleri, girişimcilik panelleri ve geniş öğrenci topluluklarıyla kampüsün en dinamik fakültelerindendir.",
    riddle: {
      question:
        "Ekonomi grafiklerinin, girişimcilik zirvelerinin ve uluslararası ilişkiler tartışmalarının buluştuğu fakülte hangisidir?",
      hint: "Kısaltması İİBF olan fakülte.",
      answer: "İktisadi ve İdari Bilimler Fakültesi",
      acceptedKeywords: [
        "iibf",
        "iktisat",
        "iktisadi ve idari bilimler",
        "iktisadi ve idari bilimler fakultesi",
        "iktisadi ve idari bilimler fakültesi",
      ],
      choices: [
        "İktisadi ve İdari Bilimler Fakültesi",
        "Mühendislik Fakültesi",
        "İletişim Fakültesi",
        "Eğitim Fakültesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "iibf-geo-1",
        title: "Fakülte bahçesi konum doğrulaması",
        description:
          "İİBF ana giriş merdivenleri önündeki bahçede konum doğrulamasını tamamla.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 120 },
      },
      {
        id: "iibf-qr-2",
        title: "Pano/amfi QR kodunu okut",
        description:
          "İİBF kariyer ve topluluk panosundaki QR kodu okut.",
        verificationType: "qr",
        points: 45,
        qrCodeHint: "EGE-IIBF-AMFI-10",
      },
    ],
  },
  {
    id: "sosyal-tesis-yemekhane",
    month: 10,
    name: "Kampüs Sosyal Tesisleri & Öğrenci Yemekhanesi",
    shortName: "Sosyal Tesisler",
    category: "Yemekhane",
    description:
      "Ders aralarında kahve molası, akşam yemeği ve arkadaş buluşmaları için keyifli sosyal tesis ve yemek alanı.",
    coordinates: { lat: 38.4537, lng: 27.2131 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Yemekhane / Sosyal Tesisler",
    previewFact:
      "Sosyal Tesisler, çam ağaçları altındaki açık oturma alanıyla sonbahar akşamlarının en sevilen kampüs noktasıdır.",
    riddle: {
      question:
        "Çam ağaçlarının gölgesinde akşam yemeği ve çay-kahve sohbetlerinin yapıldığı yemekhane ve dinlenme durağı neresidir?",
      hint: "Kampüsün sosyal tesisler ve ek yemekhane kompleksi.",
      answer: "Kampüs Sosyal Tesisleri & Öğrenci Yemekhanesi",
      acceptedKeywords: [
        "sosyal tesis",
        "sosyal tesisler",
        "kampus sosyal tesisleri",
        "kampüs sosyal tesisleri",
        "kampüs sosyal tesisleri & öğrenci yemekhanesi",
      ],
      choices: [
        "Kampüs Sosyal Tesisleri & Öğrenci Yemekhanesi",
        "Merkez Kütüphane",
        "Ege Store Merkez",
        "Büyük Spor Salonu",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "sos-geo-1",
        title: "Tesis giriş konum doğrulaması yap",
        description:
          "Sosyal Tesisler bahçe girişinde konum check-in'ini tamamla.",
        verificationType: "geo",
        points: 40,
        meta: { geoRadiusMeters: 110 },
      },
      {
        id: "sos-vote-2",
        title: "Haftanın favori tatlısını oyla",
        description:
          "Yemekhane haftalık tatlı anketinde favori lezzetini oyla.",
        verificationType: "vote",
        points: 30,
        meta: {
          voteOptions: [
            "Fırın Sütlaç",
            "İzmir Lokması",
            "Kazandibi",
            "Portakallı Revani",
          ],
        },
      },
    ],
  },
  {
    id: "tabiat-tarihi-muzesi",
    month: 10,
    name: "Ege Üniversitesi Tabiat Tarihi Müzesi",
    shortName: "Tabiat Tarihi Müzesi",
    category: "Kültür & Müze",
    description:
      "Milyonlarca yıllık fosiller, dinozor replikaları, mineraller ve Anadolu faunasının sergilendiği Türkiye'nin önde gelen doğa müzesi.",
    coordinates: { lat: 38.4622, lng: 27.2197 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Kültür & Müze / Tabiat Tarihi Müzesi",
    previewFact:
      "1968'de kurulan Ege Üniversitesi Tabiat Tarihi Uygulama ve Araştırma Merkezi Müzesi, fosil ve mineral galerileriyle kampüsün hazinesidir.",
    riddle: {
      question:
        "Dev fosiller, değerli taşlar, mineraller ve Anadolu yaban hayatı örneklerini bir arada görebileceğin köklü kampüs müzesi hangisidir?",
      hint: "Jeoloji, paleontoloji ve doğa tarihi galerilerinin bulunduğu müze.",
      answer: "Ege Üniversitesi Tabiat Tarihi Müzesi",
      acceptedKeywords: [
        "tabiat tarihi",
        "tabiat tarihi muzesi",
        "doga muzesi",
        "tabiat tarihi müzesi",
        "ege üniversitesi tabiat tarihi müzesi",
      ],
      choices: [
        "Ege Üniversitesi Tabiat Tarihi Müzesi",
        "Fen Fakültesi",
        "Ziraat Fakültesi",
        "İktisadi ve İdari Bilimler Fakültesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "ttm-geo-1",
        title: "Müze önü konum doğrulaması",
        description:
          "Tabiat Tarihi Müzesi giriş avlusunda konum doğrulamasını tamamla.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 120 },
      },
      {
        id: "ttm-qr-2",
        title: "Fosil galerisi QR kodunu okut",
        description:
          "Paleontoloji ve mineral salonu giriş panosundaki QR kodu okut.",
        verificationType: "qr",
        points: 45,
        qrCodeHint: "EGE-TABIAT-MUZE-10",
      },
      {
        id: "ttm-act-3",
        title: "Jeoloji & doğa mirası keşif onayı",
        description:
          "Müze sergisi bilgilendirme kartını okuyarak Ekim ayı müze keşfini onayla.",
        verificationType: "action",
        points: 35,
        meta: {
          actionButtonLabel: "Tabiat Müzesi Keşfini Onayla",
          rulesSummary: [
            "Müze koleksiyonunda 4.000'den fazla fosil, kayaç ve mineral örneği yer alır.",
            "Öğrenci kartı ile galerileri rehberli veya bireysel gezebilirsin.",
          ],
        },
      },
    ],
  },

  // ===================== MONTH 11: KASIM =====================
  {
    id: "egitim-fakultesi",
    month: 11,
    name: "Eğitim Fakültesi",
    shortName: "Eğitim Fakültesi",
    category: "Fakülteler",
    description:
      "Geleceğin öğretmenlerini yetiştiren, sanat atölyeleri ve yenilikçi eğitim teknolojileriyle öne çıkan fakülte.",
    coordinates: { lat: 38.4592, lng: 27.2232 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Fakülteler / Eğitim Fakültesi",
    previewFact:
      "Eğitim Fakültesi, 24 Kasım Öğretmenler Günü sergileri ve öğrenci müzik dinletileriyle Kasım ayına ayrı bir anlam katar.",
    riddle: {
      question:
        "Geleceğin öğretmenlerinin yetiştiği, 24 Kasım etkinlikleriyle Kasım ayında ışıldayan fakülte hangisidir?",
      hint: "Öğretmenlik ve eğitim bilimleri bölümlerinin yuvası.",
      answer: "Eğitim Fakültesi",
      acceptedKeywords: ["egitim", "egitim fakultesi", "eğitim", "eğitim fakültesi"],
      choices: [
        "Eğitim Fakültesi",
        "Edebiyat Fakültesi",
        "Fen Fakültesi",
        "Tıp Fakültesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "egt-geo-1",
        title: "Fakülte bahçesi konum doğrulaması",
        description:
          "Eğitim Fakültesi ön bahçesinde konum doğrulamasını tamamla.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 120 },
      },
      {
        id: "egt-qr-2",
        title: "Pano/amfi QR kodunu okut",
        description:
          "Eğitim Fakültesi kültür ve sergi panosundaki QR kodu okut.",
        verificationType: "qr",
        points: 45,
        qrCodeHint: "EGE-EGITIM-PANO-11",
      },
    ],
  },
  {
    id: "hemsirelik-fakultesi",
    month: 11,
    name: "Hemşirelik Fakültesi",
    shortName: "Hemşirelik",
    category: "Fakülteler",
    description:
      "Türkiye'nin ilk yükseköğretim hemşirelik okulu geleneğini sürdüren, simülasyon laboratuvarları ve toplum sağlığı projeleriyle öne çıkan fakülte.",
    coordinates: { lat: 38.4547, lng: 27.2166 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Fakülteler / Hemşirelik Fakültesi",
    previewFact:
      "Ege Üniversitesi Hemşirelik Fakültesi, 1955'te açılan Türkiye'nin ilk üniversite düzeyindeki hemşirelik eğitimi geleneğine dayanır.",
    riddle: {
      question:
        "Türkiye'nin üniversite düzeyindeki ilk hemşirelik eğitimi mirasını taşıyan, klinik simülasyon laboratuvarlarıyla tanınan fakülte hangisidir?",
      hint: "Şefkat ve sağlık bakım biliminin kampüsteki köklü yuvası.",
      answer: "Hemşirelik Fakültesi",
      acceptedKeywords: [
        "hemsirelik",
        "hemsirelik fakultesi",
        "hemşirelik",
        "hemşirelik fakültesi",
      ],
      choices: [
        "Hemşirelik Fakültesi",
        "Ziraat Fakültesi",
        "Mühendislik Fakültesi",
        "İktisadi ve İdari Bilimler Fakültesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "hem-geo-1",
        title: "Fakülte bahçesi konum doğrulaması",
        description:
          "Hemşirelik Fakültesi ana giriş bahçesinde konum doğrulamasını yap.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 120 },
      },
      {
        id: "hem-qr-2",
        title: "Simülasyon koridoru QR kodunu okut",
        description:
          "Toplum sağlığı ve klinik simülasyon duyuru panosundaki QR kodu okut.",
        verificationType: "qr",
        points: 45,
        qrCodeHint: "EGE-HEMSIRELIK-PANO-11",
      },
      {
        id: "hem-act-3",
        title: "İlk yardım & sağlık farkındalık onayı",
        description:
          "Kampüs ilk yardım ve temel yaşam desteği bilgilendirme kartını onaylayarak görevini tamamla.",
        verificationType: "action",
        points: 30,
        meta: {
          actionButtonLabel: "Sağlık Farkındalık Kartını Onayla",
          rulesSummary: [
            "Kampüs içi acil durum istasyonları tüm fakülte girişlerinde yer alır.",
            "Sağlıklı Yaşam Kulübü her dönem uygulamalı ilk yardım atölyeleri düzenler.",
          ],
        },
      },
    ],
  },

  // ===================== MONTH 12: ARALIK =====================
  {
    id: "elli-yil-spor-salonu",
    month: 12,
    name: "50. Yıl Spor Salonu & Fitness Merkezi",
    shortName: "50. Yıl Spor",
    category: "Spor Salonu",
    description:
      "Modern fitness ekipmanları, pilates-aerobik stüdyoları ve yıl sonu öğrenci turnuvalarıyla kampüsün dinamik spor durağı.",
    coordinates: { lat: 38.4555, lng: 27.2145 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Spor Salonu / 50. Yıl Spor Salonu",
    previewFact:
      "50. Yıl Spor Salonu, yıl sonu stresini atmak ve yeni yıla zinde girmek isteyen öğrencilerin ortak adresidir.",
    riddle: {
      question:
        "Üniversitenin yarım asırlık gururunu adında taşıyan, fitness ve kapalı salon sporlarıyla yılı enerjik kapatan tesis neresidir?",
      hint: "Adında '50. Yıl' geçen kampüs spor salonu.",
      answer: "50. Yıl Spor Salonu & Fitness Merkezi",
      acceptedKeywords: [
        "50 yil",
        "50. yil",
        "50. yil spor salonu",
        "50. yıl spor salonu",
        "elli yil spor salonu",
        "50. yıl spor salonu & fitness merkezi",
      ],
      choices: [
        "50. Yıl Spor Salonu & Fitness Merkezi",
        "Olimpik Yüzme Havuzu",
        "Merkez Kütüphane",
        "Ziraat Fakültesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "elli-qr-1",
        title: "Salon giriş QR kodunu okut",
        description:
          "50. Yıl Spor Salonu resepsiyon girişindeki QR kodu okut.",
        verificationType: "qr",
        points: 40,
        qrCodeHint: "EGE-50YIL-SPOR-12",
      },
      {
        id: "elli-geo-2",
        title: "Antrenman alanı check-in'i yap",
        description:
          "Fitness ve kardiyo salonu konum check-in'ini tamamla.",
        verificationType: "geo",
        points: 40,
        meta: { geoRadiusMeters: 110 },
      },
      {
        id: "elli-vote-3",
        title: "Yıl sonu favori görev kategorini oyla",
        description:
          "Ege'yi Keşfet yıl sonu değerlendirmesinde en sevdiğin keşif kategorisini oyla.",
        verificationType: "vote",
        points: 30,
        meta: {
          voteOptions: [
            "Kütüphane Görevleri",
            "Fakülte Keşifleri",
            "Spor & Havuz Etkinlikleri",
            "Yemekhane Oylamaları",
          ],
        },
      },
    ],
  },
  {
    id: "dis-hekimligi-fakultesi",
    month: 12,
    name: "Diş Hekimliği Fakültesi",
    shortName: "Diş Hekimliği",
    category: "Fakülteler",
    description:
      "Modern klinik üniteleri, preklinik eğitim salonları ve ağız-diş sağlığı araştırma merkezleriyle final ayının seçkin durağı.",
    coordinates: { lat: 38.4558, lng: 27.2259 },
    ege360Url: "https://www.ege360.ege.edu.tr/",
    ege360Label: "Ege 360° • Fakülteler / Diş Hekimliği Fakültesi",
    previewFact:
      "Diş Hekimliği Fakültesi, Bornova Kampüsü'nün kuzey sağlık aksında modern klinik ve araştırma olanaklarıyla hizmet verir.",
    riddle: {
      question:
        "Sağlıklı gülüşlerin ve preklinik protez laboratuvarlarının merkezi, Bornova sağlık aksındaki fakülte hangisidir?",
      hint: "Ağız ve diş sağlığı uzmanlarının yetiştiği fakülte.",
      answer: "Diş Hekimliği Fakültesi",
      acceptedKeywords: [
        "dis hekimligi",
        "dis hekimligi fakultesi",
        "diş hekimliği",
        "diş hekimliği fakültesi",
      ],
      choices: [
        "Diş Hekimliği Fakültesi",
        "Edebiyat Fakültesi",
        "İletişim Fakültesi",
        "Fen Fakültesi",
      ],
      points: 50,
    },
    subTasks: [
      {
        id: "dis-geo-1",
        title: "Fakülte önü konum doğrulaması",
        description:
          "Diş Hekimliği Fakültesi ana giriş avlusunda konum doğrulamasını tamamla.",
        verificationType: "geo",
        points: 35,
        meta: { geoRadiusMeters: 120 },
      },
      {
        id: "dis-qr-2",
        title: "Preklinik fuaye QR kodunu okut",
        description:
          "Diş Hekimliği Fakültesi öğrenci panosundaki QR kodu okut.",
        verificationType: "qr",
        points: 45,
        qrCodeHint: "EGE-DISHEKIMLIGI-PANO-12",
      },
      {
        id: "dis-act-3",
        title: "Yıl sonu gülümseme check-in'ini tamamla",
        description:
          "12 aylık Ege Pasaportu büyük finaline bir adım kala ağız-diş sağlığı farkındalık onayını ver.",
        verificationType: "action",
        points: 35,
        meta: {
          actionButtonLabel: "Final Check-in'ini Onayla",
          rulesSummary: [
            "Öğrenciler fakülte polikliniklerinde randevulu muayene hizmetinden yararlanabilir.",
            "Tüm 12 ayı tamamladığında Büyük Ege Efsanesi serisi ve Aralık Özel Hazinesi açılır!",
          ],
        },
      },
    ],
  },
];

export const MONTH_CHAPTERS: MonthChapter[] = [
  {
    month: 1,
    name: "Ocak",
    shortName: "Oca",
    season: "Kış",
    themeTitle: "Kampüse İlk Adım",
    themeDescription:
      "Bornova Kampüsü'ne güçlü bir başlangıç yap: Mühendislik Fakültesi, Ege Store Merkez ve Yabancı Diller Yüksekokulu seni bekliyor.",
    bonusPoints: 150,
    badgeId: "badge-month-1",
    locationIds: [
      "muhendislik-fakultesi",
      "ege-store-merkez",
      "yabanci-diller-yuksekokulu",
    ],
  },
  {
    month: 2,
    name: "Şubat",
    shortName: "Şub",
    season: "Kış",
    themeTitle: "Kampüsün Tadı ve Kültürü",
    themeDescription:
      "Merkez Yemekhane'de günün menüsünü oyla, Edebiyat avlusu ve Devlet Türk Musikisi Konservatuarı'nı keşfet.",
    bonusPoints: 150,
    badgeId: "badge-month-2",
    locationIds: [
      "merkez-yemekhane",
      "edebiyat-fakultesi",
      "devlet-konservatuvari",
    ],
  },
  {
    month: 3,
    name: "Mart",
    shortName: "Mar",
    season: "İlkbahar",
    themeTitle: "Bilgi ve Hareket Ayı",
    themeDescription:
      "Merkez Kütüphane'de bilgiye dal, Büyük Spor Salonu ve Ege Stadyumu'nda tempoyu yükselt! 3 aylık seri bonusuna bir adım kaldı.",
    bonusPoints: 150,
    badgeId: "badge-month-3",
    locationIds: [
      "merkez-kutuphane",
      "buyuk-spor-salonu",
      "ege-universitesi-stadyumu",
    ],
  },
  {
    month: 4,
    name: "Nisan",
    shortName: "Nis",
    season: "İlkbahar",
    themeTitle: "Baharın Su ve Medya Rüzgarı",
    themeDescription:
      "Olimpik Yüzme Havuzu, İletişim Fakültesi ve MÖTBE Kültür Merkezi duraklarında baharın enerjisini yakala.",
    bonusPoints: 150,
    badgeId: "badge-month-4",
    locationIds: [
      "olimpik-yuzme-havuzu",
      "iletisim-fakultesi",
      "motbe-kultur-merkezi",
    ],
  },
  {
    month: 5,
    name: "Mayıs",
    shortName: "May",
    season: "İlkbahar",
    themeTitle: "Bilim ve Bahar Festivali",
    themeDescription:
      "Fen Fakültesi amfilerini, Kampüs Kültür Standı'nı ve Botanik Bahçesi'ni keşfederek bahar puanlarını topla.",
    bonusPoints: 150,
    badgeId: "badge-month-5",
    locationIds: [
      "fen-fakultesi",
      "kultur-kirtasiye-standi",
      "botanik-bahcesi",
    ],
  },
  {
    month: 6,
    name: "Haziran",
    shortName: "Haz",
    season: "Yaz",
    themeTitle: "Sağlık Öncüleri Durağı",
    themeDescription:
      "Ege'nin 1955'ten beri ışıldayan kurucu çınarı Tıp Fakültesi ile Eczacılık Fakültesi'nin şifalı dünyasını ziyaret et.",
    bonusPoints: 150,
    badgeId: "badge-month-6",
    locationIds: ["tip-fakultesi", "eczacilik-fakultesi"],
  },
  {
    month: 7,
    name: "Temmuz",
    shortName: "Tem",
    season: "Yaz",
    themeTitle: "Yaz Okulu ve Serin Sular",
    themeDescription:
      "İzmir yazında Olimpik Havuz Yaz Terası ve Spor Bilimleri Fakültesi atletizm pistinde serinle ve puan kazan.",
    bonusPoints: 150,
    badgeId: "badge-month-7",
    locationIds: ["havuz-yaz-terasi", "spor-bilimleri-fakultesi"],
  },
  {
    month: 8,
    name: "Ağustos",
    shortName: "Ağu",
    season: "Yaz",
    themeTitle: "Sessiz Kampüs Arşivi",
    themeDescription:
      "Sakin Ağustos kampüsünde Dijital Arşiv, Sağlık Bilimleri Şube Kütüphanesi ve Kağıt-Kitap Sanatları Müzesi'ni keşfet.",
    bonusPoints: 150,
    badgeId: "badge-month-8",
    locationIds: [
      "kutuphane-dijital-arsiv",
      "saglik-bilimleri-kutuphanesi",
      "kagit-kitap-muzesi",
    ],
  },
  {
    month: 9,
    name: "Eylül",
    shortName: "Eyl",
    season: "Sonbahar",
    themeTitle: "Yeni Dönem ve Toprağın Bereketi",
    themeDescription:
      "Ziraat Fakültesi seralarından Ege Çiftlik lezzetlerine ve Öğrenci Köyü Meydanı'na uzanan rotayla yeni döneme merhaba de.",
    bonusPoints: 150,
    badgeId: "badge-month-9",
    locationIds: [
      "ziraat-fakultesi",
      "ege-ciftlik-satis-noktasi",
      "ogrenci-koyu",
    ],
  },
  {
    month: 10,
    name: "Ekim",
    shortName: "Eki",
    season: "Sonbahar",
    themeTitle: "Akademi ve Sosyal Yaşam",
    themeDescription:
      "İİBF panellerinden Sosyal Tesisler lezzetlerine ve Tabiat Tarihi Müzesi'ne uzanan Ekim rotasını tamamla.",
    bonusPoints: 150,
    badgeId: "badge-month-10",
    locationIds: [
      "iibf-fakultesi",
      "sosyal-tesis-yemekhane",
      "tabiat-tarihi-muzesi",
    ],
  },
  {
    month: 11,
    name: "Kasım",
    shortName: "Kas",
    season: "Sonbahar",
    themeTitle: "Eğitim ve Şefkat Işığı",
    themeDescription:
      "Kasım ayında Eğitim Fakültesi ve köklü Hemşirelik Fakültesi duraklarını keşfet.",
    bonusPoints: 150,
    badgeId: "badge-month-11",
    locationIds: ["egitim-fakultesi", "hemsirelik-fakultesi"],
  },
  {
    month: 12,
    name: "Aralık",
    shortName: "Ara",
    season: "Kış",
    themeTitle: "Yıl Sonu Büyük Finali",
    themeDescription:
      "50. Yıl Spor Salonu ve Diş Hekimliği Fakültesi final görevleriyle 12 aylık Ege Pasaportunu tamamla!",
    bonusPoints: 150,
    badgeId: "badge-month-12",
    locationIds: ["elli-yil-spor-salonu", "dis-hekimligi-fakultesi"],
  },
];

export const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  {
    id: "lb-1",
    fullName: "Zeynep Karahan",
    faculty: "Tıp Fakültesi",
    points: 2480,
    level: 5,
    completedMonths: 8,
  },
  {
    id: "lb-2",
    fullName: "Kerem Aydın",
    faculty: "Mühendislik Fakültesi",
    points: 2210,
    level: 5,
    completedMonths: 7,
  },
  {
    id: "lb-3",
    fullName: "Elif Naz Yılmaz",
    faculty: "İletişim Fakültesi",
    points: 1890,
    level: 4,
    completedMonths: 6,
  },
  {
    id: "lb-4",
    fullName: "Mertcan Öztürk",
    faculty: "Fen Fakültesi",
    points: 1640,
    level: 4,
    completedMonths: 5,
  },
  {
    id: "lb-5",
    fullName: "Defne Aksoy",
    faculty: "Edebiyat Fakültesi",
    points: 1420,
    level: 4,
    completedMonths: 5,
  },
  {
    id: "lb-6",
    fullName: "Arda Çelik",
    faculty: "İktisadi ve İdari Bilimler Fakültesi",
    points: 1180,
    level: 3,
    completedMonths: 4,
  },
  {
    id: "lb-7",
    fullName: "Selin Şahin",
    faculty: "Ziraat Fakültesi",
    points: 1020,
    level: 3,
    completedMonths: 3,
  },
  {
    id: "lb-8",
    fullName: "Burak Yıldırım",
    faculty: "Spor Bilimleri Fakültesi",
    points: 940,
    level: 3,
    completedMonths: 3,
  },
  {
    id: "lb-9",
    fullName: "İrem Kılıç",
    faculty: "Eğitim Fakültesi",
    points: 810,
    level: 3,
    completedMonths: 3,
  },
  {
    id: "lb-10",
    fullName: "Caner Koç",
    faculty: "Eczacılık Fakültesi",
    points: 630,
    level: 2,
    completedMonths: 2,
  },
  {
    id: "lb-11",
    fullName: "Melis Arslan",
    faculty: "Hemşirelik Fakültesi",
    points: 520,
    level: 2,
    completedMonths: 2,
  },
  {
    id: "lb-12",
    fullName: "Emirhan Doğan",
    faculty: "Diş Hekimliği Fakültesi",
    points: 390,
    level: 2,
    completedMonths: 1,
  },
];

export const BASE_FACULTY_SCORES: BaseFacultyScore[] = [
  { faculty: "Mühendislik Fakültesi", points: 14250, studentCount: 64 },
  { faculty: "Tıp Fakültesi", points: 14680, studentCount: 58 },
  { faculty: "Edebiyat Fakültesi", points: 12940, studentCount: 55 },
  { faculty: "İletişim Fakültesi", points: 12120, studentCount: 47 },
  { faculty: "Fen Fakültesi", points: 11860, studentCount: 49 },
  {
    faculty: "İktisadi ve İdari Bilimler Fakültesi",
    points: 11400,
    studentCount: 51,
  },
  { faculty: "Ziraat Fakültesi", points: 10350, studentCount: 42 },
  { faculty: "Eğitim Fakültesi", points: 9820, studentCount: 44 },
  { faculty: "Spor Bilimleri Fakültesi", points: 9240, studentCount: 36 },
  { faculty: "Eczacılık Fakültesi", points: 8650, studentCount: 33 },
  { faculty: "Hemşirelik Fakültesi", points: 8190, studentCount: 35 },
  { faculty: "Diş Hekimliği Fakültesi", points: 7740, studentCount: 29 },
];

export const CAMPUS_REWARDS: CampusReward[] = [
  {
    id: "reward-ege-store-15",
    title: "Ege Store %15 İndirim Kuponu",
    description:
      "Ege Store Merkez'de tüm sweatshirt, tişört ve kırtasiye ürünlerinde geçerli %15 öğrenci indirimi.",
    category: "Satış Noktaları",
    cost: 250,
    iconName: "ShoppingBag",
    partnerLocation: "Ege Store Merkez",
    terms: "Tek kullanımlıktır, kasa görevlisine kupon kodunu göstermen yeterlidir.",
  },
  {
    id: "reward-yemekhane-lunch",
    title: "Merkez Yemekhane Ücretsiz Öğle Yemeği",
    description:
      "Merkez Yemekhane veya Sosyal Tesisler'de 1 öğün ücretsiz sıcak öğrenci menüsü hakkı.",
    category: "Yemekhane",
    cost: 200,
    iconName: "Utensils",
    partnerLocation: "Merkez Yemekhane",
    terms: "Hafta içi 11:30 - 14:30 saatleri arasında turnike görevlisinde geçerlidir.",
  },
  {
    id: "reward-havuz-ticket",
    title: "Olimpik Havuz Ücretsiz Giriş Bileti",
    description:
      "Olimpik Yüzme Havuzu öğrenci seanslarında geçerli 1 adet ücretsiz giriş bileti.",
    category: "Havuz",
    cost: 300,
    iconName: "Waves",
    partnerLocation: "Olimpik Yüzme Havuzu",
    terms: "Girişte öğrenci kartı ve havuz ekipmanı (bone/terlik) gereklidir.",
  },
  {
    id: "reward-kutuphane-room",
    title: "Kütüphane Grup Çalışma Odası Önceliği",
    description:
      "Vize ve final dönemlerinde Merkez Kütüphane grup çalışma odası için 3 saatlik öncelikli rezervasyon.",
    category: "Kütüphane",
    cost: 180,
    iconName: "BookOpen",
    partnerLocation: "Merkez Kütüphane",
    terms: "Danışma bankosundan kupon kodu ile 48 saat öncesine kadar rezerve edilir.",
  },
  {
    id: "reward-ege-thermos",
    title: "Ege Logolu Kurumsal Termos",
    description:
      "Lacivert-turkuaz Ege Üniversitesi logolu paslanmaz çelik 500 ml kampüs termosu.",
    category: "Satış Noktaları",
    cost: 650,
    iconName: "Coffee",
    partnerLocation: "Ege Store Merkez",
    terms: "Stok durumuna göre Ege Store Merkez teslim noktasından alınır.",
  },
  {
    id: "reward-spor-guest",
    title: "Spor Salonu Misafir & Fitness Kartı",
    description:
      "Büyük Spor Salonu veya 50. Yıl Spor Salonu fitness alanında 1 haftalık ücretsiz erişim kartı.",
    category: "Spor Salonu",
    cost: 350,
    iconName: "Dumbbell",
    partnerLocation: "Büyük Spor Salonu & 50. Yıl",
    terms: "Aktivasyon tarihinden itibaren 7 gün boyunca geçerlidir.",
  },
  {
    id: "reward-ege-ciftlik-paket",
    title: "Ege Çiftlik Doğal Kahvaltı Paketi",
    description:
      "Ege Çiftlik Satış Noktası'ndan taze tava yoğurdu ve doğal reçelden oluşan öğrenci kahvaltı seti.",
    category: "Satış Noktaları",
    cost: 220,
    iconName: "Sprout",
    partnerLocation: "Ege Çiftlik Süt & Tarım Ürünleri Satış Noktası",
    terms: "Günlük taze stoklarla sınırlıdır, hafta içi 09:00 - 16:30 arası teslim alınır.",
  },
  {
    id: "reward-kutuphane-kahve",
    title: "Sınav Haftası Kahve & Okuma İkramı",
    description:
      "Merkez Kütüphane ve Kampüs Sosyal Tesisleri noktalarında geçerli 2 adet sıcak filtre kahve/çay hakkı.",
    category: "Kütüphane",
    cost: 160,
    iconName: "Coffee",
    partnerLocation: "Merkez Kütüphane Fuaye & Sosyal Tesisler",
    terms: "Akademik dönem boyunca tek seferde veya iki ayrı günde kullanılabilir.",
  },
  {
    id: "reward-ege-bez-canta",
    title: "Ege Kampüs Özel Tasarım Bez Çanta",
    description:
      "Bornova Kampüsü illüstrasyonlu, kalın kanvas kumaştan üretilmiş sınırlı seri Ege bez çantası.",
    category: "Satış Noktaları",
    cost: 280,
    iconName: "ShoppingBag",
    partnerLocation: "Ege Store Merkez & Kültür Standı",
    terms: "Öğrenci kimliği ve ödül kupon kodu ile mağaza teslim noktasından alınır.",
  },
  {
    id: "reward-motbe-etkinlik",
    title: "MÖTBE Kültür Merkezi Ön Sıra Davetiyesi",
    description:
      "Prof. Dr. Yusuf Vardar Kültür Merkezi'ndeki seçili tiyatro, konser veya film gösteriminde öncelikli 2 kişilik koltuk hakkı.",
    category: "Kültür & Müze",
    cost: 240,
    iconName: "Landmark",
    partnerLocation: "Prof. Dr. Yusuf Vardar (MÖTBE) Kültür Merkezi",
    terms: "Etkinlik tarihinden en az 24 saat önce kültür merkezi gişesinde onaylatılır.",
  },
  {
    id: "reward-muze-rehberli-tur",
    title: "Ege Müzeleri Özel Rehberli Keşif Turu",
    description:
      "Tabiat Tarihi Müzesi ve Kağıt & Kitap Sanatları Müzesi'nde küratör eşliğinde özel keşif turu ve hatıra kartpostalı.",
    category: "Kültür & Müze",
    cost: 190,
    iconName: "Compass",
    partnerLocation: "Tabiat Tarihi Müzesi & Kağıt Müzesi",
    terms: "Hafta içi 10:00 - 16:00 saatleri arasında müze danışmasında geçerlidir.",
  },
];

export const MONTH_SPECIAL_FINALES: MonthSpecialFinale[] = [
  {
    month: 1,
    title: "Ocak Kış Pusulası Hatırası",
    subtitle: "Kampüse İlk Adım Özel Seri Finali",
    collectibleTitle: "1955 Bornova Pusula Mührü",
    chestTitle: "Ocak Başlangıç Sandığı",
    memoryQuote:
      "Soğuk bir Ocak sabahında Mühendislik avlusundan Ege Store meydanına uzanan ilk adımlar, koca bir yılın hikayesini başlattı.",
    campusPerk: "Ege Store %20 Hoş Geldin İndirim Hakkı",
    perkLocation: "Ege Store Merkez",
    mysteryChestBonusPoints: 120,
    themeColor: "#2D2B6B",
    accentColor: "#0EA5E9",
    iconName: "Compass",
    sealText: "OCAK • İLK ADIM",
  },
  {
    month: 2,
    title: "Şubat Kampüs Sofrası & Sözler",
    subtitle: "Lezzet ve Edebiyat Özel Seri Finali",
    collectibleTitle: "Çınar Avlusu Kültür Kartı",
    chestTitle: "Şubat Hatıra Hazinesi",
    memoryQuote:
      "Merkez Yemekhane'deki sıcak sohbetlerden Edebiyat avlusunun sessiz dizelerine: kampüsün kalbi paylaşılan anılarda atar.",
    campusPerk: "Sosyal Tesisler Özel Tatlı & Çay İkramı",
    perkLocation: "Merkez Yemekhane & Sosyal Tesisler",
    mysteryChestBonusPoints: 130,
    themeColor: "#0EA5E9",
    accentColor: "#F59E0B",
    iconName: "Utensils",
    sealText: "ŞUBAT • KÜLTÜR",
  },
  {
    month: 3,
    title: "Mart Bilgi & Tempo Zirvesi",
    subtitle: "Bahar Enerjisi ve 3 Aylık Seri Kilidi",
    collectibleTitle: "Altın Sayfa & Parke Madalyonu",
    chestTitle: "Mart Bilge Kaşif Sandığı",
    memoryQuote:
      "Kütüphane lambaları altında çözülen bilmeceler, Büyük Spor Salonu'nun coşkusuyla birleştiğinde Bornova baharı erken gelir.",
    campusPerk: "Kütüphane 48 Saat Öncelikli Masa & Salon Kartı",
    perkLocation: "Merkez Kütüphane & Büyük Spor Salonu",
    mysteryChestBonusPoints: 150,
    themeColor: "#2563EB",
    accentColor: "#38BDF8",
    iconName: "BookOpen",
    sealText: "MART • BİLGİ",
  },
  {
    month: 4,
    title: "Nisan Ege Dalga & Yayın Hatırası",
    subtitle: "Olimpik Kulvar & Radyo Ege Özel Finali",
    collectibleTitle: "Turkuaz Dalga & Mikrofon Kartı",
    chestTitle: "Nisan Bahar Rüzgarı Sandığı",
    memoryQuote:
      "Olimpik havuzun mavi kulvarlarından 100.8 Radyo Ege Kampüs frekansına uzanan bahar rüzgarı artık senin mühründe.",
    campusPerk: "Olimpik Havuz Ekstra Misafir Seans Hakkı",
    perkLocation: "Olimpik Yüzme Havuzu & İletişim",
    mysteryChestBonusPoints: 140,
    themeColor: "#06B6D4",
    accentColor: "#2D2B6B",
    iconName: "Waves",
    sealText: "NİSAN • DALGA",
  },
  {
    month: 5,
    title: "Mayıs Bilim & Bahar Şenliği",
    subtitle: "Keşif ve Kültür Özel Seri Finali",
    collectibleTitle: "Gözlemevi & Kırtasiye Mührü",
    chestTitle: "Mayıs Şenlik Hazinesi",
    memoryQuote:
      "Fen Fakültesi amfilerinde parlayan merak, bahar çimlerinde dostlukla buluştu; Mayıs ayı kampüs defterine altın harflerle yazıldı.",
    campusPerk: "Kampüs Kültür Standı Özel Defter Seti",
    perkLocation: "Kampüs Kültür & Kırtasiye Standı",
    mysteryChestBonusPoints: 150,
    themeColor: "#10B981",
    accentColor: "#0EA5E9",
    iconName: "FlaskConical",
    sealText: "MAYIS • BİLİM",
  },
  {
    month: 6,
    title: "Haziran Yarıyıl Şifa Tacı",
    subtitle: "6. Ay Özel Sağlık Yerleşkesi Finali",
    collectibleTitle: "1955 Kurucu Çınar Koleksiyon Kartı",
    chestTitle: "Haziran Yarıyıl Büyük Sandığı",
    memoryQuote:
      "Tıp ve Eczacılık koridorlarında 70 yıllık bilim ve şifa mirasını adımlayarak yılın ilk yarısını gururla tamamladın.",
    campusPerk: "Özel Yarıyıl Şeref Sertifikası & Kampüs Kahve Seti",
    perkLocation: "Sağlık Yerleşkesi & Ege Store",
    mysteryChestBonusPoints: 220,
    themeColor: "#EF4444",
    accentColor: "#F59E0B",
    iconName: "HeartPulse",
    sealText: "HAZİRAN • YARIYIL",
  },
  {
    month: 7,
    title: "Temmuz Güneş & Pist Hatırası",
    subtitle: "Yaz Kampüsü Özel Seri Finali",
    collectibleTitle: "Bornova Güneş Saati Madalyonu",
    chestTitle: "Temmuz Yaz Serinliği Sandığı",
    memoryQuote:
      "Temmuz güneşi altında atletizm pistinde atılan adımlar ve havuz terasının serinliğiyle yaz kampüsünün tadını çıkardın.",
    campusPerk: "Yaz Terası Soğuk İçecek & Havuz Seans Bonusu",
    perkLocation: "Olimpik Havuz Yaz Terası",
    mysteryChestBonusPoints: 140,
    themeColor: "#F59E0B",
    accentColor: "#06B6D4",
    iconName: "Sun",
    sealText: "TEMMUZ • GÜNEŞ",
  },
  {
    month: 8,
    title: "Ağustos Sessiz Arşiv Mührü",
    subtitle: "Bilgi Koruyucusu Özel Seri Finali",
    collectibleTitle: "Nadir Eserler & Tez Arşivi Kartı",
    chestTitle: "Ağustos Bilgelik Sandığı",
    memoryQuote:
      "Ağustos sükunetinde arşiv rafları ve sağlık kütüphanesi sayfaları arasında kampüsün en derin hafızasına dokundun.",
    campusPerk: "Dijital Arşiv Özel Araştırmacı Rozeti & Kahve",
    perkLocation: "Merkez Kütüphane Dijital Arşiv",
    mysteryChestBonusPoints: 150,
    themeColor: "#6366F1",
    accentColor: "#38BDF8",
    iconName: "Library",
    sealText: "AĞUSTOS • ARŞİV",
  },
  {
    month: 9,
    title: "Eylül Hasat & Bereket Kartı",
    subtitle: "Yeni Akademik Yıl Özel Seri Finali",
    collectibleTitle: "Bornova Zeytin Dalı & Çiftlik Mührü",
    chestTitle: "Eylül Bereket Hazinesi",
    memoryQuote:
      "Ziraat seralarının taze kokusu ve Ege Çiftlik lezzetleriyle yeni akademik döneme doğayla iç içe güçlü bir başlangıç yaptın.",
    campusPerk: "Ege Çiftlik Taze Ürün Kuponu",
    perkLocation: "Ege Çiftlik Satış Noktası",
    mysteryChestBonusPoints: 160,
    themeColor: "#16A34A",
    accentColor: "#F59E0B",
    iconName: "Sprout",
    sealText: "EYLÜL • BEREKET",
  },
  {
    month: 10,
    title: "Ekim Çamlık & Akademi Hatırası",
    subtitle: "Sonbahar Sosyal Kampüs Özel Finali",
    collectibleTitle: "Sonbahar Çam Ağacı Amblemi",
    chestTitle: "Ekim Sonbahar Sandığı",
    memoryQuote:
      "İİBF panellerinde geleceği tartışıp çam ağaçları altında akşam çayını yudumladığın Ekim ayı unutulmaz bir iz bıraktı.",
    campusPerk: "Sosyal Tesisler Akşam Yemeği Menü İndirimi",
    perkLocation: "Kampüs Sosyal Tesisleri",
    mysteryChestBonusPoints: 160,
    themeColor: "#8B5CF6",
    accentColor: "#EC4899",
    iconName: "Landmark",
    sealText: "EKİM • AKADEMİ",
  },
  {
    month: 11,
    title: "Kasım Işık & Şefkat Mührü",
    subtitle: "Eğitim ve İnsan Bilimleri Özel Finali",
    collectibleTitle: "24 Kasım Işık Meşalesi Kartı",
    chestTitle: "Kasım Vefa Hazinesi",
    memoryQuote:
      "Eğitim Fakültesi sergilerinin ışığı ve Hemşirelik Fakültesi'nin köklü şefkat geleneğiyle Kasım ayını anlamla tamamladın.",
    campusPerk: "Ege Üniversitesi Yayınevi Özel Kitap İndirimi",
    perkLocation: "Eğitim Fakültesi & Kültür Standı",
    mysteryChestBonusPoints: 180,
    themeColor: "#EC4899",
    accentColor: "#8B5CF6",
    iconName: "GraduationCap",
    sealText: "KASIM • VEFA",
  },
  {
    month: 12,
    title: "Aralık Büyük Ege Efsanesi Finali",
    subtitle: "12 Aylık Bornova Kampüsü Altın Taç",
    collectibleTitle: "Ege Üniversitesi Altın Pasaport Mührü",
    chestTitle: "Büyük Yıl Sonu Efsane Sandığı",
    memoryQuote:
      "On iki ay, dört mevsim, on iki fakülte ve sayısız anı: Bornova Kampüsü'nün her köşesinde artık senin izin var, Efsane Egeli!",
    campusPerk: "VIP Efsane Egeli Koleksiyon Termosu & Şeref Belgesi",
    perkLocation: "Ege Store Merkez & 50. Yıl Spor Salonu",
    mysteryChestBonusPoints: 300,
    themeColor: "#D97706",
    accentColor: "#2D2B6B",
    iconName: "Trophy",
    sealText: "ARALIK • EFSANE",
  },
];

export function getMonthlyFinaleByMonth(month: MonthNumber): MonthSpecialFinale {
  const found = MONTH_SPECIAL_FINALES.find((item) => item.month === month);
  return found ?? MONTH_SPECIAL_FINALES[0];
}

export function getLocationsByMonth(month: MonthNumber): CampusLocation[] {
  return CAMPUS_LOCATIONS.filter((loc) => loc.month === month);
}

export function getLocationById(locationId: string): CampusLocation | undefined {
  return CAMPUS_LOCATIONS.find((loc) => loc.id === locationId);
}

export function getMonthChapter(month: MonthNumber): MonthChapter {
  const chapter = MONTH_CHAPTERS.find((c) => c.month === month);
  if (!chapter) {
    return MONTH_CHAPTERS[0];
  }
  return chapter;
}

export function getBadgeById(badgeId: string): BadgeDefinition | undefined {
  return ALL_BADGES.find((b) => b.id === badgeId);
}
