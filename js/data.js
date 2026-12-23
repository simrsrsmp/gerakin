// ================= DATA MAKANAN INDONESIA =================
const indonesianFoods = [
    { name: "Nasi Putih (1 centong / 100g)", cal: 130, pro: 2.7, carb: 28, fat: 0.3 },
    { name: "Dada Ayam Bakar/Rebus (100g)", cal: 165, pro: 31, carb: 0, fat: 3.6 },
    { name: "Telur Rebus (1 butir)", cal: 78, pro: 6.3, carb: 0.6, fat: 5.3 },
    { name: "Tempe Goreng / Bacem (2 potong)", cal: 160, pro: 9, carb: 10, fat: 9 },
    { name: "Tahu Rebus / Kukus (2 potong)", cal: 80, pro: 8, carb: 2, fat: 4.5 },
    { name: "Nasi Goreng Kampung (1 porsi)", cal: 450, pro: 14, carb: 58, fat: 18 },
    { name: "Mie Instan Goreng (1 bungkus)", cal: 380, pro: 8, carb: 54, fat: 14 },
    { name: "Pisang Ambon (1 buah sedang)", cal: 105, pro: 1.3, carb: 27, fat: 0.4 },
    { name: "Susu Whey Protein (1 scoop)", cal: 120, pro: 24, carb: 3, fat: 1.5 },
    { name: "Oatmeal Masak (1 mangkuk)", cal: 150, pro: 5, carb: 27, fat: 3 },
    { name: "Ikan Kembung Bakar (1 ekor)", cal: 170, pro: 22, carb: 0, fat: 9 },
    { name: "Gado-Gado (1 porsi)", cal: 320, pro: 12, carb: 35, fat: 15 },
    { name: "Kopi Susu Gula Aren (1 cup)", cal: 180, pro: 3, carb: 24, fat: 8 }
];

