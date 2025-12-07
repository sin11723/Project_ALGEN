"use client"

import { Card } from "@/components/ui/card"
import type { CEGAEngine } from "@/lib/cega-engine"

interface GanttChartDisplayProps {
  jobSequence: string[]
  engine: CEGAEngine
  makespan: number
}

const colors = ["bg-blue-500", "bg-cyan-500", "bg-purple-500", "bg-pink-500", "bg-green-500", "bg-yellow-500"]

export default function GanttChartDisplay({ jobSequence, engine, makespan }: GanttChartDisplayProps) {
  const tasks = engine.generateGanttChart(jobSequence)

  const machines = [...new Set(tasks.map((t) => t.machineId))].sort()
  const maxTime = Math.max(...tasks.map((t) => t.endTime))
  const scale = 300 / maxTime // pixels per time unit

  return (
    <Card className="bg-slate-800 border-slate-700 p-6 col-span-1">
      <h2 className="text-2xl font-bold text-slate-50 mb-4">Best Solution</h2>

      <div className="bg-slate-700/50 rounded-lg p-4 mb-4 border border-slate-600">
        <div className="text-sm text-slate-400 mb-1">Job Sequence</div>
        <div className="text-lg font-mono font-bold text-cyan-300">{jobSequence.join(" → ")}</div>
        <div className="mt-3 text-sm">
          <span className="text-slate-400">Makespan (Total Time): </span>
          <span className="text-2xl font-bold text-green-400">{makespan.toFixed(2)}s</span>
        </div>
      </div>

      <h3 className="text-sm font-semibold text-slate-300 mb-3">Gantt Chart</h3>
      <div className="space-y-3 overflow-x-auto bg-slate-700/30 rounded p-3">
        {machines.map((machineId) => {
          const machineTasks = tasks.filter((t) => t.machineId === machineId)

          return (
            <div key={machineId}>
              <div className="text-xs font-semibold text-slate-400 mb-1 w-12">{machineId}</div>
              <div className="relative h-8 bg-slate-600 rounded border border-slate-500">
                {machineTasks.map((task, idx) => (
                  <div
                    key={`${task.jobId}-${task.machineId}`}
                    className={`absolute h-full flex items-center justify-center text-xs font-bold text-white rounded border border-slate-400 ${
                      colors[Number.parseInt(task.jobId.replace("J", "")) - 1]
                    }`}
                    style={{
                      left: `${task.startTime * scale}px`,
                      width: `${task.duration * scale}px`,
                      minWidth: "30px",
                    }}
                    title={`${task.jobId}: ${task.duration.toFixed(1)}s`}
                  >
                    {task.jobId}
                  </div>
                ))}
              </div>
            </div>
          )
        })}

        {/* Timeline axis */}
        <div className="mt-4 border-t border-slate-500 pt-2">
          <div className="relative h-6">
            {[
              0,
              Math.ceil(maxTime / 4),
              Math.ceil((maxTime * 2) / 4),
              Math.ceil((maxTime * 3) / 4),
              Math.ceil(maxTime),
            ].map((time) => (
              <div key={time} className="absolute text-xs text-slate-400" style={{ left: `${time * scale}px` }}>
                {time.toFixed(1)}s
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  )
}
