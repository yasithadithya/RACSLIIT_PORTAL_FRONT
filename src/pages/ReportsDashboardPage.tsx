import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useReports, useGenerateMonthlyReport } from '../hooks/useReports';
import { useAuthStore } from '../store/authStore';
import { FileText, Download, TrendingUp, BarChart2, PieChart as PieChartIcon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function ReportsDashboardPage() {
  const [errorMsg, setErrorMsg] = useState('');
  
  const { data, isLoading } = useReports({ limit: 10 });
  const generateMutation = useGenerateMonthlyReport();
  const { hasPermission, isAdmin } = useAuthStore();

  const reports = data?.data || [];
  
  // Create some dummy data for the charts (in a real app, this would be fetched from a specific analytics endpoint)
  const monthlyActivityData = [
    { name: 'Jan', events: 4, projects: 2 },
    { name: 'Feb', events: 6, projects: 3 },
    { name: 'Mar', events: 8, projects: 5 },
    { name: 'Apr', events: 5, projects: 1 },
    { name: 'May', events: 9, projects: 4 },
    { name: 'Jun', events: 7, projects: 2 },
  ];

  const avenueDistribution = [
    { name: 'Club Service', value: 35 },
    { name: 'Community Service', value: 25 },
    { name: 'Professional Dev', value: 20 },
    { name: 'International Service', value: 20 },
  ];
  
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#6366f1'];

  const canGenerate = hasPermission('reports', 'create') || isAdmin();

  const handleGenerate = () => {
    setErrorMsg('');
    const now = new Date();
    generateMutation.mutate(
      { month: now.getMonth() + 1, year: now.getFullYear() },
      {
        onError: (err: any) => {
          setErrorMsg(err.response?.data?.message || 'Failed to generate report');
        }
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Reports & Analytics</h1>
          <p className="text-slate-500 mt-1">Insights, metrics, and generated monthly summaries.</p>
        </div>
        {canGenerate && (
          <button 
            onClick={handleGenerate}
            disabled={generateMutation.isPending}
            className="btn-primary flex items-center gap-2"
          >
            {generateMutation.isPending ? 'Generating...' : (
              <>
                <FileText className="w-4 h-4" /> Generate Monthly Report
              </>
            )}
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Analytics Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-primary-600" /> 
            Activity Over Time
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyActivityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="events" name="Events" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="projects" name="Projects" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <PieChartIcon className="w-5 h-5 text-primary-600" /> 
            Projects by Avenue
          </h3>
          <div className="h-64 flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={avenueDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {avenueDistribution.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Legend overlay */}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-2 text-xs">
              {avenueDistribution.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[index]}}></span>
                  <span className="text-slate-600 font-medium">{entry.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card p-0 overflow-hidden mt-8">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-slate-400" />
          <h2 className="font-bold text-slate-800">Generated Reports Archive</h2>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-slate-500">Loading reports archive...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left border-collapse">
              <thead className="bg-white border-b border-slate-100">
                <tr>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Report Title</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Period</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Generated By</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 bg-white">
                {reports.map((r: any) => (
                  <tr key={r._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="text-sm font-semibold text-slate-900">{r.title}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-700">{r.period}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {r.generatedBy?.firstName} {r.generatedBy?.lastName}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {new Date(r.createdAt).toLocaleDateString(undefined, {
                        month: 'short', day: 'numeric', year: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link 
                        to={`/reports/${r._id}`}
                        className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 font-semibold text-sm hover:underline"
                      >
                        <Download className="w-4 h-4" /> View / Download
                      </Link>
                    </td>
                  </tr>
                ))}
                {reports.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                      <div className="flex flex-col items-center">
                        <FileText className="w-8 h-8 mb-3 text-slate-300" />
                        <p>No reports generated yet.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
