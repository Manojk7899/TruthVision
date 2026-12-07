import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ToastProvider } from './components/ui/Toast';
import { useTheme } from './hooks/useTheme';
import { Dashboard } from './pages/Dashboard';
import { Detect } from './pages/Detect';
import { Home } from './pages/Home';
import type { AnalysisResult } from './types/analysis';

export function App() {
  const { theme, toggleTheme, palette, setPalette } = useTheme();
  const [latestResult, setLatestResult] = useState<AnalysisResult | null>(null);

  const handleAnalysisComplete = (result: AnalysisResult) => {
    setLatestResult(result);
  };

  return (
    <ToastProvider>
      <BrowserRouter>
        <Layout
          theme={theme}
          onToggleTheme={toggleTheme}
          palette={palette}
          onChangePalette={setPalette}
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route
              path="/detect"
              element={<Detect onAnalysisComplete={handleAnalysisComplete} />}
            />
            <Route
              path="/dashboard"
              element={<Dashboard latestResult={latestResult} />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;
