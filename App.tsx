
import React, { useState, useEffect, useMemo } from 'react';
import { SalesRow, MonthlyAggregate, ChartData } from './types';
import Dashboard from './components/Dashboard';

const DEFAULT_CSV = `월,제품,매출액
1월,A상품,10412017
1월,B상품,8732044
1월,C상품,5587769
2월,A상품,11992044
2월,B상품,8213216
2월,C상품,5475449
3월,A상품,11705158
3월,B상품,10335255
3월,C상품,6549831
4월,A상품,14499274
4월,B상품,9438980
4월,C상품,7614114
5월,A상품,15997327
5월,B상품,10602762
5월,C상품,7022737
6월,A상품,15061828
6월,B상품,11587832
6월,C상품,8079808
7월,A상품,16926435
7월,B상품,12332623
7월,C상품,8771939
8월,A상품,16924873
8월,B상품,13111307
8월,C상품,8876244
9월,A상품,19150254
9월,B상품,15316439
9월,C상품,9079769
10월,A상품,20458076
10월,B상품,15582788
10월,C상품,9274758
11월,A상품,21942012
11월,B상품,15048428
11월,C상품,9805730
12월,A상품,24585371
12월,B상품,18495698
12월,C상품,11975744`;

const App: React.FC = () => {
  const [rawData, setRawData] = useState<SalesRow[]>([]);

  const parseCSV = (csv: string) => {
    const lines = csv.trim().split('\n');
    const results: SalesRow[] = [];
    
    // Skip header
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',');
      if (parts.length === 3) {
        results.push({
          month: parts[0].trim(),
          product: parts[1].trim(),
          amount: parseInt(parts[2].trim(), 10) || 0
        });
      }
    }
    return results;
  };

  useEffect(() => {
    setRawData(parseCSV(DEFAULT_CSV));
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setRawData(parseCSV(text));
      }
    };
    reader.readAsText(file);
  };

  const processedData = useMemo(() => {
    const aggregate: Record<string, MonthlyAggregate> = {};
    
    rawData.forEach(row => {
      if (!aggregate[row.month]) {
        aggregate[row.month] = {
          month: row.month,
          totalSales: 0,
          products: {}
        };
      }
      aggregate[row.month].totalSales += row.amount;
      aggregate[row.month].products[row.product] = (aggregate[row.month].products[row.product] || 0) + row.amount;
    });

    // Ensure order if months are like "1월", "2월"...
    return Object.values(aggregate).sort((a, b) => {
      const monthA = parseInt(a.month.replace('월', ''));
      const monthB = parseInt(b.month.replace('월', ''));
      return monthA - monthB;
    });
  }, [rawData]);

  return (
    <div className="min-h-screen flex flex-col selection:bg-orange-100">
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center shadow-lg shadow-orange-200">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              매출 분석 센터
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <label className="cursor-pointer bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm hover:shadow-md active:scale-95">
              데이터 업로드 (CSV)
              <input 
                type="file" 
                accept=".csv" 
                onChange={handleFileUpload} 
                className="hidden" 
              />
            </label>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-10">
        {/* Hero Section / Purpose Description */}
        <section className="text-center md:text-left space-y-3">
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            월별 매출 트렌드 인사이트
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl leading-relaxed">
            업로드된 매출 데이터를 분석하여 비즈니스의 성장 흐름과 시기별 변화를 한눈에 파악하세요. 
            주요 지표와 시각화 자료를 통해 더 나은 의사결정을 내릴 수 있도록 도와드립니다.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <span className="px-3 py-1 bg-orange-50 text-orange-700 text-xs font-bold rounded-full border border-orange-100 uppercase tracking-wider">Trend Analysis</span>
            <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-100 uppercase tracking-wider">Growth Metrics</span>
            <span className="px-3 py-1 bg-slate-50 text-slate-600 text-xs font-bold rounded-full border border-slate-200 uppercase tracking-wider">Visual Reports</span>
          </div>
        </section>

        {processedData.length > 0 ? (
          <Dashboard data={processedData} rawRows={rawData} />
        ) : (
          <div className="flex flex-col items-center justify-center h-96 border-2 border-dashed border-slate-200 rounded-2xl bg-white space-y-4">
            <div className="p-4 bg-slate-50 rounded-full">
              <svg className="w-12 h-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="text-center">
              <p className="text-slate-900 font-semibold">데이터가 준비되지 않았습니다.</p>
              <p className="text-slate-500 text-sm">상단의 버튼을 통해 CSV 파일을 업로드해주세요.</p>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-10 mt-20">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-2">
          <p className="text-slate-900 font-bold tracking-wider uppercase text-xs">Sales Insight Engine</p>
          <p className="text-slate-400 text-sm">
            &copy; {new Date().getFullYear()} Sales Dashboard Pro. 모든 데이터는 브라우저 내에서 안전하게 처리됩니다.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
