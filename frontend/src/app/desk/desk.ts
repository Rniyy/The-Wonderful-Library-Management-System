import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { LibraryStore } from '../core/library.store';
import { ToastService } from '../core/toast.service';
import { Analytics } from './analytics';
import { Books } from './books';
import { Branches } from './branches';
import { Circulation } from './circulation';
import { Leaderboards } from './leaderboard';
import { Members } from './members';
import { StaffPanel } from './staff';

type Tab = 'books' | 'customers' | 'transactions' | 'leaderboard' | 'analytics' | 'branches' | 'staff';

@Component({
  selector: 'app-desk',
  imports: [FormsModule, RouterLink, Books, Members, Circulation, Leaderboards, Analytics, Branches, StaffPanel],
  templateUrl: './desk.html',
})
export class Desk {
  readonly api = inject(ApiService);
  readonly store = inject(LibraryStore);
  readonly toast = inject(ToastService);
  readonly tab = signal<Tab>('books');
  readonly loginError = signal('');
  username = '';
  readonly password = signal('');

  readonly tabs = computed<{ id: Tab; label: string; count?: number }[]>(() => [
    { id: 'books', label: 'Catalog', count: this.store.books().length },
    { id: 'customers', label: 'Members', count: this.store.customers().length },
    { id: 'transactions', label: 'Circulation', count: this.store.transactions().length },
    { id: 'leaderboard', label: 'Leaderboard' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'branches', label: 'Branches', count: this.store.branches().length },
    { id: 'staff', label: 'Staff', count: this.store.staff().length },
  ]);
  readonly stats = computed(() => {
    const books = this.store.books();
    return [
      { label: 'Titles', value: books.length },
      { label: 'Available', value: books.filter((b) => !b.isIssued).length },
      { label: 'Issued', value: books.filter((b) => b.isIssued).length },
      { label: 'Members', value: this.store.customers().length },
      { label: 'Total Circulation', value: this.store.transactions().length },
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
