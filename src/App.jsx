import { useState } from 'react';
import { LayoutDashboard, BellRing, Settings } from 'lucide-react';
import './styles/main.css';
import AvakJavakSystem from './components/avak-javak/AvakJavakSystem';
import ReminderSystem from './components/reminders/ReminderSystem';

function App() {
  const [activeTab, setActiveTab] = useState('avak-javak');
  const [showSettings, setShowSettings] = useState(false);

  if (showSettings) {
    return (
      <div className="container" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px' }}>
          <button onClick={() => setShowSettings(false)} style={{ background: 'none', border: 'none', fontSize: '24px', marginRight: '16px' }}>←</button>
          <h2>Settings</h2>
        </div>

        <div className="card" style={{ marginBottom: '16px' }}>
          <h3>App Mode</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>
            Running without password protection for testing.
          </p>
        </div>

        <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px', marginTop: '32px' }}>
          Family Finance PWA v1.2
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: '80px' }}>
      <header style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: '1.5rem', color: 'var(--primary-dark)', margin: 0 }}>Family Finance</h1>
        <button
          onClick={() => setShowSettings(true)}
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: '8px' }}
        >
          <Settings size={22} />
        </button>
      </header>

      <main>
        {activeTab === 'avak-javak' ? (
          <AvakJavakSystem />
        ) : (
          <ReminderSystem />
        )}
      </main>

      {/* Bottom Navigation */}
      <nav style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'var(--card-bg)',
        boxShadow: '0 -2px 10px rgba(0,0,0,0.05)',
        display: 'flex',
        justifyContent: 'space-around',
        padding: '12px',
        zIndex: 100
      }}>
        <button
          onClick={() => setActiveTab('avak-javak')}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            background: 'none',
            color: activeTab === 'avak-javak' ? 'var(--primary)' : 'var(--text-muted)',
            border: 'none',
            fontSize: '12px',
            gap: '4px'
          }}
        >
          <LayoutDashboard size={24} />
          <span>Avak-Javak</span>
        </button>

        <button
          onClick={() => setActiveTab('reminders')}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            background: 'none',
            color: activeTab === 'reminders' ? 'var(--primary)' : 'var(--text-muted)',
            border: 'none',
            fontSize: '12px',
            gap: '4px'
          }}
        >
          <BellRing size={24} />
          <span>Important Payments</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
