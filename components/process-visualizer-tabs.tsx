"use client"
import { Card } from "@/components/ui/card"
import type { CEGAEngine } from "@/lib/cega-engine"
import SelectionVisualizer from "./selection-visualizer"
import CrossoverVisualizer from "./crossover-visualizer"
import MutationVisualizer from "./mutation-visualizer"

interface ProcessVisualizerTabsProps {
  activeTab: "selection" | "crossover" | "mutation"
  onTabChange: (tab: "selection" | "crossover" | "mutation") => void
  engine: CEGAEngine
}

export default function ProcessVisualizerTabs({ activeTab, onTabChange, engine }: ProcessVisualizerTabsProps) {
  return (
    <Card className="bg-slate-800 border-slate-700 p-6">
      <h2 className="text-2xl font-bold text-slate-50 mb-6">Algorithm Operations</h2>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-slate-700">
        {(["selection", "crossover", "mutation"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            className={`px-4 py-2 font-semibold transition-all border-b-2 ${
              activeTab === tab
                ? "border-cyan-400 text-cyan-400"
                : "border-transparent text-slate-400 hover:text-slate-300"
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === "selection" && <SelectionVisualizer engine={engine} />}
        {activeTab === "crossover" && <CrossoverVisualizer engine={engine} />}
        {activeTab === "mutation" && <MutationVisualizer engine={engine} />}
      </div>
    </Card>
  )
}
