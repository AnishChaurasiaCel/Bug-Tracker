import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useChartTheme } from '../hooks/useChartTheme';

export interface DistributionDatum {
  key: string;
  label: string;
  /** Longer name for the tooltip and accessible summary when the axis `label` is abbreviated. */
  fullLabel?: string;
  count: number;
  color: string;
}

interface DistributionBarChartProps {
  data: DistributionDatum[];
  /** Accessible name; the per-category counts are appended automatically. */
  title?: string;
}

/** A count's share of the chart total as a whole percentage; 0% when the total is 0. */
function formatShare(count: number, total: number): string {
  return `${total > 0 ? Math.round((count / total) * 100) : 0}%`;
}

export default function DistributionBarChart({ data, title = 'Distribution' }: DistributionBarChartProps) {
  const chart = useChartTheme();
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const summary = `${title}: ${data.map((d) => `${d.fullLabel ?? d.label} ${d.count} (${formatShare(d.count, total)})`).join(', ')}`;
  const fullLabelOf = (label: string) => data.find((d) => d.label === label)?.fullLabel ?? label;

  return (
    <div role="img" aria-label={summary}>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} barCategoryGap="24%" margin={{ top: 20, right: 4, bottom: 0, left: -12 }}>
          <CartesianGrid vertical={false} stroke={chart.grid} strokeDasharray="4 4" />
          <XAxis
            dataKey="label"
            tick={{ fill: chart.axis, fontSize: 12 }}
            axisLine={{ stroke: chart.axisLine }}
            tickLine={false}
            tickMargin={8}
            interval={0}
          />
          <YAxis allowDecimals={false} tick={{ fill: chart.axis, fontSize: 12 }} axisLine={false} tickLine={false} width={40} />
          <Tooltip
            cursor={{ fill: chart.cursor, radius: 6 }}
            formatter={(value) => [`${value} (${formatShare(Number(value), total)})`, 'Bugs']}
            labelFormatter={(label) => fullLabelOf(String(label))}
            contentStyle={{
              backgroundColor: chart.tooltipBg,
              border: `1px solid ${chart.tooltipBorder}`,
              borderRadius: 8,
              boxShadow: '0 4px 12px rgb(0 0 0 / 0.08)',
              color: chart.tooltipText,
              fontSize: 12,
              padding: '6px 10px',
            }}
            itemStyle={{ color: chart.tooltipText }}
            labelStyle={{ color: chart.tooltipText, fontWeight: 600, marginBottom: 2 }}
          />
          <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={44}>
            {data.map((entry) => (
              <Cell key={entry.key} fill={entry.color} />
            ))}
            <LabelList dataKey="count" position="top" offset={6} style={{ fill: chart.label, fontSize: 12, fontWeight: 600 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
