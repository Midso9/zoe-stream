export default function AppHeader({
  children,
  maxWidth = "max-w-3xl",
}: {
  children?: React.ReactNode;
  maxWidth?: string;
}) {
  return (
    <header className="border-b border-line/60">
      <div className={`mx-auto flex ${maxWidth} items-center justify-between px-4 py-5 sm:px-6`}>
        <a href="/" className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-pulse_dot rounded-full bg-amber" />
          </span>
          <span className="font-display text-lg tracking-tight text-paper">
            zoe stream
          </span>
        </a>
        {children}
      </div>
    </header>
  );
}
