import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { LibraryStore } from '../core/library.store';
import { pad, spineColor } from '../core/utils';

@Component({
  selector: 'app-branches',
  imports: [FormsModule],
  template: `
    <form class="entry-form" (ngSubmit)="add()">
      <h2>Add a branch</h2>
      <div class="field-row">
        <label>Name<input type="text" name="name" placeholder="Downtown Branch" required [ngModel]="name()" (ngModelChange)="name.set($event)" /></label>
        <label>Address<input type="text" name="address" placeholder="optional" [ngModel]="address()" (ngModelChange)="address.set($event)" /></label>
        <button type="submit" class="stamp-button">Add Branch</button>
      </div>
      <p class="form-error" role="alert">{{ error() }}</p>
    </form>
    <div class="card-grid">
      @for (b of store.branches(); track b.id) {
        <article class="index-card">
          <span class="avatar" [style.background]="color(b.id, b.name)">{{ (b.name || '?').charAt(0) }}</span>
          <p class="card-id">BRANCH {{ pad(b.id) }}</p>
          <h3>{{ b.name }}</h3>
          <p class="card-sub">{{ b.address || 'No address on file' }}</p>
          <div class="card-actions"><button type="button" data-remove-branch (click)="remove(b.id)">Remove</button></div>
        </article>
      }
    </div>
    @if (!store.branches().length) { <p class="empty-note">No branches yet.</p> }
  `,
})
export class Branches {
  readonly store = inject(LibraryStore);
  private api = inject(ApiService);
  readonly pad = pad;
  readonly color = spineColor;
  readonly name = signal('');
  readonly address = signal('');
  readonly error = signal('');

  async add(): Promise<void> {
    const body = { name: this.name().trim(), address: this.address().trim() };
    if (!body.name) return this.error.set('Enter a branch name.');
    const error = await this.store.run(() => this.api.post('/api/branches', body), 'Branch added.');
    this.error.set(error);
    if (!error) { this.name.set(''); this.address.set(''); }
  }

  remove(id: number) { this.store.remove(`/api/branches/${id}`, 'Remove this branch?', 'Branch removed.'); }
}
