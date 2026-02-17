import { useState, useEffect } from 'react';
import { Shield, Activity, TrendingUp, AlertCircle, Scan } from 'lucide-react';
import { useWallet } from '@/context/WalletContext';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import axios from 'axios';
import { toast } from 'sonner';
import TransactionAnalysisModal from '@/components/TransactionAnalysisModal';
import { motion } from 'framer-motion';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const { address, profile } = useWallet();
  const [healthData, setHealthData] = useState(null);
  const [globalStats, setGlobalStats] = useState(null);
  const [recentHistory, setRecentHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  useEffect(() => {
    if (address) {
      loadDashboardData();
    }
  }, [address]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [health, stats, history] = await Promise.all([
        axios.get(`${API}/wallet/${address}/health`),
        axios.get(`${API}/stats/global`),
        axios.get(`${API}/history/${address}?limit=5`)
      ]);
      
      setHealthData(health.data);
      setGlobalStats(stats.data);
      setRecentHistory(history.data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const testTransaction = async () => {
    try {
      // Simulate a risky approval transaction for demo
      const txData = {
        from_address: address,
        to_address: '0x1234567890123456789012345678901234567890',
        data: '0x095ea7b30000000000000000000000001234567890123456789012345678901234567890ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff',
        value: '0',
        chain_id: 1
      };

      const result = await axios.post(`${API}/transaction/analyze`, txData);
      setAnalysisResult(result.data);
      setShowAnalysisModal(true);
      
      // Reload dashboard after analysis
      setTimeout(loadDashboardData, 1000);
    } catch (error) {
      console.error('Error analyzing transaction:', error);
      toast.error('Failed to analyze transaction');
    }
  };

  const getHealthColor = (score) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 50) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getThreatLevelColor = (level) => {
    switch (level) {
      case 'CRITICAL': return 'text-red-500 bg-red-500/10 border-red-500/50';
      case 'HIGH': return 'text-orange-500 bg-orange-500/10 border-orange-500/50';
      case 'MEDIUM': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/50';
      case 'LOW': return 'text-green-500 bg-green-500/10 border-green-500/50';
      default: return 'text-gray-500 bg-gray-500/10 border-gray-500/50';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Activity className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-zinc-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="dashboard-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-zinc-400 mt-1">Your wallet security overview</p>
        </div>
        <Button
          data-testid="test-transaction-btn"
          onClick={testTransaction}
          className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
        >
          <Scan className="w-4 h-4" />
          Test Transaction Analysis
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-zinc-900/50 border-zinc-800 hover:border-green-500/50 transition-colors">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">Wallet Health</p>
                  <h3 className={`text-3xl font-bold ${getHealthColor(healthData?.health_score || 100)}`}>
                    {healthData?.health_score || 100}
                  </h3>
                </div>
                <Shield className={`w-10 h-10 ${getHealthColor(healthData?.health_score || 100)}`} />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">Active Approvals</p>
                  <h3 className="text-3xl font-bold text-yellow-500">
                    {healthData?.total_approvals || 0}
                  </h3>
                </div>
                <AlertCircle className="w-10 h-10 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">Risk Transactions</p>
                  <h3 className="text-3xl font-bold text-red-500">
                    {healthData?.risk_transactions || 0}
                  </h3>
                </div>
                <TrendingUp className="w-10 h-10 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">Global Threats Blocked</p>
                  <h3 className="text-3xl font-bold text-blue-500">
                    {globalStats?.threats_blocked || 0}
                  </h3>
                </div>
                <Activity className="w-10 h-10 text-blue-500" />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardHeader>
          <CardTitle>Recent Transaction Analysis</CardTitle>
          <CardDescription>Latest security scans on your transactions</CardDescription>
        </CardHeader>
        <CardContent>
          {recentHistory.length === 0 ? (
            <div className="text-center py-12 text-zinc-500">
              <Activity className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No transactions analyzed yet</p>
              <p className="text-sm mt-1">Click "Test Transaction Analysis" to see it in action</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentHistory.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center justify-between p-4 bg-zinc-950/50 border border-zinc-800 rounded-sm hover:border-zinc-700 transition-colors"
                  data-testid={`history-item-${index}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <code className="text-xs text-zinc-400">
                        {item.to_address.slice(0, 10)}...{item.to_address.slice(-8)}
                      </code>
                      <span className={`text-xs px-2 py-1 rounded-sm border ${getThreatLevelColor(item.threat_level)}`}>
                        {item.threat_level}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-300">{item.beginner_explanation}</p>
                  </div>
                  <div className="text-right ml-4">
                    <div className="text-2xl font-bold text-white mb-1">{Math.round(item.risk_score)}</div>
                    <div className="text-xs text-zinc-500">Risk Score</div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Transaction Analysis Modal */}
      {showAnalysisModal && analysisResult && (
        <TransactionAnalysisModal
          isOpen={showAnalysisModal}
          onClose={() => setShowAnalysisModal(false)}
          analysis={analysisResult}
        />
      )}
    </div>
  );
};

export default Dashboard;