import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { categoryColor } from '../../utils/formatters.js';

export default function CategoryBarChart({ data }) {
  return (
    <figure>
      <div className="h-72 w-full" role="img" aria-label={`Bar chart of shortlisted activities by category: ${data.map((d) => `${d.category} ${d.count}`).join(', ')}`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="category" interval={0} angle={-20} textAnchor="end" height={64} tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} label={{ value: 'Activities', angle: -90, position: 'insideLeft', offset: 28, fontSize: 12 }} />
            <Tooltip cursor={{ fill: 'rgba(31,111,209,0.08)' }} />
            <Bar dataKey="count" name="Shortlisted activities" radius={[4, 4, 0, 0]}>
              {data.map((d) => <Cell key={d.category} fill={categoryColor(d.category)} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="mt-2 text-center text-sm text-navy-500">Shortlisted activities by category</figcaption>
    </figure>
  );
}
