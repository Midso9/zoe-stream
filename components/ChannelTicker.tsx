const CHANNELS = [
  "TF1", "France 2", "M6", "Canal+", "beIN Sports", "RMC Sport",
  "Netflix", "Disney+", "Prime Video", "Paramount+", "Eurosport",
  "TMC", "W9", "Arte", "France 24", "Discovery", "OCS",
];

export default function ChannelTicker() {
  const row = [...CHANNELS, ...CHANNELS];
  return (
    <div className="overflow-hidden border-y border-line/60 bg-panel/50 py-3">
      <div className="flex w-max animate-ticker gap-10 text-sm text-muted">
        {row.map((name, i) => (
          <span key={i} className="flex items-center gap-2 whitespace-nowrap">
            <span className="h-1 w-1 rounded-full bg-signal/70" />
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}
