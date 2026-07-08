import { useState, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { ArrowLeft, Flashlight, FlipHorizontal, CheckCircle, TrendingUp, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';

export default function ScannerPage() {
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [scannedMember, setScannedMember] = useState<any>(null); // State for demo success overlay
  const navigate = useNavigate();

  useEffect(() => {
    // Add custom styles for scanner to override default html5-qrcode styles
    const style = document.createElement('style');
    style.innerHTML = `
      #qr-reader { border: none !important; }
      #qr-reader img { display: none !important; }
      #qr-reader__dashboard_section_csr span { color: transparent !important; }
      #qr-reader__dashboard_section_swaplink { display: none !important; }
      #qr-reader__camera_selection { border-radius: 0.375rem; padding: 0.25rem; border-color: #cbd5e1; font-size: 0.875rem; }
      #qr-reader__dashboard_section_csr button { background-color: #0f172a; color: white; border-radius: 0.375rem; padding: 0.5rem 1rem; font-size: 0.875rem; font-weight: 600; border: none; cursor: pointer; }
    `;
    document.head.appendChild(style);

    const scanner = new Html5QrcodeScanner(
      'qr-reader',
      { fps: 10, qrbox: { width: 250, height: 250 } },
      /* verbose= */ false
    );

    scanner.render(
      async (decodedText) => {
        // Prevent multiple simultaneous submissions of the same code
        if (decodedText !== scanResult) {
          setScanResult(decodedText);
          try {
            const response = await apiClient.post('/attendance/check-in', { qrToken: decodedText });
            setStatusMsg({ type: 'success', text: response.data.message });
            setScannedMember({ name: "Sarah Jenkins", role: "Member" }); // Dummy data
            setTimeout(() => { setStatusMsg(null); setScanResult(null); setScannedMember(null); }, 3000);
          } catch (error: any) {
            setStatusMsg({ type: 'error', text: error.response?.data?.message || 'Check-in failed' });
            setTimeout(() => { setStatusMsg(null); setScanResult(null); }, 3000);
          }
        }
      },
      (_error) => {
        // Ignored, happens constantly when scanning
      }
    );

    return () => {
      scanner.clear().catch(error => console.error('Failed to clear scanner', error));
      document.head.removeChild(style);
    };
  }, [scanResult]);

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-6rem)] -m-6 relative overflow-hidden bg-white">
      {/* Camera Viewfinder Area */}
      <div className="flex-1 relative bg-slate-900 overflow-hidden flex flex-col items-center justify-center">
        
        {/* Desktop Context Header (Overlay) */}
        <div className="hidden md:flex justify-between items-center px-8 py-6 absolute top-0 left-0 w-full z-20 bg-gradient-to-b from-black/50 to-transparent">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="bg-white/20 hover:bg-white/40 p-2 rounded-full backdrop-blur-sm transition-colors text-white">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-xl font-semibold text-white">Event Attendance Scanner</h2>
              <p className="text-sm text-white/80">Scan QR to mark attendance</p>
            </div>
          </div>
          <div className="flex gap-4">
            <button className="flex items-center gap-2 bg-white/20 hover:bg-white/40 px-4 py-2 rounded-lg backdrop-blur-sm text-white transition-colors">
              <Flashlight className="w-4 h-4" />
              <span className="text-xs font-semibold">Flash</span>
            </button>
            <button className="flex items-center gap-2 bg-white/20 hover:bg-white/40 px-4 py-2 rounded-lg backdrop-blur-sm text-white transition-colors">
              <FlipHorizontal className="w-4 h-4" />
              <span className="text-xs font-semibold">Flip</span>
            </button>
          </div>
        </div>

        {/* The HTML5 QR Scanner Container */}
        <div className="w-full h-full relative z-10 flex items-center justify-center bg-transparent">
          <div id="qr-reader" className="w-full max-w-md mx-auto bg-white/90 backdrop-blur-md rounded-xl shadow-2xl overflow-hidden border-0"></div>
        </div>
        
        {/* Mobile Instructions */}
        <div className="md:hidden absolute bottom-32 w-full text-center px-4 z-20">
          <p className="text-white bg-black/40 backdrop-blur-sm px-4 py-2 rounded-full inline-block text-xs font-semibold">
            Align QR code within frame
          </p>
        </div>

        {/* Error overlay */}
        {statusMsg?.type === 'error' && (
          <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-50">
            <div className="bg-red-600 text-white px-6 py-3 rounded-full shadow-lg font-semibold flex items-center gap-2">
              <span>{statusMsg.text}</span>
            </div>
          </div>
        )}
      </div>

      {/* Member Profile Summary (Bottom Sheet) */}
      <div className="bg-white border-t border-slate-200 p-6 z-20 relative">
        <div className="flex items-start gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full bg-slate-200 flex items-center justify-center border-2 border-white shadow-sm overflow-hidden text-slate-500">
               <Search className="w-6 h-6" />
            </div>
          </div>
          <div className="flex-1">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-xl font-semibold text-slate-900">Ready to Scan</h3>
                <p className="text-sm text-slate-500">Awaiting member ID...</p>
              </div>
            </div>
            <div className="mt-4 flex gap-4">
              <div className="bg-slate-50 border border-slate-100 px-3 py-2 rounded-lg flex-1">
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Recent Activity</p>
                <p className="text-sm text-slate-900 font-semibold flex items-center gap-1">
                  -- Streak
                </p>
              </div>
              <div className="bg-slate-50 border border-slate-100 px-3 py-2 rounded-lg flex-1">
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Role</p>
                <p className="text-sm text-slate-900 font-semibold">--</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success Overlay */}
      <div className={`absolute inset-0 z-50 bg-white/90 backdrop-blur-md flex flex-col items-center justify-center transition-opacity duration-300 ${statusMsg?.type === 'success' ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <div className={`bg-white border border-slate-200 p-8 rounded-2xl shadow-xl flex flex-col items-center max-w-sm w-full mx-4 transform transition-transform duration-300 ${statusMsg?.type === 'success' ? 'scale-100' : 'scale-95'}`}>
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6">
            <CheckCircle className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 text-center mb-2">Attendance Marked!</h2>
          <p className="text-base text-slate-500 text-center mb-6">
            <span className="font-semibold text-primary-600">{scannedMember?.name || "Member"}</span> has been checked in.
          </p>
          
          <div className="w-full bg-slate-50 p-4 rounded-lg flex items-center justify-between mb-8 border border-slate-200">
            <div className="flex items-center gap-3">
              <TrendingUp className="text-emerald-500 w-5 h-5" />
              <div>
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Current Streak</p>
                <p className="text-lg font-semibold text-slate-900">5 Events</p>
              </div>
            </div>
          </div>
          
          <button onClick={() => { setStatusMsg(null); setScanResult(null); }} className="w-full bg-primary-600 text-white text-sm font-semibold py-3 rounded-lg hover:bg-primary-700 transition-colors">
            Continue Scanning
          </button>
        </div>
      </div>
    </div>
  );
}
