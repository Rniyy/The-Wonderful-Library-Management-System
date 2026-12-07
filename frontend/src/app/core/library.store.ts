import { Injectable, computed, inject, signal } from '@angular/core';
import { ApiService } from './api.service';
import { ToastService } from './toast.service';
import { AuditEntry, Book, Branch, Customer, Leaderboard, Reminders, Staff, Transaction } from './models';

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
  readonly categories = computed(() => [...new Set(this.books().map((b) => b.category ?? '').filter(Boolean))].sort());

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
