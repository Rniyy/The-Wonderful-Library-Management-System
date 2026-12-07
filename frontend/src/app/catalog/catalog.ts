import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { Book } from '../core/models';
import { pad } from '../core/utils';
import { BookCover } from '../shared/book-cover';

@Component({
  selector: 'app-catalog',
  imports: [FormsModule, RouterLink, BookCover],
  templateUrl: './catalog.html',
})
export class Catalog {
  readonly books = signal<Book[]>([]);
  readonly loaded = signal(false);
  readonly failed = signal(false);
  readonly query = signal('');
  readonly category = signal('');
  readonly pad = pad;
  readonly categories = computed(() => [...new Set(this.books().map((b) => b.category ?? '').filter(Boolean))].sort());
  readonly available = computed(() => this.books().filter((b) => b.availableCopies > 0).length);
  readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const c = this.category();
    return this.books().filter((b) => `${b.title} ${b.author ?? ''}`.toLowerCase().includes(q) && (!c || b.category === c));
  });

  constructor() {
    inject(ApiService).get<Book[]>('/api/catalog')
      .then((books) => { this.books.set(books); this.loaded.set(true); })
      .catch(() => this.failed.set(true));
  }

  status(b: Book) {
    if (b.availableCopies > 0 && b.holdCount) return { css: 'reserved', label: 'Reserved' };
    if (b.availableCopies === 0) return { css: 'issued', label: b.totalCopies > 1 ? 'All Issued' : 'Issued' };
    return { css: 'available', label: b.totalCopies > 1 ? `${b.availableCopies}/${b.totalCopies} Available` : 'Available' };
  }
}
