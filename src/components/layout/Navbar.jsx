import { Link, NavLink } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { usePlan } from '../../context/PlanContext.jsx';
import { NAV_LINKS } from './navLinks.js';

export default function Navbar() {
  const { plan } = usePlan();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link to="/" className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-offset-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg">
              Campus Activity Planner
            </p>
            <p className="hidden truncate text-xs text-slate-500 sm:block">
              Air University · Aerospace &amp; Aviation Campus, Kamra
            </p>
          </div>
        </Link>

        <nav aria-label="Primary navigation" className="hidden md:block">
          <ul className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
            {NAV_LINKS.map(({ to, label, icon: Icon, end, showCount }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:bg-white/50 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                  {showCount && plan.length > 0 && (
                    <span className="inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-blue-600 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-white">
                      {plan.length}
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
