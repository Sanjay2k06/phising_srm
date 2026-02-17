import { useState } from 'react';
import { Settings as SettingsIcon, Bell, Shield, Eye } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const Settings = () => {
  const [settings, setSettings] = useState({
    autoBlock: true,
    notifications: true,
    beginnerMode: false,
    showTechnical: true
  });

  const handleToggle = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    toast.success('Settings updated');
  };

  return (
    <div className="space-y-6" data-testid="settings-page">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
        <p className="text-zinc-400 mt-1">Configure your security preferences</p>
      </div>

      {/* Security Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-blue-500" />
              <CardTitle>Security</CardTitle>
            </div>
            <CardDescription>Configure transaction protection settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-zinc-950/50 border border-zinc-800 rounded-sm">
              <div>
                <h4 className="font-medium text-white mb-1">Auto-block Critical Threats</h4>
                <p className="text-sm text-zinc-400">Automatically block transactions with critical risk level</p>
              </div>
              <Switch
                data-testid="auto-block-toggle"
                checked={settings.autoBlock}
                onCheckedChange={() => handleToggle('autoBlock')}
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Notification Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-blue-500" />
              <CardTitle>Notifications</CardTitle>
            </div>
            <CardDescription>Manage alert preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-zinc-950/50 border border-zinc-800 rounded-sm">
              <div>
                <h4 className="font-medium text-white mb-1">Enable Notifications</h4>
                <p className="text-sm text-zinc-400">Receive alerts for detected threats</p>
              </div>
              <Switch
                data-testid="notifications-toggle"
                checked={settings.notifications}
                onCheckedChange={() => handleToggle('notifications')}
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Display Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Eye className="w-5 h-5 text-blue-500" />
              <CardTitle>Display</CardTitle>
            </div>
            <CardDescription>Customize how information is shown</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-zinc-950/50 border border-zinc-800 rounded-sm">
              <div>
                <h4 className="font-medium text-white mb-1">Beginner Mode</h4>
                <p className="text-sm text-zinc-400">Show simplified explanations</p>
              </div>
              <Switch
                data-testid="beginner-mode-toggle"
                checked={settings.beginnerMode}
                onCheckedChange={() => handleToggle('beginnerMode')}
              />
            </div>
            <div className="flex items-center justify-between p-4 bg-zinc-950/50 border border-zinc-800 rounded-sm">
              <div>
                <h4 className="font-medium text-white mb-1">Show Technical Details</h4>
                <p className="text-sm text-zinc-400">Display advanced technical information</p>
              </div>
              <Switch
                data-testid="technical-details-toggle"
                checked={settings.showTechnical}
                onCheckedChange={() => handleToggle('showTechnical')}
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* About */}
      <Card className="bg-blue-500/5 border-blue-500/20">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <SettingsIcon className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-blue-400 font-semibold mb-2">About Sentinel</h4>
              <p className="text-sm text-zinc-400 leading-relaxed mb-3">
                Sentinel is an AI-powered wallet transaction firewall that protects you from malicious smart contracts, 
                wallet drainers, and phishing attacks in real-time.
              </p>
              <div className="flex items-center gap-4 text-xs text-zinc-500">
                <span>Version 1.0.0</span>
                <span>•</span>
                <span>Powered by OpenAI GPT-5.2</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;