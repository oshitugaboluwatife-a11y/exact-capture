export function AmbientGlow() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
      <div className="absolute -left-40 -top-40 h-[36rem] w-[36rem] rounded-full bg-glow-gold blur-3xl animate-drift" />
      <div className="absolute right-[-10rem] top-1/3 h-[34rem] w-[34rem] rounded-full bg-glow-mint blur-3xl animate-drift-slow" />
      <div className="absolute bottom-[-12rem] left-1/3 h-[30rem] w-[30rem] rounded-full bg-glow-deep blur-3xl animate-drift" />
    </div>
  );
}
