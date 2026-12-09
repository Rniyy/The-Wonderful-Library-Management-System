import { Component, computed, effect, inject, signal, viewChild } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { LibraryStore } from '../core/library.store';
import { ToastService } from '../core/toast.service';
import { download } from '../core/utils';
import { NavService } from '../core/nav.service';
import { hue, spineColor } from '../core/utils';
import { PickItem, Picker } from '../shared/picker';
import { Scanner } from './scanner';

type Action = 'issue' | 'return' | 'renew' | 'hold';

@Component({ selector: 'app-circulation', imports: [FormsModule, DatePipe, DecimalPipe, Scanner, Picker], templateUrl: './circulation.html' })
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

  private nav = inject(NavService);
  private bookPicker = viewChild<Picker>('bookPicker');
  private memberPicker = viewChild<Picker>('memberPicker');
  readonly branch = computed(() => this.branchId() ?? this.store.branches()[0]?.id ?? null);

  readonly bookItems = computed<PickItem[]>(() => this.store.books().map((b) => ({
    id: b.id, kind: 'book', title: b.title, sub: `${b.author || 'Unknown author'} · No. ${String(b.id).padStart(4, '0')}`, hue: hue(b.id, b.title),
    badge: b.availableCopies > 0 ? `${b.availableCopies} in` : 'All out', tone: b.availableCopies > 0 ? 'ok' : 'bad',
  })));
  readonly memberItems = computed<PickItem[]>(() => this.store.customers().map((c) => {
    const n = this.store.loansForMember(c.id).length;
    return { id: c.id, kind: 'member', title: c.name, sub: c.email || `Member ${String(c.id).padStart(4, '0')}`, color: spineColor(c.id, c.name),
      badge: n ? `${n} on loan` : undefined, tone: this.store.loansForMember(c.id).some((l) => this.store.isLate(l)) ? 'bad' : 'warn' };
  }));

  readonly book = computed(() => this.store.books().find((b) => b.id === this.bookId()));
  readonly member = computed(() => this.store.customers().find((c) => c.id === this.customerId()));
  readonly loan = computed(() => this.store.loans().find((l) => l.bookId === this.bookId() && l.customerId === this.customerId()));
  readonly held = computed(() => !!this.book()?.holds?.includes(this.customerId() ?? -1));
  readonly can = computed(() => {
    const b = this.book(), m = this.member(), loan = this.loan();
    const ready = !!b && !!m;
    return {
      issue: ready && !loan && b!.availableCopies > 0,
      return: ready && !!loan, renew: ready && !!loan,
      hold: ready && !loan && !this.held(),
    };
  });
  /** One plain sentence about what will happen, so staff never guess. */
  readonly note = computed<{ tone: 'info' | 'ok' | 'warn' | 'bad'; text: string }>(() => {
    const b = this.book(), m = this.member(), loan = this.loan();
    if (!b && !m) return { tone: 'info', text: 'Start by choosing a book or a member — type a name, title or ID.' };
    if (!b) return { tone: 'info', text: `Now choose the book for ${m!.name}.` };
    if (!m) return { tone: 'info', text: `Now choose who is borrowing “${b.title}”.` };
    if (loan) {
      const late = this.store.isLate(loan);
      return { tone: late ? 'bad' : 'warn', text: `${m.name} has this book${loan.dueDate ? (late ? ` — overdue since ${new Date(loan.dueDate).toLocaleDateString()}` : `, due ${new Date(loan.dueDate).toLocaleDateString()}`) : ''}. Return or renew it.` };
    }
    if (b.availableCopies > 0) return { tone: 'ok', text: `Ready to lend “${b.title}” to ${m.name}.${this.held() ? ' It is on hold for them.' : ''}` };
    return { tone: 'bad', text: `All copies are out. You can reserve “${b.title}” for ${m.name}.` };
  });

  constructor() {
    effect(() => {
      const p = this.nav.prefill();
      if (!p) return;
      this.bookId.set(p.bookId ?? null);
      this.customerId.set(p.customerId ?? null);
      this.nav.prefill.set(null);
      setTimeout(() => (p.bookId && !p.customerId ? this.memberPicker() : this.bookPicker())?.focus());
    });
    effect(() => { // after a book is chosen, jump straight to the member field
      if (this.bookId() && !this.customerId()) setTimeout(() => this.memberPicker()?.focus());
    });
  }

  scanned(value: number) {
    (this.scanTarget === 'book' ? this.bookId : this.customerId).set(value);
    this.toast.show(`Scanned: ${value}`);
  }

  async submit(action: Action): Promise<void> {
    const bookId = this.bookId();
    const customerId = this.customerId();
    if (!bookId || !customerId) return this.error.set('Choose both a book and a member.');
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
    setTimeout(() => this.bookPicker()?.focus());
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
