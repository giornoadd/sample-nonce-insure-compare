'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { initSession, submitForm, FormSubmitResponse } from '@/lib/api';

export interface NonceState {
  sessionId: string | null;
  nonce: string | null;
  expiresAt: Date | null;
  ttlSeconds: number;
  isLoading: boolean;
  error: string | null;
}

export interface LogEntry {
  id: string;
  time: Date;
  type: 'init' | 'submit' | 'success' | 'error' | 'rotate' | 'refresh';
  message: string;
}

export function useNonce() {
  const [state, setState] = useState<NonceState>({
    sessionId: null,
    nonce: null,
    expiresAt: null,
    ttlSeconds: 0,
    isLoading: false,
    error: null,
  });

  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [countdown, setCountdown] = useState(0);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);
  const stateRef = useRef(state);

  // Sync state ref
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const addLog = useCallback((type: LogEntry['type'], message: string) => {
    setLogs((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        time: new Date(),
        type,
        message,
      },
      ...prev.slice(0, 49), // Keep max 50 entries
    ]);
  }, []);

  const startCountdown = useCallback((ttl: number) => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
    }
    setCountdown(ttl);
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          if (countdownRef.current) clearInterval(countdownRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const initialize = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    addLog('init', 'Checking session & fetching nonce...');

    try {
      const response = await initSession();
      const { sessionId, nonce, expiresAt, ttlSeconds } = response.data;

      setState({
        sessionId,
        nonce,
        expiresAt: new Date(expiresAt),
        ttlSeconds,
        isLoading: false,
        error: null,
      });

      startCountdown(ttlSeconds);
      addLog(
        'success',
        `Session: ${sessionId.slice(0, 8)}... | Nonce: ${nonce.slice(0, 8)}... | TTL: ${ttlSeconds}s`,
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: message,
      }));
      addLog('error', `Init failed: ${message}`);
    }
  }, [addLog, startCountdown]);

  const submit = useCallback(
    async (formData: {
      insuranceTier: string;
      carBrand: string;
      carModel: string;
      carYear: string;
      carSubModel?: string;
    }): Promise<FormSubmitResponse | null> => {
      if (!state.nonce) {
        addLog('error', 'Cannot submit: no active nonce');
        return null;
      }

      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      addLog('submit', `Submitting with nonce: ${state.nonce.slice(0, 8)}...`);

      try {
        const response = await submitForm({
          nonce: state.nonce,
          ...formData,
        });

        // Update with new nonce from response
        const newNonce = response.nonce.newNonce;
        const newExpiresAt = new Date(response.nonce.newExpiresAt);
        const newTtl = Math.floor((newExpiresAt.getTime() - Date.now()) / 1000);

        setState((prev) => ({
          ...prev,
          nonce: newNonce,
          expiresAt: newExpiresAt,
          ttlSeconds: newTtl,
          isLoading: false,
          error: null,
        }));

        startCountdown(newTtl);
        addLog(
          'rotate',
          `Nonce consumed & rotated → ${newNonce.slice(0, 8)}...`,
        );
        addLog(
          'success',
          `Premium: ฿${response.estimatedPremium.toLocaleString()}`,
        );

        return response;
      } catch (err: any) {
        const message = err instanceof Error ? err.message : 'Unknown error';

        if (err.nonce) {
          const newNonce = err.nonce.newNonce;
          const newExpiresAt = new Date(err.nonce.newExpiresAt);
          const newTtl = Math.max(
            0,
            Math.floor((newExpiresAt.getTime() - Date.now()) / 1000),
          );

          setState((prev) => ({
            ...prev,
            nonce: newNonce,
            expiresAt: newExpiresAt,
            ttlSeconds: newTtl,
            isLoading: false,
            error: message,
          }));

          startCountdown(newTtl);
          addLog(
            'rotate',
            `Nonce consumed & rotated on error → ${newNonce.slice(0, 8)}...`,
          );
        } else {
          setState((prev) => ({
            ...prev,
            isLoading: false,
            error: message,
          }));
        }

        addLog('error', `Submit failed: ${message}`);
        return null;
      }
    },
    [state.nonce, addLog, startCountdown],
  );

  // Initialize on mount
  useEffect(() => {
    initialize();
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lazy auto-refresh based on user activity & window focus
  useEffect(() => {
    const handleActivity = () => {
      const { expiresAt, isLoading, nonce } = stateRef.current;
      if (!expiresAt || isLoading || !nonce) return;

      const timeRemaining = expiresAt.getTime() - Date.now();
      // If less than 60 seconds remaining, refresh the nonce silently
      if (timeRemaining <= 60 * 1000) {
        addLog('refresh', 'Nonce expiring soon; refreshing in background...');
        initialize();
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        handleActivity();
      }
    };

    // Listen to common interaction events
    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('keydown', handleActivity);
    window.addEventListener('click', handleActivity);
    window.addEventListener('focus', handleActivity);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('click', handleActivity);
      window.removeEventListener('focus', handleActivity);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [initialize, addLog]);

  return {
    ...state,
    countdown,
    logs,
    initialize,
    submit,
  };
}
