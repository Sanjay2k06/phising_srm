import { useNavigate } from 'react-router-dom';
import { Shield, Zap, Eye, Lock, CheckCircle, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWallet } from '@/context/WalletContext';
import { motion } from 'framer-motion';

const LandingPage = () => {
  const navigate = useNavigate();
  const { connectWallet, isConnecting, isConnected } = useWallet();

  const handleConnect = async () => {
    await connectWallet();
    if (isConnected) {
      navigate('/app');
    }
  };

  const features = [
    {
      icon: Shield,
      title: 'Real-Time Protection',
      description: 'AI analyzes every transaction before you sign, blocking wallet drainers and scams.'
    },
    {
      icon: Zap,
      title: 'Sub-200ms Analysis',
      description: 'Lightning-fast risk scoring powered by advanced machine learning models.'
    },
    {
      icon: Eye,
      title: 'Transaction Simulation',
      description: 'Preview exactly what will happen to your assets before confirming.'
    },
    {
      icon: Lock,
      title: 'Approval Management',
      description: 'Track and revoke dangerous token approvals with one click.'
    }
  ];

  const stats = [
    { value: '10M+', label: 'Transactions Analyzed' },
    { value: '99.9%', label: 'Accuracy Rate' },
    { value: '<200ms', label: 'Response Time' },
    { value: '$50M+', label: 'Assets Protected' }
  ];

  return (
    <div className="min-h-screen bg-[#09090b] text-white overflow-hidden">
      {/* Hero Section */}
      <div className="relative">
        {/* Background Grid */}
        <div className="absolute inset-0 cyber-grid opacity-30" />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-transparent to-cyan-600/10" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32">
          {/* Logo */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-3 mb-12"
          >
            <Shield className="w-12 h-12 text-blue-500" />
            <h1 className="text-3xl font-black tracking-tight">SENTINEL</h1>
          </motion.div>

          {/* Hero Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-center max-w-4xl mx-auto"
          >
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              AI-Powered Wallet
              <br />
              <span className="gradient-text">Transaction Firewall</span>
            </h2>
            <p className="text-lg md:text-xl text-zinc-400 mb-8 leading-relaxed max-w-2xl mx-auto">
              Stop wallet-draining attacks before they happen. Real-time AI protection for every Web3 transaction.
            </p>
            <Button
              data-testid="connect-wallet-hero-btn"
              onClick={handleConnect}
              disabled={isConnecting}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg rounded-sm shadow-lg shadow-blue-500/20 transition-all active:scale-95 disabled:opacity-50"
            >
              {isConnecting ? 'Connecting...' : 'Connect Wallet & Get Protected'}
            </Button>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20"
          >
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl font-bold text-blue-500 mb-1">{stat.value}</div>
                <div className="text-sm text-zinc-500">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Features Section */}
      <div className="relative py-24 bg-zinc-950/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h3 className="text-3xl font-bold tracking-tight mb-4">Enterprise-Grade Security</h3>
            <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
              Built with the mindset of CrowdStrike + SentinelOne for Web3
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-md hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10 transition-all card-hover"
                >
                  <div className="w-12 h-12 bg-blue-600/10 rounded-sm flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-blue-500" />
                  </div>
                  <h4 className="text-lg font-semibold mb-2">{feature.title}</h4>
                  <p className="text-sm text-zinc-400 leading-relaxed">{feature.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Threat Prevention Section */}
      <div className="relative py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h3 className="text-3xl font-bold tracking-tight mb-4">What We Detect & Block</h3>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-4 max-w-3xl mx-auto">
            {[
              'Unlimited token approvals',
              'Malicious smart contracts',
              'Phishing signature requests',
              'NFT approval scams',
              'Honeypot contracts',
              'Rug pull patterns',
              'Flash loan exploits',
              'Zero-day attack vectors'
            ].map((threat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center gap-3 bg-zinc-900/30 border border-zinc-800 px-4 py-3 rounded-sm"
              >
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-sm text-zinc-300">{threat}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="relative py-24 bg-zinc-950/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <AlertTriangle className="w-16 h-16 text-yellow-500 mx-auto mb-6" />
            <h3 className="text-3xl font-bold tracking-tight mb-4">
              Don't Sign Malicious Transactions
            </h3>
            <p className="text-lg text-zinc-400 mb-8">
              Join thousands of users protecting their crypto assets with AI-powered security.
            </p>
            <Button
              data-testid="connect-wallet-cta-btn"
              onClick={handleConnect}
              disabled={isConnecting}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg rounded-sm shadow-lg shadow-blue-500/20 transition-all active:scale-95"
            >
              {isConnecting ? 'Connecting...' : 'Get Protected Now'}
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-zinc-500 text-sm">
          <p>© 2026 Sentinel Wallet Firewall. Built with AI for Web3 Security.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;