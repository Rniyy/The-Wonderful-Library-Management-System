import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { LibraryStore } from '../core/library.store';
import { NavService } from '../core/nav.service';
import { pad, spineColor } from '../core/utils';

@Component({
  selector: 'app-members',
  imports: [FormsModule],
  template: `
    <form class="entry-form" (ngSubmit)="add()">
      <h2>Enroll a member</h2>
      <div class="field-row">
        <label>Name<input type="text" name="name" placeholder="Jordan Alvarez" required [ngModel]="name()" (ngModelChange)="name.set($event)" /></label>
        <label>Email<input type="email" name="email" placeholder="optional" [ngModel]="email()" (ngModelChange)="email.set($event)" /></label>
        <button type="submit" class="stamp-button">Issue Card</button>
      </div>
      <p class="form-error" role="alert">{{ error() }}</p>
    </form>
    <div class="search-row">
      <input type="search" placeholder="Search members by name or email…" aria-label="Search members" [ngModel]="query()" (ngModelChange)="query.set($event)" />
    </div>
    <div class="card-grid">
      @for (c of filtered(); track c.id) {
        <article class="index-card">
          <span class="avatar" [style.background]="color(c.id, c.name)">{{ (c.name || '?').charAt(0) }}</span>
          <p class="card-id">MEMBER {{ pad(c.id) }}</p>
          <h3>{{ c.name }}</h3>
          <p class="card-sub">{{ c.email || 'No email on file' }}</p>
          @let n = store.loansForMember(c.id);
          @let late = lateCount(c.id);
          <div class="chip-row">
            @if (!n.length) { <span class="pill pill--ok">No loans</span> }
            @else { <span class="pill pill--warn">{{ n.length }} on loan</span> }
            @if (late) { <span class="pill pill--bad">{{ late }} overdue</span> }
          </div>
          <div class="card-actions"><button type="button" class="card-primary" (click)="nav.checkout(undefined, c.id)">Check out</button><button type="button" data-remove-customer (click)="withdraw(c.id)">Withdraw</button></div>
        </article>
      }
    </div>
    @if (!store.customers().length) { <p class="empty-note">No members enrolled yet.</p> }
    @else if (!filtered().length) { <p class="empty-note">No cards match that search.</p> }
  `,
})
export class Members {
  readonly store = inject(LibraryStore);
  readonly nav = inject(NavService);
  private api = inject(ApiService);
  readonly pad = pad;
  readonly color = spineColor;
  readonly name = signal('');
  readonly email = signal('');
  readonly query = signal('');
  readonly error = signal('');
  readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.store.customers().filter((c) => `${c.name} ${c.email ?? ''}`.toLowerCase().includes(q));
  });

  async add(): Promise<void> {
    const body = { name: this.name().trim(), email: this.email().trim() };
    if (!body.name) return this.error.set('Enter a name.');
    const error = await this.store.run(() => this.api.post('/api/customers', body), 'Member card issued.');
    this.error.set(error);
    if (!error) { this.name.set(''); this.email.set(''); }
  }

  lateCount(id: number) { return this.store.loansForMember(id).filter((l) => this.store.isLate(l)).length; }

  withdraw(id: number) { this.store.remove(`/api/customers/${id}`, 'Withdraw this member?', 'Member withdrawn.'); }
}
