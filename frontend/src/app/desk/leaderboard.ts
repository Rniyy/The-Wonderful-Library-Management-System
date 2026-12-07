import { Component, computed, inject } from '@angular/core';
import { LibraryStore } from '../core/library.store';

@Component({
  selector: 'app-leaderboard',
  template: `
    <div class="leaderboard-grid">
      @for (col of columns(); track col.title) {
        <div class="leaderboard-column">
          <h2 class="leaderboard-heading">{{ col.title }}</h2>
          <ol class="leaderboard-list">
            @for (item of col.items; track $index) {
              <li class="leaderboard-item" [class]="$index < 3 ? 'rank-' + ($index + 1) : ''">
                <span class="leaderboard-rank">{{ $index + 1 }}</span>
                <span class="leaderboard-name">{{ item.name }}</span>
                <span class="leaderboard-count">{{ item.count }} loans</span>
              </li>
            }
          </ol>
          @if (!col.items.length) { <p class="empty-note">No circulation activity yet.</p> }
        </div>
      }
    </div>`,
})
export class Leaderboards {
  private store = inject(LibraryStore);
  readonly columns = computed(() => [
    { title: 'Most borrowed books', items: this.store.leaderboard().books.map((b) => ({ name: b.title, count: b.count })) },
    { title: 'Most active members', items: this.store.leaderboard().members },
  ]);
}
