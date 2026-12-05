import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { categoryColor } from '../../utils/formatters.js';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  const count = payload[0].value;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
      <p className="font-semibold text-slate-900">{label}</p>
      <p className="mt-0.5 text-slate-600">
        <span className="font-bold text-blue-600">{count}</span>{' '}
        {count === 1 ? 'shortlisted activity' : 'shortlisted activities'}
      </p>
    </div>
  );
}

export default function CategoryBarChart({ data }) {
  return (
    <figure className="w-full min-w-0">
      <div
        className="h-72 w-full min-w-0 sm:h-80"
        role="img"
        aria-label={`Bar chart of shortlisted activities by category: ${data
          .map((d) => `${d.category} ${d.count}`)
          .join(', ')}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 12, right: 12, left: -12, bottom: 16 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis
              dataKey="category"
              interval={0}
              angle={-22}
              textAnchor="end"
              height={68}
              tick={{ fontSize: 11, fill: '#475569' }}
              tickLine={false}
              axisLine={{ stroke: '#CBD5E1' }}
            />
            <YAxis
              allowDecimals={false}
              width={40}
              tick={{ fontSize: 11, fill: '#475569' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(37, 99, 235, 0.06)' }} />
            <Bar dataKey="count" name="Shortlisted activities" radius={[6, 6, 0, 0]} maxBarSize={56}>
              {data.map((d) => (
                <Cell key={d.category} fill={categoryColor(d.category)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="mt-1 text-center text-xs text-slate-500">
        Number of shortlisted activities grouped by category
      </figcaption>
    </figure>
  );
}
