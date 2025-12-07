import type {
  Individual,
  Job,
  Machine,
  PopulationStats,
  GanttTask,
  SelectionResult,
  CrossoverResult,
  MutationResult,
} from "./cega-types"

export class CEGAEngine {
  private population: Individual[] = []
  private jobs: Job[] = []
  private machines: Machine[] = []
  private generation = 0
  private stats: PopulationStats[] = []
  private uidCounter = 0

  // CEGA Parameters
  private populationSize: number
  private rho = 0.01 // Elite sample ratio
  private alpha = 0.6 // Smoothing coefficient
  private pc = 1.0 // Initial crossover parameter
  private pcPrevious = 1.0
  private beta = 0.0000001 // Convergence threshold
  private maxIterations = 100

  // Tracking for visualization
  private lastSelection: SelectionResult | null = null
  private lastCrossover: CrossoverResult | null = null
  private lastMutation: MutationResult | null = null
  private eliteSamples: Individual[] = []

  constructor(jobs: Job[], machines: Machine[], populationSize = 6) {
    this.jobs = jobs
    this.machines = machines
    this.populationSize = populationSize
    this.initializePopulation()
  }

  // ========== INITIALIZATION ==========
  private initializePopulation(): void {
    this.population = []
    for (let i = 0; i < this.populationSize; i++) {
      const sequence = this.generateRandomSequence()
      const makespan = this.calculateMakespan(sequence)
      this.population.push({
        jobSequence: sequence,
        makespan,
        fitness: 1 / makespan,
        isElite: false,
        genId: `${this.generation}-${i}`,
      })
    }
  }

  private generateRandomSequence(): string[] {
    const sequence = this.jobs.map((j) => j.id)
    for (let i = sequence.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[sequence[i], sequence[j]] = [sequence[j], sequence[i]]
    }
    return sequence
  }

  // ========== MAKESPAN CALCULATION (Flow Shop) ==========
  private calculateMakespan(jobSequence: string[]): number {
    const completionTimes = new Map<string, number[]>()

    // Initialize completion times for each job on each machine
    for (const jobId of jobSequence) {
      completionTimes.set(jobId, new Array(this.machines.length).fill(0))
    }

    // Process each job
    for (let jobIndex = 0; jobIndex < jobSequence.length; jobIndex++) {
      const jobId = jobSequence[jobIndex]
      const job = this.jobs.find((j) => j.id === jobId)!
      const times = completionTimes.get(jobId)!

      // Process on each machine
      for (let machineIndex = 0; machineIndex < this.machines.length; machineIndex++) {
        const processingTime = job.processingTimes[machineIndex]

        if (machineIndex === 0) {
          // First machine: depends on previous job on same machine
          if (jobIndex === 0) {
            times[machineIndex] = processingTime
          } else {
            const prevJobId = jobSequence[jobIndex - 1]
            const prevTimes = completionTimes.get(prevJobId)!
            times[machineIndex] = prevTimes[machineIndex] + processingTime
          }
        } else {
          // Subsequent machines
          const machineReadyTime = jobIndex === 0 ? 0 : completionTimes.get(jobSequence[jobIndex - 1])![machineIndex]
          const jobReadyTime = times[machineIndex - 1]
          times[machineIndex] = Math.max(machineReadyTime, jobReadyTime) + processingTime
        }
      }
    }

    // Makespan = max completion time of last job on last machine
    const lastJobTimes = completionTimes.get(jobSequence[jobSequence.length - 1])!
    return lastJobTimes[this.machines.length - 1]
  }

  // Generate Gantt chart data for visualization
  public generateGanttChart(jobSequence: string[]): GanttTask[] {
    const tasks: GanttTask[] = []
    const completionTimes = new Map<string, number[]>()

    for (const jobId of jobSequence) {
      completionTimes.set(jobId, new Array(this.machines.length).fill(0))
    }

    for (let jobIndex = 0; jobIndex < jobSequence.length; jobIndex++) {
      const jobId = jobSequence[jobIndex]
      const job = this.jobs.find((j) => j.id === jobId)!
      const times = completionTimes.get(jobId)!

      for (let machineIndex = 0; machineIndex < this.machines.length; machineIndex++) {
        const processingTime = job.processingTimes[machineIndex]

        let startTime = 0
        if (machineIndex === 0) {
          startTime = jobIndex === 0 ? 0 : completionTimes.get(jobSequence[jobIndex - 1])![machineIndex]
        } else {
          const machineReady = jobIndex === 0 ? 0 : completionTimes.get(jobSequence[jobIndex - 1])![machineIndex]
          const jobReady = times[machineIndex - 1]
          startTime = Math.max(machineReady, jobReady)
        }

        times[machineIndex] = startTime + processingTime

        tasks.push({
          jobId,
          machineId: this.machines[machineIndex].id,
          startTime,
          duration: processingTime,
          endTime: times[machineIndex],
        })
      }
    }

    return tasks
  }