// ================= DATA GERAKAN GYM =================
const exercisesData = [
    {
        id: 1, name: "Push Up", group: "Dada", level: "Pemula",
        equipmentCat: "Bodyweight", equipment: "Tanpa Alat (Matras Opsional)",
        setup: "Cari area lantai yang rata dan tidak licin. Gunakan matras jika telapak tangan terasa kurang nyaman.",
        target: "Dada (Pectoralis), Bahu Depan, Trisep, Core",
        steps: [
            "Posisikan telapak tangan sedikit lebih lebar dari bahu di lantai.",
            "Luruskan badan dari kepala sampai tumit (jangan sampai pinggul turun atau naik berlebihan).",
            "Turunkan dada perlahan hingga hampir menyentuh lantai dengan siku sedikit menekuk ke arah dalam (sekitar 45 derajat).",
            "Dorong tubuh kembali ke posisi awal secara terkontrol."
        ],
        breathing: "Tarik napas saat menurunkan badan, buang napas kuat saat mendorong ke atas.",
        mistakes: "Siku terlalu terbuka melebar (90 derajat) yang bisa bikin bahu cedera, serta punggung melengkung."
    },
    {
        id: 2, name: "Barbell Bench Press", group: "Dada", level: "Menengah",
        equipmentCat: "Barbell", equipment: "Flat Bench + Barbell",
        setup: "Atur posisi rak barbel sejajar dengan lengan yang sedikit menekuk saat berbaring. Pastikan pengunci beban (collar) terpasang rapat.",
        target: "Dada Tengah (Pectoralis Major), Trisep, Bahu Depan",
        steps: [
            "Berbaring di bangku datar, mata tepat di bawah barbel, telapak kaki menapak kuat di lantai.",
            "Tarik bahu ke belakang dan sedikit ke bawah (retract scapula) untuk melindungi bahu.",
            "Genggam barbel sedikit lebih lebar dari bahu, angkat dari rak.",
            "Turunkan barbel perlahan ke area tengah dada, lalu dorong kembali ke atas."
        ],
        breathing: "Tarik napas sebelum dan saat menurunkan barbel, buang napas saat mendorong ke atas.",
        mistakes: "Memantulkan barbel di dada dan mengangkat pinggul dari bangku saat mendorong beban berat."
    },
    {
        id: 3, name: "Incline Dumbbell Press", group: "Dada", level: "Pemula - Menengah",
        equipmentCat: "Dumbbell", equipment: "Incline Bench + Dumbbell",
        setup: "Atur sandaran bangku pada sudut kemiringan 30–45 derajat. Jangan terlalu tegak agar tidak berubah menjadi latihan bahu.",
        target: "Dada Atas (Clavicular Head), Bahu Depan, Trisep",
        steps: [
            "Duduk dengan dumbbell di paha, lalu dorong ke atas sambil merebahkan punggung.",
            "Turunkan dumbbell perlahan ke samping dada atas hingga terasa regangan yang nyaman.",
            "Dorong kembali ke atas hingga lengan hampir lurus tanpa membenturkan dumbbell."
        ],
        breathing: "Tarik napas saat dumbbell turun, buang napas saat mendorong ke atas.",
        mistakes: "Sudut bangku terlalu tegak sehingga fokus pindah ke otot bahu, bukan dada atas."
    },
    {
        id: 4, name: "Lat Pulldown", group: "Punggung", level: "Pemula",
        equipmentCat: "Mesin/Cable", equipment: "Lat Pulldown Machine",
        setup: "Atur tinggi bantalan paha agar menekan paha dengan pas sehingga tubuh tidak ikut terangkat saat menarik beban.",
        target: "Sayap Punggung (Latissimus Dorsi), Biseps",
        steps: [
            "Pegang bar sedikit lebih lebar dari bahu dengan telapak tangan menghadap ke depan.",
            "Tarik bar ke arah dada atas sambil sedikit membusungkan dada dan menarik siku ke bawah.",
            "Kembalikan bar ke atas secara perlahan dan terkontrol."
        ],
        breathing: "Buang napas saat menarik bar ke dada, tarik napas saat kembali ke atas.",
        mistakes: "Mengayunkan badan terlalu jauh ke belakang pakai momentum pinggang."
    },
    {
        id: 5, name: "Seated Cable Row", group: "Punggung", level: "Pemula",
        equipmentCat: "Mesin/Cable", equipment: "Cable Row Machine + V-Bar",
        setup: "Pasang handle V-Bar/Close Grip pada kabel. Sesuaikan pijakan kaki agar lutut bisa sedikit menekuk nyaman.",
        target: "Punggung Tengah (Rhomboids), Lats, Biseps",
        steps: [
            "Duduk tegak, lutut sedikit menekuk, pegang handle kabel.",
            "Tarik handle ke arah perut bagian bawah sambil merapatkan tulang belikat.",
            "Tahan kontraksi selama 1 detik di posisi belakang.",
            "Luruskan lengan kembali secara perlahan tanpa membungkukkan punggung."
        ],
        breathing: "Buang napas saat menarik ke perut, tarik napas saat melepas kembali.",
        mistakes: "Membungkukkan punggung bawah dan menarik hanya pakai lengan tanpa merasakan punggung."
    },
    {
        id: 6, name: "Deadlift", group: "Punggung", level: "Lanjutan",
        equipmentCat: "Barbell", equipment: "Barbell + Plate Beban",
        setup: "Letakkan barbel di lantai datar atau matras karet. Gunakan pengunci beban di kedua sisi.",
        target: "Punggung Bawah, Bokong (Glutes), Hamstring, Core",
        steps: [
            "Berdiri dengan kaki selebar pinggul, bagian tengah kaki berada tepat di bawah barbel.",
            "Tekuk pinggul dan lutut, genggam barbel dengan punggung tetap lurus/netral.",
            "Kencangkan perut (brace), lalu dorong lantai dengan kaki untuk mengangkat barbel rapat ke tubuh.",
            "Berdiri tegak tanpa melengkungkan pinggang ke belakang, lalu turunkan kembali secara terkontrol."
        ],
        breathing: "Tarik napas dalam dan tahan di perut sebelum mengangkat, buang napas di atas atau saat turun.",
        mistakes: "Punggung melengkung (rounding) saat mengangkat—sangat berisiko cedera pinggang."
    },
    {
        id: 7, name: "Bodyweight / Barbell Squat", group: "Kaki", level: "Pemula",
        equipmentCat: "Barbell", equipment: "Squat Rack + Barbell",
        setup: "Atur tinggi J-hook pada rack sedikit di bawah bahu. Pastikan safety pin terpasang setinggi paha bawah.",
        target: "Paha Depan (Quadriceps), Bokong (Glutes), Core",
        steps: [
            "Berdiri dengan kaki selebar bahu, jari kaki sedikit mengarah ke luar.",
            "Jaga dada tetap tegak, dorong pinggul ke belakang seolah mau duduk di kursi.",
            "Turun hingga paha sejajar lantai (atau sesuai fleksibilitasmu).",
            "Dorong kembali ke atas melalui tumit dan tengah telapak kaki."
        ],
        breathing: "Tarik napas saat turun, buang napas saat berdiri kembali.",
        mistakes: "Lutut masuk ke arah dalam (knee valgus) dan tumit terangkat dari lantai."
    },
    {
        id: 8, name: "Lunges", group: "Kaki", level: "Pemula",
        equipmentCat: "Bodyweight", equipment: "Tanpa Alat (Bisa tambah Dumbbell)",
        setup: "Pastikan ruang gerak cukup lega untuk melangkah ke depan dan ke belakang tanpa terganggu alat lain.",
        target: "Paha Depan, Bokong, Keseimbangan",
        steps: [
            "Berdiri tegak, langkahkan satu kaki ke depan.",
            "Turunkan badan hingga kedua lutut membentuk sudut sekitar 90 derajat.",
            "Pastikan lutut belakang hampir menyentuh lantai dan badan tetap tegak.",
            "Dorong dengan kaki depan untuk kembali ke posisi awal, lalu ganti kaki."
        ],
        breathing: "Tarik napas saat menurunkan badan, buang napas saat mendorong naik.",
        mistakes: "Langkah terlalu pendek sehingga lutut depan terdorong terlalu jauh ke depan."
    },
    {
        id: 9, name: "Leg Press", group: "Kaki", level: "Pemula",
        equipmentCat: "Mesin/Cable", equipment: "Leg Press Machine",
        setup: "Atur sudut sandaran agar punggung menempel rata. Pasang beban seimbang di kiri dan kanan, lalu ketahui posisi tuas pengunci.",
        target: "Paha Depan (Quads), Bokong",
        steps: [
            "Duduk di mesin dengan punggung dan kepala menempel penuh pada sandaran.",
            "Letakkan kaki selebar bahu di tengah platform.",
            "Lepas pengunci, turunkan platform perlahan hingga lutut menekuk sekitar 90 derajat.",
            "Dorong platform kembali tanpa mengunci lutut sampai lurus kaku."
        ],
        breathing: "Tarik napas saat beban turun, buang napas saat mendorong.",
        mistakes: "Mengunci lutut lurus penuh di atas dan membiarkan pinggul terangkat dari sandaran."
    },
    {
        id: 10, name: "Dumbbell Shoulder Press", group: "Bahu", level: "Pemula",
        equipmentCat: "Dumbbell", equipment: "Adjustable Bench + Dumbbell",
        setup: "Atur sandaran bangku hampir tegak (sekitar 80–85 derajat) untuk menopang punggung dengan stabil.",
        target: "Bahu Depan & Samping (Deltoids), Trisep",
        steps: [
            "Duduk tegak di bangku dengan sandaran, pegang dumbbell sejajar telinga.",
            "Pastikan siku sedikit berada di depan garis bahu.",
            "Dorong dumbbell lurus ke atas sampai lengan hampir lurus.",
            "Turunkan perlahan kembali ke posisi semula."
        ],
        breathing: "Buang napas saat mendorong ke atas, tarik napas saat turun.",
        mistakes: "Punggung bawah terlalu melengkung ke depan saat mendorong beban berat."
    },
    {
        id: 11, name: "Lateral Raise", group: "Bahu", level: "Pemula",
        equipmentCat: "Dumbbell", equipment: "Sepasang Dumbbell Ringan",
        setup: "Pilih dumbbell dengan beban ringan terlebih dahulu (misal 2–5 kg) agar fokus penuh ke bahu samping.",
        target: "Bahu Samping (Lateral Deltoid)",
        steps: [
            "Berdiri tegak dengan dumbbell ringan di samping paha.",
            "Tekuk siku sedikit, lalu angkat kedua lengan ke samping hingga sejajar bahu.",
            "Tahan sejenak di atas, lalu turunkan perlahan dan terkontrol."
        ],
        breathing: "Buang napas saat mengangkat, tarik napas saat menurunkan.",
        mistakes: "Mengayunkan badan dan mengangkat beban terlalu berat dengan bahu ikut terangkat ke telinga."
    },
    {
        id: 12, name: "Dumbbell Bicep Curl", group: "Lengan", level: "Pemula",
        equipmentCat: "Dumbbell", equipment: "Sepasang Dumbbell",
        setup: "Cukup berdiri tegak di depan cermin agar mudah mengontrol posisi siku agar tidak bergeser.",
        target: "Lengan Depan (Biceps)",
        steps: [
            "Berdiri tegak, pegang dumbbell di samping badan dengan telapak tangan menghadap depan.",
            "Kunci siku tetap diam menempel di dekat rusuk.",
            "Angkat dumbbell ke arah bahu, rasakan kontraksi otot biseps.",
            "Turunkan perlahan kembali ke posisi awal."
        ],
        breathing: "Buang napas saat mengangkat dumbbell, tarik napas saat turun.",
        mistakes: "Mengayunkan punggung/pinggul untuk membantu mengangkat beban."
    },
    {
        id: 13, name: "Tricep Rope Pushdown", group: "Lengan", level: "Pemula",
        equipmentCat: "Mesin/Cable", equipment: "Cable Machine + Rope Attachment",
        setup: "Atur katrol kabel di posisi paling atas. Pasang tali (rope) pada pengait carabiner.",
        target: "Lengan Belakang (Triceps)",
        steps: [
            "Berdiri menghadap mesin kabel, pegang tali (rope) dengan siku menempel di samping badan.",
            "Dorong tali ke bawah hingga lengan lurus dan sedikit pisahkan ujung tali di bawah.",
            "Kembalikan ke atas secara perlahan sampai lengan membentuk sudut sekitar 90 derajat."
        ],
        breathing: "Buang napas saat menekan ke bawah, tarik napas saat naik.",
        mistakes: "Siku ikut bergerak maju-mundur sehingga fokus tidak maksimal di trisep."
    },
    {
        id: 14, name: "Plank", group: "Perut", level: "Pemula",
        equipmentCat: "Bodyweight", equipment: "Matras Yoga / Lantai",
        setup: "Gelar matras di area yang tenang agar siku tidak sakit saat menahan beban tubuh.",
        target: "Otot Perut Dalam (Core), Punggung Bawah",
        steps: [
            "Posisikan lengan bawah (forearm) di lantai dengan siku tepat di bawah bahu.",
            "Luruskan kaki ke belakang bertumpu pada ujung jari kaki.",
            "Kencangkan otot perut dan bokong, jaga badan tetap lurus seperti papan.",
            "Tahan posisi selama 30–60 detik."
        ],
        breathing: "Bernapaslah dengan teratur dan pendek, jangan menahan napas.",
        mistakes: "Pinggul melorot ke bawah (bikin sakit pinggang) atau naik terlalu tinggi seperti gunung."
    }
];

