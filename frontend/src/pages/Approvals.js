import { useState, useEffect } from 'react';
import { Shield, Trash2, AlertTriangle, CheckCircle } from 'lucide-react';
import { useWallet } from '@/context/WalletContext';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import axios from 'axios';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Approvals = () => {
  const { address } = useWallet();
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [revoking, setRevoking] = useState(null);

  useEffect(() => {
    if (address) {
      loadApprovals();
    }
  }, [address]);

  const loadApprovals = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/approvals/${address}`);
      setApprovals(response.data);
    } catch (error) {
      console.error('Error loading approvals:', error);
      toast.error('Failed to load approvals');
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (approvalId) => {
    try {
      setRevoking(approvalId);
      await axios.post(`${API}/approvals/revoke`, { approval_id: approvalId });
      toast.success('Approval revoked successfully');
      loadApprovals();
    } catch (error) {
      console.error('Error revoking approval:', error);
      toast.error('Failed to revoke approval');
    } finally {
      setRevoking(null);
    }
  };

  const getRiskLevelColor = (level) => {
    switch (level) {
      case 'critical': return 'text-red-500 bg-red-500/10 border-red-500/50';
      case 'high': return 'text-orange-500 bg-orange-500/10 border-orange-500/50';
      case 'medium': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/50';
      case 'low': return 'text-green-500 bg-green-500/10 border-green-500/50';
      default: return 'text-gray-500 bg-gray-500/10 border-gray-500/50';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Shield className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-zinc-400">Loading approvals...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="approvals-page">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Active Approvals</h2>
        <p className="text-zinc-400 mt-1">Manage your token and NFT approvals</p>
      </div>

      {/* Warning Banner */}
      {approvals.some(a => a.is_unlimited) && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-500/10 border border-red-500/50 rounded-md p-4 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-red-500 font-semibold mb-1">Unlimited Approvals Detected</h4>
            <p className="text-sm text-red-300">
              You have unlimited token approvals active. These allow contracts to spend unlimited amounts from your wallet. Consider revoking them.
            </p>
          </div>
        </motion.div>
      )}

      {/* Approvals List */}
      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardHeader>
          <CardTitle>Token Approvals</CardTitle>
          <CardDescription>
            {approvals.length} active approval{approvals.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {approvals.length === 0 ? (
            <div className="text-center py-12 text-zinc-500">
              <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-500 opacity-30" />
              <p className="font-medium">No active approvals</p>
              <p className="text-sm mt-1">Your wallet is secure!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {approvals.map((approval, index) => (
                <motion.div
                  key={approval.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 bg-zinc-950/50 border border-zinc-800 rounded-sm"
                  data-testid={`approval-item-${index}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-semibold text-white">{approval.token_name}</h4>
                      <span className={`text-xs px-2 py-1 rounded-sm border uppercase ${getRiskLevelColor(approval.risk_level)}`}>
                        {approval.risk_level}
                      </span>
                      {approval.is_unlimited && (
                        <span className="text-xs px-2 py-1 rounded-sm border border-red-500/50 text-red-500 bg-red-500/10">
                          UNLIMITED
                        </span>
                      )}
                    </div>
                    <div className="space-y-1 text-xs text-zinc-400">
                      <p>
                        <span className="text-zinc-500">Spender:</span>{' '}
                        <code className="text-zinc-300">
                          {approval.spender_address.slice(0, 10)}...{approval.spender_address.slice(-8)}
                        </code>
                      </p>
                      <p>
                        <span className="text-zinc-500">Token:</span>{' '}
                        <code className="text-zinc-300">
                          {approval.token_address.slice(0, 10)}...{approval.token_address.slice(-8)}
                        </code>
                      </p>
                      <p className="text-zinc-500">
                        Detected: {new Date(approval.detected_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Button
                    data-testid={`revoke-approval-btn-${index}`}
                    onClick={() => handleRevoke(approval.id)}
                    disabled={revoking === approval.id}
                    variant="destructive"
                    className="flex items-center gap-2 bg-red-600 hover:bg-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                    {revoking === approval.id ? 'Revoking...' : 'Revoke'}
                  </Button>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="bg-blue-500/5 border-blue-500/20">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-blue-400 font-semibold mb-1">About Token Approvals</h4>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Token approvals allow smart contracts to spend tokens on your behalf. While necessary for DeFi, 
                malicious contracts can drain your wallet if you've given unlimited approval. 
                Regularly review and revoke unnecessary approvals.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Approvals;