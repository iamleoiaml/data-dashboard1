
import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  LineChart,
  Line,
  ReferenceLine
} from 'recharts';
import { MonthlyAggregate, SalesRow } from '../types';

interface DashboardProps {
  data: MonthlyAggregate[];
  rawRows: SalesRow[];
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('ko-KR').format(value);
};

const Dashboard: React.FC<DashboardProps> = ({ data, rawRows }) => {
  const totalAnnualSales = data.reduce((sum, item) => sum + item.totalSales, 0);
  const avgMonthlySales = totalAnnualSales / data.length;
  const bestMonth = [...data].sort((a, b) => b.totalSales - a.totalSales)[0];
  
  // 상/하반기 데이터 계산
  const h1Data = data.filter(item => {
    const month = parseInt(item.month.replace('월', ''));
    return month >= 1 && month <= 6;
  });
  const h2Data = data.filter(item => {
    const month = parseInt(item.month.replace('월', ''));
    return month >= 7 && month <= 12;
  });

  const h1Total = h1Data.reduce((sum, item) => sum + item.totalSales, 0);
  const h2Total = h2Data.reduce((sum, item) => sum + item.totalSales, 0);
  const hTotal = h1Total + h2Total;
  const h1Ratio = hTotal > 0 ? (h1Total / hTotal) * 100 : 0;
  const h2Ratio = hTotal > 0 ? (h2Total / hTotal) * 100 : 0;
  const hGrowth = h1Total > 0 ? ((h2Total - h1Total) / h1Total) * 100 : 0;

  // 증감률 데이터 포함 가공
  const chartData = data.map((item, idx) => {
    const prevSales = idx > 0 ? data[idx - 1].totalSales : null;
    const growth = prevSales ? ((item.totalSales - prevSales) / prevSales) * 100 : 0;
    return {
      ...item,
      growth: parseFloat(growth.toFixed(1))
    };
  });

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const salesPayload = payload.find((p: any) => p.dataKey === 'totalSales');
      const growthPayload = payload.find((p: any) => p.dataKey === 'growth');
      
      return (
        <div className="bg-white p-4 border border-slate-200 rounded-lg shadow-xl">
          <p className="text-slate-900 font-bold mb-1">{label}</p>
          {salesPayload && (
            <p className="text-orange-600 font-bold">
              매출: {formatCurrency(Number(salesPayload.value))}원
            </p>
          )}
          {growthPayload && (
            <p className={`text-sm font-bold mt-1 ${growthPayload.value >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              전월 대비: {growthPayload.value > 0 ? '+' : ''}{growthPayload.value}%
            </p>
          )}
          <div className="mt-2 pt-2 border-t border-slate-100">
            <p className="text-xs text-slate-500 uppercase font-bold mb-1 tracking-tight">제품별 매출 구성</p>
            {data.find(d => d.month === label)?.products && 
              Object.entries(data.find(d => d.month === label)!.products).map(([name, val]) => (
                <div key={name} className="flex justify-between gap-4 text-xs mt-1">
                  <span className="text-slate-600">{name}</span>
                  <span className="font-medium text-slate-800">{formatCurrency(val as number)}원</span>
                </div>
              ))
            }
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 transition-shadow hover:shadow-md">
          <p className="text-sm font-semibold text-slate-500 mb-1">총 연간 매출액</p>
          <h3 className="text-2xl font-bold text-slate-900">{formatCurrency(totalAnnualSales)}원</h3>
          <div className="mt-2 flex items-center text-xs font-bold text-emerald-600">
            <span>누적 {rawRows.length}개 트랜잭션 분석됨</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 transition-shadow hover:shadow-md">
          <p className="text-sm font-semibold text-slate-500 mb-1">월 평균 매출액</p>
          <h3 className="text-2xl font-bold text-slate-900">{formatCurrency(Math.round(avgMonthlySales))}원</h3>
          <p className="mt-2 text-xs text-slate-400">전체 {data.length}개월 데이터 평균</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 transition-shadow hover:shadow-md ring-2 ring-orange-100 ring-offset-0">
          <p className="text-sm font-semibold text-slate-500 mb-1">최고 실적 월</p>
          <h3 className="text-2xl font-bold text-orange-600">{bestMonth?.month}</h3>
          <p className="mt-2 text-xs text-slate-500">매출액: {formatCurrency(bestMonth?.totalSales || 0)}원</p>
        </div>
      </div>

      {/* Half-Yearly Comparison Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex-1">
            <h2 className="text-lg font-bold text-slate-900 mb-1">반기별 성과 비교</h2>
            <p className="text-sm text-slate-500">상반기 대비 하반기 성장 흐름을 비교합니다.</p>
            
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">상반기 (1-6월)</p>
                <p className="text-xl font-bold text-slate-800">{formatCurrency(h1Total)}원</p>
                <p className="text-xs font-medium text-slate-500">비중 {h1Ratio.toFixed(1)}%</p>
              </div>
              <div className="space-y-1 border-l border-slate-100 pl-4">
                <p className="text-xs font-bold text-orange-400 uppercase tracking-wider">하반기 (7-12월)</p>
                <p className="text-xl font-bold text-orange-600">{formatCurrency(h2Total)}원</p>
                <p className="text-xs font-medium text-orange-500">비중 {h2Ratio.toFixed(1)}%</p>
              </div>
            </div>
          </div>

          <div className="flex-1 max-w-md bg-slate-50 p-6 rounded-xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold text-slate-700">성장률 인사이트</span>
              <span className={`px-2 py-1 rounded-lg text-xs font-bold ${hGrowth >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                {hGrowth >= 0 ? '상승' : '하락'} {Math.abs(hGrowth).toFixed(1)}%
              </span>
            </div>
            {/* Visual Gauge Bar */}
            <div className="space-y-3">
              <div className="h-4 w-full bg-slate-200 rounded-full overflow-hidden flex">
                <div style={{ width: `${h1Ratio}%` }} className="h-full bg-slate-400 transition-all duration-1000"></div>
                <div style={{ width: `${h2Ratio}%` }} className="h-full bg-orange-500 transition-all duration-1000"></div>
              </div>
              <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase">
                <span>1H Total</span>
                <span>2H Total</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed mt-2 italic">
                {hGrowth >= 0 
                  ? "상반기보다 하반기 매출이 더 활발하게 발생하고 있습니다. 연말 수요가 높았던 것으로 분석됩니다."
                  : "하반기 매출이 상반기에 비해 다소 감소했습니다. 계절적 요인이나 시장 변화를 검토할 필요가 있습니다."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Charts Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="mb-8">
          <h2 className="text-lg font-bold text-slate-900">월별 매출 및 성장 트렌드</h2>
          <p className="text-sm text-slate-500">상단 막대는 매출 규모를, 하단 라인은 성장률 추이를 보여줍니다.</p>
        </div>
        
        <div className="space-y-4">
          {/* Bar Chart for Sales */}
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 30, left: 40, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" hide />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                />
                <Tooltip cursor={{ fill: '#fff7ed' }} content={<CustomTooltip />} />
                <Bar dataKey="totalSales" radius={[4, 4, 0, 0]} fill="#fb923c" maxBarSize={50}>
                  {chartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.month === bestMonth.month ? '#ea580c' : '#fb923c'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Line Chart for Growth Rate */}
          <div className="h-[120px] w-full border-t border-slate-50 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 30, left: 40, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }}
                  dy={10}
                />
                <YAxis 
                  hide 
                  domain={['dataMin - 10', 'dataMax + 10']}
                />
                <ReferenceLine y={0} stroke="#cbd5e1" strokeWidth={1} />
                <Tooltip cursor={{ stroke: '#f97316', strokeWidth: 1 }} content={<CustomTooltip />} />
                <Line 
                  type="monotone" 
                  dataKey="growth" 
                  stroke="#f97316" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#f97316', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Detailed Data Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h2 className="text-lg font-bold text-slate-900">상세 데이터 브리핑</h2>
          <span className="text-xs font-bold text-orange-700 bg-orange-100 px-2 py-1 rounded">
            총 {data.length}개월 분석됨
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4 border-b border-slate-100">분석 월</th>
                <th className="px-6 py-4 border-b border-slate-100">총 매출액 (원)</th>
                <th className="px-6 py-4 border-b border-slate-100">전월 대비 성장률</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {chartData.map((item, idx) => {
                const growth = item.growth;
                const hasPrev = idx > 0;
                
                return (
                  <tr key={item.month} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900">{item.month}</td>
                    <td className="px-6 py-4 text-sm text-slate-700 font-mono font-medium">{formatCurrency(item.totalSales)}</td>
                    <td className="px-6 py-4 text-sm">
                      {hasPrev ? (
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${growth >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                          {growth >= 0 ? (
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 15l7-7 7 7" /></svg>
                          ) : (
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" /></svg>
                          )}
                          {Math.abs(growth)}%
                        </span>
                      ) : (
                        <span className="text-slate-300 font-medium">-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
