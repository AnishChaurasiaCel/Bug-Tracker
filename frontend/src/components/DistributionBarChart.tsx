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
      <BarChart data={data} barCategoryGap="24%" margin={{ top: 16, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={chart.grid} strokeDasharray="4 4" />
        <XAxis
          dataKey="label"
          tick={{ fill: chart.axis, fontSize: 11 }}
          tickMargin={8}
          axisLine={{ stroke: chart.axisLine }}
          tickLine={false}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fill: chart.axis, fontSize: 11 }}
          tickMargin={4}
          axisLine={false}
          tickLine={false}
          width={32}
        />
        <Tooltip
          cursor={{ fill: chart.cursor }}
          wrapperStyle={{ outline: 'none' }}
          contentStyle={{
            backgroundColor: chart.tooltipBg,
            border: `1px solid ${chart.tooltipBorder}`,
            borderRadius: 8,
            boxShadow: '0 8px 20px rgb(15 23 42 / 0.12)',
            color: chart.tooltipText,
            fontSize: 12,
          }}
          itemStyle={{ color: chart.tooltipText }}
          labelStyle={{ color: chart.tooltipText, fontWeight: 600, marginBottom: 4 }}
        />
        <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={36}>
          {data.map((entry) => (
            <Cell key={entry.key} fill={entry.color} />
          ))}
          <LabelList
            dataKey="count"
            position="top"
            offset={8}
            style={{ fill: chart.label, fontSize: 11, fontWeight: 600 }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
