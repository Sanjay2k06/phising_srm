import { Outlet, useNavigate } from 'react-router-dom';
import { Shield, Activity, FileText, Settings, LogOut, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useWallet } from '@/context/WalletContext';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';

const Layout = () => {
  const navigate = useNavigate();
  const { address, isConnected, disconnectWallet } = useWallet();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isConnected) {
      navigate('/');
    }
  }, [isConnected, navigate]);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Activity, path: '/app' },
    { id: 'approvals', label: 'Approvals', icon: Shield, path: '/app/approvals' },
    { id: 'history', label: 'History', icon: FileText, path: '/app/history' },
    { id: 'settings', label: 'Settings', icon: Settings, path: '/app/settings' },
  ];

  const handleNavClick = (item) => {
    setActiveTab(item.id);
    navigate(item.path);
    setMobileMenuOpen(false);
  };

  const handleDisconnect = () => {
    disconnectWallet();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-blue-500" />
            <h1 className="text-2xl font-bold tracking-tight">Sentinel</h1>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  data-testid={`nav-${item.id}-btn`}
                  onClick={() => handleNavClick(item)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-sm transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Wallet Info & Disconnect */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:block bg-zinc-900/50 border border-zinc-800 px-4 py-2 rounded-sm">
              <code className="text-xs text-zinc-400">
                {address ? `${address.slice(0, 6)}...${address.slice(-4)}` : ''}
              </code>
            </div>
            <Button
              data-testid="disconnect-wallet-btn"
              onClick={handleDisconnect}
              variant="ghost"
              size="sm"
              className="hidden md:flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm">Disconnect</span>
            </Button>
            <button
              data-testid="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 hover:bg-zinc-800 rounded-sm transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t border-zinc-800 bg-zinc-950"
            >
              <div className="px-4 py-3 space-y-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-sm transition-all ${
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-sm font-medium">{item.label}</span>
                    </button>
                  );
                })}
                <button
                  onClick={handleDisconnect}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-sm text-red-400 hover:bg-red-500/10 transition-all"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="text-sm font-medium">Disconnect</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;