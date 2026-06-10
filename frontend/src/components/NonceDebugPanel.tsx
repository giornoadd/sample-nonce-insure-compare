'use client';

import React, { useState } from 'react';
import { LogEntry } from '@/hooks/useNonce';

interface NonceDebugPanelProps {
  sessionId: string | null;
  nonce: string | null;
  expiresAt: Date | null;
  countdown: number;
  ttlSeconds: number;
  isLoading: boolean;
  error: string | null;
  logs: LogEntry[];
}

export default function NonceDebugPanel({
  sessionId,
  nonce,
  expiresAt,
  countdown,
  ttlSeconds,
  isLoading,
  error,
  logs,
}: NonceDebugPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  const countdownPercent = ttlSeconds > 0 ? (countdown / ttlSeconds) * 100 : 0;
  const countdownColor =
    countdownPercent > 50
      ? 'var(--success)'
      : countdownPercent > 20
        ? 'var(--warning)'
        : 'var(--error)';

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

  return (
    <div className="debug-panel">
      <button
        className="debug-toggle"
        onClick={() => setIsOpen(!isOpen)}
        type="button"
        id="debug-panel-toggle"
      >
        <span>🔐 Nonce Debug Panel</span>
        <span className={`toggle-icon ${isOpen ? 'open' : ''}`}>▼</span>
      </button>

      {isOpen && (
        <div className="debug-content">
          {/* Session info grid */}
          <div className="debug-grid">
            <div className="debug-item">
              <div className="debug-label">Session ID</div>
              <div className="debug-value">
                {sessionId || '—'}
              </div>
            </div>

            <div className="debug-item">
              <div className="debug-label">Current Nonce</div>
              <div className="debug-value">
                {nonce || '—'}
              </div>
            </div>

            <div className="debug-item">
              <div className="debug-label">TTL Countdown</div>
              <div className={`debug-value ${countdown <= 30 ? 'warning' : ''} ${countdown <= 10 ? 'error' : ''}`}>
                <span className="countdown">
                  {Math.floor(countdown / 60)}:{String(countdown % 60).padStart(2, '0')}
                  <span className="countdown-bar">
                    <span
                      className="countdown-fill"
                      style={{
                        width: `${countdownPercent}%`,
                        backgroundColor: countdownColor,
                      }}
                    />
                  </span>
                </span>
              </div>
            </div>

            <div className="debug-item">
              <div className="debug-label">Status</div>
              <div
                className={`debug-value ${
                  error ? 'error' : isLoading ? 'warning' : 'success'
                }`}
              >
                {error
                  ? `❌ ${error}`
                  : isLoading
                    ? '⏳ Loading...'
                    : countdown <= 0
                      ? '⚠️ Expired'
                      : '✅ Active'}
              </div>
            </div>
          </div>

          {/* Expiry info */}
          {expiresAt && (
            <div
              className="debug-item"
              style={{ marginBottom: '16px' }}
            >
              <div className="debug-label">Expires At</div>
              <div className="debug-value">
                {expiresAt.toISOString()}
              </div>
            </div>
          )}

          {/* Request/Response log */}
          <div className="debug-item">
            <div className="debug-label" style={{ marginBottom: '8px' }}>
              Nonce Lifecycle Log ({logs.length} entries)
            </div>
            <div className="debug-log">
              {logs.length === 0 ? (
                <div className="debug-log-entry" style={{ color: 'var(--text-muted)' }}>
                  No events yet...
                </div>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="debug-log-entry">
                    <span className="log-time">{formatTime(log.time)}</span>
                    <span className={`log-type ${log.type}`}>
                      [{log.type.toUpperCase()}]
                    </span>
                    <span>{log.message}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
