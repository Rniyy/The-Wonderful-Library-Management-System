import { Component, computed, inject } from '@angular/core';
import { LibraryStore } from '../core/library.store';

@Component({
  selector: 'app-analytics',
  template: `
    <div class="analytics-card">
      <div class="analytics-header">
        <h2 class="leaderboard-heading">Circulation, last 14 days</h2>
        <div class="analytics-legend">
          <span class="legend-item"><span class="legend-dot legend-dot--issue"></span>Issued</span>
          <span class="legend-item"><span class="legend-dot legend-dot--return"></span>Returned</span>
        </div>
      </div>
      @if (chart().total) {
        <svg viewBox="0 0 700 200" class="analytics-svg">
          <line x1="10" y1="174" x2="690" y2="174" class="analytics-axis-line" />
          @for (d of chart().days; track d.key) {
            <svg:g class="analytics-bar-group">
              <svg:title>{{ d.label }}: {{ d.issued }} issued, {{ d.returned }} returned</svg:title>
              <svg:rect [attr.x]="d.x - 15" [attr.y]="174 - d.issuedH" width="14" [attr.height]="d.issuedH" fill="var(--warm-dark)" rx="2" />
              <svg:rect [attr.x]="d.x + 1" [attr.y]="174 - d.returnedH" width="14" [attr.height]="d.returnedH" fill="var(--accent-dark)" rx="2" />
              @if ($even) { <svg:text [attr.x]="d.x" y="194" text-anchor="middle" class="analytics-axis-label">{{ d.label }}</svg:text> }
            </svg:g>
          }
        </svg>
      } @else { <p class="empty-note">No circulation activity yet.</p> }
    </div>`,
})
export class Analytics {
  private store = inject(LibraryStore);
  readonly chart = computed(() => {
    const keys = Array.from({ length: 14 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (13 - i));
      return d.toISOString().slice(0, 10);
    });
    const count = (type: string, key: string) =>
      this.store.transactions().filter((t) => t.type === type && t.timestamp.startsWith(key)).length;
    const raw = keys.map((key) => ({ key, issued: count('ISSUE', key), returned: count('RETURN', key) }));
    const max = Math.max(1, ...raw.flatMap((d) => [d.issued, d.returned]));
    const group = 680 / 14;
    return {
      total: raw.reduce((sum, d) => sum + d.issued + d.returned, 0),
      days: raw.map((d, i) => ({
        ...d,
        x: 10 + i * group + group / 2,
        issuedH: (d.issued / max) * 164,
        returnedH: (d.returned / max) * 164,
        label: new Date(`${d.key}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
      })),
    };
  });
}