  // ========== STEP 5 & 6: ELITE SAMPLE SELECTION & WEIGHTING ==========
  private selectEliteSamples(): Individual[] {
    const eliteCount = Math.max(1, Math.floor(this.rho * this.populationSize))
    const sorted = [...this.population].sort((a, b) => b.fitness - a.fitness)
    return sorted.slice(0, eliteCount).map((ind) => ({
      ...ind,
      isElite: true,
    }))
  }

  // ========== STEP 7: LINEAR FITNESS RANKING (LFR) ==========
  private calculateLFR(): Map<string, number> {
    const sorted = [...this.population].sort((a, b) => a.makespan - b.makespan)
    const fmax = 1 / sorted[0].makespan // Best (smallest makespan)
    const fmin = 1 / sorted[sorted.length - 1].makespan // Worst

    const lfrMap = new Map<string, number>()
    for (let i = 0; i < sorted.length; i++) {
      const lfr = fmax - ((fmax - fmin) * i) / (sorted.length - 1)
      lfrMap.set(sorted[i].genId, lfr)
    }
    return lfrMap
  }

  // ========== STEP 10: SELECTION (Tournament + Roulette Wheel) ==========
  public selectParents(): SelectionResult {
    const elites = this.selectEliteSamples()
    const lfrMap = this.calculateLFR()

    // Parent 1: Elite (best sample)
    const parent1 = elites[0]

    // Parent 2: Roulette wheel selection based on LFR
    const totalLFR = Array.from(lfrMap.values()).reduce((a, b) => a + b, 0)
    let cumulative = 0
    const r = Math.random() * totalLFR
    let parent2 = this.population[0]

    for (const ind of this.population) {
      const lfrValue = lfrMap.get(ind.genId) || 0
      cumulative += lfrValue
      if (cumulative >= r) {
        parent2 = ind
        break
      }
    }

    const result: SelectionResult = {
      parent1,
      parent2,
      lfrValues: lfrMap,
    }

    this.lastSelection = result
    return result
  }

  // ========== STEP 11: CROSSOVER (2-Point Order Crossover) ==========
  public crossover(parent1: Individual, parent2: Individual): CrossoverResult {
    const n = parent1.jobSequence.length
    const b1 = Math.floor(Math.random() * n)
    const b2 = Math.floor(Math.random() * n)
    const p1 = Math.min(b1, b2)
    const p2 = Math.max(b1, b2)

    // Create offspring 1
    const offspring1Seq = new Array(n).fill("")
    for (let i = p1; i <= p2; i++) {
      offspring1Seq[i] = parent1.jobSequence[i]
    }

    let idx = 0
    for (let i = 0; i < n; i++) {
      if (i < p1 || i > p2) {
        while (offspring1Seq.includes(parent2.jobSequence[idx])) {
          idx++
        }
        offspring1Seq[i] = parent2.jobSequence[idx]
        idx++
      }
    }

    // Create offspring 2
    const offspring2Seq = new Array(n).fill("")
    for (let i = p1; i <= p2; i++) {
      offspring2Seq[i] = parent2.jobSequence[i]
    }

    idx = 0
    for (let i = 0; i < n; i++) {
      if (i < p1 || i > p2) {
        while (offspring2Seq.includes(parent1.jobSequence[idx])) {
          idx++
        }
        offspring2Seq[i] = parent1.jobSequence[idx]
        idx++
      }
    }

    const offspring1: Individual = {
      jobSequence: offspring1Seq,
      makespan: this.calculateMakespan(offspring1Seq),
      fitness: 1 / this.calculateMakespan(offspring1Seq),
      isElite: false,
      genId: `${this.generation}-co-1`,
    }

    const offspring2: Individual = {
      jobSequence: offspring2Seq,
      makespan: this.calculateMakespan(offspring2Seq),
      fitness: 1 / this.calculateMakespan(offspring2Seq),
      isElite: false,
      genId: `${this.generation}-co-2`,
    }

    const result: CrossoverResult = {
      offspring1,
      offspring2,
      crossoverPoints: [p1, p2],
    }

    this.lastCrossover = result
    return result
  }

