import { NavLink } from 'react-router-dom';
import { usePlan } from '../../context/PlanContext.jsx';
import { NAV_LINKS } from './navLinks.js';

export default function MobileNavigation() {
  const { plan } = usePlan();
  return (
    <nav aria-label="Main (mobile)" className="fixed inset-x-0 bottom-0 z-30 border-t border-navy-300/40 bg-white md:hidden">
      <ul className="grid grid-cols-3">
        {NAV_LINKS.map(({ to, label, icon: Icon, end, showCount }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium ${isActive ? 'text-beacon' : 'text-navy-500'}`
              }
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {label}
              {showCount && plan.length > 0 && (
                <span className="absolute right-[28%] top-1 rounded-full bg-beacon px-1.5 text-[10px] font-semibold text-white">{plan.length}</span>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
