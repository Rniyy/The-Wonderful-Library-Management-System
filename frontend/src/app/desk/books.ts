import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { LibraryStore } from '../core/library.store';
import { NavService } from '../core/nav.service';
import { ToastService } from '../core/toast.service';
import { Book } from '../core/models';
import { hue, pad } from '../core/utils';
import { BookCover } from '../shared/book-cover';

const LOAN_DAYS = 14;
const DAY = 86_400_000;
const emptyForm = () => ({ title: '', author: '', category: '', copies: 1, branchId: null as number | null });

@Component({ selector: 'app-books', imports: [FormsModule, BookCover], templateUrl: './books.html' })
export class Books {
  readonly store = inject(LibraryStore);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  readonly nav = inject(NavService);
  readonly pad = pad;
  readonly hue = hue;
  readonly view = signal<'grid' | 'list'>('grid');
  readonly adding = signal(false);
  readonly form = signal(emptyForm());
  readonly isbn = signal('');
  readonly cover = signal<string | null>(null);
  readonly error = signal('');
  readonly looking = signal(false);
  readonly query = signal('');
  readonly category = signal('');
  readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const c = this.category();
    return this.store.books().filter((b) => `${b.title} ${b.author ?? ''}`.toLowerCase().includes(q) && (!c || b.category === c));
  });

  constructor() {
    effect(() => { if (this.nav.addBook()) { this.adding.set(true); this.nav.addBook.set(false); } });
  }

  patch(change: Partial<ReturnType<typeof emptyForm>>) { this.form.update((f) => ({ ...f, ...change })); }
  branchId() { return this.form().branchId ?? this.store.branches()[0]?.id ?? null; }

  status(b: Book) {
    if (b.availableCopies > 0 && b.holds?.length) return { css: 'reserved', label: 'Reserved' };
    if (b.availableCopies === 0) return { css: 'issued', label: b.totalCopies > 1 ? 'All Issued' : 'Issued' };
    return { css: 'available', label: b.totalCopies > 1 ? `${b.availableCopies}/${b.totalCopies} Available` : 'Available' };
  }

  due(b: Book) {
    if (!b.nextDueDate) return null;
    const msLeft = new Date(b.nextDueDate).getTime() - Date.now();
    const days = Math.ceil(msLeft / DAY);
    const progress = Math.round(Math.min(1, Math.max(0, 1 - msLeft / (LOAN_DAYS * DAY))) * 100);
    if (msLeft < 0) return { tier: 'late', label: Math.abs(days) <= 1 ? 'Overdue' : `Overdue · ${Math.abs(days)}d`, progress };
    return { tier: days <= 3 ? 'soon' : 'ok', label: days <= 1 ? 'Due today' : `Due in ${days}d`, progress };
  }

  pickCover(input: HTMLInputElement): void {
    const file = input.files?.[0];
    this.error.set('');
    if (!file) return;
    const reject = (message: string) => { this.error.set(message); input.value = ''; };
    if (file.size > 2 * 1024 * 1024) return reject('Cover image is too large (max 2MB).');
    if (/image\/hei[cf]/.test(file.type) || /\.(heic|heif)$/i.test(file.name)) return reject('HEIC/HEIF photos can’t be previewed in the browser — use a JPG or PNG instead.');
    const reader = new FileReader();
    reader.onload = () => this.cover.set(reader.result as string);
    reader.onerror = () => reject('Could not read that file. Try a different image.');
    reader.readAsDataURL(file);
  }

  coverFailed(input: HTMLInputElement): void {
    this.cover.set(null);
    input.value = '';
    this.error.set('That image can’t be displayed by the browser — try a JPG or PNG.');
  }

  async lookup(): Promise<void> {
    this.error.set('');
    const isbn = this.isbn().replace(/[^0-9Xx]/g, '');
    if (!isbn) return this.error.set('Enter an ISBN first.');
    this.looking.set(true);
    try {
      const res = await fetch(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`);
      if (!res.ok) throw new Error('Lookup service is unavailable right now.');
      const record = (await res.json())[`ISBN:${isbn}`];
      if (!record) return this.error.set('No results for that ISBN.');
      if (record.title) this.patch({ title: record.title });
      if (record.authors?.length) this.patch({ author: record.authors.map((a: { name: string }) => a.name).join(', ') });
      const url = record.cover?.large || record.cover?.medium || record.cover?.small;
      if (url) this.cover.set(url);
      this.toast.show('Filled in from ISBN lookup.');
    } catch (e) {
      const message = (e as Error).message;
      this.error.set(message.includes('fetch') ? 'Could not reach the lookup service — check your connection.' : message);
    } finally {
      this.looking.set(false);
    }
  }

  async add(fileInput: HTMLInputElement): Promise<void> {
    const f = this.form();
    const body = { title: f.title.trim(), author: f.author.trim(), category: f.category.trim(), copies: f.copies || 1,
      branchId: this.branchId() ?? undefined, cover: this.cover() };
    if (!body.title) return this.error.set('Enter a title.');
    const error = await this.store.run(() => this.api.post('/api/books', body), 'Card filed.');
    this.error.set(error);
    if (!error) {
      this.form.set(emptyForm());
      this.cover.set(null);
      this.isbn.set('');
      fileInput.value = '';
      this.adding.set(false);
    }
  }

  withdraw(b: Book) { this.store.remove(`/api/books/${b.id}`, 'Withdraw this book from the catalog?', 'Card withdrawn.'); }
  cancelHold(b: Book, customerId: number) { this.store.remove(`/api/books/${b.id}/holds/${customerId}`, 'Cancel this hold?', 'Hold cancelled.'); }
}