  // ========== STEP 12: MUTATION (3 Types: Flip, Swap, Slide) ==========
  public mutate(individual: Individual): MutationResult {
    const mutationType = Math.floor(Math.random() * 3) as 0 | 1 | 2
    const mutated = [...individual.jobSequence]
    const n = mutated.length

    let affectedGenes: [number, number] = [0, 0]

    if (mutationType === 0) {
      // Flip: reverse segment
      const start = Math.floor(Math.random() * n)
      const end = Math.floor(Math.random() * n)
      const [p1, p2] = [Math.min(start, end), Math.max(start, end)]
      affectedGenes = [p1, p2]

      let left = p1
      let right = p2
      while (left < right) {
        ;[mutated[left], mutated[right]] = [mutated[right], mutated[left]]
        left++
        right--
      }
    } else if (mutationType === 1) {
      // Swap: exchange two genes
      const pos1 = Math.floor(Math.random() * n)
      const pos2 = Math.floor(Math.random() * n)
      affectedGenes = [Math.min(pos1, pos2), Math.max(pos1, pos2)]
      ;[mutated[pos1], mutated[pos2]] = [mutated[pos2], mutated[pos1]]
    } else {
      // Slide: move gene to different position
      const fromPos = Math.floor(Math.random() * n)
      const toPos = Math.floor(Math.random() * n)
      affectedGenes = [Math.min(fromPos, toPos), Math.max(fromPos, toPos)]

      const gene = mutated[fromPos]
      mutated.splice(fromPos, 1)
      mutated.splice(toPos, 0, gene)
    }

    const mutatedIndividual: Individual = {
      jobSequence: mutated,
      makespan: this.calculateMakespan(mutated),
      fitness: 1 / this.calculateMakespan(mutated),
      isElite: false,
      genId: `${this.generation}-mut-${this.uidCounter++}`,
    }

    const typeNames = ["flip", "swap", "slide"] as const
    const result: MutationResult = {
      mutatedIndividual,
      mutationType: typeNames[mutationType],
      affectedGenes,
    }

    this.lastMutation = result
    return result
  }

  // ========== STEP 8: UPDATE PARAMETER Pc (Adaptive) ==========
  private updateCrosoverParameter(): void {
    this.eliteSamples = this.selectEliteSamples()
    const eliteAvgMakespan = this.eliteSamples.reduce((sum, ind) => sum + ind.makespan, 0) / this.eliteSamples.length
    const bestMakespan = Math.min(...this.population.map((ind) => ind.makespan))

    const u = eliteAvgMakespan / (2 * bestMakespan)
    this.pcPrevious = this.pc
    this.pc = (1 - this.alpha) * u + this.pc * this.alpha
  }

  // ========== STEP 4: CONVERGENCE CHECK ==========
  private checkConvergence(): boolean {
    // Jangan anggap konvergen sebelum setidaknya 1 generasi dijalankan
    if (this.generation === 0) return false
    const epsilon = Math.abs(this.pc - this.pcPrevious)
    return epsilon <= this.beta || this.generation >= this.maxIterations
  }

  // ========== MAIN ITERATION ==========
  public nextGeneration(): void {
    // Step 8: Update Pc parameter
    this.updateCrosoverParameter()

    // Step 10: Selection
    const selection = this.selectParents()

    // Apply crossover with probability Pc
    const newIndividuals: Individual[] = []
    if (Math.random() < this.pc) {
      const crossoverResult = this.crossover(selection.parent1, selection.parent2)
      newIndividuals.push(crossoverResult.offspring1, crossoverResult.offspring2)
    } else {
      newIndividuals.push(selection.parent1, selection.parent2)
    }

    // Step 12: Mutation
    const pm = this.pc / 2
    const mutateCount = Math.max(1, Math.floor(pm * this.populationSize))
    for (let i = 0; i < mutateCount; i++) {
      const randomIdx = Math.floor(Math.random() * this.population.length)
      const mutationResult = this.mutate(this.population[randomIdx])
      newIndividuals.push(mutationResult.mutatedIndividual)
    }

    // Step 9: Elitism - keep elite samples
    newIndividuals.push(...this.eliteSamples)

    // Replace worst individuals
    newIndividuals.sort((a, b) => b.fitness - a.fitness)
    this.population = newIndividuals.slice(0, this.populationSize)

    // Update generation and stats
    this.generation++
    this.recordStats()
  }

  private recordStats(): void {
    const epsilon = Math.abs(this.pc - this.pcPrevious)
    const bestInd = this.population.reduce((a, b) => (a.fitness > b.fitness ? a : b))
    const avgFitness = this.population.reduce((sum, ind) => sum + ind.fitness, 0) / this.populationSize
    const worstInd = this.population.reduce((a, b) => (a.fitness < b.fitness ? a : b))

    this.stats.push({
      generation: this.generation,
      bestFitness: bestInd.fitness,
      bestMakespan: bestInd.makespan,
      avgFitness,
      worstFitness: worstInd.fitness,
      eliteCount: this.eliteSamples.length,
      pc: this.pc,
      epsilon,
      eliteJobSequence: bestInd.jobSequence,
    })
  }

  // ========== GETTERS ==========
  public getPopulation(): Individual[] {
    return this.population
  }

  public getGeneration(): number {
    return this.generation
  }

  public getStats(): PopulationStats[] {
    return this.stats
  }

  public getLastSelection(): SelectionResult | null {
    return this.lastSelection
  }

  public getLastCrossover(): CrossoverResult | null {
    return this.lastCrossover
  }

  public getLastMutation(): MutationResult | null {
    return this.lastMutation
  }

  public getEliteSamples(): Individual[] {
    return this.eliteSamples
  }

  public getBestSolution(): Individual | null {
    if (this.population.length === 0) return null
    return this.population.reduce((a, b) => (a.fitness > b.fitness ? a : b))
  }

  public hasConverged(): boolean {
    return this.checkConvergence()
  }
}
