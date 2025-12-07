"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import type { Job, Machine } from "@/lib/cega-types"

interface DataInputModalProps {
  onDataSubmit: (jobs: Job[], machines: Machine[], populationSize: number) => void
  onCancel: () => void
}

type InputMode = "preset" | "manual" | "csv"

export default function DataInputModal({ onDataSubmit, onCancel }: DataInputModalProps) {
  const [mode, setMode] = useState<InputMode>("preset")
  const [numJobs, setNumJobs] = useState(4)
  const [numMachines, setNumMachines] = useState(3)
  const [processingTimes, setProcessingTimes] = useState<string>("")
  const [populationSize, setPopulationSize] = useState(6)
  const [csvContent, setCsvContent] = useState<string>("")
  const [error, setError] = useState<string>("")

  // Konverter CSV (baris: job_id, machine, time) -> format CEGA
  const [convertJobIdCol, setConvertJobIdCol] = useState<string>("job_id")
  const [convertMachineCol, setConvertMachineCol] = useState<string>("Machine")
  const [convertTimeCol, setConvertTimeCol] = useState<string>("Execution")
  const [convertMachineOrder, setConvertMachineOrder] = useState<string>("")

  // Helper: normalisasi ID mesin dari berbagai format menjadi 'M<number>'
  const normalizeMachineId = (raw: string): string => {
    const s = raw.trim()
    // Ambil digit terakhir dalam string sebagai nomor mesin
    const match = s.match(/(\d+)/)
    if (match) {
      return `M${Number.parseInt(match[1], 10)}`
    }
    // Jika tidak ada angka, jatuhkan ke uppercase tanpa spasi
    return s.replace(/\s+/g, "").toUpperCase()
  }

  // Preset data
  const presetJobs: Job[] = [
    { id: "1", name: "Job 1", processingTimes: [18.97, 25.03, 24.96] },
    { id: "2", name: "Job 2", processingTimes: [20.22, 27.45, 18.52] },
    { id: "3", name: "Job 3", processingTimes: [25.0, 19.5, 22.08] },
    { id: "4", name: "Job 4", processingTimes: [22.5, 23.75, 20.0] },
  ]

  const presetMachines: Machine[] = [
    { id: "M1", name: "Machine 1" },
    { id: "M2", name: "Machine 2" },
    { id: "M3", name: "Machine 3" },
  ]

  // Parse manual input
  const parseManualInput = (): { jobs: Job[]; machines: Machine[] } | null => {
    try {
      const lines = processingTimes
        .trim()
        .split("\n")
        .filter((line) => line.trim())

      if (lines.length !== numJobs) {
        setError(`Expected ${numJobs} jobs, got ${lines.length}`)
        return null
      }

      const jobs: Job[] = []
      for (let i = 0; i < lines.length; i++) {
        const times = lines[i]
          .split(",")
          .map((t) => Number.parseFloat(t.trim()))
          .filter((t) => !isNaN(t))

        if (times.length !== numMachines) {
          setError(`Job ${i + 1} has ${times.length} times, expected ${numMachines}`)
          return null
        }

        jobs.push({
          id: `J${i + 1}`,
          name: `Job ${i + 1}`,
          processingTimes: times,
        })
      }

      const machines: Machine[] = Array.from({ length: numMachines }, (_, i) => ({
        id: `M${i + 1}`,
        name: `Machine ${i + 1}`,
      }))

      return { jobs, machines }
    } catch (err) {
      setError("Invalid input format. Use comma-separated numbers.")
      return null
    }
  }

  // Helper: fill example for 4 jobs × 3 machines
  const fillExample = () => {
    setNumJobs(4)
    setNumMachines(3)
    setProcessingTimes("18.97,25.03,24.96\n20.22,27.45,18.52\n25.0,19.5,22.08\n22.5,23.75,20.0")
    setError("")
  }

  // Helper: generate template based on current counts
  const fillTemplateByCounts = () => {
    const lines = Array.from({ length: numJobs }, () =>
      Array.from({ length: numMachines }, () => "0").join(",")
    ).join("\n")
    setProcessingTimes(lines)
    setError("")
  }

  // Handle CSV file upload and populate textarea
  const handleCsvUploadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      const text = String(reader.result || "").trim()
      setCsvContent(text)
      setError("")
    }
    reader.onerror = () => {
      setError("Gagal membaca file CSV")
    }
    reader.readAsText(file)
  }

  // Convert row-based CSV into CEGA matrix format
  const convertRowCsvToCegaFormat = () => {
    try {
      setError("")
      const lines = csvContent
        .trim()
        .split("\n")
        .filter((l) => l.trim())
      if (lines.length < 2) {
        setError("CSV harus memiliki header dan minimal 1 baris data")
        return
      }

      const header = lines[0].split(",").map((h) => h.trim())
      const idxJob = header.findIndex((h) => h.toLowerCase() === convertJobIdCol.toLowerCase())
      const idxMachine = header.findIndex((h) => h.toLowerCase() === convertMachineCol.toLowerCase())
      const idxTime = header.findIndex((h) => h.toLowerCase() === convertTimeCol.toLowerCase())
      if (idxJob < 0 || idxMachine < 0 || idxTime < 0) {
        setError(
          `Kolom tidak ditemukan. Pastikan kolom: ${convertJobIdCol}, ${convertMachineCol}, ${convertTimeCol}`
        )
        return
      }

      // Kumpulkan mesin
      let machines: string[]
      if (convertMachineOrder.trim()) {
        machines = convertMachineOrder
          .split(",")
          .map((m) => m.trim())
          .filter(Boolean)
      } else {
        const uniq = new Set<string>()
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(",")
          if (cols.length <= Math.max(idxJob, idxMachine, idxTime)) continue
          uniq.add(normalizeMachineId(cols[idxMachine]))
        }
        machines = Array.from(uniq)
        // Urutkan numerik jika memungkinkan, jika tidak urutkan leksikografis
        machines.sort((a, b) => {
          const na = Number.parseInt(a.replace(/\D+/g, ""), 10)
          const nb = Number.parseInt(b.replace(/\D+/g, ""), 10)
          if (Number.isNaN(na) || Number.isNaN(nb)) return a.localeCompare(b)
          return na - nb
        })
      }
      if (machines.length === 0) {
        setError("Tidak ada mesin terdeteksi atau urutan mesin kosong")
        return
      }

      // Pivot: job -> {machine: time}
      const jobMap = new Map<string, Map<string, number>>()
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",")
        if (cols.length <= Math.max(idxJob, idxMachine, idxTime)) continue
        const j = cols[idxJob].trim()
        const m = normalizeMachineId(cols[idxMachine])
        const t = Number.parseFloat(cols[idxTime].trim())
        if (!j || !m || Number.isNaN(t)) continue
        if (!jobMap.has(j)) jobMap.set(j, new Map<string, number>())
        jobMap.get(j)!.set(m, t)
      }

      // Validasi: setiap job harus punya nilai untuk semua mesin
      const rows: string[] = []
      for (const [jobId, mTimes] of jobMap) {
        const times: number[] = []
        for (const m of machines) {
          const val = mTimes.get(m)
          if (val === undefined) {
            setError(`Job ${jobId} tidak memiliki waktu untuk mesin ${m}`)
            return
          }
          times.push(val)
        }
        rows.push([jobId, ...times.map((n) => String(n))].join(","))
      }

      const newHeader = [convertJobIdCol, ...machines.map((m) => m)].join(",")
      const converted = [newHeader, ...rows].join("\n")
      setCsvContent(converted)
      setError("")
    } catch (e) {
      setError("Gagal mengonversi CSV. Periksa format dan kolom.")
    }
  }

  // Parse CSV
  const parseCSV = (): { jobs: Job[]; machines: Machine[] } | null => {
    try {
      const lines = csvContent
        .trim()
        .split("\n")
        .filter((line) => line.trim())

      if (lines.length < 2) {
        setError("CSV harus memiliki header dan minimal 1 baris data")
        return null
      }

      // Parse header to get machine count
      const header = lines[0].split(",").map((h) => h.trim())
      const machineCount = header.length - 1

      if (machineCount < 1) {
        setError("CSV harus memiliki minimal 1 kolom mesin")
        return null
      }

      // Parse data rows
      const jobs: Job[] = []
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",").map((v) => v.trim())

        if (values.length !== header.length) {
          setError(`Baris ${i + 1} memiliki ${values.length} kolom, seharusnya ${header.length}`)
          return null
        }

        const jobId = values[0]
        const times = values
          .slice(1)
          .map((t) => Number.parseFloat(t))
          .filter((t) => !isNaN(t))

        if (times.length !== machineCount) {
          setError(`Baris ${i + 1} memiliki waktu proses tidak valid`)
          return null
        }

        jobs.push({
          id: jobId,
          name: `Job ${jobId}`,
          processingTimes: times,
        })
      }

      const machines: Machine[] = Array.from({ length: machineCount }, (_, i) => ({
        id: `M${i + 1}`,
        name: `Machine ${i + 1}`,
      }))

      return { jobs, machines }
    } catch (err) {
      setError("Error parsing CSV file")
      return null
    }
  }

  const handleSubmit = () => {
    setError("")
    let data: { jobs: Job[]; machines: Machine[] } | null = null

    if (mode === "preset") {
      data = { jobs: presetJobs, machines: presetMachines }
    } else if (mode === "manual") {
      data = parseManualInput()
    } else if (mode === "csv") {
      data = parseCSV()
    }

    if (data) {
      onDataSubmit(data.jobs, data.machines, populationSize)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl bg-slate-800 border-slate-700 text-slate-50 max-h-[90vh] overflow-y-auto">
        <div className="p-8">
          <h2 className="text-3xl font-bold mb-6 text-center">Data Input</h2>

          {/* Mode Selection */}
          <div className="flex gap-3 mb-6">
            {(["preset", "manual", "csv"] as const).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m)
                  setError("")
                }}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                  mode === m ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}
              >
                {m === "preset" && "Preset"}
                {m === "manual" && "Manual Input"}
                {m === "csv" && "CSV Import"}
              </button>
            ))}
          </div>

          {/* Content by Mode */}
          <div className="space-y-4 mb-6">
            {mode === "preset" && (
              <div className="bg-slate-700/50 border border-slate-600 rounded-lg p-4">
                <p className="text-slate-300 mb-3">Using preset data from journal:</p>
                <div className="text-sm text-slate-400 space-y-1">
                  <p>4 Jobs × 3 Machines</p>
                  <p className="mt-2 font-mono">J1: [18.97, 25.03, 24.96]</p>
                  <p className="font-mono">J2: [20.22, 27.45, 18.52]</p>
                  <p className="font-mono">J3: [25.0, 19.5, 22.08]</p>
                  <p className="font-mono">J4: [22.5, 23.75, 20.0]</p>
                </div>
              </div>
            )}

            {mode === "manual" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-2">Number of Jobs</label>
                    <Input
                      type="number"
                      min="1"
                      max="20"
                      value={numJobs}
                      onChange={(e) => setNumJobs(Math.max(1, Number.parseInt(e.target.value) || 1))}
                      className="bg-slate-700 border-slate-600 text-slate-50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-2">Number of Machines</label>
                    <Input
                      type="number"
                      min="1"
                      max="10"
                      value={numMachines}
                      onChange={(e) => setNumMachines(Math.max(1, Number.parseInt(e.target.value) || 1))}
                      className="bg-slate-700 border-slate-600 text-slate-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-2">
                    Processing Times (one job per line, comma-separated)
                  </label>
                  <textarea
                    value={processingTimes}
                    onChange={(e) => setProcessingTimes(e.target.value)}
                    placeholder={`18.97,25.03,24.96\n20.22,27.45,18.52\n25.0,19.5,22.08\n22.5,23.75,20.0`}
                    className="w-full h-24 bg-slate-700 border border-slate-600 text-slate-50 rounded-lg p-3 text-sm font-mono"
                  />
                  <div className="mt-2">
                    <Button onClick={fillExample} className="bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs py-2">
                      Isi Contoh 4×3
                    </Button>
                    <Button
                      onClick={fillTemplateByCounts}
                      className="ml-2 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs py-2"
                    >
                      Isi Template sesuai jumlah
                    </Button>
                  </div>
                </div>

                <div className="text-xs text-slate-400 bg-slate-700/50 border border-slate-600 rounded p-2">
                  <p className="font-semibold mb-1">Format: Each line = one job</p>
                  <p>Example for 4 jobs × 3 machines: 4 lines with 3 comma-separated numbers each</p>
                </div>
              </div>
            )}

            {mode === "csv" && (
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">Paste CSV Content</label>
                <textarea
                  value={csvContent}
                  onChange={(e) => setCsvContent(e.target.value)}
                  placeholder={`job_id,machine_1,machine_2,machine_3\nJ1,18.97,25.03,24.96\nJ2,20.22,27.45,18.52\nJ3,25.0,19.5,22.08\nJ4,22.5,23.75,20.0`}
                  className="w-full h-32 bg-slate-700 border border-slate-600 text-slate-50 rounded-lg p-3 text-sm font-mono"
                />
                <div className="mt-3">
                  <label className="block text-sm font-semibold text-slate-300 mb-2">Atau unggah file CSV</label>
                  <Input
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleCsvUploadChange}
                    className="bg-slate-700 border-slate-600 text-slate-50"
                  />
                </div>
                <div className="mt-4 bg-slate-700/50 border border-slate-600 rounded p-3">
                  <p className="text-sm font-semibold text-slate-200 mb-2">
                    Konversi dari format baris (job_id, Machine, Execution)
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Kolom Job ID</label>
                      <Input
                        value={convertJobIdCol}
                        onChange={(e) => setConvertJobIdCol(e.target.value)}
                        className="bg-slate-700 border-slate-600 text-slate-50 h-8 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Kolom Machine</label>
                      <Input
                        value={convertMachineCol}
                        onChange={(e) => setConvertMachineCol(e.target.value)}
                        className="bg-slate-700 border-slate-600 text-slate-50 h-8 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Kolom Waktu (Execution)</label>
                      <Input
                        value={convertTimeCol}
                        onChange={(e) => setConvertTimeCol(e.target.value)}
                        className="bg-slate-700 border-slate-600 text-slate-50 h-8 text-sm"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs text-slate-300 mb-1">Urutan Mesin (opsional, contoh: M01,M02,M03)</label>
                      <Input
                        value={convertMachineOrder}
                        onChange={(e) => setConvertMachineOrder(e.target.value)}
                        className="bg-slate-700 border-slate-600 text-slate-50 h-8 text-sm"
                      />
                    </div>
                  </div>
                  <div className="mt-3">
                    <Button onClick={convertRowCsvToCegaFormat} className="bg-blue-600 hover:bg-blue-500 text-white text-xs py-2">
                      Konversi ke format CEGA
                    </Button>
                  </div>
                </div>
                <div className="text-xs text-slate-400 bg-slate-700/50 border border-slate-600 rounded p-2 mt-2">
                  <p className="font-semibold mb-1">Format: CSV with header</p>
                  <p>First column = job ID, Rest = machine processing times</p>
                </div>
              </div>
            )}
          </div>

          {/* Population Size */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-slate-300 mb-3">Population Size: {populationSize}</label>
            <div className="flex gap-2">
              {[6, 10, 20].map((size) => (
                <button
                  key={size}
                  onClick={() => setPopulationSize(size)}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                    populationSize === size
                      ? "bg-blue-500 text-white"
                      : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-900/30 border border-red-700 text-red-200 rounded-lg p-3 mb-6 text-sm">{error}</div>
          )}

          {/* Buttons */}
          <div className="flex gap-3">
            <Button onClick={onCancel} className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-200">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold"
            >
              Start Simulation
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
