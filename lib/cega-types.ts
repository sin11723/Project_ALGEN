// CEGA Algorithm Data Types

export interface Machine {
  id: string
  name: string
}

export interface Job {
  id: string
  name: string
  processingTimes: number[] // [M1, M2, M3, ...]
}

export interface Individual {
  jobSequence: string[] // Job order
  fitness: number // 1/makespan (smaller makespan = higher fitness)
  makespan: number
  isElite: boolean
  genId: string
}

export interface PopulationStats {
  generation: number
  bestFitness: number
  bestMakespan: number
  avgFitness: number
  worstFitness: number
  eliteCount: number
  pc: number // Current crossover parameter
  epsilon: number // Convergence measure
  eliteJobSequence: string[]
}

export interface GanttTask {
  jobId: string
  machineId: string
  startTime: number
  duration: number
  endTime: number
}

export interface SelectionResult {
  parent1: Individual
  parent2: Individual
  lfrValues: Map<string, number>
}

export interface CrossoverResult {
  offspring1: Individual
  offspring2: Individual
  crossoverPoints: [number, number]
}

export interface MutationResult {
  mutatedIndividual: Individual
  mutationType: "flip" | "swap" | "slide"
  affectedGenes: [number, number]
}
