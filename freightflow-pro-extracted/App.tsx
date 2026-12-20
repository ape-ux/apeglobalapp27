
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import TopNav from './components/TopNav';
import Dashboard from './pages/Dashboard';
import Shipments from './pages/Shipments';
import Quotes from './pages/Quotes';
import Customers from './pages/Customers';
import Warehouse from './pages/Warehouse';
import Integrations from './pages/Integrations';
import Settings from './pages/Settings';
import AIInsights from './pages/AIInsights';
import ChatBot from './components/ChatBot';

const App: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Persist theme preference
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  return (
    <Router>
      <div className="flex h-screen w-full bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 transition-colors duration-300">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <TopNav toggleDarkMode={toggleDarkMode} isDarkMode={isDarkMode} />
          <main className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth bg-background-light dark:bg-background-dark">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/shipments/*" element={<Shipments />} />
              <Route path="/quotes/*" element={<Quotes />} />
              <Route path="/customers/*" element={<Customers />} />
              <Route path="/warehouse/*" element={<Warehouse />} />
              <Route path="/integrations/*" element={<Integrations />} />
              <Route path="/settings/*" element={<Settings />} />
              <Route path="/ai/*" element={<AIInsights />} />
            </Routes>
          </main>
        </div>
        <ChatBot />
      </div>
    </Router>
  );
};

export default App;
