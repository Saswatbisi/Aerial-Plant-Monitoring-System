import React, { useState, useRef, useEffect } from 'react';
import {
  Map as MapIcon, Camera, Activity, TrendingUp, AlertTriangle,
  Leaf, Thermometer, Droplets, Sun, Bell, Search, X, Layers,
  ChevronRight, Filter, Download, RefreshCw, CheckCircle, Clock
} from 'lucide-react';
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar, Legend, RadarChart,
  Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';

// ─── Mock Data ───────────────────────────────────────────────
const yieldData = [
  { month: 'Jan', predicted: 4000, actual: 4100 },
  { month: 'Feb', predicted: 4500, actual: 4400 },
  { month: 'Mar', predicted: 4800, actual: 4900 },
  { month: 'Apr', predicted: 5100, actual: 5050 },
  { month: 'May', predicted: 5400, actual: 5500 },
  { month: 'Jun', predicted: 5800, actual: 5700 },
  { month: 'Jul', predicted: 6100, actual: 6200 },
  { month: 'Aug', predicted: 6400, actual: null },
  { month: 'Sep', predicted: 6600, actual: null },
  { month: 'Oct', predicted: 6900, actual: null },
];

const stressData = [
  { sector: 'Sector A', waterStress: 15, nutrientDeficiency: 5, disease: 2 },
  { sector: 'Sector B', waterStress: 5, nutrientDeficiency: 20, disease: 8 },
  { sector: 'Sector C', waterStress: 30, nutrientDeficiency: 10, disease: 5 },
  { sector: 'Sector D', waterStress: 10, nutrientDeficiency: 5, disease: 15 },
];

const sectorYield = [
  { sector: 'Sector A', area: 320, health: 94, predicted: 1850, status: 'Healthy' },
  { sector: 'Sector B', area: 280, health: 78, predicted: 1420, status: 'At Risk' },
  { sector: 'Sector C', area: 410, health: 62, predicted: 1680, status: 'Critical' },
  { sector: 'Sector D', area: 230, health: 88, predicted: 1250, status: 'Healthy' },
];

const radarData = [
  { metric: 'Moisture', A: 80, B: 55, C: 40, D: 75 },
  { metric: 'Nutrients', A: 85, B: 60, C: 65, D: 80 },
  { metric: 'Growth', A: 90, B: 70, C: 58, D: 85 },
  { metric: 'Canopy', A: 78, B: 65, C: 50, D: 82 },
  { metric: 'NDVI', A: 88, B: 60, C: 45, D: 79 },
];

