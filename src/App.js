import React, { useState, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceArea, AreaChart, Area, BarChart, Bar, Cell, PieChart, Pie
} from 'recharts';
import { 
  LayoutDashboard, FileText, TrendingUp, Cpu, Clock, ArrowUpRight, Activity, Zap, RefreshCcw, Search, TrendingDown, AlertCircle, CheckCircle2, Battery, Thermometer, Droplets, Gauge, CreditCard, ArrowDownRight, Lightbulb, Bell, Sun, CloudRain, HelpCircle, ChevronRight, Info, Wind, CloudSun, Droplet, Leaf, DollarSign, Target, Calendar
} from 'lucide-react';
import { ComposedChart } from 'recharts';


// ===============================
// 🎨 常量与配置
// ===============================
const COLORS = {
  primary: "#2c3e50",
  secondary: "#34495e",
  accent: "#3498db",      // 蓝色
  accentLight: "#85c1e9", 
  success: "#27ae60",     // 绿色 (光伏/减排)
  warning: "#f39c12",     // 橙色 (电价)
  danger: "#e74c3c",      // 红色 (蒸汽)
  dangerLight: "#f1948a", 
  energy: "#8b5cf6",      // 紫色 (综合/碳排)
  maskFill: "#cbd5e1",    
  maskStroke: "#94a3b8",
  slate: {
    50: "#f8fafc",
    100: "#f1f5f9",
    500: "#64748b",
    800: "#1e293b"
  }
};

// ===============================
// 📊 数据模拟 (包含趋势分析数据)
// ===============================
const fetchTrendData = (granularity, steamBranch = '全厂汇总') => {
  let points = 24;
  let formatLabel = (i) => `${String(i).padStart(2, '0')}:00`;

  if (granularity === '15分钟') {
    points = 96; 
    formatLabel = (i) => {
      const h = Math.floor(i / 4);
      const m = (i % 4) * 15;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    };
  } else if (granularity === '小时') {
    points = 24;
    formatLabel = (i) => `${String(i).padStart(2, '0')}:00`;
  } else if (granularity === '天') {
    points = 30;
    formatLabel = (i) => `04-${String(i + 1).padStart(2, '0')}日`;
  } else if (granularity === '月') {
    points = 12;
    formatLabel = (i) => `${i + 1}月`;
  }

  return Array.from({ length: points }, (_, i) => {
    const timeStr = formatLabel(i);
    const baseGen = granularity === '天' ? 5000 : (granularity === '月' ? 150000 : 800);
    const baseSteam = (granularity === '天' ? 80 : (granularity === '月' ? 2400 : 15));
    
    const actualGen = baseGen + Math.sin(i / (points/5)) * (baseGen/3) + Math.random() * (baseGen/20);
    const actualSteam = baseSteam + Math.cos(i / (points/5)) * (baseSteam/4) + Math.random() * (baseSteam/20);
    const buyPower = Math.max(0, actualSteam * 50 - actualGen * 0.8) + 2000;
    
    return {
      index: i,
      time: timeStr,
      genActual: Number(actualGen.toFixed(2)),
      genPredict: Number((actualGen * 1.05).toFixed(2)),
      steamActual: Number(actualSteam.toFixed(2)),
      steamPredict: Number((actualSteam * 0.98).toFixed(2)),
      buyPower: Number(buyPower.toFixed(2)),
      carbon: Number((actualSteam * 0.22 + buyPower * 0.0006).toFixed(2)),
      cost: Number((buyPower * 0.65 + actualSteam * 120).toFixed(2)),
      price: 0.3 + Math.abs(Math.sin(i / (points/4))) * 0.8,
      soc: 60 + Math.sin(i / (points/6)) * 30,
      chargePower: Math.random() * 100,
      dischargePower: Math.random() * 100
    };
  });
};

const costBreakdown = [
  { name: '外购电力', value: 100, color: '#3498db' },
  { name: '蒸汽制备', value: 38, color: '#e74c3c' },
  { name: '设备运维', value: 12, color: '#f39c12' },
  { name: '碳排成本', value: 8, color: '#8b5cf6' },
];

// ===============================
// 🧩 子组件
// ===============================

