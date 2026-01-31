import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import RecordDetailDialog from '@/app/interview/components/RecordDetailDialog';
import type { RecordItem } from '@/app/interview/types';

const record: RecordItem = {
  id: '1',
  name: 'Specimen A',
  description: 'Collected near river bank',
  status: 'pending',
};

const mockUpdateRecord = vi.fn();

vi.mock('@/app/interview/context/RecordsContext', () => ({
  useRecords: () => ({ updateRecord: mockUpdateRecord }),
}));

describe('RecordDetailDialog', () => {
  beforeEach(() => {
    mockUpdateRecord.mockReset();
  });

  it('shows validation error when Flagged without note and blocks save', async () => {
    render(<RecordDetailDialog record={record} onClose={vi.fn()} />);
    const statusTrigger = screen.getByRole('combobox', { name: /status/i });
    fireEvent.click(statusTrigger);
    const flaggedOption = screen.getByRole('option', { name: /flagged/i });
    fireEvent.click(flaggedOption);
    fireEvent.click(screen.getByRole('button', { name: /^Save$/i }));
    expect(screen.getByText(/note is required/i)).toBeInTheDocument();
    expect(mockUpdateRecord).not.toHaveBeenCalled();
  });

  it('calls updateRecord on save with correct args', async () => {
    mockUpdateRecord.mockResolvedValue(undefined);
    render(<RecordDetailDialog record={record} onClose={vi.fn()} />);
    const statusTrigger = screen.getByRole('combobox', { name: /status/i });
    fireEvent.click(statusTrigger);
    fireEvent.click(screen.getByRole('option', { name: /approved/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Save$/i }));
    expect(mockUpdateRecord).toHaveBeenCalledTimes(1);
    expect(mockUpdateRecord).toHaveBeenCalledWith(
      '1',
      { status: 'approved', note: undefined },
      'pending'
    );
  });

  it('calls updateRecord with note when saving Flagged with note', async () => {
    mockUpdateRecord.mockResolvedValue(undefined);
    render(<RecordDetailDialog record={record} onClose={vi.fn()} />);
    const statusTrigger = screen.getByRole('combobox', { name: /status/i });
    fireEvent.click(statusTrigger);
    fireEvent.click(screen.getByRole('option', { name: /flagged/i }));
    const noteField = screen.getByLabelText(/reviewer note/i);
    fireEvent.change(noteField, { target: { value: 'Looks wrong' } });
    fireEvent.click(screen.getByRole('button', { name: /^Save$/i }));
    expect(mockUpdateRecord).toHaveBeenCalledWith(
      '1',
      { status: 'flagged', note: 'Looks wrong' },
      'pending'
    );
  });
});
