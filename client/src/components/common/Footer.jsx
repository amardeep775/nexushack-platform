import { Link } from 'react-router-dom';
import { Cpu, Github, Globe, Mail, MapPin, Terminal } from 'lucide-react';

export default function Footer() {
  return (
    <footer id="contact" className="relative border-t border-white/10 bg-[#03050d]/90 pt-16 pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500">
                <Cpu className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-white">NEXUSHACK 2027</h3>
                <p className="font-mono text-xs text-cyan-400">CODE THE AUTONOMOUS FUTURE</p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              A flagship 36-hour global engineering hackathon bringing together student innovators,
              AI researchers, and builders to ship production-grade prototypes.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-300">
              <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
                <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                Bengaluru &amp; Global Hybrid
              </span>
              <a
                href="mailto:hello@nexushack.dev"
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 transition hover:border-violet-400/50 hover:text-white"
              >
                <Mail className="h-3.5 w-3.5 text-violet-400" />
                hello@nexushack.dev
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
              Platform
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/register" className="transition hover:text-cyan-400">
                  Team Registration
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-cyan-400">
                  Team Portal Login
                </Link>
              </li>
              <li>
                <Link to="/login?role=admin" className="transition hover:text-cyan-400">
                  Organizer Admin Console
                </Link>
              </li>
              <li>
                <a href="#themes" className="transition hover:text-cyan-400">
                  Hackathon Tracks
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
              Connect
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <a
                  href="#faq"
                  className="inline-flex items-center gap-2 transition hover:text-cyan-400"
                >
                  <Terminal className="h-4 w-4" /> Rules &amp; FAQ
                </a>
              </li>
              <li>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 transition hover:text-cyan-400"
                >
                  <Github className="h-4 w-4" /> GitHub Community
                </a>
              </li>
              <li>
                <a
                  href="mailto:sponsors@nexushack.dev"
                  className="inline-flex items-center gap-2 transition hover:text-cyan-400"
                >
                  <Globe className="h-4 w-4" /> Sponsor Inquiry
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} NexusHack 2027. Engineered by Amardeep.</p>
          <p className="font-mono text-[11px] text-slate-500">
            REAL-TIME GOOGLE SHEETS SYNC • SECURE RBAC • BUILT FOR BUILDERS
          </p>
        </div>
      </div>
    </footer>
  );
}
