import React from 'react';
import useAppStore from '../store/useAppStore';
import { THEME_LIST, NSU_GRADING_SCALE } from '../utils/constants';

export default function SettingsPanel() {
  const { settingsOpen, toggleSettings, settings, updateSettings, setTheme } = useAppStore();

  if (!settingsOpen) return null;

  const getThemeColors = (themeId) => {
    switch (themeId) {
      case 'obsidian': return { bg: '#07070a', accent: '#a78bfa', text: '#f0f0f5' };
      case 'midnight-blue': return { bg: '#060a14', accent: '#60a5fa', text: '#e0e8f8' };
      case 'charcoal': return { bg: '#0a0a0a', accent: '#90caf9', text: '#ebebeb' };
      case 'deep-forest': return { bg: '#060a06', accent: '#6ee7b7', text: '#d8ecd8' };
      case 'slate': return { bg: '#0a0e14', accent: '#79c0ff', text: '#d8e0e8' };
      case 'mocha': return { bg: '#0a0805', accent: '#e2a96a', text: '#ede0d0' };
      case 'nord-dark': return { bg: '#1d232e', accent: '#88c0d0', text: '#eaf0f5' };
      case 'dracula': return { bg: '#16171f', accent: '#bd93f9', text: '#f8f8f2' };
      case 'solarized-dark': return { bg: '#001a22', accent: '#268bd2', text: '#fdf6e3' };
      case 'tokyo-night': return { bg: '#0f0f17', accent: '#7aa2f7', text: '#c8d0f0' };
      default: return { bg: '#000', accent: '#fff', text: '#ccc' };
    }
  };

  return (
    <>
      <div className="settings-overlay" onClick={toggleSettings} />
      <div className="settings-panel">
        <div className="settings-header">
          <h2>Settings</h2>
          <button className="btn btn-icon btn-ghost" onClick={toggleSettings} data-tooltip="Close Settings">×</button>
        </div>

        <div className="settings-body">
          <section className="settings-section">
            <div className="settings-section-title">Theme</div>
            <div className="theme-grid">
              {THEME_LIST.map(theme => {
                const colors = getThemeColors(theme.id);
                const isActive = settings.theme === theme.id;
                return (
                  <div
                    key={theme.id}
                    className={`theme-swatch ${isActive ? 'active' : ''}`}
                    onClick={() => setTheme(theme.id)}
                  >
                    <div className="theme-swatch-preview">
                      <div className="theme-swatch-dot" style={{ background: colors.bg }} />
                      <div className="theme-swatch-dot" style={{ background: colors.accent }} />
                      <div className="theme-swatch-dot" style={{ background: colors.text }} />
                    </div>
                    <span>{theme.name}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="settings-section">
            <div className="settings-section-title">Backup Interval</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <input
                type="number"
                className="input"
                min="10"
                step="1"
                value={settings.backupIntervalSeconds}
                onChange={(e) => updateSettings({ backupIntervalSeconds: parseInt(e.target.value) || 60 })}
                style={{ width: '110px' }}
              />
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>seconds</span>
            </div>
          </section>

          <section className="settings-section">
            <div className="settings-section-title">Grading Scale (NSU)</div>
            <table className="grading-table">
              <thead>
                <tr>
                  <th>Grade</th>
                  <th>Range (%)</th>
                  <th>Points</th>
                </tr>
              </thead>
              <tbody>
                {NSU_GRADING_SCALE.map(g => (
                  <tr key={g.letter}>
                    <td style={{ fontWeight: '700', color: 'var(--accent-primary)' }}>{g.letter}</td>
                    <td>{g.min} - {g.max}</td>
                    <td>{g.points.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </div>
    </>
  );
}
