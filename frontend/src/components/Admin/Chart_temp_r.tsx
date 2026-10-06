import React from 'react';

interface RealtimeChartProps {
  chartData: number[];
}

export const RealtimeChart: React.FC<RealtimeChartProps> = ({ chartData }) => {
  const svgPoints = chartData
    .map((val, idx) => `${(idx / (chartData.length - 1)) * 380 + 10},${130 - (val / 100) * 100}`)
    .join(' ');

  return (
    <div className="bg-white p-6 rounded-2xl border border-blue-50 shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-gray-900 text-base">Aperçu de l'activité (Flux temps réel)</h3>
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200">
          ● Direct
        </span>
      </div>
      <div className="h-44 w-full">
        <svg className="w-full h-full overflow-visible" viewBox="0 0 400 150">
          <polyline fill="none" stroke="#2563eb" strokeWidth="3" points={svgPoints} />
        </svg>
      </div>
    </div>
  );
};