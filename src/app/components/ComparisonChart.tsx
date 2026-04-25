import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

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

interface ComparisonChartProps {
  results: SimulationResult[];
}

const algorithmColors: Record<string, string> = {
  FIFO: '#00d9ff',
  LRU: '#00ff88',
  LFU: '#ff8c00',
  OPTIMAL: '#ff00ff',
};

export function ComparisonChart({ results }: ComparisonChartProps) {
  const chartData = results.map((result) => ({
    algorithm: result.algorithm,
    'Page Faults': result.pageFaults,
    'Page Hits': result.pageHits,
    'Hit Ratio (%)': result.hitRatio.toFixed(1),
  }));

  // Find best performing algorithms
  const minFaults = Math.min(...results.map((r) => r.pageFaults));
  const maxHitRatio = Math.max(...results.map((r) => r.hitRatio));

  return (
    <div className="bg-card border border-border rounded-lg p-8">
      <h3
        className="text-3xl tracking-tight mb-6"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        PERFORMANCE COMPARISON
      </h3>

      {/* Summary Table */}
      <div className="overflow-x-auto mb-8">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th
                className="text-left py-4 px-4 text-muted-foreground"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                ALGORITHM
              </th>
              <th
                className="text-right py-4 px-4 text-muted-foreground"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                PAGE FAULTS
              </th>
              <th
                className="text-right py-4 px-4 text-muted-foreground"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                PAGE HITS
              </th>
              <th
                className="text-right py-4 px-4 text-muted-foreground"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                HIT RATIO
              </th>
            </tr>
          </thead>
          <tbody>
            {results.map((result) => {
              const isBestFaults = result.pageFaults === minFaults;
              const isBestHitRatio = result.hitRatio === maxHitRatio;

              return (
                <tr
                  key={result.algorithm}
                  className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                  style={{
                    backgroundColor:
                      isBestFaults && isBestHitRatio
                        ? `${algorithmColors[result.algorithm]}10`
                        : 'transparent',
                  }}
                >
                  <td
                    className="py-4 px-4 text-xl"
                    style={{
                      fontFamily: 'var(--font-display)',
                      color: algorithmColors[result.algorithm],
                    }}
                  >
                    {result.algorithm}
                    {isBestFaults && isBestHitRatio && (
                      <span className="ml-2 text-xs" style={{ color: 'var(--accent)' }}>
                        ★ BEST
                      </span>
                    )}
                  </td>
                  <td
                    className="text-right py-4 px-4 text-xl"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      color: isBestFaults ? algorithmColors[result.algorithm] : 'inherit',
                    }}
                  >
                    {result.pageFaults}
                    {isBestFaults && (
                      <span className="ml-2 text-xs" style={{ color: 'var(--accent)' }}>
                        ★
                      </span>
                    )}
                  </td>
                  <td
                    className="text-right py-4 px-4 text-xl"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {result.pageHits}
                  </td>
                  <td
                    className="text-right py-4 px-4 text-xl"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      color: isBestHitRatio ? algorithmColors[result.algorithm] : 'inherit',
                    }}
                  >
                    {result.hitRatio.toFixed(2)}%
                    {isBestHitRatio && (
                      <span className="ml-2 text-xs" style={{ color: 'var(--accent)' }}>
                        ★
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Bar Charts */}
      <div className="grid md:grid-cols-2 gap-8">
        {/* Page Faults Chart */}
        <div>
          <h4 className="text-sm text-muted-foreground mb-4 uppercase tracking-wide">
            Page Faults Comparison
          </h4>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis
                dataKey="algorithm"
                stroke="#8a8a9a"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
              />
              <YAxis
                stroke="#8a8a9a"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#13131a',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '6px',
                  fontFamily: 'var(--font-mono)',
                }}
                labelStyle={{ color: '#f0f0f5' }}
              />
              <Bar dataKey="Page Faults" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={algorithmColors[entry.algorithm]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Hit Ratio Chart */}
        <div>
          <h4 className="text-sm text-muted-foreground mb-4 uppercase tracking-wide">
            Hit Ratio Comparison
          </h4>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis
                dataKey="algorithm"
                stroke="#8a8a9a"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
              />
              <YAxis
                stroke="#8a8a9a"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#13131a',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '6px',
                  fontFamily: 'var(--font-mono)',
                }}
                labelStyle={{ color: '#f0f0f5' }}
              />
              <Bar dataKey="Hit Ratio (%)" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={algorithmColors[entry.algorithm]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Analysis */}
      <div className="mt-8 p-6 bg-muted/30 rounded border border-border/50">
        <h4 className="text-sm text-muted-foreground mb-3 uppercase tracking-wide">
          Algorithm Analysis
        </h4>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-foreground mb-2">
              <span style={{ color: 'var(--fifo-color)' }}>■</span>{' '}
              <strong>FIFO (First-In-First-Out):</strong> Simplest algorithm, replaces the oldest
              page in memory. May suffer from Bélády's anomaly.
            </p>
            <p className="text-foreground">
              <span style={{ color: 'var(--lru-color)' }}>■</span>{' '}
              <strong>LRU (Least Recently Used):</strong> Replaces the page that hasn't been used
              for the longest time. Generally performs well but requires tracking usage.
            </p>
          </div>
          <div>
            <p className="text-foreground mb-2">
              <span style={{ color: 'var(--lfu-color)' }}>■</span>{' '}
              <strong>LFU (Least Frequently Used):</strong> Replaces the page with the lowest
              access frequency. Can struggle with changing access patterns.
            </p>
            <p className="text-foreground">
              <span style={{ color: 'var(--optimal-color)' }}>■</span>{' '}
              <strong>OPTIMAL:</strong> Theoretical best algorithm that replaces the page not needed
              for the longest future time. Impossible to implement in practice.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