const recentAlerts = [
  { id: 1, type: 'Water Stress', sector: 'Sector C', severity: 'High', time: '10 mins ago', icon: Droplets, color: 'text-amber-500', bg: 'bg-amber-100', desc: 'Soil moisture dropped below critical threshold of 20%.' },
  { id: 2, type: 'Nutrient Deficiency', sector: 'Sector B', severity: 'Medium', time: '1 hour ago', icon: Leaf, color: 'text-orange-500', bg: 'bg-orange-100', desc: 'Nitrogen levels are 35% below optimal range.' },
  { id: 3, type: 'Disease Risk', sector: 'Sector D', severity: 'High', time: '3 hours ago', icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-100', desc: 'Fungal spore count elevated. Immediate treatment advised.' },
  { id: 4, type: 'Temperature Spike', sector: 'Sector A', severity: 'Low', time: '5 hours ago', icon: Thermometer, color: 'text-blue-500', bg: 'bg-blue-100', desc: 'Canopy temperature 2°C above weekly average.' },
  { id: 5, type: 'Water Stress', sector: 'Sector B', severity: 'Medium', time: '8 hours ago', icon: Droplets, color: 'text-amber-500', bg: 'bg-amber-100', desc: 'Irrigation schedule may need adjustment.' },
  { id: 6, type: 'Pest Detection', sector: 'Sector C', severity: 'Low', time: '1 day ago', icon: AlertTriangle, color: 'text-purple-500', bg: 'bg-purple-100', desc: 'CNN model detected early signs of aphid clusters.' },
];

const mapSectors = [
  { id: 'A', x: 10, y: 10, w: 38, h: 42, health: 94, color: '#10b981', label: 'Sector A\n320 ha' },
  { id: 'B', x: 52, y: 10, w: 38, h: 42, health: 78, color: '#f59e0b', label: 'Sector B\n280 ha' },
  { id: 'C', x: 10, y: 56, w: 38, h: 38, health: 62, color: '#ef4444', label: 'Sector C\n410 ha' },
  { id: 'D', x: 52, y: 56, w: 38, h: 38, health: 88, color: '#10b981', label: 'Sector D\n230 ha' },
];

// ─── Shared Components ────────────────────────────────────────
type Page = 'Dashboard' | 'Geospatial Map' | 'Drone Imagery' | 'Yield Prediction' | 'Alerts';

function Sidebar({ active, onNavigate }: { active: Page; onNavigate: (p: Page) => void }) {
  const navItems: { name: Page; icon: React.ElementType }[] = [
    { name: 'Dashboard', icon: Activity },
    { name: 'Geospatial Map', icon: MapIcon },
    { name: 'Drone Imagery', icon: Camera },
    { name: 'Yield Prediction', icon: TrendingUp },
    { name: 'Alerts', icon: Bell },
  ];
  return (
    <div className="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen fixed left-0 top-0 z-20">
      <div className="p-6 flex items-center gap-3 border-b border-slate-800">
        <div className="bg-emerald-500 p-2 rounded-lg text-white"><Leaf size={24} /></div>
        <div>
          <h1 className="text-white font-bold text-lg leading-tight">AgriVision AI</h1>
          <p className="text-xs text-slate-400">Aerial Monitoring</p>
        </div>
      </div>
      <div className="p-4 flex-1">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">Menu</p>
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.name}>
              <button
                onClick={() => onNavigate(item.name)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-left ${
                  active === item.name ? 'bg-emerald-500/10 text-emerald-400' : 'hover:bg-slate-800 hover:text-white'
                }`}
              >
                <item.icon size={18} />
                <span className="font-medium text-sm">{item.name}</span>
                {active === item.name && <ChevronRight size={14} className="ml-auto" />}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold text-sm">S</div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">Saswat</p>
            <p className="text-xs text-slate-400 truncate">Farm Manager</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <header className="bg-white h-16 border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-10">
      <div>
        <h2 className="text-xl font-semibold text-slate-800">{title}</h2>
        {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">{children}</div>
    </header>
  );
}

function StatCard({ title, value, change, icon: Icon, trend }: any) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
        </div>
        <div className="p-3 bg-slate-50 rounded-lg text-slate-600"><Icon size={20} /></div>
      </div>
      <div className="flex items-center gap-2">
        <span className={`text-sm font-medium ${trend === 'up' ? 'text-emerald-500' : trend === 'down' ? 'text-red-500' : 'text-slate-500'}`}>{change}</span>
        <span className="text-sm text-slate-400">vs last week</span>
      </div>
    </div>
  );
}

// ─── Camera Modal ─────────────────────────────────────────────
function CameraModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImg, setCapturedImg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) startCamera(); else stopCamera();
    return () => stopCamera();
  }, [isOpen]);

  const startCamera = async () => {
    setError(null); setCapturedImg(null);
    try {
      const ms = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setStream(ms);
      if (videoRef.current) videoRef.current.srcObject = ms;
    } catch {
      setError('Could not access camera. Please ensure permissions are granted.');
    }
  };

  const stopCamera = () => {
    if (stream) { stream.getTracks().forEach(t => t.stop()); setStream(null); }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const v = videoRef.current; const c = canvasRef.current;
      c.width = v.videoWidth; c.height = v.videoHeight;
      const ctx = c.getContext('2d');
      if (ctx) { ctx.drawImage(v, 0, 0); setCapturedImg(c.toDataURL('image/jpeg')); stopCamera(); }
    }
  };

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-slate-900/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-semibold text-slate-800 flex items-center gap-2"><Camera size={18} className="text-emerald-500" />Field Plant Capture</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100"><X size={20} /></button>
        </div>
        <div className="p-4 bg-slate-50 flex-1 relative flex flex-col items-center justify-center min-h-[400px]">
          {error ? (
            <div className="text-center p-6">
              <AlertTriangle size={48} className="text-amber-500 mx-auto mb-4" />
              <p className="text-slate-700 font-medium mb-2">{error}</p>
              <button onClick={startCamera} className="px-4 py-2 bg-emerald-500 text-white rounded-lg text-sm font-medium hover:bg-emerald-600">Retry Camera</button>
            </div>
          ) : !capturedImg ? (
            <>
              <div className="relative w-full rounded-lg overflow-hidden bg-black aspect-video">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="w-48 h-48 border-2 border-white/50 rounded-lg relative">
                    <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-emerald-500" />
                    <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-emerald-500" />
                    <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-emerald-500" />
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-emerald-500" />
                  </div>
                </div>
              </div>
              <canvas ref={canvasRef} className="hidden" />
              <div className="mt-6">
                <button onClick={capturePhoto} className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full border-4 border-emerald-500 shadow-lg flex items-center justify-center hover:bg-white/30 group">
                  <div className="w-12 h-12 bg-emerald-500 rounded-full group-hover:scale-95 transition-transform" />
                </button>
              </div>
            </>
          ) : (
            <div className="w-full flex flex-col items-center">
              <div className="relative w-full rounded-lg overflow-hidden bg-black aspect-video">
                <img src={capturedImg} alt="Captured" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-4">
                  <div className="text-white">
                    <p className="font-medium flex items-center gap-2"><Activity size={16} className="text-emerald-400" />Ready for Analysis</p>
                    <p className="text-xs text-white/70">Image captured successfully</p>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex gap-4">
                <button onClick={() => { setCapturedImg(null); startCamera(); }} className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-50">Retake Photo</button>
                <button onClick={() => { alert('Analyzing plant health with CNN model...'); onClose(); }} className="px-5 py-2.5 bg-emerald-500 text-white rounded-lg font-medium hover:bg-emerald-600 flex items-center gap-2">
                  <Activity size={18} />Analyze Plant Health
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard Page ───────────────────────────────────────────
function DashboardPage({ onCamera }: { onCamera: () => void }) {
  return (
    <>
      <PageHeader title="Farm Overview" subtitle="Live monitoring · Last updated just now">
        <button onClick={onCamera} className="px-4 py-2 bg-emerald-500 text-white rounded-lg text-sm font-medium hover:bg-emerald-600 flex items-center gap-2 shadow-sm shadow-emerald-500/20">
          <Camera size={16} />Take Field Photo
        </button>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input type="text" placeholder="Search sectors..." className="pl-9 pr-4 py-2 bg-slate-100 border-transparent rounded-lg text-sm focus:bg-white focus:ring-2 focus:ring-emerald-200 outline-none w-56" />
        </div>
        <button className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
        </button>
      </PageHeader>
      <main className="flex-1 p-8 overflow-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Monitored Area" value="1,240 ha" change="+0%" icon={MapIcon} trend="neutral" />
          <StatCard title="Overall Crop Health" value="92%" change="+2.4%" icon={Activity} trend="up" />
          <StatCard title="Stressed Area" value="45 ha" change="-12%" icon={AlertTriangle} trend="up" />
          <StatCard title="Est. Yield (tons)" value="6,200" change="+5.2%" icon={TrendingUp} trend="up" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 h-[400px]"><ImageryPanel /></div>
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex flex-col h-[400px]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-slate-800">AI Stress Detection</h3>
              <button className="text-xs text-emerald-600 font-medium hover:text-emerald-700">View All</button>
            </div>
            <div className="flex-1 overflow-auto pr-2 space-y-3">
              {recentAlerts.slice(0,3).map(alert => (
                <div key={alert.id} className="flex items-start gap-3 p-3 rounded-lg border border-slate-100 hover:border-slate-200 bg-slate-50/50">
                  <div className={`p-2 rounded-lg ${alert.bg} ${alert.color}`}><alert.icon size={16} /></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <p className="text-sm font-semibold text-slate-800">{alert.type}</p>
                      <span className="text-[10px] text-slate-400">{alert.time}</span>
                    </div>
                    <p className="text-xs text-slate-500 mb-1.5">Detected in {alert.sector}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${alert.severity === 'High' ? 'bg-red-100 text-red-700' : alert.severity === 'Medium' ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-700'}`}>{alert.severity} Severity</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-slate-500">CNN Model Confidence</span>
                <span className="font-semibold text-slate-800">94.2%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5">
                <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '94.2%' }} />
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
            <div className="mb-4">
              <h3 className="font-semibold text-slate-800">LSTM Yield Prediction</h3>
              <p className="text-xs text-slate-500">Actual vs Predicted yield</p>
            </div>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={yieldData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="cp" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient>
                    <linearGradient id="ca" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/><stop offset="95%" stopColor="#6366f1" stopOpacity={0}/></linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '16px' }} />
                  <Area type="monotone" dataKey="predicted" name="LSTM Predicted" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#cp)" />
                  <Area type="monotone" dataKey="actual" name="Actual Yield" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#ca)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
            <div className="mb-4">
              <h3 className="font-semibold text-slate-800">Geospatial Stress Analysis</h3>
              <p className="text-xs text-slate-500">Stress factors by sector</p>
            </div>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stressData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="sector" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '16px' }} />
                  <Bar dataKey="waterStress" name="Water Stress" stackId="a" fill="#3b82f6" radius={[0,0,4,4]} />
                  <Bar dataKey="nutrientDeficiency" name="Nutrient Deficiency" stackId="a" fill="#f59e0b" />
                  <Bar dataKey="disease" name="Disease Risk" stackId="a" fill="#ef4444" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

