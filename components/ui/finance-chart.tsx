"use client";

import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from "recharts";

interface FinanceChartProps {
  data?: { date: string; value: number }[];
}

export function FinanceChart({ data = [] }: FinanceChartProps) {
  if (data.length === 0) {
    return (
      <div className="h-[340px] w-full bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-xl flex items-center justify-center">
        <p className="text-slate-600 font-medium italic">Aguardando dados de faturamento...</p>
      </div>
    );
  }

  return (
    <div className="h-[340px] w-full bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-xl">
      <h3 className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] mb-6 ml-2">
        Fluxo de Receita
      </h3>
      
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 0, left: -20, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis 
            dataKey="date" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: "#475569", fontSize: 11, fontWeight: "700" }}
            tickMargin={14}
            height={40}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: "#475569", fontSize: 11 }}
          />
          <Tooltip 
            cursor={{ fill: '#f8fafc' }}
            contentStyle={{ 
              borderRadius: '20px', 
              border: 'none', 
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
              fontSize: '12px'
            }}
            labelStyle={{ color: "#0f172a", fontWeight: 600 }}
            itemStyle={{ color: "#334155" }}
            formatter={(value) =>
              [
                new Intl.NumberFormat("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                }).format(Number(value || 0)),
                "Receita",
              ]
            }
          />
          <Bar 
            dataKey="value" 
            radius={[8, 8, 8, 8]} 
            maxBarSize={32}
          >
            {data.map((entry, index) => (
              <Cell 
                key={`cell-${index}`}       
                fill={index === data.length - 1 ? "#0f172a" : "#cbd5e1"}
                className="hover:fill-emerald-500 transition-all duration-300 cursor-pointer"
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
