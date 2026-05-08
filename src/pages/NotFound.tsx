import { Link } from 'react-router-dom';
import hushhLogo from '../components/images/Hushhogo.png';

const quickLinks = [
  { to: '/discover-fund-a', label: 'Fund A' },
  { to: '/community', label: 'Community' },
  { to: '/faq', label: 'FAQ' },
  { to: '/about/leadership', label: 'Leadership' },
];

export default function NotFound() {
  return (
    <main className="relative overflow-hidden bg-[#050816] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(19,91,236,0.24),transparent_38%),radial-gradient(circle_at_bottom_right,rgba(67,56,202,0.18),transparent_30%)]" />

      <div className="relative mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-6xl items-center px-6 py-16 sm:px-8 lg:px-10">
        <div className="grid w-full gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <section className="max-w-2xl">
            <Link
              to="/"
              className="mb-8 inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 transition hover:border-white/20 hover:bg-white/10"
            >
              <img
                src={hushhLogo}
                alt="Hushh logo"
                className="h-9 w-9 rounded-xl object-contain"
              />
              <span className="font-medium tracking-[0.24em] uppercase">Hushh Technologies</span>
            </Link>

            <p className="text-sm font-medium uppercase tracking-[0.35em] text-[#7fb0ff]">
              Error 404
            </p>
            <h1 className="mt-5 max-w-xl text-5xl font-semibold tracking-tight text-white sm:text-6xl">
              Page not found.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-white/70">
              The page you requested does not exist, may have moved, or the link may be outdated.
              You can head back to the homepage or jump to one of the sections people visit most.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link
                to="/"
                className="inline-flex items-center justify-center rounded-full bg-[#135bec] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2d70f0]"
              >
                Back to Home
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/10"
              >
                Contact Hushh
              </Link>
            </div>
          </section>

          <aside className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl shadow-black/30 backdrop-blur">
            <div className="flex items-end gap-3">
              <span className="text-7xl font-black leading-none text-white/10 sm:text-8xl">
                404
              </span>
              <span className="mb-2 text-sm uppercase tracking-[0.3em] text-white/45">
                Lost Route
              </span>
            </div>

            <div className="mt-8 space-y-4">
              <p className="text-sm font-medium uppercase tracking-[0.28em] text-white/50">
                Popular destinations
              </p>
              <div className="flex flex-wrap gap-3">
                {quickLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="rounded-full border border-white/10 bg-[#0e1426] px-4 py-2 text-sm text-white/80 transition hover:border-[#135bec]/60 hover:text-white"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-[#135bec]/20 bg-[#0b1020] p-5">
              <p className="text-sm text-white/70">
                If you followed a link from somewhere else, the destination may have changed.
                Returning home is the fastest way to reorient.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
