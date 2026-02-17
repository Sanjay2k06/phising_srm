import { AlertTriangle, XCircle, CheckCircle, Shield, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';

const TransactionAnalysisModal = ({ isOpen, onClose, analysis }) => {
  if (!isOpen || !analysis) return null;

  const getThreatConfig = (level) => {
    switch (level) {
      case 'CRITICAL':
        return {
          icon: XCircle,
          color: 'text-red-500',
          bgColor: 'bg-red-500/10',
          borderColor: 'border-red-500',
          glowClass: 'glow-red',
          title: 'CRITICAL THREAT DETECTED',
          action: 'DO NOT SIGN'
        };
      case 'HIGH':
        return {
          icon: AlertTriangle,
          color: 'text-orange-500',
          bgColor: 'bg-orange-500/10',
          borderColor: 'border-orange-500',
          glowClass: 'shadow-[0_0_15px_rgba(249,115,22,0.5)]',
          title: 'HIGH RISK TRANSACTION',
          action: 'PROCEED WITH CAUTION'
        };
      case 'MEDIUM':
        return {
          icon: AlertTriangle,
          color: 'text-yellow-500',
          bgColor: 'bg-yellow-500/10',
          borderColor: 'border-yellow-500',
          glowClass: 'shadow-[0_0_15px_rgba(234,179,8,0.5)]',
          title: 'MEDIUM RISK DETECTED',
          action: 'REVIEW CAREFULLY'
        };
      default:
        return {
          icon: CheckCircle,
          color: 'text-green-500',
          bgColor: 'bg-green-500/10',
          borderColor: 'border-green-500',
          glowClass: 'shadow-[0_0_15px_rgba(34,197,94,0.5)]',
          title: 'LOW RISK TRANSACTION',
          action: 'SAFE TO PROCEED'
        };
    }
  };

  const config = getThreatConfig(analysis.threat_level);
  const Icon = config.icon;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            data-testid="modal-backdrop"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div 
              className={`w-full max-w-2xl bg-zinc-900 border-2 ${config.borderColor} ${config.glowClass} rounded-md overflow-hidden`}
              data-testid="transaction-analysis-modal"
            >
              {/* Header */}
              <div className={`${config.bgColor} border-b ${config.borderColor} p-6`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <Icon className={`w-12 h-12 ${config.color} flex-shrink-0`} />
                    <div>
                      <h2 className={`text-2xl font-bold tracking-tight ${config.color}`}>
                        {config.title}
                      </h2>
                      <p className="text-sm text-zinc-400 mt-1">
                        Risk Score: <span className="font-mono text-white font-bold">{Math.round(analysis.risk_score)}/100</span>
                      </p>
                    </div>
                  </div>
                  <button
                    data-testid="close-modal-btn"
                    onClick={onClose}
                    className="text-zinc-400 hover:text-white transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                {/* Risk Meter */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-zinc-400">Risk Level</span>
                    <span className={`text-sm font-semibold ${config.color}`}>{config.action}</span>
                  </div>
                  <div className="h-3 bg-zinc-950 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${analysis.risk_score}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className={`h-full ${
                        analysis.risk_score >= 75 ? 'bg-red-500' :
                        analysis.risk_score >= 50 ? 'bg-orange-500' :
                        analysis.risk_score >= 25 ? 'bg-yellow-500' :
                        'bg-green-500'
                      }`}
                    />
                  </div>
                </div>

                {/* Contract Info */}
                <div className="bg-zinc-950/50 border border-zinc-800 rounded-sm p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-zinc-500 min-w-[100px]">Contract Address:</span>
                    <code className="text-zinc-300 bg-zinc-900 px-2 py-1 rounded font-mono text-xs">
                      {analysis.to_address}
                    </code>
                  </div>
                  {analysis.function_signature && (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-zinc-500 min-w-[100px]">Function:</span>
                      <code className="text-yellow-400 bg-zinc-900 px-2 py-1 rounded font-mono text-xs">
                        {analysis.function_signature}
                      </code>
                    </div>
                  )}
                  {analysis.contract_age_days && (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-zinc-500 min-w-[100px]">Contract Age:</span>
                      <span className="text-zinc-300">{analysis.contract_age_days} days</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-zinc-500 min-w-[100px]">Source Verified:</span>
                    <span className={analysis.is_verified ? 'text-green-400' : 'text-red-400'}>
                      {analysis.is_verified ? 'Yes' : 'No'}
                    </span>
                  </div>
                </div>

                {/* Detected Threats */}
                {analysis.detected_threats && analysis.detected_threats.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      Detected Threats
                    </h3>
                    <div className="space-y-2">
                      {analysis.detected_threats.map((threat, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="flex items-start gap-2 bg-red-500/5 border border-red-500/20 rounded-sm p-3"
                        >
                          <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                          <span className="text-sm text-red-300">{threat}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Beginner Explanation */}
                <div className="bg-blue-500/5 border border-blue-500/20 rounded-sm p-4">
                  <h3 className="text-sm font-semibold text-blue-400 mb-2">What This Means</h3>
                  <p className="text-sm text-zinc-300 leading-relaxed">{analysis.beginner_explanation}</p>
                </div>

                {/* Technical Explanation */}
                <details className="bg-zinc-950/50 border border-zinc-800 rounded-sm">
                  <summary className="p-4 text-sm font-semibold text-cyan-400 cursor-pointer hover:text-cyan-300 transition-colors">
                    Technical Analysis Details
                  </summary>
                  <div className="px-4 pb-4 border-t border-zinc-800 pt-3">
                    <p className="text-sm text-zinc-400 leading-relaxed">{analysis.technical_explanation}</p>
                    <div className="mt-3 pt-3 border-t border-zinc-800 text-xs text-zinc-500">
                      <p>AI Confidence: {Math.round(analysis.confidence * 100)}%</p>
                      <p className="mt-1">Analysis Timestamp: {new Date(analysis.timestamp).toLocaleString()}</p>
                    </div>
                  </div>
                </details>
              </div>

              {/* Footer */}
              <div className="border-t border-zinc-800 p-6 flex items-center justify-end gap-3">
                <Button
                  data-testid="modal-close-btn"
                  onClick={onClose}
                  variant="ghost"
                  className="hover:bg-zinc-800"
                >
                  Close
                </Button>
                {analysis.threat_level === 'CRITICAL' && (
                  <Button
                    data-testid="modal-reject-btn"
                    className="bg-red-600 hover:bg-red-700 text-white"
                  >
                    Reject Transaction
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default TransactionAnalysisModal;