// ================= DATA METODE DIET =================
const dietMethods = [
    {
        id: "defisit",
        name: "Calorie Deficit Fleksibel",
        tag: "Paling Ramah Pemula",
        desc: "Makan makanan yang kamu suka (termasuk nasi!) selama total kalori harianmu masih di bawah TDEE.",
        pros: "Nggak bikin stres, gampang dijalanin jangka panjang, cocok sama masakan Indonesia.",
        schedule: "08.00 Sarapan (Telur + roti/nasi dikit) • 13.00 Makan siang (Nasi + ayam + sayur) • 16.00 Camilan (Buah/yogurt) • 19.00 Makan malam ringan.",
        meals: [
            {
                time: "Sarapan", icon: "🍳", name: "2 Telur Rebus + 1 Roti Gandum", cal: 240, pro: 16, carb: 20, fat: 11,
                veggieDetail: "Opsional: 3–4 iris timun & tomat segar",
                cookSteps: "1. Didihkan air di panci kecil, masukkan 2 butir telur, rebus 8–10 menit hingga matang.\n2. Angkat, rendam air dingin sebentar, lalu kupas.\n3. Sajikan bersama 1 lembar roti gandum."
            },
            {
                time: "Makan Siang", icon: "🍚", name: "Nasi Putih + Ayam Bakar + Sayur Bening (Bayam & Wortel)", cal: 380, pro: 35, carb: 42, fat: 6,
                veggieDetail: "1 mangkuk bayam segar & ½ buah wortel iris",
                cookSteps: "1. Marinasi dada ayam dengan kecap manis sedikit, bawang putih halus, dan garam, lalu panggang di teflon.\n2. Rebus air dengan bawang putih & bawang merah iris, masukkan wortel 3 menit, lalu bayam 1–2 menit."
            },
            {
                time: "Camilan", icon: "🍌", name: "Pisang Ambon + Teh Tawar Hangat", cal: 105, pro: 1.3, carb: 27, fat: 0.4,
                veggieDetail: "Tidak ada sayur (fokus buah & hidrasi)",
                cookSteps: "1. Seduh teh tawar hangat.\n2. Sajikan bersama 1 buah pisang ambon matang."
            },
            {
                time: "Makan Malam", icon: "🍲", name: "Soto Ayam Bening + Tahu + Kol & Tauge", cal: 290, pro: 22, carb: 25, fat: 9,
                veggieDetail: "Segenggam kol iris tipis, tauge, & daun bawang",
                cookSteps: "1. Rebus dada ayam dengan kunyit bubuk, jahe, serai, dan bawang putih hingga matang, lalu suwir.\n2. Masukkan tahu potong dadu ke kuah, sajikan bersama kol & tauge."
            }
        ]
    },
    {
        id: "if",
        name: "Intermittent Fasting 16:8",
        tag: "Atur Jam Makan",
        desc: "Puasa 16 jam (boleh air putih, teh/kopi tawar) dan punya jendela makan 8 jam per hari.",
        pros: "Nggak ribet mikirin sarapan, efektif menekan nafsu makan berlebih dan ngemil malam.",
        schedule: "12.00 Makan pertama (Nasi + lauk tinggi protein + sayur) • 16.00 Camilan sehat • 19.30 Makan terakhir sebelum puasa lagi.",
        meals: [
            {
                time: "12.00 Makan 1", icon: "🍗", name: "Nasi Merah + Dada Ayam + Tumis Brokoli & Wortel", cal: 410, pro: 36, carb: 45, fat: 7,
                veggieDetail: "100g brokoli potong kecil & ½ buah wortel iris",
                cookSteps: "1. Panggang dada ayam berbumbu di teflon.\n2. Tumis bawang putih, masukkan brokoli & wortel + sedikit air."
            },
            {
                time: "16.00 Camilan", icon: "🥚", name: "2 Telur Rebus + 1 Apel", cal: 230, pro: 13, carb: 24, fat: 10,
                veggieDetail: "Tidak ada sayur (fokus protein & serat buah)",
                cookSteps: "1. Rebus 2 butir telur 8–10 menit.\n2. Cuci bersih 1 buah apel siap santap."
            },
            {
                time: "19.30 Makan 2", icon: "🐟", name: "Ikan Kembung Bakar + Lalapan (Timun & Kemangi) + Tempe", cal: 350, pro: 31, carb: 15, fat: 18,
                veggieDetail: "½ buah timun iris, daun kemangi, & kol segar",
                cookSteps: "1. Panggang ikan kembung dan tempe di teflon.\n2. Sajikan bersama lalapan segar."
            }
        ]
    },
    {
        id: "highprotein",
        name: "High Protein Diet",
        tag: "Fokus Bentuk Otot",
        desc: "Mengutamakan asupan protein tinggi di setiap kali makan untuk menjaga otot tetap padat saat diet.",
        pros: "Bikin kenyang jauh lebih lama, metabolisme terjaga, hasil badan lebih kencang.",
        schedule: "Tiap makan utama wajib ada sumber protein (dada ayam, telur, ikan, tempe/tahu, atau whey protein) + karbo secukupnya.",
        meals: [
            {
                time: "Sarapan", icon: "🥣", name: "Oatmeal + 1 Scoop Whey Protein", cal: 270, pro: 29, carb: 30, fat: 4.5,
                veggieDetail: "Tidak ada sayur (bisa tambah potongan pisang/beri)",
                cookSteps: "1. Masak oatmeal dengan air panas 2–3 menit.\n2. Aduk rata 1 scoop whey protein."
            },
            {
                time: "Makan Siang", icon: "🍗", name: "Dada Ayam Bakar 150g + Nasi Putih + Tumis Buncis & Wortel", cal: 420, pro: 49, carb: 36, fat: 6,
                veggieDetail: "Segenggam buncis potong & ½ buah wortel iris",
                cookSteps: "1. Panggang dada ayam berbumbu di teflon.\n2. Tumis buncis & wortel 3 menit."
            }
        ]
    },
    {
        id: "lowcarb",
        name: "Low Carb Ramah Pemula",
        tag: "Turun BB Lebih Cepat",
        desc: "Mengurangi porsi nasi, mie, tepung, dan minuman manis, lalu diganti dengan lebih banyak sayur dan lauk protein.",
        pros: "Kadar gula darah lebih stabil, cocok buat yang gampang ngantuk habis makan nasi banyak.",
        schedule: "Pagi: Telur dadar sayur • Siang: Ayam bakar + lalapan + tahu/tempe • Malam: Ikan/sup sayur hangat.",
        meals: [
            {
                time: "Sarapan", icon: "🍳", name: "Telur Dadar Sayur (2 butir) + Kopi Hitam", cal: 210, pro: 14, carb: 5, fat: 15,
                veggieDetail: "Daun bayam/kol iris tipis & tomat cincang",
                cookSteps: "1. Kocok 2 butir telur dengan sayur iris.\n2. Masak di teflon anti lengket dengan sedikit minyak."
            },
            {
                time: "Makan Siang", icon: "🥗", name: "Ayam Bakar + Lalapan (Selada & Timun) + Tahu/Tempe", cal: 340, pro: 38, carb: 12, fat: 14,
                veggieDetail: "3–4 lembar daun selada, ½ timun, & kemangi",
                cookSteps: "1. Panggang dada ayam dan tahu/tempe di teflon.\n2. Sajikan bersama lalapan segar."
            }
        ]
    }
];
