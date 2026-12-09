import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { LibraryStore } from '../core/library.store';
import { NavService, Tab } from '../core/nav.service';
import { ToastService } from '../core/toast.service';
import { Analytics } from './analytics';
import { Books } from './books';
import { Branches } from './branches';
import { Circulation } from './circulation';
import { Leaderboards } from './leaderboard';
import { Members } from './members';
import { Overview } from './overview';
import { StaffPanel } from './staff';

@Component({
  selector: 'app-desk',
  imports: [FormsModule, RouterLink, Overview, Books, Members, Circulation, Leaderboards, Analytics, Branches, StaffPanel],
  templateUrl: './desk.html',
})
export class Desk {
  readonly api = inject(ApiService);
  readonly store = inject(LibraryStore);
  readonly toast = inject(ToastService);
  readonly nav = inject(NavService);
  readonly tab = this.nav.tab;
  readonly loginError = signal('');
  username = '';
  readonly password = signal('');

  private readonly meta: Record<Tab, { label: string; title: string; sub: string; icon: string }> = {
    overview: { label: 'Overview', title: 'Today at the desk', sub: 'What needs doing right now.', icon: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10' },
    books: { label: 'Catalog', title: 'Catalog', sub: 'Every title on the shelves, and where it stands.', icon: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5A2.5 2.5 0 0 0 6.5 22H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15z' },
    customers: { label: 'Members', title: 'Members', sub: 'Enroll readers and manage their cards.', icon: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75' },
    transactions: { label: 'Circulation', title: 'Circulation desk', sub: 'Lend, return, renew and reserve in a few clicks.', icon: 'M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3' },
    leaderboard: { label: 'Leaderboard', title: 'Leaderboard', sub: 'Most borrowed books and most active members.', icon: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3' },
    analytics: { label: 'Analytics', title: 'Analytics', sub: 'Loans and returns over the last two weeks.', icon: 'M3 3v18h18M7 16v-5M12 16V7M17 16v-3' },
    branches: { label: 'Branches', title: 'Branches', sub: 'Locations that hold your copies.', icon: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z' },
    staff: { label: 'Staff', title: 'Staff & admin', sub: 'Accounts, backups and the audit log.', icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' },
  };
  readonly current = computed(() => this.meta[this.tab()]);
  readonly tabs = computed(() => {
    const counts: Partial<Record<Tab, number>> = {
      overview: this.store.overdue().length || undefined, books: this.store.books().length, customers: this.store.customers().length,
      transactions: this.store.transactions().length, branches: this.store.branches().length, staff: this.store.staff().length,
    };
    return (Object.keys(this.meta) as Tab[]).map((id) => ({ id, ...this.meta[id], count: counts[id] }));
  });
  readonly stats = computed(() => {
    const books = this.store.books();
    return [
      { label: 'Titles', value: books.length },
      { label: 'In stock', value: books.filter((b) => b.availableCopies > 0).length },
      { label: 'On loan', value: books.reduce((n, b) => n + (b.totalCopies - b.availableCopies), 0) },
      { label: 'Members', value: this.store.customers().length },
      { label: 'Transactions', value: this.store.transactions().length },
      { label: 'Fines Owed', value: `$${this.store.fines().toFixed(2)}`, fines: true },
    ];
  });

  constructor() { this.load(); }

  private async load(): Promise<void> {
    try { await this.store.load(); }
    catch (e) { if (!this.api.needsLogin()) this.toast.show((e as Error).message, true); }
  }

  async signIn(): Promise<void> {
    this.loginError.set('');
    try {
      await this.api.post('/api/login', { username: this.username, password: this.password() });
      this.password.set('');
      this.api.needsLogin.set(false);
      await this.load();
    } catch (e) { this.loginError.set((e as Error).message); }
  }

  async signOut(): Promise<void> {
    try { await this.api.post('/api/logout'); } catch { /* show the sign-in screen regardless */ }
    this.store.me.set(null);
    this.api.needsLogin.set(true);
  }
}
