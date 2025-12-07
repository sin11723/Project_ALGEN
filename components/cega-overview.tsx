export default function CegaOverview() {
  return (
    <div className="mx-auto max-w-4xl p-6 text-slate-100">
      <h1 className="text-2xl font-semibold mb-4">GAMBARAN BESAR SISTEM CEGA (Super Sederhana)</h1>

      <section className="mb-6">
        <h2 className="text-lg font-medium mb-2">Input</h2>
        <ul className="list-disc pl-6 space-y-1">
          <li>Jumlah pekerjaan</li>
          <li>Data waktu proses tiap pekerjaan</li>
          <li>Parameter CEGA: N, ρ, α, Pc, β</li>
        </ul>
      </section>

      <section className="mb-6">
        <h2 className="text-lg font-medium mb-2">Proses</h2>
        <ul className="list-decimal pl-6 space-y-1">
          <li>Bangkitkan populasi awal (X(1)…X(N)) berisi urutan pekerjaan acak</li>
          <li>Hitung nilai makespan tiap sampel</li>
          <li>Urutkan sampel berdasarkan makespan</li>
          <li>Ambil elite sample (berdasarkan ρ)</li>
          <li>Hitung LFR untuk semua sampel</li>
          <li>Update parameter crossover (Pc)</li>
          <li>Pilih induk (parent 1 &amp; parent 2)</li>
          <li>Parent 1 = elite</li>
          <li>Parent 2 = roulette wheel (pakai LFR)</li>
          <li>Crossover → buat sampel baru</li>
          <li>Mutasi → random flip / swap / slide</li>
          <li>Hitung makespan baru</li>
          <li>Cek kondisi berhenti: ε = |Pc(k) – Pc(k-1)|, berhenti kalau ε ≤ β</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-medium mb-2">Output</h2>
        <ul className="list-disc pl-6 space-y-1">
          <li>Hasil akhir → urutan pekerjaan terbaik</li>
        </ul>
      </section>
    </div>
  )
}