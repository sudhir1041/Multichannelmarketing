import React, { useEffect, useRef, useState } from 'react';
import { adminAPI } from '../services/api';

/**
 * SyncProgressModal
 *
 * Props:
 *   syncJob   — { syncLogId, syncType, platform, storeName } | null
 *   onClose   — called when user closes (after completion or error)
 *   onSuccess — called when sync completes successfully
 */
const POLL_INTERVAL_MS = 2000;

const statusConfig = {
  running: { color: '#6366f1', bg: '#eef2ff', label: 'Syncing…', icon: '🔄' },
  success: { color: '#16a34a', bg: '#f0fdf4', label: 'Completed', icon: '✅' },
  failed: { color: '#dc2626', bg: '#fef2f2', label: 'Failed', icon: '❌' },
  partial: { color: '#d97706', bg: '#fffbeb', label: 'Partial', icon: '⚠️' },
  queued: { color: '#6366f1', bg: '#eef2ff', label: 'Starting…', icon: '⏳' },
};

export default function SyncProgressModal({ syncJob, onClose, onSuccess }) {
  const [progress, setProgress] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const pollRef = useRef(null);
  const timerRef = useRef(null);
  const startedRef = useRef(Date.now());

  // Reset when a new job starts
  useEffect(() => {
    if (!syncJob) return;
    setProgress(null);
    setElapsed(0);
    startedRef.current = Date.now();

    // Elapsed-seconds ticker
    timerRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedRef.current) / 1000));
    }, 1000);

    // Polling loop
    const poll = async () => {
      try {
        const res = await adminAPI.syncStatus(syncJob.syncLogId);
        if (!res.ok) return;
        const data = await res.json();
        setProgress(data);

        if (data.status !== 'running') {
          // Sync finished — stop polling
          clearInterval(pollRef.current);
          clearInterval(timerRef.current);

          // Voice Alert
          if ('speechSynthesis' in window) {
            let msg = '';
            if (data.status === 'success') {
              msg = `${syncJob.syncType} synchronization completed successfully.`;
            } else if (data.status === 'partial') {
              msg = `${syncJob.syncType} synchronization partially completed.`;
            } else if (data.status === 'failed') {
              msg = `${syncJob.syncType} synchronization failed.`;
            }
            if (msg) {
              const utterance = new SpeechSynthesisUtterance(msg);
              window.speechSynthesis.speak(utterance);
            }
          }

          if (data.status === 'success' || data.status === 'partial') {
            onSuccess && onSuccess(data);
          }
        }
      } catch (_) {
        // Network blip — keep polling
      }
    };

    poll(); // first call immediately
    pollRef.current = setInterval(poll, POLL_INTERVAL_MS);

    return () => {
      clearInterval(pollRef.current);
      clearInterval(timerRef.current);
    };
  }, [syncJob]);

  if (!syncJob) return null;

  const status = progress?.status || 'queued';
  const cfg = statusConfig[status] || statusConfig.queued;
  const done = status !== 'running' && status !== 'queued';
  const records = progress?.records_synced ?? 0;
  const failed = progress?.records_failed ?? 0;
  const errMsg = progress?.errors?.error || null;
  const syncType = syncJob.syncType || 'data';

  return (
    <div style={overlay}>
      <div style={card}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20, gap: 12 }}>
          <span style={{ fontSize: 28 }}>{cfg.icon}</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 17, color: '#111' }}>
              {capitalize(syncType)} Sync — {syncJob.storeName}
            </div>
            <div style={{ fontSize: 13, color: '#6b7280', textTransform: 'capitalize' }}>
              {syncJob.platform}
            </div>
          </div>
        </div>

        {/* Status badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          background: cfg.bg, color: cfg.color,
          borderRadius: 999, padding: '4px 14px', fontWeight: 600,
          fontSize: 13, marginBottom: 20,
        }}>
          {status === 'running' && (
            <span style={spinner} />
          )}
          {cfg.label}
        </div>

        {/* Progress bar (pulse animation while running) */}
        <div style={{ height: 8, borderRadius: 4, background: '#e5e7eb', overflow: 'hidden', marginBottom: 20 }}>
          <div style={{
            height: '100%',
            width: done ? '100%' : '100%',
            borderRadius: 4,
            background: cfg.color,
            transition: 'background 0.4s',
            animation: !done ? 'pulse-bar 1.6s ease-in-out infinite' : 'none',
          }} />
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
          <StatBox label="Records Synced" value={records} color="#16a34a" />
          {failed > 0 && <StatBox label="Records Failed" value={failed} color="#dc2626" />}
          <StatBox label="Elapsed" value={`${elapsed}s`} color="#6366f1" />
        </div>

        {/* Log messages */}
        <div style={logBox}>
          <LogLine color="#6b7280">⏺ Sync job created — Log #{syncJob.syncLogId}</LogLine>
          {(status === 'running' || status === 'queued') && (
            <LogLine color={cfg.color}>▶ Fetching {syncType} from {syncJob.platform}…</LogLine>
          )}
          {status === 'success' && (
            <LogLine color="#16a34a">✔ Sync completed — {records} {syncType} imported in {progress?.duration_seconds ?? elapsed}s</LogLine>
          )}
          {status === 'partial' && (
            <LogLine color="#d97706">⚠ Partial sync — {records} synced, {failed} failed</LogLine>
          )}
          {status === 'failed' && (
            <LogLine color="#dc2626">✖ Sync failed: {errMsg || 'Unknown error'}</LogLine>
          )}
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20, gap: 10 }}>
          {!done && (
            <div style={{ fontSize: 12, color: '#9ca3af', alignSelf: 'center' }}>
              Polling every 2s…
            </div>
          )}
          <button
            onClick={onClose}
            disabled={!done}
            style={{
              padding: '8px 20px',
              borderRadius: 8,
              border: 'none',
              background: done ? cfg.color : '#e5e7eb',
              color: done ? '#fff' : '#9ca3af',
              fontWeight: 600,
              cursor: done ? 'pointer' : 'not-allowed',
              fontSize: 14,
              transition: 'all 0.2s',
            }}
          >
            {done ? 'Close' : 'Please wait…'}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes pulse-bar {
          0%, 100% { opacity: 1; transform: scaleX(1); }
          50% { opacity: 0.7; transform: scaleX(0.95); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

// ─── helpers ───────────────────────────────────────────────────────────────

function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

function StatBox({ label, value, color }) {
  return (
    <div style={{
      flex: 1, background: '#f9fafb', borderRadius: 10,
      padding: '10px 14px', textAlign: 'center',
    }}>
      <div style={{ fontSize: 22, fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>{label}</div>
    </div>
  );
}

function LogLine({ color, children }) {
  return (
    <div style={{ fontSize: 12, color, padding: '2px 0', fontFamily: 'monospace' }}>
      {children}
    </div>
  );
}

// ─── styles ───────────────────────────────────────────────────────────────

const overlay = {
  position: 'fixed', inset: 0,
  background: 'rgba(0,0,0,0.55)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  zIndex: 9999,
};

const card = {
  background: '#fff',
  borderRadius: 16,
  padding: 28,
  width: '100%',
  maxWidth: 480,
  boxShadow: '0 25px 60px rgba(0,0,0,0.25)',
};

const logBox = {
  background: '#f9fafb',
  borderRadius: 8,
  padding: '12px 14px',
  maxHeight: 120,
  overflowY: 'auto',
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
};

const spinner = {
  display: 'inline-block',
  width: 12, height: 12,
  border: '2px solid currentColor',
  borderTopColor: 'transparent',
  borderRadius: '50%',
  animation: 'spin 0.8s linear infinite',
};
