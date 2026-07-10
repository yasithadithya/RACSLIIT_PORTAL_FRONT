import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReports, useReport, useGenerateMonthlyReport, useGenerateServiceHoursReport, useGenerateMembershipReport, useGenerateFinancialReport } from '../hooks/useReports';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { FileText, Download, TrendingUp, BarChart2, PieChart as PieChartIcon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function ReportsDashboardPage() {
  const [errorMsg, setErrorMsg] = useState('');
  const isDark = useThemeStore((s) => s.theme === 'dark');

  const { data, isLoading } = useReports({ limit: 20 });
  const generateMonthlyMutation = useGenerateMonthlyReport();
  const generateServiceHoursMutation = useGenerateServiceHoursReport();
  const generateMembershipMutation = useGenerateMembershipReport();
  const generateFinancialMutation = useGenerateFinancialReport();
  const { hasPermission, isAdmin } = useAuthStore();

  const reports = data?.data || [];

  // Bar chart: derived from real monthly_summary reports already in the archive
  // (totalEvents/totalProjects are top-level fields, not stripped from the list payload).
  const monthlyActivityData = useMemo(() => {
    return reports
      .filter((r: any) => r.type === 'monthly_summary')
      .slice()
      .sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      .slice(-6)
      .map((r: any) => ({
        name: r.period,
        events: r.generatedData?.totalEvents || 0,
        projects: r.generatedData?.totalProjects || 0,
      }));
  }, [reports]);

  // Pie chart: derived from the most recent financial_per_avenue report's full byAvenue breakdown
  // (that field is stripped from the trimmed list, so fetch the single full report by id).
  const latestFinancialReport = useMemo(() => {
    return reports
      .filter((r: any) => r.type === 'financial_per_avenue')
      .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
  }, [reports]);

  const { data: financialReportDetail } = useReport(latestFinancialReport?._id || '');

  const avenueDistribution = useMemo(() => {
    const byAvenue = financialReportDetail?.generatedData?.byAvenue;
    if (!byAvenue) return [];
    return Object.entries(byAvenue).map(([name, v]: [string, any]) => ({ name, value: v.projectCount }));
  }, [financialReportDetail]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#6366f1', '#ec4899', '#8b5cf6'];
  // Recharts renders raw SVG, so theme-aware colors have to be computed in JS rather than via Tailwind dark: classes.
  const gridStroke = isDark ? '#27272a' : '#e4e4e7';
  const tickStyle = { fill: isDark ? '#a1a1aa' : '#71717a', fontSize: 12 };
  const cursorFill = isDark ? '#27272a' : '#fafafa';
  const tooltipStyle = {
    borderRadius: '8px',
    border: isDark ? '1px solid #3f3f46' : 'none',
    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
    backgroundColor: isDark ? '#18181b' : '#ffffff',
    color: isDark ? '#f4f4f5' : '#18181b',
  };

  const canGenerate = hasPermission('reports', 'create') || isAdmin();

  const handleGenerate = (mutation: typeof generateMonthlyMutation) => {
    setErrorMsg('');
    const now = new Date();
    mutation.mutate(
      { month: now.getMonth() + 1, year: now.getFullYear() },
      {
        onError: (err: any) => {
          setErrorMsg(err.response?.data?.message || 'Failed to generate report');
        }
      }
    );
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Reports Dashboard</h1>
          <p className="text-slate-500 dark:text-zinc-400 mt-1">Insights, metrics, and generated monthly summaries.</p>
        </div>
        {canGenerate && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleGenerate(generateMonthlyMutation)}
              disabled={generateMonthlyMutation.isPending}
              className="btn-primary"
            >
              <FileText className="w-4 h-4" /> {generateMonthlyMutation.isPending ? 'Generating...' : 'Monthly Report'}
            </button>
            <button
              onClick={() => handleGenerate(generateServiceHoursMutation)}
              disabled={generateServiceHoursMutation.isPending}
              className="btn-ghost"
            >
              <FileText className="w-4 h-4" /> {generateServiceHoursMutation.isPending ? 'Generating...' : 'Service Hours'}
            </button>
            <button
              onClick={() => handleGenerate(generateMembershipMutation)}
              disabled={generateMembershipMutation.isPending}
              className="btn-ghost"
            >
              <FileText className="w-4 h-4" /> {generateMembershipMutation.isPending ? 'Generating...' : 'Membership'}
            </button>
            <button
              onClick={() => handleGenerate(generateFinancialMutation)}
              disabled={generateFinancialMutation.isPending}
              className="btn-ghost"
            >
              <FileText className="w-4 h-4" /> {generateFinancialMutation.isPending ? 'Generating...' : 'Financial by Avenue'}
            </button>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-500/20 rounded-lg text-sm font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Analytics Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-secondary-600 dark:text-secondary-400" />
            Activity Over Time
          </h3>
          <div className="h-64">
            {monthlyActivityData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400 dark:text-zinc-500">
                Generate a monthly report to see activity trends here.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyActivityData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={tickStyle} />
                  <YAxis axisLine={false} tickLine={false} tick={tickStyle} />
                  <Tooltip cursor={{ fill: cursorFill }} contentStyle={tooltipStyle} />
                  <Bar dataKey="events" name="Events" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="projects" name="Projects" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <PieChartIcon className="w-5 h-5 text-secondary-600 dark:text-secondary-400" />
            Projects by Avenue
          </h3>
          <div className="h-64 flex items-center justify-center relative">
            {avenueDistribution.length === 0 ? (
              <div className="text-sm text-slate-400 dark:text-zinc-500">
                Generate a "Financial by Avenue" report to see this breakdown.
              </div>
            ) : (
              <>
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
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>

                {/* Legend overlay */}
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-2 text-xs">
                  {avenueDistribution.map((entry, index) => (
                    <div key={entry.name} className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[index % COLORS.length]}}></span>
                      <span className="text-slate-600 dark:text-zinc-300 font-medium">{entry.name}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800/60 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-slate-400" />
          <h2 className="font-bold text-slate-800 dark:text-white">Generated Reports Archive</h2>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-slate-500 dark:text-zinc-400">Loading reports archive...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left border-collapse">
              <thead className="bg-slate-100 dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800">
                <tr>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Report Title</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Period</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Generated By</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800 bg-white dark:bg-zinc-900">
                {reports.map((r: any) => (
                  <tr key={r._id} className="hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded bg-primary-50 dark:bg-primary-500/10 flex items-center justify-center text-primary-600 dark:text-primary-400">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="text-sm font-semibold text-slate-900 dark:text-white">{r.title}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-700 dark:text-zinc-300">{r.period}</td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-zinc-400">
                      {r.generatedBy?.firstName} {r.generatedBy?.lastName}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500 dark:text-zinc-400">
                      {new Date(r.createdAt).toLocaleDateString(undefined, {
                        month: 'short', day: 'numeric', year: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/reports/${r._id}`}
                        className="inline-flex items-center gap-1 text-secondary-600 dark:text-secondary-400 font-semibold text-sm hover:underline"
                      >
                        <Download className="w-4 h-4" /> View / Download
                      </Link>
                    </td>
                  </tr>
                ))}
                {reports.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500 dark:text-zinc-400">
                      <div className="flex flex-col items-center">
                        <FileText className="w-8 h-8 mb-3 text-slate-300 dark:text-zinc-700" />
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
