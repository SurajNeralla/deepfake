import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/Toast';
import { useToast } from './hooks/useToast';

import { Home } from './pages/Home';
import { AnalyzeImage } from './pages/AnalyzeImage';
import { AnalyzeVideo } from './pages/AnalyzeVideo';
import { AnalyzeAudio } from './pages/AnalyzeAudio';
import { Results } from './pages/Results';
import { History } from './pages/History';
import { ReportView } from './pages/ReportView';

export const App: React.FC = () => {
  const { toasts, addToast, removeToast } = useToast();

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-b from-indigo-50/50 via-slate-50 to-slate-100 text-slate-900 flex flex-col md:flex-row">
        <Sidebar />

        <div className="flex-1 flex flex-col min-w-0">
          <main className="flex-1 w-full max-w-4xl mx-auto px-6 py-8">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/analyze-image" element={<AnalyzeImage addToast={addToast} />} />
              <Route path="/analyze-video" element={<AnalyzeVideo addToast={addToast} />} />
              <Route path="/analyze-audio" element={<AnalyzeAudio addToast={addToast} />} />
              <Route path="/analyze" element={<Navigate to="/analyze-image" replace />} />
              <Route path="/results/:id" element={<Results addToast={addToast} />} />
              <Route path="/history" element={<History />} />
              <Route path="/reports/:id" element={<ReportView />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <Footer />
        </div>

        <ToastContainer toasts={toasts} onClose={removeToast} />
      </div>
    </Router>
  );
};

export default App;
