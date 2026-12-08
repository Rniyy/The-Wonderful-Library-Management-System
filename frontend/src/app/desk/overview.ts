import { Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ApiService } from '../core/api.service';
import { LibraryStore } from '../core/library.store';
import { NavService } from '../core/nav.service';
import { Loan } from '../core/models';
import { ago, daysLate, daysUntil, hue, spineColor } from '../core/utils';

@Component({
  selector: 'app-overview',
  imports: [DatePipe],
  template: `
    <div class="quick-actions">
      <button type="button" class="quick" (click)="nav.go('transactions')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3"/></svg><b>Check out / return</b><small>Lend or take back a book</small></button>
      <button type="button" class="quick" (click)="nav.startAddBook()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><b>Add a book</b><small>File a new title</small></button>
      <button type="button" class="quick" (click)="nav.go('customers')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6"/></svg><b>Enroll a member</b><small>Issue a new card</small></button>
      <button type="button" class="quick" (click)="nav.go('books')"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg><b>Find a book</b><small>Search the catalog</small></button>
    </div>

    <div class="overview-grid">
      <section class="panel-card">
        <h2>Needs attention <span class="count-pill">{{ attention().length }}</span></h2>
        @for (t of attention(); track t.loan.bookId + '-' + t.loan.customerId) {
          <div class="task task--{{ t.late ? 'bad' : 'warn' }}">
            <span class="thumb" [style.--h]="hue(t.loan.bookId, store.bookTitle(t.loan.bookId))"></span>
            <div class="task-main">
              <b>{{ store.bookTitle(t.loan.bookId) }}</b>
              <small>{{ store.customerName(t.loan.customerId) }} · {{ t.when }}</small>
            </div>
            <div class="task-actions">
              <button type="button" class="row-button" (click)="act('renew', t.loan)">Renew</button>
              <button type="button" class="row-button row-button--primary" (click)="act('return', t.loan)">Return</button>
            </div>
          </div>
        } @empty {
          <p class="all-clear"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>All clear — nothing overdue or due in the next 3 days.</p>
        }
      </section>

      <section class="panel-card">
        <h2>Ready for pickup <span class="count-pill">{{ pickups().length }}</span></h2>
        @for (p of pickups(); track p.book.id + '-' + p.customerId) {
          <div class="task">
            <span class="thumb" [style.--h]="hue(p.book.id, p.book.title)"></span>
            <div class="task-main"><b>{{ p.book.title }}</b><small>Held for {{ store.customerName(p.customerId) }}</small></div>
            <div class="task-actions"><button type="button" class="row-button row-button--primary" (click)="nav.checkout(p.book.id, p.customerId)">Check out</button></div>
          </div>
        } @empty { <p class="all-clear all-clear--quiet">No reserved books waiting.</p> }
      </section>

      <section class="panel-card panel-card--wide">
        <h2>Recent activity</h2>
        <ul class="feed">
          @for (t of recent(); track t.id) {
            <li>
              <span class="feed-dot feed-dot--{{ t.type.toLowerCase() }}"></span>
              <span class="feed-text"><b>{{ store.customerName(t.customerId) }}</b> {{ verb(t.type) }} <b>{{ store.bookTitle(t.bookId) }}</b></span>
              <time [attr.datetime]="t.timestamp" [title]="t.timestamp | date: 'medium'">{{ ago(t.timestamp) }}</time>
            </li>
          } @empty { <li class="feed-empty">Nothing has been lent yet.</li> }
        </ul>
      </section>
    </div>
  `,
})
export class Overview {
  readonly store = inject(LibraryStore);
  readonly nav = inject(NavService);
  private api = inject(ApiService);
  readonly hue = hue;
  readonly color = spineColor;
  readonly ago = ago;

  readonly attention = computed(() => {
    const late = this.store.overdue().map((loan) => ({ loan, late: true, when: `${daysLate(loan.dueDate!)}d overdue` }));
    const soon = this.store.dueSoon().map((loan) => {
      const d = daysUntil(loan.dueDate!);
      return { loan, late: false, when: d <= 0 ? 'due today' : d === 1 ? 'due tomorrow' : `due in ${d}d` };
    });
    return [...late, ...soon];
  });
  readonly pickups = computed(() => this.store.books()
    .filter((b) => b.availableCopies > 0 && b.holds?.length)
    .map((book) => ({ book, customerId: book.holds![0] })));
  readonly recent = computed(() => [...this.store.transactions()].sort((a, b) => b.id - a.id).slice(0, 8));

  verb(type: string) { return type === 'ISSUE' ? 'borrowed' : type === 'RETURN' ? 'returned' : 'renewed'; }

  async act(action: 'return' | 'renew', l: Loan): Promise<void> {
    await this.store.run(() => this.api.post(`/api/transactions/${action}`, { bookId: l.bookId, customerId: l.customerId }),
      action === 'return' ? 'Returned.' : 'Renewed — due date extended.');
  }
}
