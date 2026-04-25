import { useState, useEffect } from 'react';
import { AlgorithmSimulator } from './components/AlgorithmSimulator';
import { ComparisonChart } from './components/ComparisonChart';
import { PageSequence } from './components/PageSequence';
import { Play, RotateCcw, Zap } from 'lucide-react';

interface SimulationResult {
  algorithm: string;
  pageFaults: number;
  pageHits: number;
  hitRatio: number;
  steps: Array<{
    page: number;
    frames: (number | null)[];
    isHit: boolean;
    replacedIndex?: number;
  }>;
}

export default function App() {
  const [pageString, setPageString] = useState('7,0,1,2,0,3,0,4,2,3,0,3,2');
  const [numFrames, setNumFrames] = useState(3);
  const [isSimulating, setIsSimulating] = useState(false);
  const [results, setResults] = useState<SimulationResult[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isStepMode, setIsStepMode] = useState(false);

  const parsePageString = (str: string): number[] => {
    return str
      .split(',')
      .map((s) => parseInt(s.trim()))
      .filter((n) => !isNaN(n));
  };

  const simulateFIFO = (pages: number[], frames: number): SimulationResult => {
    const memory: (number | null)[] = Array(frames).fill(null);
    const steps = [];
    let pageFaults = 0;
    let pageHits = 0;
    let fifoQueue: number[] = [];

    for (const page of pages) {
      const isHit = memory.includes(page);

      if (isHit) {
        pageHits++;
        steps.push({
          page,
          frames: [...memory],
          isHit: true,
        });
      } else {
        pageFaults++;
        let replacedIndex: number | undefined;

        if (memory.includes(null)) {
          const emptyIndex = memory.indexOf(null);
          memory[emptyIndex] = page;
          fifoQueue.push(page);
          replacedIndex = emptyIndex;
        } else {
          const pageToReplace = fifoQueue.shift()!;
          const replaceIndex = memory.indexOf(pageToReplace);
          memory[replaceIndex] = page;
          fifoQueue.push(page);
          replacedIndex = replaceIndex;
        }

        steps.push({
          page,
          frames: [...memory],
          isHit: false,
          replacedIndex,
        });
      }
    }

    return {
      algorithm: 'FIFO',
      pageFaults,
      pageHits,
      hitRatio: (pageHits / pages.length) * 100,
      steps,
    };
  };

  const simulateLRU = (pages: number[], frames: number): SimulationResult => {
    const memory: (number | null)[] = Array(frames).fill(null);
    const steps = [];
    let pageFaults = 0;
    let pageHits = 0;
    const recentUse: Map<number, number> = new Map();

    for (let i = 0; i < pages.length; i++) {
      const page = pages[i];
      const isHit = memory.includes(page);

      if (isHit) {
        pageHits++;
        recentUse.set(page, i);
        steps.push({
          page,
          frames: [...memory],
          isHit: true,
        });
      } else {
        pageFaults++;
        let replacedIndex: number | undefined;

        if (memory.includes(null)) {
          const emptyIndex = memory.indexOf(null);
          memory[emptyIndex] = page;
          recentUse.set(page, i);
          replacedIndex = emptyIndex;
        } else {
          let lruPage = memory[0]!;
          let lruTime = recentUse.get(lruPage) ?? -1;
          let lruIndex = 0;

          for (let j = 1; j < memory.length; j++) {
            const memPage = memory[j]!;
            const memTime = recentUse.get(memPage) ?? -1;
            if (memTime < lruTime) {
              lruPage = memPage;
              lruTime = memTime;
              lruIndex = j;
            }
          }

          memory[lruIndex] = page;
          recentUse.set(page, i);
          replacedIndex = lruIndex;
        }

        steps.push({
          page,
          frames: [...memory],
          isHit: false,
          replacedIndex,
        });
      }
    }

    return {
      algorithm: 'LRU',
      pageFaults,
      pageHits,
      hitRatio: (pageHits / pages.length) * 100,
      steps,
    };
  };

  const simulateLFU = (pages: number[], frames: number): SimulationResult => {
    const memory: (number | null)[] = Array(frames).fill(null);
    const steps = [];
    let pageFaults = 0;
    let pageHits = 0;
    const frequency: Map<number, number> = new Map();

    for (const page of pages) {
      const isHit = memory.includes(page);

      if (isHit) {
        pageHits++;
        frequency.set(page, (frequency.get(page) ?? 0) + 1);
        steps.push({
          page,
          frames: [...memory],
          isHit: true,
        });
      } else {
        pageFaults++;
        let replacedIndex: number | undefined;

        if (memory.includes(null)) {
          const emptyIndex = memory.indexOf(null);
          memory[emptyIndex] = page;
          frequency.set(page, 1);
          replacedIndex = emptyIndex;
        } else {
          let lfuPage = memory[0]!;
          let lfuFreq = frequency.get(lfuPage) ?? 0;
          let lfuIndex = 0;

          for (let j = 1; j < memory.length; j++) {
            const memPage = memory[j]!;
            const memFreq = frequency.get(memPage) ?? 0;
            if (memFreq < lfuFreq) {
              lfuPage = memPage;
              lfuFreq = memFreq;
              lfuIndex = j;
            }
          }

          memory[lfuIndex] = page;
          frequency.set(page, 1);
          replacedIndex = lfuIndex;
        }

        steps.push({
          page,
          frames: [...memory],
          isHit: false,
          replacedIndex,
        });
      }
    }

    return {
      algorithm: 'LFU',
      pageFaults,
      pageHits,
      hitRatio: (pageHits / pages.length) * 100,
      steps,
    };
  };

  const simulateOptimal = (pages: number[], frames: number): SimulationResult => {
    const memory: (number | null)[] = Array(frames).fill(null);
    const steps = [];
    let pageFaults = 0;
    let pageHits = 0;

    for (let i = 0; i < pages.length; i++) {
      const page = pages[i];
      const isHit = memory.includes(page);

      if (isHit) {
        pageHits++;
        steps.push({
          page,
          frames: [...memory],
          isHit: true,
        });
      } else {
        pageFaults++;
        let replacedIndex: number | undefined;

        if (memory.includes(null)) {
          const emptyIndex = memory.indexOf(null);
          memory[emptyIndex] = page;
          replacedIndex = emptyIndex;
        } else {
          let farthestIndex = -1;
          let farthestDistance = -1;

          for (let j = 0; j < memory.length; j++) {
            const memPage = memory[j]!;
            let nextUse = pages.length;

            for (let k = i + 1; k < pages.length; k++) {
              if (pages[k] === memPage) {
                nextUse = k;
                break;
              }
            }

            if (nextUse > farthestDistance) {
              farthestDistance = nextUse;
              farthestIndex = j;
            }
          }

          memory[farthestIndex] = page;
          replacedIndex = farthestIndex;
        }

        steps.push({
          page,
          frames: [...memory],
          isHit: false,
          replacedIndex,
        });
      }
    }

    return {
      algorithm: 'OPTIMAL',
      pageFaults,
      pageHits,
      hitRatio: (pageHits / pages.length) * 100,
      steps,
    };
  };

  const runSimulation = () => {
    const pages = parsePageString(pageString);
    if (pages.length === 0 || numFrames < 1) return;

    const fifo = simulateFIFO(pages, numFrames);
    const lru = simulateLRU(pages, numFrames);
    const lfu = simulateLFU(pages, numFrames);
    const optimal = simulateOptimal(pages, numFrames);

    setResults([fifo, lru, lfu, optimal]);
    setIsSimulating(true);
    setCurrentStep(0);
  };

  const runStepByStep = () => {
    runSimulation();
    setIsStepMode(true);
  };

  const runAllAtOnce = () => {
    runSimulation();
    setIsStepMode(false);
  };

  const nextStep = () => {
    if (results.length > 0 && currentStep < results[0].steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const reset = () => {
    setResults([]);
    setIsSimulating(false);
    setCurrentStep(0);
    setIsStepMode(false);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!isSimulating || !isStepMode) return;

      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        nextStep();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevStep();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        reset();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isSimulating, isStepMode, currentStep, results]);

  return (
    <div
      className="min-h-screen bg-background p-8"
      style={{
        backgroundImage: `
          linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)
        `,
        backgroundSize: '50px 50px',
      }}
    >
      <div className="max-w-[1800px] mx-auto">
        {/* Header */}
        <header className="mb-12 relative">
          <div
            className="absolute -top-8 -left-8 w-64 h-64 rounded-full blur-3xl opacity-20 pointer-events-none"
            style={{ background: 'var(--primary)' }}
          />
          <div
            className="absolute top-0 right-0 w-48 h-48 rounded-full blur-3xl opacity-20 pointer-events-none"
            style={{ background: 'var(--accent)' }}
          />
          <div className="relative">
            <h1
              className="text-[4.5rem] leading-none tracking-tight mb-2"
              style={{
                fontFamily: 'var(--font-display)',
                textShadow: '0 0 40px var(--primary)30',
              }}
            >
              PAGE REPLACEMENT
            </h1>
            <h2
              className="text-[3rem] leading-none tracking-tight mb-4"
              style={{
                fontFamily: 'var(--font-display)',
                background: 'linear-gradient(90deg, var(--primary), var(--accent))',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              ALGORITHM SIMULATOR
            </h2>
            <p className="text-muted-foreground max-w-2xl">
              Visualize and compare FIFO, LRU, LFU, and Optimal page replacement algorithms.
              Analyze page fault rates and hit ratios to understand memory management efficiency.
            </p>
          </div>
        </header>

        {/* Input Controls */}
        {!isSimulating && (
          <div className="bg-card border border-border rounded-lg p-8 mb-8 animate-fade-in">
            {/* Quick Load Examples */}
            <div className="mb-6">
              <p className="text-sm text-muted-foreground mb-3 uppercase tracking-wide">
                Quick Load Examples
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setPageString('7,0,1,2,0,3,0,4,2,3,0,3,2');
                    setNumFrames(3);
                  }}
                  className="px-4 py-2 bg-secondary text-secondary-foreground rounded hover:bg-muted transition-all text-sm"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  Example 1
                </button>
                <button
                  onClick={() => {
                    setPageString('1,2,3,4,1,2,5,1,2,3,4,5');
                    setNumFrames(4);
                  }}
                  className="px-4 py-2 bg-secondary text-secondary-foreground rounded hover:bg-muted transition-all text-sm"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  Example 2
                </button>
                <button
                  onClick={() => {
                    setPageString('2,3,2,1,5,2,4,5,3,2,5,2');
                    setNumFrames(3);
                  }}
                  className="px-4 py-2 bg-secondary text-secondary-foreground rounded hover:bg-muted transition-all text-sm"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  Example 3
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block mb-3 text-foreground">
                  PAGE REFERENCE STRING
                </label>
                <input
                  type="text"
                  value={pageString}
                  onChange={(e) => setPageString(e.target.value)}
                  className="w-full bg-input-background border border-border rounded px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                  style={{ fontFamily: 'var(--font-mono)' }}
                  placeholder="e.g., 7,0,1,2,0,3,0,4,2,3,0,3,2"
                />
                <p className="text-sm text-muted-foreground mt-2">
                  Enter comma-separated page numbers
                </p>
              </div>

              <div>
                <label className="block mb-3 text-foreground">
                  NUMBER OF FRAMES
                </label>
                <input
                  type="number"
                  value={numFrames}
                  onChange={(e) => setNumFrames(parseInt(e.target.value) || 1)}
                  min="1"
                  max="10"
                  className="w-full bg-input-background border border-border rounded px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                  style={{ fontFamily: 'var(--font-mono)' }}
                />
                <p className="text-sm text-muted-foreground mt-2">
                  Memory frames available (1-10)
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={runStepByStep}
                className="flex items-center gap-3 bg-primary text-primary-foreground px-6 py-3 rounded hover:opacity-90 transition-all hover:scale-105 active:scale-95 shadow-lg"
                style={{ boxShadow: '0 0 20px var(--primary)40' }}
              >
                <Play size={20} />
                STEP-BY-STEP
              </button>
              <button
                onClick={runAllAtOnce}
                className="flex items-center gap-3 bg-accent text-accent-foreground px-6 py-3 rounded hover:opacity-90 transition-all hover:scale-105 active:scale-95 shadow-lg"
                style={{ boxShadow: '0 0 20px var(--accent)40' }}
              >
                <Zap size={20} />
                RUN ALL
              </button>
            </div>
          </div>
        )}

        {/* Simulation Display */}
        {isSimulating && (
          <>
            {/* Page Sequence Visualization */}
            <PageSequence pages={parsePageString(pageString)} currentIndex={currentStep} />

            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-muted-foreground mb-2">SIMULATION PROGRESS</p>
                  <div
                    className="text-3xl"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    <span className="text-primary">{currentStep + 1}</span>
                    <span className="text-muted-foreground"> / {results[0]?.steps.length || 0}</span>
                  </div>
                </div>

                <div>
                  {isStepMode && (
                    <p
                      className="text-xs text-muted-foreground mb-3 text-right"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      Use ← → keys or Space to navigate • ESC to reset
                    </p>
                  )}
                  <div className="flex gap-4">
                    {isStepMode && (
                      <>
                        <button
                          onClick={prevStep}
                          disabled={currentStep === 0}
                          className="px-6 py-3 bg-secondary text-secondary-foreground rounded hover:bg-muted transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          PREV
                        </button>
                        <button
                          onClick={nextStep}
                          disabled={currentStep === results[0]?.steps.length - 1}
                          className="px-6 py-3 bg-primary text-primary-foreground rounded hover:opacity-90 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          NEXT
                        </button>
                      </>
                    )}
                    <button
                      onClick={reset}
                      className="flex items-center gap-2 px-6 py-3 bg-destructive text-destructive-foreground rounded hover:opacity-90 transition-all"
                    >
                      <RotateCcw size={20} />
                      RESET
                    </button>
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${((currentStep + 1) / (results[0]?.steps.length || 1)) * 100}%`,
                    background: 'linear-gradient(90deg, var(--primary), var(--accent))',
                    boxShadow: '0 0 10px var(--primary)',
                  }}
                />
              </div>
            </div>


            {/* Algorithm Simulators */}
            <div className="grid lg:grid-cols-2 gap-6 mb-8">
              {results.map((result) => (
                <AlgorithmSimulator
                  key={result.algorithm}
                  result={result}
                  currentStep={isStepMode ? currentStep : result.steps.length - 1}
                />
              ))}
            </div>

            {/* Comparison Chart */}
            <ComparisonChart results={results} />
          </>
        )}
      </div>
    </div>
  );
}
