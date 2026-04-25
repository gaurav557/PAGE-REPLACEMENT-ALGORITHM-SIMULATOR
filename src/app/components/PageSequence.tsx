interface PageSequenceProps {
  pages: number[];
  currentIndex: number;
}

export function PageSequence({ pages, currentIndex }: PageSequenceProps) {
  return (
    <div className="bg-card border border-border rounded-lg p-6 mb-8">
      <p className="text-sm text-muted-foreground mb-3 uppercase tracking-wide">
        Page Reference Sequence
      </p>
      <div className="flex flex-wrap gap-2">
        {pages.map((page, index) => (
          <div
            key={index}
            className="transition-all duration-300"
            style={{
              opacity: index <= currentIndex ? 1 : 0.3,
              transform: index === currentIndex ? 'scale(1.1)' : 'scale(1)',
            }}
          >
            <div
              className="w-12 h-12 rounded flex items-center justify-center text-lg border-2 transition-all"
              style={{
                backgroundColor:
                  index === currentIndex ? 'var(--primary)20' : 'var(--input-background)',
                borderColor: index === currentIndex ? 'var(--primary)' : 'var(--border)',
                color: index === currentIndex ? 'var(--primary)' : 'var(--foreground)',
                fontFamily: 'var(--font-mono)',
                boxShadow:
                  index === currentIndex ? '0 0 15px var(--primary)30' : 'none',
              }}
            >
              {page}
            </div>
            {index === currentIndex && (
              <div
                className="text-center text-xs mt-1"
                style={{ color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}
              >
                {index + 1}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
