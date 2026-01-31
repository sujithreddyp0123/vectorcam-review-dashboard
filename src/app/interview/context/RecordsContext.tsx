'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { RecordItem, RecordStatus, RecordHistoryEntry } from '../types';

interface RecordsContextValue {
  records: RecordItem[];
  loading: boolean;
  error: string | null;
  updateRecord: (
    id: string,
    updates: { status?: RecordStatus; note?: string },
    previousStatus?: RecordStatus
  ) => Promise<void>;
  refresh: () => Promise<void>;
  history: RecordHistoryEntry[];
  clearHistory: () => void;
}

// Centralized context so API calls + shared state live in one place
const RecordsContext = createContext<RecordsContextValue | undefined>(undefined);

export function RecordsProvider({ children }: { children: React.ReactNode }) {
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<RecordHistoryEntry[]>([]);

  // Fetching is isolated here so components don’t duplicate loading/error handling
  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/mock/records');
      if (!res.ok) throw new Error(`Failed to load: ${res.statusText}`);
      const data = (await res.json()) as RecordItem[];
      setRecords(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const updateRecord = useCallback(
    async (
      id: string,
      updates: { status?: RecordStatus; note?: string },
      previousStatus?: RecordStatus
    ) => {
      setError(null);
      try {
        const res = await fetch('/api/mock/records', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, ...updates }),
        });
        if (!res.ok) throw new Error(`Failed to update: ${res.statusText}`);

        const updated = (await res.json()) as RecordItem;

        // Update local state optimistically after a successful PATCH
        setRecords((prev) => prev.map((r) => (r.id === id ? updated : r)));

        // History relies on previousStatus passed from the UI to avoid stale state reads
        if (updates.status && previousStatus && previousStatus !== updates.status) {
          setHistory((prev) => [
            ...prev,
            {
              id,
              previousStatus,
              newStatus: updates.status!,
              note: updates.note,
              timestamp: new Date().toISOString(),
            },
          ]);
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Unknown error';
        setError(msg);
        throw e;
      }
    },
    []
  );

  const refresh = useCallback(() => fetchRecords(), [fetchRecords]);

  // Clears only in-memory history (intentional for demo / assessment scope)
  const clearHistory = useCallback(() => setHistory([]), []);

  return (
    <RecordsContext.Provider
      value={{
        records,
        loading,
        error,
        updateRecord,
        refresh,
        history,
        clearHistory,
      }}
    >
      {children}
    </RecordsContext.Provider>
  );
}

export function useRecords() {
  const ctx = useContext(RecordsContext);
  if (!ctx) throw new Error('useRecords must be used within RecordsProvider');
  return ctx;
}
