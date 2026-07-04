import React from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

export default function ProgressChart({ entries }) {
  const data = {
    labels: entries.map((e) => new Date(e.evaluated_at).toLocaleDateString()),
    datasets: [
      {
        label: "Progress %",
        data: entries.map((e) => e.progress_pct),
        borderColor: "#F5A623",
        backgroundColor: "rgba(245,166,35,0.12)",
        fill: true,
        tension: 0.35,
        pointBackgroundColor: "#F5A623",
        pointRadius: 3,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: "#7FA8C9", font: { size: 10 } }, grid: { color: "rgba(127,168,201,0.08)" } },
      y: {
        min: 0,
        max: 100,
        ticks: { color: "#7FA8C9", font: { size: 10 } },
        grid: { color: "rgba(127,168,201,0.08)" },
      },
    },
  };

  if (entries.length === 0) {
    return <p className="text-sm text-steel-400">Not enough data yet — upload a second image to see the trend.</p>;
  }

  return <Line data={data} options={options} />;
}
