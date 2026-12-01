import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useChartTheme } from '../hooks/useChartTheme';

export interface DistributionDatum {
  key: string;
  label: string;
  count: number;
  color: string;
}

export default function DistributionBarChart({ data }: { data: DistributionDatum[] }) {
  const chart = useChartTheme();

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} barCategoryGap="20%">
        <CartesianGrid vertical={false} stroke={chart.grid} />
        <XAxis dataKey="label" tick={{ fill: chart.axis, fontSize: 12 }} axisLine={{ stroke: chart.axisLine }} tickLine={false} />
        <YAxis allowDecimals={false} tick={{ fill: chart.axis, fontSize: 12 }} axisLine={false} tickLine={false} width={32} />
        <Tooltip
          cursor={{ fill: chart.cursor }}
          contentStyle={{
            backgroundColor: chart.tooltipBg,
            border: `1px solid ${chart.tooltipBorder}`,
            borderRadius: 6,
            color: chart.tooltipText,
          }}
          itemStyle={{ color: chart.tooltipText }}
          labelStyle={{ color: chart.tooltipText }}
        />
        <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={32}>
          {data.map((entry) => (
            <Cell key={entry.key} fill={entry.color} />
          ))}
          <LabelList dataKey="count" position="top" style={{ fill: chart.label, fontSize: 12 }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
