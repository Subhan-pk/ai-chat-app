import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SettingsSection, SettingsRow, SegmentedControl } from '../../components/Settings/SettingsSection';
import { Button } from '../../components/Common/Button';
import { ConfirmModal } from '../../components/Common/Modal';
import { useTheme } from '../../context/ThemeContext';
import { useChat } from '../../context/ChatContext';
import { useToast } from '../../context/ToastContext';
import { APP_INFO, AI_MODELS } from '../../utils/constants';

export default function SettingsPage() {
  const { theme, setTheme, fontSize, setFontSize } = useTheme();
  const { conversations, clearAllChats, model, setModel } = useChat();
  const { toast } = useToast();
  const [confirm, setConfirm] = useState(null); // 'chats' | 'storage'

  const handleClearChats = () => {
    clearAllChats();
    toast('Chat history cleared', 'success');
  };

  const handleClearStorage = () => {
    clearAllChats();
    window.localStorage.clear();
    toast('Local storage cleared — defaults restored', 'success');
    setTimeout(() => window.location.reload(), 600);
  };

  return (
    <div className="settings-page">
      <motion.div
        className="settings-page__inner"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <header className="settings-page__header">
          <Link to="/chat" className="settings-page__back" aria-label="Back to chat">
            ← Back to chat
          </Link>
          <h1 className="settings-page__title">Settings</h1>
          <p className="settings-page__subtitle">Personalize your NovaChat experience.</p>
        </header>

        <SettingsSection title="Appearance" description="Theme and readability preferences.">
          <SettingsRow label="Theme" hint="System follows your OS preference.">
            <SegmentedControl
              label="Theme"
              value={theme}
              onChange={(v) => {
                setTheme(v);
                toast(`Theme set to ${v}`, 'success');
              }}
              options={[
                { value: 'light', label: 'Light', icon: '☀️' },
                { value: 'dark', label: 'Dark', icon: '🌙' },
                { value: 'system', label: 'System', icon: '💻' },
              ]}
            />
          </SettingsRow>
          <SettingsRow label="Font size" hint="Applies to chat messages.">
            <SegmentedControl
              label="Font size"
              value={fontSize}
              onChange={setFontSize}
              options={[
                { value: 'small', label: 'Small' },
                { value: 'medium', label: 'Medium' },
                { value: 'large', label: 'Large' },
              ]}
            />
          </SettingsRow>
        </SettingsSection>

        <SettingsSection title="Chat" description="Manage your conversation data.">
          <SettingsRow
            label="Clear chat history"
            hint={`${conversations.length} conversation${conversations.length === 1 ? '' : 's'} stored locally.`}
          >
            <Button variant="danger" size="sm" onClick={() => setConfirm('chats')}>
              Clear history
            </Button>
          </SettingsRow>
          <SettingsRow label="Clear local storage" hint="Removes all app data including preferences.">
            <Button variant="danger" size="sm" onClick={() => setConfirm('storage')}>
              Clear everything
            </Button>
          </SettingsRow>
          <SettingsRow label="Export data" hint="Download conversations as JSON.">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                const blob = new Blob([JSON.stringify(conversations, null, 2)], {
                  type: 'application/json',
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'novachat-export.json';
                a.click();
                URL.revokeObjectURL(url);
                toast('Conversations exported', 'success');
              }}
            >
              Export JSON
            </Button>
          </SettingsRow>
        </SettingsSection>

        <SettingsSection title="AI model" description="Choose the default model for new messages.">
          <SettingsRow label="Model" hint="Real provider integrations plug into services/api.js." stacked>
            <div className="settings-models" role="radiogroup" aria-label="AI model">
              {AI_MODELS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={model === m.id}
                  className={`model-card ${model === m.id ? 'model-card--active' : ''}`}
                  onClick={() => setModel(m.id)}
                >
                  <span className="model-card__name">{m.name}</span>
                  <span className="model-card__provider">{m.provider}</span>
                  {m.badge && <span className="model-card__badge">{m.badge}</span>}
                </button>
              ))}
            </div>
          </SettingsRow>
        </SettingsSection>

        <SettingsSection title="Profile" description="Account features are coming soon.">
          <SettingsRow label="Display name" hint="Sign-in will unlock profiles and sync.">
            <input className="input" defaultValue="Subhan Qaiser" disabled aria-label="Display name (coming soon)" />
          </SettingsRow>
        </SettingsSection>

        <SettingsSection title="About" description={`Everything about ${APP_INFO.name}.`}>
          <SettingsRow label="Version">
            <span className="settings-value">{APP_INFO.version}</span>
          </SettingsRow>
          <SettingsRow label="Developer">
            <span className="settings-value">{APP_INFO.developer}</span>
          </SettingsRow>
          <SettingsRow label="License">
            <span className="settings-value">{APP_INFO.license}</span>
          </SettingsRow>
          <SettingsRow label="Privacy" hint="All data is stored in your browser. Nothing is sent to a server.">
            <span className="settings-value">Local-first</span>
          </SettingsRow>
        </SettingsSection>
      </motion.div>

      <ConfirmModal
        open={confirm === 'chats'}
        title="Clear chat history"
        message="All conversations will be permanently deleted from this browser."
        confirmLabel="Clear history"
        onConfirm={handleClearChats}
        onClose={() => setConfirm(null)}
      />
      <ConfirmModal
        open={confirm === 'storage'}
        title="Clear local storage"
        message="This removes every saved conversation, theme, and preference, then reloads the app."
        confirmLabel="Clear everything"
        onConfirm={handleClearStorage}
        onClose={() => setConfirm(null)}
      />
    </div>
  );
}
