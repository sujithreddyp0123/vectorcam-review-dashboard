'use client';

import { useState } from 'react';
import { useRecords } from '../context/RecordsContext';
import type { RecordItem } from '../types';
import RecordCard from './RecordCard';
import RecordDetailDialog from './RecordDetailDialog';
import RecordFilter from './RecordFilter';
import RecordSummary from './RecordSummary';
import HistoryLog from './HistoryLog';
import { Button } from '@/components/ui/button';

export default function RecordList() {
  const { records, loading, error, refresh } = useRecords();

  // Local UI state only: selection and filter stay here, not in global context
  const [selected, setSelected] = useState<RecordItem | null>(null);
  const [filter, setFilter] = useState<'all' | RecordItem['status']>('all');

  // Derived state: automatically updates when records or filter change
  const filtered =
    filter === 'all' ? records : records.filter((r) => r.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">
            Records
          </h2>
          <p className="text-sm text-muted-foreground">
            {records.length} total · {filtered.length} showing
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 sm:items-end">
          <RecordFilter value={filter} onChange={setFilter} />
          <Button variant="ghost" onClick={() => refresh()} disabled={loading}>
            Reload
          </Button>
        </div>
      </div>

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      {loading && (
        <p className="text-sm text-muted-foreground">Loading records...</p>
      )}

      {/* Summary is computed from shared state and reacts to updates automatically */}
      <RecordSummary />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((record) => (
          <RecordCard
            key={record.id}
            record={record}
            onSelect={setSelected}
          />
        ))}
      </div>

      {filtered.length === 0 && !loading && !error && (
        <p className="text-sm text-muted-foreground">
          No records match the filter.
        </p>
      )}

      {/* Dialog is driven by selected record; close simply clears local state */}
      {selected && (
        <RecordDetailDialog
          record={selected}
          onClose={() => setSelected(null)}
        />
      )}

      {/* In-memory history log for the current review session */}
      <HistoryLog />
    </div>
  );
}
