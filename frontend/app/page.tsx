import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute left-[8%] top-[12%] h-72 w-72 rounded-full bg-violet-600/20 blur-[120px]" />
        <div className="absolute right-[5%] top-[18%] h-80 w-80 rounded-full bg-fuchsia-500/15 blur-[130px]" />
        <div className="absolute bottom-[5%] left-1/2 h-72 w-72 rounded-full bg-cyan-400/10 blur-[120px]" />
      </div>

      <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
        <Link href="/" className="text-xl font-bold tracking-tight">
          FixPika<span className="text-violet-400"> AI</span>
        </Link>

        <div className="hidden items-center gap-8 text-sm text-zinc-300 md:flex">
          <a href="#features" className="transition hover:text-white">
            Features
          </a>
          <a href="#workflow" className="transition hover:text-white">
            How it works
          </a>
          <a href="#pricing" className="transition hover:text-white">
            Pricing
          </a>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-full px-4 py-2 text-sm text-zinc-300 transition hover:text-white"
          >
            Log in
          </Link>

          <Link
            href="/signup"
            className="glow-button rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:scale-[1.03]"
          >
            Start free
          </Link>
        </div>
      </nav>

      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-24 pt-20 text-center lg:px-10 lg:pt-28">
        <div className="mx-auto mb-7 inline-flex rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm text-violet-200 backdrop-blur-xl">
          ✦ Smart photo proofing for photographers
        </div>

        <h1 className="mx-auto max-w-5xl text-5xl font-bold tracking-[-0.04em] sm:text-6xl lg:text-8xl">
          <span className="gradient-text">
            Turn photo selection
          </span>
          <br />
          into a beautiful experience.
        </h1>

        <p className="mx-auto mt-7 max-w-2xl text-base leading-7 text-zinc-400 sm:text-lg">
          FixPika AI helps photographers organize projects, share beautiful
          client galleries, collect selections, and finalize photos faster.
        </p>

        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
          <Link
            href="/signup"
            className="glow-button rounded-2xl bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 px-7 py-4 font-semibold text-white transition hover:scale-[1.02]"
          >
            Start free trial →
          </Link>

          <a
            href="#workflow"
            className="rounded-2xl border border-white/10 bg-white/[0.04] px-7 py-4 font-semibold text-white backdrop-blur-xl transition hover:bg-white/[0.08]"
          >
            See how it works
          </a>
        </div>

        <div className="relative mx-auto mt-20 max-w-5xl">
          <div className="absolute inset-10 rounded-[3rem] bg-violet-500/20 blur-[80px]" />

          <div className="glass glow-violet relative rounded-[2rem] p-3 sm:p-5">
            <div className="rounded-[1.5rem] border border-white/10 bg-black/30 p-4 sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <div className="text-left">
                  <p className="text-xs text-zinc-500">PROJECT</p>
                  <p className="mt-1 font-semibold">Summer Wedding</p>
                </div>

                <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300">
                  Client selection active
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-violet-500/30 via-fuchsia-500/20 to-cyan-400/20"
                  >
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,.35),transparent_25%),linear-gradient(135deg,rgba(139,92,246,.4),rgba(236,72,153,.25),rgba(34,211,238,.2))]" />
                    <div className="absolute bottom-3 left-3 rounded-full bg-black/40 px-2 py-1 text-[10px] text-white backdrop-blur-md">
                      Photo 0{item}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="relative z-10 mx-auto max-w-7xl px-6 py-24 lg:px-10">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            ["01", "Beautiful client galleries", "Give clients a premium, distraction-free selection experience."],
            ["02", "Simple photo selection", "Clients can review, favorite and submit their final choices."],
            ["03", "Photographer control", "Projects, albums, selections and final delivery stay organized."],
          ].map(([number, title, description]) => (
            <div key={number} className="glass rounded-3xl p-7 transition hover:-translate-y-1">
              <span className="text-sm text-violet-400">{number}</span>
              <h2 className="mt-8 text-xl font-semibold">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-zinc-400">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="workflow" className="relative z-10 mx-auto max-w-4xl px-6 py-24 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-400">
          Simple workflow
        </p>

        <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          Shoot. Share. Select. Finalize.
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-zinc-400">
          From your first upload to the final selection, FixPika keeps the
          entire client proofing workflow in one place.
        </p>
      </section>

      <section id="pricing" className="relative z-10 mx-auto max-w-3xl px-6 py-24">
        <div className="glass glow-violet rounded-[2rem] p-8 text-center sm:p-12">
          <p className="text-sm text-violet-300">PHOTOGRAPHERS</p>
          <h2 className="mt-4 text-4xl font-bold">Start your workflow free.</h2>
          <p className="mx-auto mt-4 max-w-xl text-zinc-400">
            Build your projects, share client galleries and simplify photo
            selection.
          </p>

          <Link
            href="/signup"
            className="glow-button mt-8 inline-flex rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-7 py-4 font-semibold"
          >
            Create photographer account
          </Link>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/10 px-6 py-8 text-center text-sm text-zinc-500">
        © 2026 FixPika AI. Built for photographers.
      </footer>
    </main>
  );
}
