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

interface AlgorithmSimulatorProps {
  result: SimulationResult;
  currentStep: number;
}

const algorithmColors: Record<string, string> = {
  FIFO: 'var(--fifo-color)',
  LRU: 'var(--lru-color)',
  LFU: 'var(--lfu-color)',
  OPTIMAL: 'var(--optimal-color)',
};

export function AlgorithmSimulator({ result, currentStep }: AlgorithmSimulatorProps) {
  const step = result.steps[currentStep];
  const color = algorithmColors[result.algorithm];

  return (
    <div
      className="bg-card border rounded-lg p-6 transition-all duration-300 hover:shadow-2xl animate-fade-in"
      style={{
        borderColor: color,
        borderWidth: '2px',
        boxShadow: `0 0 20px ${color}15`,
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3
          className="text-4xl tracking-tight"
          style={{ fontFamily: 'var(--font-display)', color }}
        >
          {result.algorithm}
        </h3>
        <div
          className={`px-4 py-2 rounded text-sm ${!step?.isHit ? 'animate-pulse-glow' : ''}`}
          style={{
            backgroundColor: `${color}20`,
            color: color,
            fontFamily: 'var(--font-mono)',
          }}
        >
          {step?.isHit ? 'HIT' : 'FAULT'}
        </div>
      </div>

      {/* Current Page */}
      <div className="mb-6">
        <p className="text-sm text-muted-foreground mb-2">CURRENT PAGE</p>
        <div
          className="inline-flex items-center justify-center w-20 h-20 rounded text-3xl border-2"
          style={{
            backgroundColor: `${color}10`,
            borderColor: color,
            color: color,
            fontFamily: 'var(--font-mono)',
          }}
        >
          {step?.page}
        </div>
      </div>

      {/* Memory Frames */}
      <div className="mb-6">
        <p className="text-sm text-muted-foreground mb-3">MEMORY FRAMES</p>
        <div className="flex gap-3">
          {step?.frames.map((frame, index) => (
            <div
              key={index}
              className="flex-1 h-24 rounded border-2 flex items-center justify-center text-2xl transition-all duration-500"
              style={{
                backgroundColor:
                  step.replacedIndex === index && !step.isHit
                    ? `${color}20`
                    : 'var(--input-background)',
                borderColor:
                  step.replacedIndex === index && !step.isHit
                    ? color
                    : 'var(--border)',
                color: frame !== null ? color : 'var(--muted-foreground)',
                fontFamily: 'var(--font-mono)',
                transform: step.replacedIndex === index && !step.isHit ? 'scale(1.05)' : 'scale(1)',
                boxShadow:
                  step.replacedIndex === index && !step.isHit
                    ? `0 0 20px ${color}40, inset 0 0 20px ${color}10`
                    : 'none',
              }}
            >
              {frame !== null ? frame : '—'}
            </div>
          ))}
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-3 gap-4">
        <div>
          <p className="text-xs text-muted-foreground mb-1">FAULTS</p>
          <p
            className="text-2xl"
            style={{ fontFamily: 'var(--font-mono)', color }}
          >
            {result.steps.slice(0, currentStep + 1).filter((s) => !s.isHit).length}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-1">HITS</p>
          <p
            className="text-2xl"
            style={{ fontFamily: 'var(--font-mono)', color }}
          >
            {result.steps.slice(0, currentStep + 1).filter((s) => s.isHit).length}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-1">HIT RATIO</p>
          <p
            className="text-2xl"
            style={{ fontFamily: 'var(--font-mono)', color }}
          >
            {(
              (result.steps.slice(0, currentStep + 1).filter((s) => s.isHit).length /
                (currentStep + 1)) *
              100
            ).toFixed(0)}
            %
          </p>
        </div>
      </div>
    </div>
  );
}
