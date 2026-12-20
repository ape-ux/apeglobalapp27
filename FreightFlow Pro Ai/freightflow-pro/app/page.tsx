'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Mail, 
  FileText, 
  CheckCircle, 
  Truck, 
  Ship, 
  ArrowRight,
  Plus,
  RefreshCw,
  Search,
  LayoutDashboard,
  AlertTriangle,
  Clock,
  BarChart3
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';

export default function Dashboard() {
  const [stats, setStats] = useState({
    inquiries: 0,
    quotes: 0,
    bookings: 0,
    dispatches: 0,
    stg_shipments: 0,
    lfd_alerts: 0
  });

  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  // Mock data for charts
  const statusData = [
    { name: 'Pending', value: 12, color: '#94a3b8' },
    { name: 'In Transit', value: 25, color: '#3b82f6' },
    { name: 'Available', value: 18, color: '#10b981' },
    { name: 'On Hold', value: 5, color: '#ef4444' },
  ];

  const weeklyData = [
    { name: 'Mon', quotes: 4, bookings: 2 },
    { name: 'Tue', quotes: 7, bookings: 3 },
    { name: 'Wed', quotes: 5, bookings: 4 },
    { name: 'Thu', quotes: 8, bookings: 6 },
    { name: 'Fri', quotes: 6, bookings: 3 },
    { name: 'Sat', quotes: 2, bookings: 1 },
    { name: 'Sun', quotes: 1, bookings: 0 },
  ];

  useEffect(() => {
    setMounted(true);
    fetchStats();
  }, []);

  async function fetchStats() {
    setLoading(true);
    try {
      const { count: inquiryCount } = await supabase.from('quote_inquiries').select('*', { count: 'exact', head: true });
      const { count: quoteCount } = await supabase.from('auto_quotes').select('*', { count: 'exact', head: true });
      const { count: bookingCount } = await supabase.from('auto_bookings').select('*', { count: 'exact', head: true });
      const { count: dispatchCount } = await supabase.from('auto_dispatch_orders').select('*', { count: 'exact', head: true });
      const { count: stgCount } = await supabase.from('stg_shipments').select('*', { count: 'exact', head: true });
      // const { count: alertCount } = await supabase.from('stg_lfd_alerts').select('*', { count: 'exact', head: true });

      setStats({
        inquiries: inquiryCount || 0,
        quotes: quoteCount || 0,
        bookings: bookingCount || 0,
        dispatches: dispatchCount || 0,
        stg_shipments: stgCount || 0,
        lfd_alerts: 0 // placeholder
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-slate-900 text-white p-6 hidden md:block">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="bg-blue-600 p-2 rounded-lg text-white">
            <Ship size={24} />
          </div>
          <span className="font-bold text-xl tracking-tight">FreightFlow AI</span>
        </div>

        <nav className="space-y-1">
          <a href="#" className="flex items-center gap-3 px-4 py-3 bg-blue-600 rounded-lg text-white font-medium">
            <LayoutDashboard size={20} /> Dashboard
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
            <Mail size={20} /> Inquiries
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
            <FileText size={20} /> Quotes
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
            <CheckCircle size={20} /> Bookings
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
            <Truck size={20} /> Dispatch
          </a>
          <div className="pt-4 pb-2 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">STG Tracking</div>
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
            <Ship size={20} /> CFS Shipments
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
            <Clock size={20} /> LFD Monitor
          </a>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="md:ml-64 p-8">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Automation Dashboard</h1>
            <p className="text-gray-500 mt-1">Real-time overview of your quote & dispatch pipeline.</p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={fetchStats}
              className="p-2 border rounded-lg hover:bg-gray-100 transition-colors text-gray-600 bg-white"
            >
              <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
            </button>
            <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm">
              <Plus size={20} /> New Quote
            </button>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard 
            title="Inquiries" 
            value={stats.inquiries} 
            icon={<Mail className="text-blue-600" />} 
            color="blue"
          />
          <StatCard 
            title="Active Quotes" 
            value={stats.quotes} 
            icon={<FileText className="text-amber-600" />} 
            color="amber"
          />
          <StatCard 
            title="Confirmed Bookings" 
            value={stats.bookings} 
            icon={<CheckCircle className="text-green-600" />} 
            color="green"
          />
          <StatCard 
            title="Out for Delivery" 
            value={stats.dispatches} 
            icon={<Truck className="text-indigo-600" />} 
            color="indigo"
          />
        </div>

        {/* Alerts & Critical Info */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <BarChart3 size={20} className="text-blue-600" />
                Quote Performance
              </h2>
              <select className="text-sm border-none bg-transparent font-medium focus:ring-0">
                <option>Last 7 Days</option>
                <option>Last 30 Days</option>
              </select>
            </div>
            {/* 
              FIX: To avoid "width/height should be greater than 0" warnings, 
              always wrap ResponsiveContainer in a div with a defined height.
            */}
            <div className="p-6 h-[300px] w-full min-h-[300px]">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#64748b', fontSize: 12 }}
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#64748b', fontSize: 12 }}
                    />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Bar dataKey="quotes" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={30} />
                    <Bar dataKey="bookings" fill="#10b981" radius={[4, 4, 0, 0]} barSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">Loading chart...</div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col h-full bg-white">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
              <Ship size={20} className="text-blue-600" />
              CFS Status
            </h2>
            <div className="flex-1 h-[250px] min-h-[250px]">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">Loading chart...</div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4">
              {statusData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs text-gray-500 font-medium">{item.name}: {item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Workflow Overview */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-10 bg-white">
          <h2 className="text-xl font-bold mb-8">Pipeline Workflow Automation</h2>
          <div className="flex flex-col lg:flex-row justify-between items-center gap-8 px-4">
            <WorkflowStep 
              title="Email Received" 
              desc="AI parses inquiry details"
              status="active"
              icon={<Mail size={24} />}
            />
            <div className="hidden lg:flex items-center text-gray-300">
              <ArrowRight size={24} />
            </div>
            <WorkflowStep 
              title="Auto-Quote" 
              desc="Rates calculated & sent"
              status="pending"
              icon={<FileText size={24} />}
            />
            <div className="hidden lg:flex items-center text-gray-300">
              <ArrowRight size={24} />
            </div>
            <WorkflowStep 
              title="STG Arrival" 
              desc="HBL linked to CFS arrival"
              status="pending"
              icon={<Ship size={24} />}
            />
            <div className="hidden lg:flex items-center text-gray-300">
              <ArrowRight size={24} />
            </div>
            <WorkflowStep 
              title="Auto-Dispatch" 
              desc="Pickup order generated"
              status="pending"
              icon={<Truck size={24} />}
            />
          </div>
        </section>

        {/* Recent Activity Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden bg-white">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h2 className="text-xl font-bold">Recent Inquiries</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Search inquiries..." 
                className="pl-10 pr-4 py-2 border rounded-lg bg-gray-50 focus:bg-white transition-colors text-sm w-64"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-500 font-medium text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Origin / Destination</th>
                  <th className="px-6 py-4">Cargo Details</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-white">
                    <div className="font-medium text-gray-900">John Smith</div>
                    <div className="text-gray-500 text-sm">john@example.com</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    Shanghai → Miami
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    10 Pallets, Electronics
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold uppercase">
                      Quoted
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button className="text-blue-600 hover:text-blue-800 font-medium text-sm">View Details</button>
                  </td>
                </tr>
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">ABC Logistics</div>
                    <div className="text-gray-500 text-sm">ops@abclog.com</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    Ningbo → Los Angeles
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    40HC, Furniture
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold uppercase">
                      Parsed
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button className="text-blue-600 hover:text-blue-800 font-medium text-sm">Review AI</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, icon, color }: any) {
  const bgColors: any = {
    blue: 'bg-blue-50',
    amber: 'bg-amber-50',
    green: 'bg-green-50',
    indigo: 'bg-indigo-50'
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 bg-white">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-xl ${bgColors[color]}`}>
          {icon}
        </div>
      </div>
      <div className="text-3xl font-bold mb-1">{value}</div>
      <div className="text-gray-500 text-sm font-medium">{title}</div>
    </div>
  );
}

function WorkflowStep({ title, desc, status, icon }: any) {
  return (
    <div className="flex flex-col items-center text-center max-w-[180px]">
      <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-4 ${
        status === 'active' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-gray-100 text-gray-400'
      }`}>
        {icon}
      </div>
      <h3 className="font-bold text-gray-900 text-sm">{title}</h3>
      <p className="text-gray-500 text-xs mt-1">{desc}</p>
    </div>
  );
}
