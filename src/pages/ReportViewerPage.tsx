import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Printer, ArrowLeft } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import apiClient from '../api/client';
import ReactMarkdown from 'react-markdown';

export default function ReportViewerPage() {
  const { id } = useParams<{ id: string }>();
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await apiClient.get(`/reports/${id}`);
        setReport(response.data);
      } catch (error) {
        console.error('Failed to fetch report', error);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchReport();
  }, [id]);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: report?.title || 'Report',
  });

  if (loading) return <div className="p-12 text-center text-zinc-500 dark:text-zinc-400 font-medium">Loading document...</div>;
  if (!report) return <div className="p-12 text-center text-red-500 dark:text-red-400 font-medium">Report not found.</div>;

  const markdownContent = report.generatedData?.markdown || '# No content available';

  return (
    <div className="max-w-[1000px] mx-auto w-full space-y-6 min-h-[calc(100vh-8rem)] mb-12">
      {/* Controls (Hidden on print) */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden">
        <div>
          <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 mb-2">
            <ArrowLeft className="w-4 h-4" />
            <Link to="/reports" className="text-xs font-semibold uppercase tracking-wider hover:underline">
              Back to Reports Dashboard
            </Link>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => handlePrint()}
            className="btn-primary bg-zinc-800 hover:bg-zinc-900 dark:bg-zinc-700 dark:hover:bg-zinc-600"
          >
            <Printer className="w-4 h-4" />
            Print / Save as PDF
          </button>
        </div>
      </div>

      {/* The Document Area — intentionally stays white/paper-like in both themes since it represents a printable document */}
      <div ref={printRef} className="rounded-xl border border-zinc-200 p-6 shadow-sm print:shadow-none print:border-none print:p-0 bg-white">
        {/* Document Header */}
        <div className="border-b-4 border-primary-600 pb-6 mb-8">
          <h2 className="text-xs font-bold text-zinc-400 tracking-[0.2em] uppercase mb-1">Rotaract Club of SLIIT</h2>
          <h1 className="text-4xl font-black text-zinc-900 tracking-tight leading-tight">{report.title}</h1>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-500">
            <div>
              <span className="font-semibold text-zinc-700">Period:</span> {report.period}
            </div>
            <div>
              <span className="font-semibold text-zinc-700">Generated:</span> {new Date(report.createdAt).toLocaleDateString()}
            </div>
            <div>
              <span className="font-semibold text-zinc-700">Author:</span> {report.generatedBy?.firstName} {report.generatedBy?.lastName}
            </div>
          </div>
        </div>

        {/* Document Body (Markdown) */}
        <div className="prose prose-zinc prose-lg max-w-none
          prose-headings:font-bold prose-headings:tracking-tight
          prose-h1:text-3xl prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4 prose-h2:pb-2 prose-h2:border-b prose-h2:border-zinc-100
          prose-a:text-primary-600 prose-a:no-underline hover:prose-a:underline
          prose-li:my-1
          print:prose-p:text-black print:prose-headings:text-black"
        >
          <ReactMarkdown>{markdownContent}</ReactMarkdown>
        </div>

        {/* Document Footer */}
        <div className="mt-16 pt-8 border-t border-zinc-200 text-center text-xs text-zinc-400 font-mono">
          Document ID: {report._id} • RAC SLIIT Portal System
        </div>
      </div>
    </div>
  );
}
