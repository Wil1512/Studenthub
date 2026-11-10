import React, { useEffect, useState } from 'react';
import { supabase } from '../../services/supabaseClient';

interface RealtimeChartProps {
  chartData?: number[];
}

export const RealtimeChart: React.FC<RealtimeChartProps> = ({ chartData: externalData }) => {
  const [internalData, setInternalData] = useState<number[]>([0]);

  useEffect(() => {
    // Si des données externes sont fournies, on ne fait pas l'appel fetch en double
    if (externalData && externalData.length > 0) return;

    async function fetchPublicationVolume() {
      const { data, error } = await supabase
        .from('publications')
        .select('created_at');

      if (error) {
        console.error('Erreur chargement publications:', error);
        return;
      }

      if (data && data.length > 0) {
        const total = data.length;
        setInternalData([
          Math.max(0, total - 4),
          Math.max(0, total - 3),
          Math.max(0, total - 2),
          Math.max(0, total - 1),
          total
        ]);
      }
    }

    fetchPublicationVolume();
  }, [externalData]);

  // Utilise les données externes si elles existent, sinon les données internes récupérées de Supabase
  const activeData = externalData && externalData.length > 0 ? externalData : internalData;
  const safeData = activeData.length > 0 ? activeData : [0];
  
  const svgPoints = safeData
    .map((val, idx) => {
      const x = safeData.length > 1 ? (idx / (safeData.length - 1)) * 380 + 10 : 200;
      const y = 130 - (Math.min(val, 100) / 100) * 100;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="bg-white p-6 rounded-2xl border border-blue-50 shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-gray-900 text-base">Volume des Publications</h3>
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
          ● En direct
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