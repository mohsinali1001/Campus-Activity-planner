import { NavLink } from 'react-router-dom';
import { Plane } from 'lucide-react';
import { usePlan } from '../../context/PlanContext.jsx';
import { NAV_LINKS } from './navLinks.js';

export default function Navbar() {
  const { plan } = usePlan();
  return (
    <header className="bg-navy-900 text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2.5">
          <Plane className="h-6 w-6 text-sky-300" aria-hidden="true" />
          <div className="leading-tight">
            <p className="text-lg font-semibold">Campus Activity Planner</p>
            <p className="hidden text-xs text-navy-300 sm:block">Air University – Aerospace &amp; Aviation Campus, Kamra</p>
          </div>
        </div>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex gap-1">
            {NAV_LINKS.map(({ to, label, icon: Icon, end, showCount }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${isActive ? 'bg-white text-navy-900' : 'text-white/85 hover:bg-white/10'}`
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                  {showCount && plan.length > 0 && (
                    <span className="rounded-full bg-beacon px-2 py-0.5 text-xs font-semibold text-white">{plan.length}</span>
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
