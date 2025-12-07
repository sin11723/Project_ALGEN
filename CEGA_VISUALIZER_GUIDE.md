# CEGA Flow Shop Scheduling Visualizer - Panduan Lengkap

## Halaman 1: Setup Problem

Ketika Anda pertama kali membuka aplikasi, Anda akan melihat halaman setup dengan:

- **Dataset**: Preset 4 Jobs × 3 Machines dari jurnal Anda
  - Jobs: J1, J2, J3, J4
  - Machines: M1, M2, M3
  
- **Population Size Options**: 6, 10, atau 20 individu per generasi

- **Algorithm Parameters Display**:
  - ρ (Rho): 0.01 - Elite sample ratio
  - α (Alpha): 0.6 - Smoothing coefficient
  - β (Beta): 1e-7 - Convergence threshold

Klik **"Start Simulation"** untuk memulai.

---

## Halaman 2: Simulation Dashboard

Setelah klik Start, Anda akan melihat 5 area utama:

### Area 1: Header & Generation Counter
\`\`\`
┌─────────────────────────────────────────┐
│  CEGA Flow Shop Scheduler               │
│  Generation: 0 (or "Converged")         │
│  Reset Button                            │
└─────────────────────────────────────────┘
\`\`\`

### Area 2: Population Display (Kiri-Atas)
Menampilkan semua individu di populasi saat ini dengan:
- Urutan job sequence (misal: 3 → 4 → 1 → 2)
- Makespan setiap individu
- Fitness value
- Color coding: Hijau (baik) hingga Merah (buruk)

### Area 3: Gantt Chart (Kanan)
Visualisasi timeline pekerjaan pada setiap mesin:
- Sumbu X: Waktu (detik)
- Sumbu Y: Mesin (M1, M2, M3)
- Warna berbeda untuk setiap job
- Menunjukkan total makespan (garis akhir)

### Area 4: Control Panel (Kiri-Bawah)
**Tombol Utama:**
- ⏭️ **Langkah Berikutnya**: Jalankan 1 generasi (untuk pembelajaran step-by-step)
- ▶️ **Jalankan Otomatis**: Jalankan terus sampai konvergen
- ⏸️ **Berhenti**: Hentikan simulasi yang sedang berjalan

**Kontrol Kecepatan:**
- Range slider dari 100ms hingga 2000ms per generasi
- Saat auto-run, ubah kecepatan untuk mempercepat/memperlambat

**Status Indicator:**
- Hijau + Pulse: Simulasi berjalan
- Abu-abu: Simulasi berhenti
- Hijau: Konvergen

**Parameter Display:**
- ρ, α, β values dari algoritma CEGA

### Area 5: Process Visualizer Tabs (Tengah)
3 Tab utama untuk melihat proses algoritma step-by-step:

---

## TAB 1: SELEKSI (Selection)

**Lokasi**: Klik tab "Selection" di bagian "Algorithm Operations"

**Yang Ditampilkan:**

#### 1. Formula LFR Explanation
\`\`\`
Linear Fitness Ranking (LFR) - Langkah 7
Formula: LFR(i) = Fmax - (Fmax - Fmin) × (i-1)/(N-1)
Penjelasan: LFR memberikan nilai fitness berdasarkan urutan makespan.
\`\`\`

#### 2. Parent Selection Display

**Parent 1 (Elite - Amber Border):**
- Label: "PARENT 1 (Elite)" - Top 1
- Job Sequence: 3 → 4 → 1 → 2 (contoh)
- Makespan: 389,052.25 s
- Fitness: 0.000003 (example value)

**Parent 2 (Roulette Wheel - Purple Border):**
- Label: "PARENT 2 (Roulette)" - Dipilih
- Job Sequence: 1 → 2 → 4 → 3 (contoh)
- Makespan: 389,055.68 s
- LFR Value: 0.0001 (example value)

#### 3. LFR Distribution Chart
Bar chart horizontal menunjukkan:
- 6 individu teratas (atau sesuai population size)
- Panjang bar = nilai LFR
- Warna gradient: Biru → Cyan (nilai tinggi = lebih panjang)
- Semakin panjang bar = semakin besar peluang dipilih sebagai parent

#### 4. Selection Process Flow
Penjelasan step-by-step dalam 5 langkah:
1. Hitung LFR untuk semua individu
2. Pilih sampel elit (top ρ×N sampel dengan makespan terkecil)
3. Parent 1 = sampel elit terbaik (makespan minimum)
4. Parent 2 = dipilih via roulette wheel berdasarkan LFR
5. Dua parent siap untuk crossover

---

## TAB 2: CROSSOVER (2-Point Order Crossover)

**Lokasi**: Klik tab "Crossover" di bagian "Algorithm Operations"

**Yang Ditampilkan:**

#### 1. Crossover Explanation
\`\`\`
2-Point Order Crossover - Langkah 11
Metode crossover untuk permutation-based problems seperti Flow Shop.
Dua titik potong dipilih random, gen antara titik dari parent 1 dipertahankan.
Sisanya diambil dari parent 2 dengan menjaga urutan pekerjaan valid.
\`\`\`

#### 2. Parent 1 Visualization (Blue Border)
\`\`\`
Urutan: 3 4 1 2
        ↑   ↑
        Region Potong (highlight blue)
        Posisi 1-2 (contoh): Gen "4" dan "1" akan dipertahankan
\`\`\`

#### 3. Crossover Points Display
\`\`\`
═══════════════════════════════════════
        Titik Potong: 1 - 2
═══════════════════════════════════════
\`\`\`

#### 4. Parent 2 Visualization (Purple Border)
\`\`\`
Urutan: 1 2 4 3
        ↑   ↑
        Region pengisi (highlight purple)
        Gen dari parent 2 akan melengkapi offspring
\`\`\`

#### 5. Arrow Down Indicator
\`\`\`
                    ↓
            (Proses Crossover)
\`\`\`

#### 6. Offspring 1 Result (Cyan Border)
\`\`\`
Urutan: 3 2 1 4 (hasil kombinasi parent 1 & 2)
Makespan: 389,090.45 s
Fitness: 0.000002
\`\`\`

#### 7. Offspring 2 Result (Green Border)
\`\`\`
Urutan: 1 4 3 2 (hasil kombinasi berbeda)
Makespan: 389,055.12 s
Fitness: 0.000003
\`\`\`

#### 8. Crossover Process Flow
Penjelasan 5 langkah:
1. Pilih 2 titik potong random (contoh p1=1, p2=2)
2. Salin gen antara p1-p2 dari parent 1 ke offspring
3. Isi posisi lain dari parent 2, pertahankan urutan valid
4. Ulangi untuk menghasilkan offspring kedua
5. Dua offspring siap untuk mutasi atau generasi berikutnya

---

## TAB 3: MUTASI (3 Tipe Mutasi)

**Lokasi**: Klik tab "Mutation" di bagian "Algorithm Operations"

**Yang Ditampilkan:**

#### 1. Mutation Types Header
\`\`\`
3 Tipe Mutasi CEGA - Langkah 12
Jumlah sampel dimutasi: ⌊Pm × N⌋ = ⌊(Pc/2) × N⌋
Tiga mekanisme untuk menambah variasi genetik dan menghindari lokal optimal.
\`\`\`

#### 2. Current Mutation Type Display
Badge dengan warna berbeda sesuai tipe:
- **Flip Mutation** (Blue Badge)
  - Deskripsi: Membalik urutan gen dalam range tertentu
  - Posisi: [start-end] (contoh: 1-3)
  
- **Swap Mutation** (Purple Badge)
  - Deskripsi: Menukar posisi dua gen
  - Posisi: [pos1-pos2]
  
- **Slide Mutation** (Pink Badge)
  - Deskripsi: Menggeser satu gen ke posisi lain

#### 3. Before & After Comparison

**Sebelum Mutasi (Kiri):**
\`\`\`
Job Sequence: 3 4 1 2 5
             ↑ ↑ ↑ ↑   (gen normal - grey)
             └─────┘   (gen affected - highlight)
\`\`\`

**Sesudah Mutasi (Kanan):**
\`\`\`
Job Sequence: 3 2 1 4 5
             ↑   ↑ ↑   (perubahan ditandai dengan warna)
                 (misal: warna biru untuk flip, purple untuk swap, pink untuk slide)
\`\`\`

#### 4. Mutation Impact Metrics
\`\`\`
Makespan Sebelum:  389,052.25 s
Makespan Sesudah:  389,048.50 s
Perubahan:         −0.10 %          (hijau: improvement)
                                    (merah: worse)
\`\`\`

#### 5. Mutation Types Reference Grid (3 Kolom)

**Column 1: Flip Mutation (Blue)**
\`\`\`
Balik segmen: [1,2,3,4,5] → [1,4,3,2,5]
Mekanisme: Reverse a segment
\`\`\`

**Column 2: Swap Mutation (Purple)**
\`\`\`
Tukar dua: [1,2,3,4,5] → [1,4,3,2,5]
Mekanisme: Exchange two positions
\`\`\`

**Column 3: Slide Mutation (Pink)**
\`\`\`
Geser: [1,2,3,4,5] → [1,3,2,4,5]
Mekanisme: Move one gene
\`\`\`

---

## AREA 6: Convergence Dashboard (Bottom)

**Yang Ditampilkan:**

### Key Metrics (4 boxes)
1. **Makespan Terbaik** (Hijau)
   - Best makespan yang ditemukan sampai sekarang
   - Update saat generasi berikutnya lebih baik

2. **Rata-rata Makespan** (Biru)
   - Average makespan populasi saat ini

3. **Parameter Pc** (Purple)
   - Adaptive crossover probability saat ini
   - Berubah sesuai formula: Pc(k) = (1-α)×u + Pc(k-1)×α

4. **Sampel Elite** (Amber)
   - Jumlah elite samples yang dipertahankan
   - Nilai = ⌊ρ×N⌋ (biasanya 1 untuk ρ=0.01)

### Progress Indicator Bar
- Menunjukkan peningkatan dari generasi pertama ke sekarang
- Warna gradient: Hijau → Cyan
- Persentase improvement

### Evolusi Makespan Chart (SVG)
- Sumbu X: Generation number
- Sumbu Y: Makespan (seconds)
- Kurva hijau: Best makespan setiap generasi
- Menunjukkan trend penurunan makespan (konvergensi)

### Adaptasi Parameter Pc Chart (SVG)
- Sumbu X: Generation number
- Sumbu Y: Pc value
- Kurva ungu: Parameter Pc yang berubah adaptif
- Menunjukkan bagaimana parameter beradaptasi saat algoritma berjalan

### Elite Solution Display
- Job sequence dari solusi elit terbaik
- Makespan-nya

---

## Cara Menggunakan Aplikasi

### Scenario 1: Pembelajaran Step-by-Step

1. Buka aplikasi → Klik "Start Simulation" (dengan population size 6 untuk kesederhanaan)
2. Klik **"Langkah Berikutnya"** satu kali
3. Lihat di tab **Seleksi**: Mana Parent 1 dan Parent 2 yang dipilih, lihat LFR distribution
4. Klik tab **Crossover**: Lihat hasil offspring dari 2 parent
5. Klik tab **Mutasi**: Lihat mutasi apa yang diterapkan dan dampaknya
6. Klik **"Langkah Berikutnya"** lagi untuk generasi 2
7. Lihat bagaimana populasi berevolusi di Population Display
8. Lihat Gantt Chart berubah ketika solusi yang lebih baik ditemukan
9. Monitor di Convergence Dashboard: makespan terus menurun
10. Ulangi hingga algoritma konvergen (display akan berubah menjadi "Converged")

### Scenario 2: Full Simulation

1. Buka aplikasi → Klik "Start Simulation"
2. Set kecepatan ke 500ms (medium speed)
3. Klik **"Jalankan Otomatis"**
4. Lihat simulasi berjalan otomatis, populasi berevolusi
5. Sesuaikan kecepatan dengan slider jika ingin lebih cepat/lambat
6. Lihat di Process Visualizer Tabs apa yang terjadi setiap generasi
7. Pantau Convergence Dashboard untuk melihat progress
8. Algoritma akan berhenti otomatis saat konvergen

### Scenario 3: Analisis Spesifik

Misal ingin melihat detail seleksi:
1. Jalankan beberapa generasi dengan "Langkah Berikutnya"
2. Buka tab **Seleksi** untuk melihat:
   - Individu mana yang dipilih sebagai parent
   - Kenapa dipilih (lihat LFR distribution)
   - Fitness value mereka
3. Bandingkan dengan Population Display untuk melihat posisi mereka di populasi

---

## Interpretasi Hasil

### Saat Population Display Berubah
- Individu dengan urutan berbeda muncul → Hasil crossover & mutasi
- Warna individu berubah → Makespan berubah (fitness berubah)
- Individu dengan warna lebih hijau → Makespan semakin kecil (lebih baik)

### Saat Gantt Chart Berubah
- Timeline menjadi lebih pendek → Makespan berkurang (lebih optimal)
- Blok job berubah posisi → Urutan pekerjaan berbeda
- Garis merah (total time) bergeser ke kiri → Semakin baik

### Saat Convergence Dashboard Menunjukkan Perubahan
- Improvement % naik → Solusi semakin baik dibanding generasi 1
- Parameter Pc berubah → Adaptasi parameter sedang terjadi
- Epsilon menurun → Populasi semakin konvergen (dalam kode, bukan ditampilkan)
- Algoritma berhenti → Epsilon < β (konvergen tercapai)

---

## Kesimpulan

Aplikasi ini menampilkan SELURUH proses CEGA dengan visualisasi yang jelas:

✓ **SELEKSI**: Linear Fitness Ranking, Roulette Wheel selection, parent selection
✓ **CROSSOVER**: 2-Point Order Crossover, visualisasi parent-offspring
✓ **MUTASI**: 3 tipe mutasi, before-after, impact metrics
✓ **ALGORITMA**: Gantt chart, populasi evolusi, convergence tracking
✓ **PARAMETER**: Adaptive Pc, CEGA parameter display

Setiap proses divisualisasikan dengan jelas sehingga Anda dapat memahami cara kerja CEGA sesuai jurnal Anda!
