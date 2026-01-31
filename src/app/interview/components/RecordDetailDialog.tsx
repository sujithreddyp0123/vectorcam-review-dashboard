'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select';
import { useRecords } from '../context/RecordsContext';
import type { RecordItem, RecordStatus } from '../types';

type Props = {
  record: RecordItem;
  onClose: () => void;
};

const STATUS_OPTIONS: RecordStatus[] = [
  'pending',
  'approved',
  'flagged',
  'needs_revision',
];

// Centralized rule so validation logic stays consistent and readable
function needsNote(status: RecordStatus): boolean {
  return status === 'flagged' || status === 'needs_revision';
}

export default function RecordDetailDialog({ record, onClose }: Props) {
  const { updateRecord } = useRecords();

  // Local form state: initialized from record but owned by the dialog
  const [status, setStatus] = useState<RecordStatus>(record.status);
  const [note, setNote] = useState(record.note ?? '');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setValidationError(null);
    setSaveError(null);

    // Guardrail: prevent invalid state from ever reaching the API
    if (needsNote(status) && !note.trim()) {
      setValidationError('A note is required for Flagged or Needs Revision.');
      return;
    }

    setSaving(true);
    try {
      await updateRecord(
        record.id,
        { status, note: note.trim() || undefined },
        record.status // pass previousStatus explicitly for accurate history tracking
      );
      setSaved(true);
      setTimeout(() => onClose(), 600);
    } catch {
      setSaveError('Save failed. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{record.name}</DialogTitle>
          <DialogDescription>{record.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label htmlFor="status" className="block text-sm font-medium mb-1">
              Status
            </label>
            <Select
              value={status}
              onValueChange={(v) => setStatus(v as RecordStatus)}
            >
              <SelectTrigger id="status" className="w-full">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt} value={opt}>
                    {opt.replace('_', ' ')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label htmlFor="note" className="block text-sm font-medium mb-1">
              Reviewer note
              {(status === 'flagged' || status === 'needs_revision') && (
                <span className="text-destructive ml-1">*</span>
              )}
            </label>

            <Textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note..."
              className="min-h-24"
              aria-invalid={!!validationError}
            />

            {validationError && (
              <p className="text-sm text-destructive mt-1" role="alert">
                {validationError}
              </p>
            )}
            {saveError && (
              <p className="text-sm text-destructive mt-1" role="alert">
                {saveError}
              </p>
            )}
            {saved && (
              <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                Saved.
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
