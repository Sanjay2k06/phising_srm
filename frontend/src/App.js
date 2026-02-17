import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import Layout from '@/components/Layout';
import LandingPage from '@/pages/LandingPage';
import Dashboard from '@/pages/Dashboard';
import Approvals from '@/pages/Approvals';
import History from '@/pages/History';
import Settings from '@/pages/Settings';
import { WalletProvider } from '@/context/WalletContext';
import '@/App.css';

function App() {
  return (
    <WalletProvider>
      <BrowserRouter>
        <div className="App min-h-screen bg-[#09090b]">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/app" element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="approvals" element={<Approvals />} />
              <Route path="history" element={<History />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Routes>
          <Toaster position="top-right" theme="dark" />
        </div>
      </BrowserRouter>
    </WalletProvider>
  );
}

export default App;