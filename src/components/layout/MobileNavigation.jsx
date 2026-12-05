import { NavLink } from 'react-router-dom';
import { usePlan } from '../../context/PlanContext.jsx';
import { NAV_LINKS } from './navLinks.js';

export default function MobileNavigation() {
  const { plan } = usePlan();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-sm md:hidden"
    >
      <ul className="grid grid-cols-3">
        {NAV_LINKS.map(({ to, label, icon: Icon, end, showCount }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex min-h-[56px] flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-semibold transition-colors ${
                  isActive ? 'text-blue-600' : 'text-slate-500 hover:text-slate-800'
                }`
              }
            >
              <span className="relative inline-flex items-center justify-center">
                <Icon className="h-5 w-5" aria-hidden="true" />
                {showCount && plan.length > 0 && (
                  <span className="absolute -right-2.5 -top-1.5 inline-flex min-w-[1.1rem] items-center justify-center rounded-full bg-blue-600 px-1 py-0.5 text-[10px] font-bold leading-none text-white ring-2 ring-white">
                    {plan.length}
                  </span>
                )}
              </span>
              <span className="truncate">{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
