import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  type ChartOptions,
  type ChartData,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { type ReactNode } from 'react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const GRID = 'rgba(255,255,255,0.06)';
const TICK = '#64748b';

const baseOptions: ChartOptions<'line' | 'bar'> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: '#94a3b8', font: { size: 11 } } },
  },
  scales: {
    x: { grid: { color: GRID }, ticks: { color: TICK } },
    y: { grid: { color: GRID }, ticks: { color: TICK }, beginAtZero: true },
  },
};

interface ChartCardProps {
  title: string;
  children: ReactNode;
  className?: string;
}

function ChartCard({ title, children, className }: ChartCardProps) {
  return (
    <div className={`card p-5 ${className ?? ''}`}>
      <h3 className="font-display font-semibold text-white text-sm mb-4">{title}</h3>
      <div className="h-64">{children}</div>
    </div>
  );
}

export function RevenueLineChart({ data }: { data: { label: string; value: number }[] }) {
  const chartData: ChartData<'line'> = {
    labels: data.map((d) => d.label),
    datasets: [
      {
        label: 'Revenus (XOF)',
        data: data.map((d) => d.value),
        borderColor: '#2563EB',
        backgroundColor: (ctx) => {
          const { ctx: c, chartArea } = ctx.chart;
          if (!chartArea) return 'rgba(37,99,235,0.1)';
          const g = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          g.addColorStop(0, 'rgba(37,99,235,0.3)');
          g.addColorStop(1, 'rgba(37,99,235,0)');
          return g;
        },
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointBackgroundColor: '#2563EB',
      },
    ],
  };
  return (
    <ChartCard title="Évolution des revenus">
      <Line data={chartData} options={baseOptions as ChartOptions<'line'>} />
    </ChartCard>
  );
}

export function CouponsBarChart({ data }: { data: { label: string; value: number }[] }) {
  const chartData: ChartData<'bar'> = {
    labels: data.map((d) => d.label),
    datasets: [
      {
        label: 'Coupons générés',
        data: data.map((d) => d.value),
        backgroundColor: '#10B981',
        borderRadius: 6,
        barThickness: 24,
      },
    ],
  };
  return (
    <ChartCard title="Coupons générés (7 derniers jours)">
      <Bar data={chartData} options={baseOptions as ChartOptions<'bar'>} />
    </ChartCard>
  );
}

export function PlanDoughnut({ data }: { data: { label: string; value: number; color: string }[] }) {
  const chartData: ChartData<'doughnut'> = {
    labels: data.map((d) => d.label),
    datasets: [
      {
        data: data.map((d) => d.value),
        backgroundColor: data.map((d) => d.color),
        borderWidth: 0,
      },
    ],
  };
  const options: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { color: '#94a3b8', font: { size: 11 }, padding: 12 } },
    },
  };
  return (
    <ChartCard title="Répartition des plans">
      <Doughnut data={chartData} options={options} />
    </ChartCard>
  );
}

export function CountriesBar({ data }: { data: { label: string; value: number }[] }) {
  const chartData: ChartData<'bar'> = {
    labels: data.map((d) => d.label),
    datasets: [
      {
        label: 'Utilisateurs',
        data: data.map((d) => d.value),
        backgroundColor: '#0EA5E9',
        borderRadius: 6,
        barThickness: 18,
      },
    ],
  };
  return (
    <ChartCard title="Top pays">
      <Bar data={chartData} options={{ ...baseOptions, indexAxis: 'y' } as ChartOptions<'bar'>} />
    </ChartCard>
  );
}