// ─── Imagery Panel (shared) ───────────────────────────────────
function ImageryPanel({ fullHeight = false }: { fullHeight?: boolean }) {
  const [activeTab, setActiveTab] = useState('rgb');
  const tabs = [{ id: 'rgb', name: 'RGB (Visual)' }, { id: 'multispectral', name: 'Multispectral (NDVI)' }, { id: 'thermal', name: 'Thermal' }];
  const images: Record<string, string> = {
    rgb: 'https://picsum.photos/seed/farm/1000/600',
    multispectral: 'https://picsum.photos/seed/agriculture/1000/600',
    thermal: 'https://picsum.photos/seed/field/1000/600',
  };
  return (
    <div className={`bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden flex flex-col ${fullHeight ? 'h-full' : 'h-full'}`}>
      <div className="p-5 border-b border-slate-100 flex justify-between items-center">
        <h3 className="font-semibold text-slate-800 flex items-center gap-2"><Camera size={18} className="text-emerald-500" />Drone Imagery Analysis</h3>
        <div className="flex bg-slate-100 p-1 rounded-lg">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${activeTab === tab.id ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
              {tab.name}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 relative bg-slate-50 min-h-[300px]">
        <div className="absolute inset-4 rounded-lg overflow-hidden border border-slate-200">
          <img src={images[activeTab]} alt={`${activeTab} imagery`}
            className={`w-full h-full object-cover transition-all duration-500 ${activeTab === 'multispectral' ? 'hue-rotate-90 saturate-200 contrast-125' : activeTab === 'thermal' ? 'hue-rotate-180 invert saturate-200' : ''}`}
            referrerPolicy="no-referrer" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-emerald-500/10 to-transparent animate-pulse opacity-50" />
          {activeTab === 'multispectral' && (
            <>
              <div className="absolute top-1/4 left-1/3 w-16 h-16 border-2 border-red-500 bg-red-500/20 rounded-sm flex items-start justify-end p-1">
                <span className="text-[8px] font-bold text-white bg-red-500 px-1 rounded-sm">Stress: 85%</span>
              </div>
              <div className="absolute bottom-1/3 right-1/4 w-24 h-20 border-2 border-amber-500 bg-amber-500/20 rounded-sm flex items-start justify-end p-1">
                <span className="text-[8px] font-bold text-white bg-amber-500 px-1 rounded-sm">Stress: 60%</span>
              </div>
            </>
          )}
          {activeTab === 'thermal' && (
            <div className="absolute top-1/3 right-1/3 w-20 h-20 border-2 border-blue-400 bg-blue-400/20 rounded-sm flex items-start p-1">
              <span className="text-[8px] font-bold text-white bg-blue-500 px-1 rounded-sm">42°C</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Drone Imagery Page ────────────────────────────────────────
function DroneImageryPage() {
  const [activeSector, setActiveSector] = useState('All');
  const sectors = ['All', 'Sector A', 'Sector B', 'Sector C', 'Sector D'];
  return (
    <>
      <PageHeader title="Drone Imagery" subtitle="Real-time aerial capture and AI analysis">
        <select value={activeSector} onChange={e => setActiveSector(e.target.value)}
          className="px-3 py-2 bg-slate-100 rounded-lg text-sm text-slate-700 outline-none focus:ring-2 focus:ring-emerald-200 border-0">
          {sectors.map(s => <option key={s}>{s}</option>)}
        </select>
        <button className="px-4 py-2 bg-emerald-500 text-white rounded-lg text-sm font-medium hover:bg-emerald-600 flex items-center gap-2">
          <RefreshCw size={15} />Refresh Imagery
        </button>
        <button className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 flex items-center gap-2">
          <Download size={15} />Export
        </button>
      </PageHeader>
      <main className="flex-1 p-8 overflow-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2" style={{ height: 480 }}><ImageryPanel fullHeight /></div>
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
              <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2"><Layers size={16} className="text-emerald-500"/>AI Detections</h4>
              <div className="space-y-3">
                {[
                  { label: 'Water Stress Zones', count: 3, color: 'bg-amber-500' },
                  { label: 'Nutrient Deficiency', count: 5, color: 'bg-orange-500' },
                  { label: 'Disease Hotspots', count: 2, color: 'bg-red-500' },
                  { label: 'Healthy Regions', count: 18, color: 'bg-emerald-500' },
                ].map(d => (
                  <div key={d.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${d.color}`} />
                      <span className="text-sm text-slate-600">{d.label}</span>
                    </div>
                    <span className="text-sm font-semibold text-slate-800">{d.count}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
              <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2"><Activity size={16} className="text-emerald-500"/>Flight Stats</h4>
              <div className="space-y-2 text-sm">
                {[['Coverage', '100%'], ['Altitude', '120m AGL'], ['Resolution', '2.4 cm/px'], ['Last Flight', 'Today 06:30'], ['Duration', '47 min'], ['Battery Used', '82%']].map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span className="text-slate-500">{k}</span>
                    <span className="text-slate-800 font-medium">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {['RGB (Visual)', 'Multispectral', 'Thermal', 'DSM'].map((mode, i) => (
            <div key={mode} className="bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
              <img src={`https://picsum.photos/seed/${['farm','agriculture','field','terrain'][i]}/400/250`} alt={mode}
                className={`w-full h-28 object-cover ${i===1?'hue-rotate-90 saturate-200':i===2?'hue-rotate-180 invert saturate-200':i===3?'sepia saturate-150':''}`}
                referrerPolicy="no-referrer" />
              <div className="p-3">
                <p className="text-sm font-medium text-slate-800">{mode}</p>
                <p className="text-xs text-slate-400">Today 06:30 AM</p>
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}

// ─── Yield Prediction Page ────────────────────────────────────
function YieldPredictionPage() {
  const [selectedSector, setSelectedSector] = useState('All');
  return (
    <>
      <PageHeader title="Yield Prediction" subtitle="LSTM-powered forecasting across all sectors">
        <select value={selectedSector} onChange={e => setSelectedSector(e.target.value)}
          className="px-3 py-2 bg-slate-100 rounded-lg text-sm text-slate-700 outline-none focus:ring-2 focus:ring-emerald-200 border-0">
          {['All', 'Sector A', 'Sector B', 'Sector C', 'Sector D'].map(s => <option key={s}>{s}</option>)}
        </select>
        <button className="px-4 py-2 bg-emerald-500 text-white rounded-lg text-sm font-medium hover:bg-emerald-600 flex items-center gap-2">
          <RefreshCw size={15} />Run Model
        </button>
        <button className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 flex items-center gap-2">
          <Download size={15} />Export CSV
        </button>
      </PageHeader>
      <main className="flex-1 p-8 overflow-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'Total Est. Yield', value: '6,200 t', sub: '+5.2% vs LY', color: 'text-emerald-600' },
            { label: 'Model Accuracy', value: '94.2%', sub: 'LSTM R² score', color: 'text-indigo-600' },
            { label: 'Growth Rate', value: '+8.3%', sub: 'vs forecast', color: 'text-emerald-600' },
            { label: 'At-Risk Area', value: '45 ha', sub: '-12% this week', color: 'text-amber-600' },
          ].map(c => (
            <div key={c.label} className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
              <p className="text-sm text-slate-500 mb-1">{c.label}</p>
              <p className={`text-2xl font-bold ${c.color}`}>{c.value}</p>
              <p className="text-xs text-slate-400 mt-1">{c.sub}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2 bg-white p-5 rounded-xl shadow-sm border border-slate-100">
            <div className="mb-4 flex justify-between items-center">
              <div>
                <h3 className="font-semibold text-slate-800">LSTM Yield Forecast — 2024</h3>
                <p className="text-xs text-slate-500">Dashed line = predicted future yield</p>
              </div>
              <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full font-medium">Live Model</span>
            </div>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={yieldData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gp" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient>
                    <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/><stop offset="95%" stopColor="#6366f1" stopOpacity={0}/></linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '16px' }} />
                  <Area type="monotone" dataKey="predicted" name="LSTM Predicted" stroke="#10b981" strokeWidth={2} strokeDasharray="5 3" fillOpacity={1} fill="url(#gp)" />
                  <Area type="monotone" dataKey="actual" name="Actual Yield" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#ga)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
            <h3 className="font-semibold text-slate-800 mb-4">Sector Health Radar</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#f1f5f9" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Radar name="Sector A" dataKey="A" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                  <Radar name="Sector C" dataKey="C" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-semibold text-slate-800">Sector-wise Yield Breakdown</h3>
            <span className="text-xs text-slate-400">Updated: Today 03:00 AM</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-left">
                  {['Sector', 'Area (ha)', 'Health Score', 'Predicted Yield (t)', 'Status', 'Action'].map(h => (
                    <th key={h} className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sectorYield.map(row => (
                  <tr key={row.sector} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-800">{row.sector}</td>
                    <td className="px-6 py-4 text-slate-600">{row.area}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-slate-100 rounded-full h-1.5">
                          <div className={`h-1.5 rounded-full ${row.health >= 85 ? 'bg-emerald-500' : row.health >= 70 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${row.health}%` }} />
                        </div>
                        <span className="text-slate-700 font-medium">{row.health}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-700 font-medium">{row.predicted.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${row.status === 'Healthy' ? 'bg-emerald-100 text-emerald-700' : row.status === 'At Risk' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>{row.status}</span>
                    </td>
                    <td className="px-6 py-4">
                      <button className="text-xs text-emerald-600 hover:text-emerald-800 font-medium hover:underline">View Details</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </>
  );
}

// ─── Geospatial Map Page ──────────────────────────────────────
function GeospatialMapPage() {
  const [hoveredSector, setHoveredSector] = useState<string | null>(null);
  const [layer, setLayer] = useState('NDVI');
  return (
    <>
      <PageHeader title="Geospatial Map" subtitle="Interactive satellite & NDVI layer viewer">
        <div className="flex bg-slate-100 p-1 rounded-lg">
          {['NDVI', 'Thermal', 'Moisture'].map(l => (
            <button key={l} onClick={() => setLayer(l)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${layer === l ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>{l}</button>
          ))}
        </div>
        <button className="px-4 py-2 bg-emerald-500 text-white rounded-lg text-sm font-medium hover:bg-emerald-600 flex items-center gap-2">
          <Download size={15} />Export Map
        </button>
      </PageHeader>
      <main className="flex-1 p-8 overflow-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="relative bg-slate-800" style={{ height: 480 }}>
                <img src="https://picsum.photos/seed/satellite/1200/700" alt="Satellite Map"
                  className={`w-full h-full object-cover opacity-80 ${layer === 'NDVI' ? 'hue-rotate-90 saturate-150' : layer === 'Thermal' ? 'hue-rotate-[200deg] invert saturate-200' : 'hue-rotate-[240deg] saturate-150'}`}
                  referrerPolicy="no-referrer" />
                {/* Sector overlays */}
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                  {mapSectors.map(s => (
                    <g key={s.id}>
                      <rect x={s.x} y={s.y} width={s.w} height={s.h}
                        fill={s.color} fillOpacity={hoveredSector === s.id ? 0.55 : 0.35}
                        stroke={s.color} strokeWidth="0.5"
                        style={{ cursor: 'pointer', transition: 'fill-opacity 0.2s' }}
                        onMouseEnter={() => setHoveredSector(s.id)}
                        onMouseLeave={() => setHoveredSector(null)} />
                      <text x={s.x + s.w / 2} y={s.y + s.h / 2 - 3} textAnchor="middle"
                        fill="white" fontSize="3.5" fontWeight="bold">Sector {s.id}</text>
                      <text x={s.x + s.w / 2} y={s.y + s.h / 2 + 5} textAnchor="middle"
                        fill="white" fontSize="3">Health: {s.health}%</text>
                    </g>
                  ))}
                </svg>
                {/* Legend */}
                <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm rounded-lg p-3 text-white text-xs">
                  <p className="font-semibold mb-2">Legend — {layer}</p>
                  {[['High', '#10b981'], ['Medium', '#f59e0b'], ['Low', '#ef4444']].map(([l, c]) => (
                    <div key={l} className="flex items-center gap-2 mb-1">
                      <div className="w-3 h-3 rounded-sm" style={{ background: c }} />
                      <span>{l} Health</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
              <h4 className="font-semibold text-slate-800 mb-4">Sector Summary</h4>
              <div className="space-y-3">
                {mapSectors.map(s => (
                  <div key={s.id} className={`p-3 rounded-lg border transition-colors cursor-pointer ${hoveredSector === s.id ? 'border-emerald-300 bg-emerald-50' : 'border-slate-100 hover:border-slate-200'}`}
                    onMouseEnter={() => setHoveredSector(s.id)} onMouseLeave={() => setHoveredSector(null)}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-semibold text-slate-800">Sector {s.id}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.health >= 85 ? 'bg-emerald-100 text-emerald-700' : s.health >= 70 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                        {s.health >= 85 ? 'Healthy' : s.health >= 70 ? 'At Risk' : 'Critical'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-slate-100 rounded-full h-1.5">
                        <div className="h-1.5 rounded-full" style={{ width: `${s.health}%`, background: s.color }} />
                      </div>
                      <span className="text-xs text-slate-500">{s.health}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
              <h4 className="font-semibold text-slate-800 mb-3">Coverage Stats</h4>
              <div className="space-y-2 text-sm">
                {[['Total Area', '1,240 ha'], ['Healthy Zones', '840 ha (67.7%)'], ['At Risk', '200 ha (16.1%)'], ['Critical', '200 ha (16.1%)'], ['Last Scan', 'Today 06:30 AM']].map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span className="text-slate-500">{k}</span>
                    <span className="text-slate-800 font-medium text-right">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

// ─── Alerts Page ──────────────────────────────────────────────
function AlertsPage() {
  const [filter, setFilter] = useState('All');
  const [resolved, setResolved] = useState<number[]>([]);
  const filters = ['All', 'High', 'Medium', 'Low'];
  const filtered = recentAlerts.filter(a => filter === 'All' || a.severity === filter);

  return (
    <>
      <PageHeader title="Alerts & Notifications" subtitle={`${recentAlerts.filter(a => !resolved.includes(a.id)).length} active alerts`}>
        <div className="flex bg-slate-100 p-1 rounded-lg">
          {filters.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${filter === f ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>{f}</button>
          ))}
        </div>
        <button onClick={() => setResolved(recentAlerts.map(a => a.id))}
          className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 flex items-center gap-2">
          <CheckCircle size={15} />Resolve All
        </button>
      </PageHeader>
      <main className="flex-1 p-8 overflow-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {[['High Severity', recentAlerts.filter(a=>a.severity==='High').length, 'bg-red-50 border-red-100 text-red-700'],
            ['Medium Severity', recentAlerts.filter(a=>a.severity==='Medium').length, 'bg-amber-50 border-amber-100 text-amber-700'],
            ['Low Severity', recentAlerts.filter(a=>a.severity==='Low').length, 'bg-emerald-50 border-emerald-100 text-emerald-700']
          ].map(([label, count, cls]) => (
            <div key={label as string} className={`rounded-xl border p-5 ${cls as string}`}>
              <p className="text-sm font-medium opacity-80">{label as string}</p>
              <p className="text-3xl font-bold mt-1">{count as number}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800">Alert Log</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {filtered.map(alert => {
              const isResolved = resolved.includes(alert.id);
              return (
                <div key={alert.id} className={`flex items-start gap-4 p-5 transition-colors ${isResolved ? 'opacity-40' : 'hover:bg-slate-50'}`}>
                  <div className={`p-3 rounded-xl ${alert.bg} ${alert.color} flex-shrink-0`}><alert.icon size={20} /></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start flex-wrap gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-slate-800">{alert.type}</p>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${alert.severity === 'High' ? 'bg-red-100 text-red-700' : alert.severity === 'Medium' ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-700'}`}>{alert.severity}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <Clock size={12} />{alert.time}
                      </div>
                    </div>
                    <p className="text-sm text-slate-500 mb-1">{alert.sector} · {alert.desc}</p>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    {!isResolved && (
                      <>
                        <button onClick={() => setResolved(r => [...r, alert.id])}
                          className="px-3 py-1.5 text-xs bg-emerald-500 text-white rounded-lg font-medium hover:bg-emerald-600">Resolve</button>
                        <button className="px-3 py-1.5 text-xs bg-white border border-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-50">Inspect</button>
                      </>
                    )}
                    {isResolved && <span className="text-xs text-emerald-600 flex items-center gap-1"><CheckCircle size={14} />Resolved</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </>
  );
}

// ─── App ──────────────────────────────────────────────────────
export default function App() {
  const [activePage, setActivePage] = useState<Page>('Dashboard');
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const renderPage = () => {
    switch (activePage) {
      case 'Dashboard':       return <DashboardPage onCamera={() => setIsCameraOpen(true)} />;
      case 'Geospatial Map':  return <GeospatialMapPage />;
      case 'Drone Imagery':   return <DroneImageryPage />;
      case 'Yield Prediction':return <YieldPredictionPage />;
      case 'Alerts':          return <AlertsPage />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      <Sidebar active={activePage} onNavigate={setActivePage} />
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        {renderPage()}
      </div>
      <CameraModal isOpen={isCameraOpen} onClose={() => setIsCameraOpen(false)} />
      <style dangerouslySetInnerHTML={{__html:`@keyframes scan{0%{transform:translateY(-50%)}50%{transform:translateY(0%)}100%{transform:translateY(-50%)}}`}} />
    </div>
  );
}
