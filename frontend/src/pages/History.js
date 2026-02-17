import { useState, useEffect } from 'react';
import { FileText, Filter } from 'lucide-react';
import { useWallet } from '@/context/WalletContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import axios from 'axios';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const History = () => {
  const { address } = useWallet();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (address) {
      loadHistory();
    }
  }, [address]);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/history/${address}?limit=50`);
      setHistory(response.data);
    } catch (error) {
      console.error('Error loading history:', error);
      toast.error('Failed to load transaction history');
    } finally {
      setLoading(false);
    }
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

  const filteredHistory = history.filter(item => {
    if (filter === 'all') return true;
    return item.threat_level === filter.toUpperCase();
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <FileText className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-zinc-400">Loading history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="history-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Transaction History</h2>
          <p className="text-zinc-400 mt-1">Complete analysis history of your transactions</p>
        </div>
        
        {/* Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-zinc-400" />
          <select
            data-testid="history-filter-select"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 text-white px-3 py-2 rounded-sm text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
          >
            <option value="all">All Levels</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* History List */}
      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardHeader>
          <CardTitle>Analysis Records</CardTitle>
          <CardDescription>
            {filteredHistory.length} record{filteredHistory.length !== 1 ? 's' : ''} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredHistory.length === 0 ? (
            <div className="text-center py-12 text-zinc-500">
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No transaction history found</p>
              {filter !== 'all' && (
                <p className="text-sm mt-1">Try changing the filter</p>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredHistory.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="p-4 bg-zinc-950/50 border border-zinc-800 rounded-sm hover:border-zinc-700 transition-colors"
                  data-testid={`history-record-${index}`}
                >
                  {/* Header */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className={`text-xs px-2 py-1 rounded-sm border ${getThreatLevelColor(item.threat_level)}`}>
                        {item.threat_level}
                      </span>
                      <span className="text-xs text-zinc-500">
                        {new Date(item.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-white">{Math.round(item.risk_score)}</div>
                      <div className="text-xs text-zinc-500">Risk Score</div>
                    </div>
                  </div>

                  {/* Contract Info */}
                  <div className="space-y-2 mb-3">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-zinc-500 min-w-[80px]">Contract:</span>
                      <code className="text-zinc-300 bg-zinc-900 px-2 py-1 rounded font-mono">
                        {item.to_address}
                      </code>
                    </div>
                    {item.function_signature && (
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-zinc-500 min-w-[80px]">Function:</span>
                        <code className="text-yellow-400 bg-zinc-900 px-2 py-1 rounded font-mono">
                          {item.function_signature}
                        </code>
                      </div>
                    )}
                  </div>

                  {/* Detected Threats */}
                  {item.detected_threats && item.detected_threats.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs text-zinc-500 mb-2">Detected Threats:</p>
                      <div className="flex flex-wrap gap-2">
                        {item.detected_threats.map((threat, i) => (
                          <span
                            key={i}
                            className="text-xs px-2 py-1 bg-red-500/10 text-red-400 border border-red-500/30 rounded-sm"
                          >
                            {threat}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Explanations */}
                  <div className="space-y-2">
                    <div className="bg-zinc-900/50 p-3 rounded-sm">
                      <p className="text-xs text-blue-400 mb-1 font-semibold">Beginner Explanation:</p>
                      <p className="text-sm text-zinc-300">{item.beginner_explanation}</p>
                    </div>
                    <details className="bg-zinc-900/50 p-3 rounded-sm">
                      <summary className="text-xs text-cyan-400 font-semibold cursor-pointer hover:text-cyan-300 transition-colors">
                        Technical Details
                      </summary>
                      <p className="text-sm text-zinc-400 mt-2">{item.technical_explanation}</p>
                      {item.contract_age_days && (
                        <p className="text-xs text-zinc-500 mt-2">
                          Contract Age: {item.contract_age_days} days | 
                          Verified: {item.is_verified ? 'Yes' : 'No'} | 
                          Confidence: {Math.round(item.confidence * 100)}%
                        </p>
                      )}
                    </details>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default History;