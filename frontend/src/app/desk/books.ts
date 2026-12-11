import { Component, HostListener, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { LibraryStore } from '../core/library.store';
import { NavService } from '../core/nav.service';
import { ToastService } from '../core/toast.service';
import { Book } from '../core/models';
import { cats, hue, pad } from '../core/utils';
import { fileToCover, imageFrom } from '../core/image';
import { CategoryInput } from '../shared/category-input';
import { BookCover } from '../shared/book-cover';

const LOAN_DAYS = 14;
const DAY = 86_400_000;
const emptyForm = () => ({ title: '', author: '', categories: [] as string[], copies: 1, branchId: null as number | 'all' | null });

@Component({ selector: 'app-books', imports: [FormsModule, BookCover, CategoryInput], templateUrl: './books.html' })
export class Books {
  readonly store = inject(LibraryStore);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  readonly nav = inject(NavService);
  readonly pad = pad;
  readonly hue = hue;
  readonly cats = cats;
  readonly editing = signal<Book | null>(null);
  readonly dragging = signal(false);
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
    return this.store.books().filter((b) => `${b.title} ${b.author ?? ''}`.toLowerCase().includes(q) && (!c || cats(b).includes(c)));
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

  /** Picked, dropped or pasted — all end up here. Shrinks the image before it is kept. */
  async takeImage(file: File | null): Promise<void> {
    if (!file) return;
    this.error.set('');
    try { this.cover.set(await fileToCover(file)); } catch (e) { this.error.set((e as Error).message); }
  }

  pickCover(input: HTMLInputElement): void { void this.takeImage(input.files?.[0] ?? null); input.value = ''; }

  @HostListener('document:paste', ['$event'])
  onPaste(e: ClipboardEvent): void {
    if (!this.adding()) return;
    const file = imageFrom(e.clipboardData);
    if (!file) return;
    e.preventDefault();
    void this.takeImage(file);
  }

  onDrop(e: DragEvent): void {
    e.preventDefault();
    this.dragging.set(false);
    void this.takeImage(imageFrom(e.dataTransfer));
  }

  startEdit(b: Book): void {
    this.editing.set(b);
    this.form.set({ title: b.title, author: b.author ?? '', categories: [...cats(b)], copies: b.totalCopies, branchId: null });
    this.cover.set(b.cover ?? null);
    this.error.set('');
    this.adding.set(true);
    setTimeout(() => document.getElementById('form-book')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  toggleForm(): void {
    if (this.adding()) this.closeForm(); else this.adding.set(true);
  }

  closeForm(): void {
    this.adding.set(false);
    this.editing.set(null);
    this.form.set(emptyForm());
    this.cover.set(null);
    this.isbn.set('');
    this.error.set('');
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

  async save(): Promise<void> {
    const f = this.form();
    const title = f.title.trim();
    if (!title) return this.error.set('Enter a title.');
    const editing = this.editing();
    const body = { title, author: f.author.trim(), categories: f.categories, copies: f.copies || 1,
      branchId: this.branchId() ?? undefined, cover: this.cover() };
    const error = editing
      ? await this.store.run(() => this.api.put(`/api/books/${editing.id}`, body), 'Changes saved.')
      : await this.store.run(() => this.api.post('/api/books', body), 'Card filed.');
    this.error.set(error);
    if (!error) this.closeForm();
  }

  withdraw(b: Book) { this.store.remove(`/api/books/${b.id}`, 'Withdraw this book from the catalog?', 'Card withdrawn.'); }
  cancelHold(b: Book, customerId: number) { this.store.remove(`/api/books/${b.id}/holds/${customerId}`, 'Cancel this hold?', 'Hold cancelled.'); }
}