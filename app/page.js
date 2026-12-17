export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-slate-950 text-slate-100">
      <div className="max-w-md w-full space-y-4">
        <div className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
          System redo
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          Astro & Norrsken
        </h1>
        <p className="text-slate-400 text-sm">
          Grunden är uppe på Vercel! Nu är vi redo att bygga platsväljaren, live-datan och kameraguiden.
        </p>
      </div>
    </main>
  );
}

