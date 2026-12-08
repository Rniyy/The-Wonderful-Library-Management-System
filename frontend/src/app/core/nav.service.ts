import { Injectable, signal } from '@angular/core';

export type Tab = 'overview' | 'books' | 'customers' | 'transactions' | 'leaderboard' | 'analytics' | 'branches' | 'staff';

/** Lets one tab send the librarian to another with something filled in. */
@Injectable({ providedIn: 'root' })
export class NavService {
  readonly tab = signal<Tab>('overview');
  readonly prefill = signal<{ bookId?: number; customerId?: number } | null>(null);
  readonly addBook = signal(false);

  go(tab: Tab): void { this.tab.set(tab); }
  checkout(bookId?: number, customerId?: number): void {
    this.prefill.set({ bookId, customerId });
    this.tab.set('transactions');
  }
  startAddBook(): void { this.addBook.set(true); this.tab.set('books'); }
}