const KPICard = ({ title, value, unit, secondaryTitle, secondaryValue, secondaryUnit, rate, icon: Icon, colorClass }) => {
  const isPositive = rate && !rate.includes('-');
  return (
    <div className={`bg-white p-4 rounded-xl shadow-sm border-l-4 ${colorClass} transition-transform hover:scale-[1.02] flex flex-col justify-between h-full`}>
      <div className="flex justify-between items-start mb-2 gap-2">
        <div className="flex flex-col overflow-hidden">
          <p className="text-slate-500 text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">{title}</p>
          <h3 className="text-lg font-bold text-slate-800 mt-1">
            {value} <span className="text-xs font-normal text-gray-400">{unit}</span>
          </h3>
        </div>
        <div className="p-2 bg-slate-50 rounded-lg flex-shrink-0">
          <Icon size={16} className="text-slate-400" />
        </div>
      </div>
      <div className="mt-2 pt-2 border-t border-gray-100 flex justify-between items-end gap-2">
        <div className="flex flex-col overflow-hidden">
          <p className="text-slate-400 text-[10px] mb-1 font-medium whitespace-nowrap tracking-tight">{secondaryTitle}</p>
          <h4 className="text-sm font-semibold text-slate-600">
            {secondaryValue} <span className="text-xs font-normal text-gray-400">{secondaryUnit}</span>
          </h4>
        </div>
        {rate && (
          <div className={`flex items-center text-[10px] font-bold px-2 py-0.5 rounded-md flex-shrink-0 ${isPositive ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
            {isPositive ? <ArrowUpRight size={12} className="mr-0.5" /> : <TrendingDown size={12} className="mr-0.5" />}
            {rate}
          </div>
        )}
      </div>
    </div>
  );
};

const StrategyCard = ({ type, title, content }) => {
  const config = {
    optimization: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-100', icon: Lightbulb },
    warning: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-100', icon: Target },
    saving: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-100', icon: Leaf },
  };
  const { bg, text, border, icon: Icon } = config[type];
  return (
    <div className={`${bg} ${text} ${border} border p-3.5 rounded-xl flex gap-3 items-start mb-3 last:mb-0 shadow-sm transition-all hover:translate-x-1`}>
      <Icon size={18} className="mt-0.5 shrink-0" />
      <div>
        <h5 className="text-xs font-black mb-1 flex items-center gap-1 uppercase tracking-wider">{title}</h5>
        <p className="text-[11px] leading-relaxed opacity-90 font-medium">{content}</p>
      </div>
    </div>
  );
};

// ===============================
// 🚀 主应用组件
// ===============================
export default function App() {
  const [activeTab, setActiveTab] = useState('能效趋势分析');
  const [granularity, setGranularity] = useState('小时');
  const [steamBranch, setSteamBranch] = useState('全厂汇总');
  
  // 新增：起始日期和结束日期状态
  const [startDate, setStartDate] = useState('2024-04-01');
  const [endDate, setEndDate] = useState('2024-04-30');
  
  const [trendData, setTrendData] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  const [refAreaLeft, setRefAreaLeft] = useState(null);
  const [refAreaRight, setRefAreaRight] = useState(null);
  const [left, setLeft] = useState('dataMin');
  const [right, setRight] = useState('dataMax');

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // 日期变更时触发数据刷新
    setTrendData(fetchTrendData(granularity, steamBranch));
    handleReset();
  }, [granularity, steamBranch, activeTab, startDate, endDate]);

  const handleZoom = () => {
    if (refAreaLeft === null || refAreaRight === null || refAreaLeft === refAreaRight) {
      setRefAreaLeft(null);
      setRefAreaRight(null);
      return;
    }
    const [finalLeft, finalRight] = refAreaLeft < refAreaRight ? [refAreaLeft, refAreaRight] : [refAreaRight, refAreaLeft];
    setLeft(finalLeft);
    setRight(finalRight);
    setRefAreaLeft(null);
    setRefAreaRight(null);
  };

  const handleReset = () => {
    setLeft('dataMin');
    setRight('dataMax');
    setRefAreaLeft(null);
    setRefAreaRight(null);
  };

  const handleRefresh = () => {
    const today = new Date().toISOString().split('T')[0];
    setStartDate(today);
    setEndDate(today);
  };

  const formatXAxis = (tickItem) => {
    const idx = Math.floor(tickItem);
    const item = trendData.find(d => d.index === idx);
    return item ? item.time : tickItem;
  };

  const handleChartMouseDown = (e) => {
    if (e && e.activeLabel !== undefined && e.activeLabel !== null) {
      const val = Number(e.activeLabel);
      if (!isNaN(val)) setRefAreaLeft(Math.floor(val));
    }
  };

  const handleChartMouseMove = (e) => {
    if (refAreaLeft !== null && e && e.activeLabel !== undefined && e.activeLabel !== null) {
      const val = Number(e.activeLabel);
      if (!isNaN(val)) setRefAreaRight(Math.floor(val));
    }
  };

  const menuItems = [
    { id: '光伏实时监控', label: '光伏蒸汽实时监控', icon: LayoutDashboard },
    { id: '储能实时监控', label: '熔盐储能实时监控', icon: Battery },
    { id: '能效趋势分析', label: '能效趋势分析', icon: TrendingUp },
    { id: '设备运行状态', label: '设备运行状态', icon: Cpu },
  ];

  // ---------------------------
  // 渲染：能效趋势分析内容
  // ---------------------------
  const renderAnalysisContent = () => {
    return (
      <div className="flex-1 flex flex-col gap-4 min-h-0 animate-in fade-in slide-in-from-bottom-4 duration-700 overflow-hidden">
        
        {/* Top 综合看板指标 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
          <KPICard title="综合能源成本" value="158.4" unit="k￥" secondaryTitle="月度环比增长" secondaryValue="+2.4" secondaryUnit="%" rate="-1.2%" icon={DollarSign} colorClass="border-blue-500" />
          <KPICard title="光伏能量密度" value="84.2" unit="kWh/m²" secondaryTitle="设备在线率" secondaryValue="99.8" secondaryUnit="%" rate="+0.5%" icon={Sun} colorClass="border-amber-500" />
          <KPICard title="蒸汽单位热耗" value="184" unit="￥/t" secondaryTitle="热网效率" secondaryValue="94.2" secondaryUnit="%" rate="-4.5%" icon={Activity} colorClass="border-red-500" />
          <KPICard title="总碳排放强度" value="12.8" unit="tCO2" secondaryTitle="清洁能源占比" secondaryValue="62.5" secondaryUnit="%" rate="+5.8%" icon={Leaf} colorClass="border-green-500" />
        </div>

        <div className="flex gap-4 flex-1 min-h-0 overflow-hidden">
          {/* 左侧深度分析图表区 */}
          <div className="flex-[3] flex flex-col gap-4 overflow-y-auto pr-1 custom-scrollbar">
            
            {/* 1. 光伏消纳与外购电对冲分析 */}
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col min-h-[340px]">
              <div className="flex justify-between items-center mb-4 shrink-0">
                <div>
                  <h4 className="text-sm font-bold text-slate-800">光伏消纳与外购电力策略分析</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">分析清洁能源替代率与网侧电力采购的协调关系</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-bold">
                  自给平衡点: 12:00
                </div>
              </div>
              <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="colorGen" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={COLORS.success} stopOpacity={0.2}/><stop offset="95%" stopColor={COLORS.success} stopOpacity={0}/></linearGradient>
                      <linearGradient id="colorBuy" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={COLORS.accent} stopOpacity={0.2}/><stop offset="95%" stopColor={COLORS.accent} stopOpacity={0}/></linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                    <Legend verticalAlign="top" align="right" height={36} iconType="circle" wrapperStyle={{fontSize: 11, fontWeight: 600}} />
                    <Area type="monotone" dataKey="genActual" name="光伏发电 (kWh)" stroke={COLORS.success} fillOpacity={1} fill="url(#colorGen)" strokeWidth={2} />
                    <Area type="monotone" dataKey="buyPower" name="外购电力 (kWh)" stroke={COLORS.accent} fillOpacity={1} fill="url(#colorBuy)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 2. 蒸汽用量与碳排放强度关联分析 */}
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col min-h-[340px]">
              <div className="flex justify-between items-center mb-4 shrink-0">
                <div>
                  <h4 className="text-sm font-bold text-slate-800">蒸汽流量与碳排放协同分析</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">监控蒸汽产量波动对系统碳足迹的实时影响</p>
                </div>
              </div>
              <div className="flex-1 min-h-[320px]">
                <ResponsiveContainer width="100%" height={280}>
                  <ComposedChart data={trendData} margin={{ top: 5, right: 20, bottom: 20, left: 0 }} >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                    <YAxis yAxisId="left" orientation="left" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                    <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                    <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                    <Legend verticalAlign="top" align="right" height={36} iconType="rect" wrapperStyle={{fontSize: 11, fontWeight: 600}} />
                    <Bar yAxisId="left" dataKey="steamActual" name="蒸汽流量 (t)" fill={COLORS.danger} radius={[4, 4, 0, 0]} barSize={25} />
                    <Line
  yAxisId="right"
  type="monotone"
  dataKey="carbon"
  name="碳排放量 (tCO2)"
  stroke={COLORS.energy}
  strokeWidth={3}
  dot={{ r: 4 }}
/>
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* 右侧策略决策中心 */}
          <div className="flex-1 flex flex-col gap-4 overflow-hidden">
            
            {/* 成本构成饼图 */}
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 shrink-0">
               <h4 className="text-xs font-black text-slate-800 mb-4 uppercase tracking-tighter">综合成本结构</h4>
               <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={costBreakdown} cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={5} dataKey="value" >
                        {costBreakdown.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                      </Pie>
                      <Tooltip formatter={(value) => `${value.toLocaleString()} 元`} />
                      <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{fontSize: 10, paddingTop: 10}} />
                    </PieChart>
                  </ResponsiveContainer>
               </div>
            </div>

            {/* 智能分析建议 */}
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex-1 overflow-y-auto custom-scrollbar">
               <h4 className="text-xs font-black text-slate-800 mb-4 uppercase tracking-tighter flex items-center gap-2">
                  <Lightbulb size={16} className="text-amber-500" /> 策略建议中心
               </h4>
               
               <StrategyCard 
                 type="optimization" 
                 title="电价套利提醒" 
                 content="本月谷时电价占比 28%，建议将 301 支路的蒸汽预热任务调整至 00:00-05:00，预计月度成本可优化 12.5%。"
               />
               
               <StrategyCard 
                 type="saving" 
                 title="光伏自给优化" 
                 content="午间光伏预测将有 15% 冗余，建议调大熔盐储能罐入口泵流量，提高热能存储密度以备夜间调用。"
               />

               <StrategyCard 
                 type="warning" 
                 title="碳中和预警" 
                 content="当前蒸汽单耗碳足迹略高于行业标杆 8%，建议检查 4 号锅炉的热交换效率及二次风门调节参数。"
               />

               <StrategyCard 
                 type="optimization" 
                 title="需量控制策略" 
                 content="检测到近期最大需量发生于周二 10:45，建议在该时段通过储能系统放电平抑负荷，避免触发基本电费超标。"
               />
               
               <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="flex items-center gap-2 mb-2">
                    <Target size={14} className="text-blue-500" />
                    <span className="text-[10px] font-black text-slate-500 uppercase">年度减排进度</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-green-500 h-full" style={{width: '72%'}}></div>
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-[9px] font-bold text-slate-400">已减排 1,240t</span>
                    <span className="text-[9px] font-bold text-slate-600">目标 1,800t</span>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderStorageContent = () => {
    return (
      <div className="flex-1 flex flex-col gap-4 min-h-0 animate-in fade-in duration-500 overflow-hidden">
        {/* 策略建议栏 */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3 shrink-0 max-h-24">
             <div className="bg-white p-3 rounded-xl border border-amber-100 shadow-sm flex items-start gap-3 relative overflow-hidden group">
                <div className="p-2 bg-amber-50 rounded-lg shrink-0">
                   <Lightbulb size={16} className="text-amber-500" />
                </div>
                <div className="flex-1">
                   <h5 className="text-[10px] font-black text-amber-600 uppercase mb-0.5 flex items-center gap-1">购电决策 <Info size={10} /></h5>
                   <p className="text-[11px] text-slate-600 leading-tight">建议在 <span className="text-slate-900 font-bold">14:00</span> 前完成充电，应对峰值电价。</p>
                </div>
             </div>
             
             <div className="bg-white p-3 rounded-xl border border-blue-100 shadow-sm flex items-start gap-3 relative overflow-hidden group">
                <div className="p-2 bg-blue-50 rounded-lg shrink-0">
                   <Zap size={16} className="text-blue-500" />
                </div>
                <div className="flex-1">
                   <h5 className="text-[10px] font-black text-blue-600 uppercase mb-0.5 flex items-center gap-1">系统效率 <Info size={10} /></h5>
                   <p className="text-[11px] text-slate-600 leading-tight">热损耗较昨日<span className="text-blue-600 font-bold">下降 0.5%</span>，换热效率达峰值。</p>
                </div>
             </div>

             <div className="bg-white p-3 rounded-xl border border-green-100 shadow-sm flex items-start gap-3 relative overflow-hidden group">
                <div className="p-2 bg-green-50 rounded-lg shrink-0">
                   <CheckCircle2 size={16} className="text-green-500" />
                </div>
                <div className="flex-1">
                   <h5 className="text-[10px] font-black text-green-600 uppercase mb-0.5 flex items-center gap-1">安全运行 <Info size={10} /></h5>
                   <p className="text-[11px] text-slate-600 leading-tight">全系统往返效率 <span className="text-green-600 font-bold">92.4%</span>，工况运行健康。</p>
                </div>
             </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
          <KPICard title="总储能量 (SOC)" value="82.4" unit="%" secondaryTitle="剩余可释放能量" secondaryValue="4,120" secondaryUnit="kWh" rate="+2.1%" icon={Battery} colorClass="border-purple-500" />
          <KPICard title="充/放电功率" value="+412" unit="kW" secondaryTitle="当前运行模式" secondaryValue="低谷充电中" secondaryUnit="" icon={Zap} colorClass="border-blue-500" />
          <KPICard title="今日购电量" value="12,450" unit="kWh" secondaryTitle="今日平均电价" secondaryValue="0.42" secondaryUnit="元/kWh" icon={CreditCard} colorClass="border-green-500" />
          <KPICard title="熔盐罐液位" value="8.42" unit="m" secondaryTitle="安全压力范围" secondaryValue="0.2~0.5" secondaryUnit="MPa" icon={Droplets} colorClass="border-orange-500" />
        </div>

        <div className="flex gap-4 flex-1 min-h-0 overflow-hidden">
          <div className="flex-[3] bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col min-h-0">
            <div className="flex justify-between items-center mb-4 shrink-0">
              <h4 className="text-base font-bold text-slate-800">储能充放电趋势与实时电价</h4>
              <button onClick={handleReset} className="p-1.5 text-slate-400 hover:text-slate-600 transition-colors"><RefreshCcw size={16} /></button>
            </div>
            <div className="flex-1 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorCharge" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={COLORS.accent} stopOpacity={0.3}/><stop offset="95%" stopColor={COLORS.accent} stopOpacity={0}/></linearGradient>
                    <linearGradient id="colorSoc" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={COLORS.energy} stopOpacity={0.2}/><stop offset="95%" stopColor={COLORS.energy} stopOpacity={0}/></linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                  <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                  <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                  <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{fontSize: 11}} />
                  <Area yAxisId="left" type="monotone" dataKey="soc" name="储能量(SOC)" stroke={COLORS.energy} fillOpacity={1} fill="url(#colorSoc)" strokeWidth={2} />
                  <Area yAxisId="left" type="monotone" dataKey="chargePower" name="充电功率" stroke={COLORS.accent} fillOpacity={1} fill="url(#colorCharge)" strokeWidth={2} />
                  <Line yAxisId="right" type="stepAfter" dataKey="price" name="实时电价" stroke={COLORS.warning} strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex-1 bg-white p-5 rounded-xl shadow-sm border border-gray-100 overflow-y-auto">
              <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2 sticky top-0 bg-white pb-2"><Cpu size={16} className="text-blue-500" /> 设备实时监控</h4>
              <div className="grid grid-cols-1 gap-3">
                {[
                  { label: '高温盐罐温度', value: '562.4', unit: '℃', icon: Thermometer, color: 'text-orange-500' },
                  { label: '低温盐罐温度', value: '288.1', unit: '℃', icon: Thermometer, color: 'text-blue-500' },
                  { label: '出口蒸汽压力', value: '0.85', unit: 'MPa', icon: Gauge, color: 'text-blue-500' },
                  { label: '出口蒸汽温度', value: '420.5', unit: '℃', icon: Thermometer, color: 'text-red-500' },
                  { label: '系统热工效率', value: '94.2', unit: '%', icon: Zap, color: 'text-amber-500' },
                ].map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="flex items-center gap-2">
                      <item.icon size={14} className={item.color} />
                      <span className="text-[11px] text-slate-600 font-medium">{item.label}</span>
                    </div>
                    <span className="text-sm font-bold text-slate-800">{item.value}<small className="ml-0.5 text-[10px] font-normal text-slate-400">{item.unit}</small></span>
                  </div>
                ))}
              </div>
          </div>
        </div>
      </div>
    );
  };

  const renderPhotovoltaicContent = () => {
    return (
      <div className="flex-1 flex flex-col gap-4 min-h-0 animate-in fade-in duration-500 overflow-hidden">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
          <KPICard title="前15min发电量" value="312.4" unit="kWh" secondaryTitle="后15min预测发电量" secondaryValue="325.8" secondaryUnit="kWh" rate="+4.2%" icon={Zap} colorClass="border-blue-500" />
          <KPICard title="前15min蒸汽负荷" value="3.12" unit="t" secondaryTitle="后15min预测蒸汽负荷" secondaryValue="2.95" secondaryUnit="t" rate="-5.4%" icon={Activity} colorClass="border-red-500" />
          <KPICard title="本日累积发电量" value="8,920" unit="kWh" secondaryTitle="本月累积发电量" secondaryValue="125,400" secondaryUnit="kWh" icon={TrendingUp} colorClass="border-green-500" />
          <KPICard title="本日累积蒸汽流量" value="284.2" unit="t" secondaryTitle="本月累积蒸汽流量" secondaryValue="4,120.5" secondaryUnit="t" icon={Activity} colorClass="border-orange-500" />
        </div>
        
        <div className="flex gap-4 flex-1 min-h-0 overflow-hidden">
          {/* 图表主区域 */}
          <div className="flex-[3] bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col min-h-0">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4 shrink-0">
              <div className="flex-1">
                <h4 className="text-base font-bold text-slate-800">趋势分析视图</h4>
                <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5 uppercase font-bold tracking-wider">
                  <Search size={12} className="text-blue-500" /> 鼠标拖拽选择区域即可放大查看详情
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-4 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                  <div className="flex flex-col"><span className="text-[9px] font-bold text-slate-400 leading-none">预测误差(PV)</span><span className="text-[11px] font-black text-blue-600">±1.24%</span></div>
                  <div className="w-px h-5 bg-slate-200"></div>
                  <div className="flex flex-col"><span className="text-[9px] font-bold text-slate-400 leading-none">预测误差(ST)</span><span className="text-[11px] font-black text-red-600">±2.15%</span></div>
                </div>
                <button onClick={handleReset} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-all"><RefreshCcw size={16} /></button>
              </div>
            </div>

            <div className="flex-1 w-full select-none min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart 
                  data={trendData}
                  onMouseDown={handleChartMouseDown}
                  onMouseMove={handleChartMouseMove}
                  onMouseUp={handleZoom}
                  margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="0" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="index" type="number" domain={[left, right]} allowDataOverflow={true} tickFormatter={formatXAxis} axisLine={false} tickLine={false} tickCount={12} tick={{fontSize: 10, fill: '#94a3b8'}} dy={5} />
                  <YAxis yAxisId="left" orientation="left" domain={['auto', 'auto']} allowDataOverflow={true} axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                  <YAxis yAxisId="right" orientation="right" domain={['auto', 'auto']} allowDataOverflow={true} axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                  <Tooltip isAnimationActive={false} labelFormatter={(value) => `监控时点: ${formatXAxis(value)}`} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', fontSize: '11px' }} />
                  <Legend verticalAlign="top" align="center" height={36} iconType="plainline" wrapperStyle={{ fontSize: '11px' }} />
                  {refAreaLeft !== null && refAreaRight !== null && !isNaN(refAreaLeft) && !isNaN(refAreaRight) ? (
                    <ReferenceArea yAxisId="left" x1={refAreaLeft} x2={refAreaRight} fill={COLORS.maskFill} fillOpacity={0.6} stroke={COLORS.maskStroke} strokeWidth={1} isFront={true} />
                  ) : null}
                  <Line yAxisId="left" type="monotone" dataKey="genActual" name="实际光伏发电" stroke={COLORS.accent} strokeWidth={2.5} dot={false} isAnimationActive={false} />
                  <Line yAxisId="left" type="monotone" dataKey="genPredict" name="预测光伏发电" stroke={COLORS.accentLight} strokeWidth={1.5} strokeDasharray="6 4" dot={false} isAnimationActive={false} />
                  <Line yAxisId="right" type="monotone" dataKey="steamActual" name="实际蒸汽流量" stroke={COLORS.danger} strokeWidth={2.5} dot={false} isAnimationActive={false} />
                  <Line yAxisId="right" type="monotone" dataKey="steamPredict" name="预测蒸汽流量" stroke={COLORS.dangerLight} strokeWidth={1.5} strokeDasharray="6 4" dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 侧边气象数据区域 */}
          <div className="flex-1 bg-white p-5 rounded-xl shadow-sm border border-gray-100 overflow-y-auto">
              <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2 sticky top-0 bg-white pb-2">
                <CloudSun size={16} className="text-amber-500" /> 实时气象数据
              </h4>
              <div className="grid grid-cols-1 gap-3">
                {[
                  { label: '瞬时辐射强度', value: '842', unit: 'W/m²', icon: Sun, color: 'text-amber-500' },
                  { label: '环境平均温度', value: '24.5', unit: '℃', icon: Thermometer, color: 'text-red-400' },
                  { label: '实时风速', value: '3.2', unit: 'm/s', icon: Wind, color: 'text-blue-400' },
                  { label: '环境相对湿度', value: '45', unit: '%', icon: Droplet, color: 'text-blue-500' },
                  { label: '日出/日落时间', value: '05:42 / 18:24', unit: '', icon: Clock, color: 'text-slate-500' },
                  { label: '今日累计总辐射', value: '4.82', unit: 'kWh/m²', icon: Zap, color: 'text-amber-600' },
                  { label: '未来3小时天气', value: '晴转多云', unit: '', icon: CloudSun, color: 'text-slate-400' },
                ].map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="flex items-center gap-2">
                      <item.icon size={14} className={item.color} />
                      <span className="text-[11px] text-slate-600 font-medium">{item.label}</span>
                    </div>
                    <span className="text-xs font-bold text-slate-800">{item.value}<small className="ml-0.5 text-[9px] font-normal text-slate-400">{item.unit}</small></span>
                  </div>
                ))}
              </div>
          </div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch(activeTab) {
      case '能效趋势分析': return renderAnalysisContent();
      case '储能实时监控': return renderStorageContent();
      case '光伏实时监控': return renderPhotovoltaicContent();
      default: return <div className="p-8 text-center text-gray-400 font-medium">模块开发中...</div>;
    }
  };

  return (
    <div className="flex h-screen bg-[#f8fafc] font-sans text-slate-900 overflow-hidden">
      {/* 侧边导航 */}
      <aside className="w-64 bg-[#1e293b] text-white flex-shrink-0 flex flex-col hidden md:flex border-r border-slate-800 h-full">
        <div className="p-6 bg-[#0f172a] flex items-center gap-3 shrink-0">
          <div className="bg-blue-500 p-2 rounded-lg shadow-lg"><Zap size={20} fill="white" /></div>
          <h2 className="text-base font-bold tracking-tight text-white">光伏蒸汽监控系统</h2>
        </div>
        <nav className="flex-1 py-4 overflow-y-auto">
          {menuItems.map((item) => (
            <button 
              key={item.id} 
              onClick={() => setActiveTab(item.id)} 
              className={`w-full flex items-center gap-3 px-6 py-4 text-sm transition-all border-l-4 ${activeTab === item.id ? "bg-slate-800 border-blue-500 text-white font-semibold" : "border-transparent text-slate-400 hover:text-white hover:bg-slate-800/50"}`}
            >
              <item.icon size={18} /> {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800">
           <div className="bg-slate-800/50 rounded-lg p-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-bold text-xs">GGB</div>
              <div className="flex-1 overflow-hidden">
                <p className="text-xs font-bold truncate">GGB</p>
                <p className="text-[10px] text-slate-400 truncate">系统管理员</p>
              </div>
           </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden h-full">
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 shrink-0 z-10">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>系统</span> <ChevronRight size={12} /> <span className="text-slate-600 font-medium">{activeTab}</span>
            </div>
            <div className="relative hidden xl:block ml-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input type="text" placeholder="搜索功能..." className="pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-100 rounded-full text-xs w-48 focus:outline-none focus:ring-1 focus:ring-blue-500/20" />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 px-3 py-1 bg-green-50 rounded-full mr-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-[10px] font-bold text-green-600 uppercase">系统运行正常</span>
            </div>
            <button className="p-2 text-slate-400 hover:bg-slate-50 rounded-full transition-colors relative">
                <Bell size={18} /><span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="bg-white px-3 py-1.5 rounded-lg border border-gray-100 font-mono text-[11px] text-slate-500 shadow-sm">
              <Clock size={12} className="inline mr-2 text-blue-500" />
              {currentTime.toLocaleTimeString()}
            </div>
          </div>
        </header>

        <div className="flex-1 p-6 overflow-hidden flex flex-col">
          {/* 页面主标题 + 筛选区 */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-start mb-6 gap-6 shrink-0 border-b border-slate-100 pb-5">
            <div className="min-w-[240px]">
              <h1 className="text-2xl font-black text-slate-800 tracking-tight">{activeTab}</h1>
              <p className="text-[11px] text-slate-400 mt-1 font-medium">
                {activeTab === '能效趋势分析' 
                  ? '深度挖掘能源数据，提供科学的运行与成本控制策略'
                  : activeTab === '储能实时监控' 
                    ? '实时追踪储能-购电-放热平衡状态' 
                    : '实时追踪光伏产能与工业蒸汽负荷平衡状态'}
              </p>
            </div>
            
            {/* 核心筛选区域 */}
            <div className="flex items-center gap-4 bg-white p-2.5 px-4 rounded-2xl shadow-md border border-slate-200/60 ring-4 ring-slate-50">
               {activeTab === '光伏实时监控' && (
                <div className="flex flex-col">
                    <span className="text-[10px] font-black text-blue-600/70 px-1 uppercase tracking-wider">统计对象</span>
                    <select value={steamBranch} onChange={(e) => setSteamBranch(e.target.value)} className="bg-transparent border-none py-1 text-sm font-bold focus:ring-0 cursor-pointer min-w-[120px] text-slate-700">
                      <option>全厂汇总</option><option>301支路</option><option>302支路</option><option>303支路</option><option>304支路</option><option>306支路</option>
                    </select>
                </div>
               )}
               <div className="w-px h-8 bg-slate-200/80"></div>
               <div className="flex flex-col">
                  <span className="text-[10px] font-black text-slate-400 px-1 uppercase tracking-wider">时间粒度</span>
                  <select value={granularity} onChange={(e) => setGranularity(e.target.value)} className="bg-transparent border-none py-1 text-sm font-bold focus:ring-0 cursor-pointer text-slate-700">
                    <option>15分钟</option><option>小时</option><option>天</option><option>月</option>
                  </select>
               </div>
               <div className="w-px h-8 bg-slate-200/80"></div>
               <div className="flex flex-col">
                  <span className="text-[10px] font-black text-slate-400 px-1 uppercase tracking-wider">日期选择</span>
                  <div className="flex items-center gap-1 py-1">
                    <Calendar size={14} className="text-slate-400 mr-1" />
                    <input 
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="bg-transparent border-none p-0 text-sm font-bold text-slate-700 focus:ring-0 cursor-pointer outline-none select-none w-auto max-w-[115px]"
                    />
                    <span className="text-sm font-bold text-slate-700 mx-1">至</span>
                    <input 
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="bg-transparent border-none p-0 text-sm font-bold text-slate-700 focus:ring-0 cursor-pointer outline-none select-none w-auto max-w-[115px]"
                    />
                  </div>
               </div>
               <button onClick={handleRefresh} className="bg-blue-600 text-white w-10 h-10 flex items-center justify-center rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 active:scale-95 ml-2">
                  <RefreshCcw size={20} />
               </button>
            </div>
          </div>

          {/* 内容区域 */}
          {renderContent()}
        </div>
      </main>
    </div>
  );
}