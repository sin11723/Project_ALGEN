# Panduan Menjalankan CEGA Scheduler

## 1. CARA MENJALANKAN WEBSITE

### Prerequisites
- Node.js 18+ sudah terinstall
- npm atau yarn

### Langkah-Langkah

#### Step 1: Clone atau Download Project
\`\`\`bash
# Jika pakai git
git clone <repository-url>
cd cega-scheduler

# Atau download ZIP dan extract
\`\`\`

#### Step 2: Install Dependencies
\`\`\`bash
npm install
\`\`\`

#### Step 3: Jalankan Development Server
\`\`\`bash
npm run dev
\`\`\`

#### Step 4: Buka di Browser
\`\`\`
http://localhost:3000
\`\`\`

#### Step 5: Mulai Simulasi
- Pilih population size (6, 10, atau 20)
- Klik "Start Simulation"
- Gunakan kontrol panel untuk step-by-step atau auto-run

---

## 2. CARA MENGINPUT DATA MANUAL

Di halaman setup setelah menjalankan website, Anda sekarang punya 3 pilihan:

### Option 1: Preset Data (Default)
- Data dari jurnal: 4 Jobs × 3 Machines
- Siap pakai tanpa perlu setup

### Option 2: Input Manual
- Tombol "Manual Input" 
- Form untuk:
  - Jumlah Jobs
  - Jumlah Machines
  - Processing time untuk setiap job di setiap machine
  - Input one-by-one atau copy-paste format

**Format Input Manual:**
\`\`\`
Job 1: 18.97, 25.03, 24.96
Job 2: 20.22, 27.45, 18.52
Job 3: 25.0, 19.5, 22.08
Job 4: 22.5, 23.75, 20.0
\`\`\`

### Option 3: Import dari File
- Upload CSV file
- Format CSV harus:
  \`\`\`
  job,machine1,machine2,machine3
  J1,18.97,25.03,24.96
  J2,20.22,27.45,18.52
  J3,25.0,19.5,22.08
  J4,22.5,23.75,20.0
  \`\`\`

---

## 3. MENGGUNAKAN DATASET DARI KAGGLE

### Recommended Kaggle Datasets untuk Flow Shop Scheduling:

1. **Taillard Benchmark Instances**
   - Kaggle: "Taillard Flow Shop Instances"
   - Format: Standard, mudah diparsing
   - 120 test instances dengan berbagai ukuran

2. **Job Shop Scheduling Dataset**
   - Bisa juga digunakan untuk flow shop
   - CSV format dengan processing times

3. **Manufacturing Scheduling Data**
   - Real-world data dari pabrik
   - Format CSV yang kompatibel

### Cara Menggunakan Data Kaggle:

1. Download dataset dari Kaggle (format CSV)
2. Buka website CEGA Scheduler
3. Pilih "Import from File"
4. Upload file CSV
5. System akan auto-parse dan validasi
6. Klik "Start Simulation"

---

## 4. FORMAT DATA YANG DIDUKUNG

### Format CSV
\`\`\`
job_id,machine_1,machine_2,machine_3,machine_4,...
J001,10,20,15,25
J002,15,10,20,18
\`\`\`

### Format JSON
\`\`\`json
{
  "jobs": [
    {"id": "J1", "processingTimes": [18.97, 25.03, 24.96]},
    {"id": "J2", "processingTimes": [20.22, 27.45, 18.52]}
  ],
  "machines": [
    {"id": "M1"},
    {"id": "M2"},
    {"id": "M3"}
  ]
}
\`\`\`

---

## 5. TROUBLESHOOTING

**Error: Port 3000 sudah terpakai**
\`\`\`bash
npm run dev -- -p 3001
\`\`\`

**Error: Dependencies tidak ter-install**
\`\`\`bash
rm -rf node_modules package-lock.json
npm install
\`\`\`

**Dataset tidak ter-parse dengan benar**
- Pastikan format CSV sesuai
- Tidak ada header kosong
- Separator gunakan koma, bukan semicolon

---

## 6. COMMAND YANG TERSEDIA

\`\`\`bash
# Development
npm run dev              # Jalankan dev server

# Production
npm run build           # Build untuk production
npm run start           # Jalankan production build

# Testing & Linting
npm run lint            # Check code quality
\`\`\`

---

## 7. FITUR YANG TERSEDIA

- [x] Load preset data dari jurnal
- [x] Input manual data
- [x] Import dari CSV
- [x] Visualisasi populasi
- [x] Gantt Chart untuk makespan
- [x] Visualisasi seleksi, crossover, mutasi
- [x] Dashboard konvergensi
- [x] Export hasil simulasi
- [x] Step-by-step execution

---

## 8. TIPS & BEST PRACTICES

1. **Ukuran data**
   - Optimal: 4-10 jobs, 3-5 machines
   - Maksimal: 20 jobs, 10 machines (processing time lebih lama)

2. **Population size**
   - Kecil (6): Cepat tapi kurang eksplorasi
   - Medium (10): Balance antara speed & quality
   - Besar (20): Lebih baik tapi lebih lambat

3. **Processing times**
   - Gunakan nilai realistis (tidak terlalu besar/kecil)
   - Hindari 0 atau nilai negatif

4. **Export hasil**
   - Hasil bisa di-download sebagai JSON
   - Optimal sequence & makespan tersimpan

---

Untuk pertanyaan lebih lanjut, lihat bagian "How to Input Data" di UI aplikasi.
\`\`\`

Sempurna! Saya telah membuat panduan lengkap. Sekarang saya akan membuat fitur interaktif untuk input data manual dan import CSV:
