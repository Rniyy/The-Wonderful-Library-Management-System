import { cats } from './utils';
import { Injectable, computed, inject, signal } from '@angular/core';
import { ApiService } from './api.service';
import { ToastService } from './toast.service';
import { AuditEntry, Book, Branch, Customer, Leaderboard, Loan, Reminders, Staff, Transaction } from './models';

@Injectable({ providedIn: 'root' })
export class LibraryStore {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  readonly books = signal<Book[]>([]);
  readonly customers = signal<Customer[]>([]);
  readonly transactions = signal<Transaction[]>([]);
  readonly fines = signal(0);
  readonly leaderboard = signal<Leaderboard>({ books: [], members: [] });
  readonly branches = signal<Branch[]>([]);
  readonly reminders = signal<Reminders>({ due: [] });
  readonly staff = signal<Staff[]>([]);
  readonly me = signal<Staff | null>(null);
  readonly auditLog = signal<AuditEntry[]>([]);
  readonly isAdmin = computed(() => this.me()?.role === 'admin');
  readonly categories = computed(() => [...new Set(this.books().flatMap((b) => cats(b)))].sort());

  /** Open loans, worked out from the ledger: each ISSUE opens one, RENEW moves its due date, RETURN closes it. */
  readonly loans = computed<Loan[]>(() => {
    const open: Loan[] = [];
    for (const t of [...this.transactions()].sort((a, b) => a.id - b.id)) {
      const i = open.findIndex((l) => l.bookId === t.bookId && l.customerId === t.customerId);
      if (t.type === 'ISSUE') open.push({ bookId: t.bookId, customerId: t.customerId, dueDate: t.dueDate ?? null, since: t.timestamp });
      else if (t.type === 'RENEW' && i >= 0) open[i] = { ...open[i], dueDate: t.dueDate ?? open[i].dueDate };
      else if (t.type === 'RETURN' && i >= 0) open.splice(i, 1);
    }
    return open;
  });
  readonly overdue = computed(() => this.loans().filter((l) => l.dueDate && new Date(l.dueDate).getTime() < Date.now())
    .sort((a, b) => a.dueDate!.localeCompare(b.dueDate!)));
  readonly dueSoon = computed(() => this.loans().filter((l) => {
    const ms = l.dueDate ? new Date(l.dueDate).getTime() - Date.now() : Infinity;
    return ms >= 0 && ms <= 3 * 86_400_000;
  }).sort((a, b) => a.dueDate!.localeCompare(b.dueDate!)));
  loansForMember(id: number) { return this.loans().filter((l) => l.customerId === id); }
  loansForBook(id: number) { return this.loans().filter((l) => l.bookId === id); }
  isLate(l: Loan) { return !!l.dueDate && new Date(l.dueDate).getTime() < Date.now(); }

  bookTitle(id: number) { return this.books().find((b) => b.id === id)?.title || `Book ${id}`; }
  customerName(id: number) { return this.customers().find((c) => c.id === id)?.name || `Member ${id}`; }
  staffName(id?: number) { return id ? this.staff().find((s) => s.id === id)?.username || `Staff ${id}` : ''; }

  async load(): Promise<void> {
    const [books, customers, transactions, fines, leaderboard, branches, reminders, staff, me] = await Promise.all([
      this.api.get<Book[]>('/api/books'),
      this.api.get<Customer[]>('/api/customers'),
      this.api.get<Transaction[]>('/api/transactions'),
      this.api.get<{ outstanding: number }>('/api/transactions/fines'),
      this.api.get<Leaderboard>('/api/transactions/leaderboard'),
      this.api.get<Branch[]>('/api/branches'),
      this.api.get<Reminders>('/api/reminders/due'),
      this.api.get<Staff[]>('/api/staff'),
      this.api.get<{ staff: Staff }>('/api/me'),
    ]);
    this.books.set(books);
    this.customers.set(customers);
    this.transactions.set(transactions);
    this.fines.set(fines.outstanding || 0);
    this.leaderboard.set(leaderboard);
    this.branches.set(branches);
    this.reminders.set(reminders);
    this.staff.set(staff);
    this.me.set(me.staff);
    // Admin-only endpoint, fetched separately so a 403 never breaks the page.
    if (me.staff?.role === 'admin') {
      try { this.auditLog.set(await this.api.get<AuditEntry[]>('/api/audit-log')); }
      catch (e) { this.toast.show((e as Error).message, true); }
    }
  }

  /** Run a change, then reload. Returns an error message, or '' on success. */
  async run(action: () => Promise<unknown>, success: string): Promise<string> {
    try {
      await action();
      this.toast.show(success);
      await this.load();
      return '';
    } catch (e) {
      return (e as Error).message;
    }
  }

  async remove(url: string, question: string, success: string): Promise<void> {
    if (!window.confirm(question)) return;
    const error = await this.run(() => this.api.delete(url), success);
    if (error) this.toast.show(error, true);
  }
}
