import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { LibraryStore } from '../core/library.store';
import { ToastService } from '../core/toast.service';
import { download } from '../core/utils';
import { Scanner } from './scanner';

type Action = 'issue' | 'return' | 'renew' | 'hold';

@Component({ selector: 'app-circulation', imports: [FormsModule, DatePipe, DecimalPipe, Scanner], templateUrl: './circulation.html' })
export class Circulation {
  readonly store = inject(LibraryStore);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  readonly bookId = signal<number | null>(null);
  readonly customerId = signal<number | null>(null);
  readonly branchId = signal<number | null>(null);
  readonly error = signal('');
  readonly sending = signal(false);
  readonly stamp = signal<'ISSUE' | 'RETURN' | null>(null);
  scanTarget: 'book' | 'customer' = 'book';

  readonly bookHint = computed(() => this.store.books().find((b) => b.id === this.bookId())?.title);
  readonly customerHint = computed(() => this.store.customers().find((c) => c.id === this.customerId())?.name);
  readonly branch = computed(() => this.branchId() ?? this.store.branches()[0]?.id ?? null);

  scanned(value: number) {
    (this.scanTarget === 'book' ? this.bookId : this.customerId).set(value);
    this.toast.show(`Scanned: ${value}`);
  }

  async submit(action: Action): Promise<void> {
    const bookId = this.bookId();
    const customerId = this.customerId();
    if (!bookId || !customerId) return this.error.set('Enter both a book ID and a member ID.');
    const calls: Record<Action, [string, object, string]> = {
      issue: ['/api/transactions/issue', { bookId, customerId, branchId: this.branch() ?? undefined }, 'Stamped out.'],
      return: ['/api/transactions/return', { bookId, customerId }, 'Stamped in.'],
      renew: ['/api/transactions/renew', { bookId, customerId }, 'Renewed — due date extended.'],
      hold: [`/api/books/${bookId}/holds`, { customerId }, 'Hold placed.'],
    };
    const [url, body, message] = calls[action];
    const error = await this.store.run(() => this.api.post(url, body), message);
    this.error.set(error);
    if (error) return;
    this.bookId.set(null);
    this.customerId.set(null);
    if (action === 'issue' || action === 'return') {
      this.stamp.set(action === 'issue' ? 'ISSUE' : 'RETURN');
      setTimeout(() => this.stamp.set(null), 700);
    }
  }

  async sendReminders(): Promise<void> {
    this.sending.set(true);
    try {
      const s = await this.api.post<{ sent: number; skipped: number }>('/api/reminders/send');
      this.toast.show(`Sent ${s.sent}, skipped ${s.skipped} (already sent today).`);
      await this.store.load();
    } catch (e) { this.toast.show((e as Error).message, true); }
    finally { this.sending.set(false); }
  }

  exportCsv(): void {
    const rows = this.store.transactions();
    if (!rows.length) return this.toast.show('No circulation activity to export yet.', true);
    const cell = (value: unknown) => {
      let s = String(value ?? '');
      if (/^[=+\-@]/.test(s)) s = `'${s}`; // stop spreadsheets reading text as a formula
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csv = [
      ['ID', 'Type', 'Book', 'Member', 'Due Date', 'Fine', 'Staff', 'Timestamp'],
      ...rows.map((t) => [t.id, t.type, this.store.bookTitle(t.bookId), this.store.customerName(t.customerId),
        t.dueDate ? new Date(t.dueDate).toISOString() : '', t.type === 'RETURN' && t.wasOverdue ? t.fineAmount?.toFixed(2) : '',
        this.store.staffName(t.staffId), t.timestamp]),
    ].map((r) => r.map(cell).join(',')).join('\r\n');
    download(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), `circulation-ledger-${new Date().toISOString().slice(0, 10)}.csv`);
    this.toast.show('Ledger exported.');
  }
}
