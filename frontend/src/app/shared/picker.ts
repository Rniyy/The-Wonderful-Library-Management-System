import { Component, ElementRef, computed, input, model, output, signal, viewChild } from '@angular/core';
import { pad } from '../core/utils';

export interface PickItem {
  id: number; kind: 'book' | 'member'; title: string; sub: string;
  hue?: number; color?: string; badge?: string; tone?: 'ok' | 'warn' | 'bad';
}

/** Search-as-you-type picker: find a book or member by title, name or ID. */
@Component({
  selector: 'app-picker',
  template: `
    <div class="picker">
      <span class="picker-label">{{ label() }}</span>
      @if (current(); as c) {
        <div class="picker-card">
          @if (c.kind === 'book') { <span class="thumb" [style.--h]="c.hue"></span> }
          @else { <span class="avatar avatar--md" [style.background]="c.color">{{ c.title.charAt(0) }}</span> }
          <div class="picker-meta">
            <b>{{ c.title }}</b>
            <small>{{ c.sub }}</small>
            @if (c.badge) { <span class="pill pill--{{ c.tone || 'ok' }}">{{ c.badge }}</span> }
          </div>
          <button type="button" class="picker-clear" [attr.aria-label]="'Change ' + label().toLowerCase()" (click)="clear()">Change</button>
        </div>
      } @else {
        <div class="picker-field">
          <input #box type="text" autocomplete="off" role="combobox" aria-autocomplete="list" [attr.aria-expanded]="open() && !!text().trim()"
            [placeholder]="placeholder()" [value]="text()"
            (input)="text.set($any($event.target).value); open.set(true)"
            (focus)="open.set(true)" (blur)="open.set(false)"
            (keydown.enter)="enter($event)" (keydown.escape)="open.set(false)" />
          <button type="button" class="scan-btn" [attr.aria-label]="'Scan ' + label().toLowerCase() + ' barcode'" (click)="scan.emit()">&#9635;</button>
          @if (open() && text().trim()) {
            <ul class="picker-list" role="listbox">
              @for (m of matches(); track m.id) {
                <li role="option">
                  <button type="button" class="picker-option" (mousedown)="pick(m); $event.preventDefault()">
                    @if (m.kind === 'book') { <span class="thumb thumb--sm" [style.--h]="m.hue"></span> }
                    @else { <span class="avatar avatar--sm2" [style.background]="m.color">{{ m.title.charAt(0) }}</span> }
                    <span class="picker-meta"><b>{{ m.title }}</b><small>{{ m.sub }}</small></span>
                    @if (m.badge) { <span class="pill pill--{{ m.tone || 'ok' }}">{{ m.badge }}</span> }
                  </button>
                </li>
              } @empty { <li class="picker-empty">No match for “{{ text() }}”</li> }
            </ul>
          }
        </div>
      }
    </div>`,
})
export class Picker {
  readonly label = input.required<string>();
  readonly placeholder = input('Search…');
  readonly items = input.required<PickItem[]>();
  readonly selected = model<number | null>(null);
  readonly scan = output<void>();
  readonly text = signal('');
  readonly open = signal(false);
  private box = viewChild<ElementRef<HTMLInputElement>>('box');

  readonly current = computed(() => this.items().find((i) => i.id === this.selected()));
  readonly matches = computed(() => {
    const q = this.text().trim().toLowerCase();
    if (!q) return [];
    const exact = this.items().filter((i) => String(i.id) === q);
    const rest = this.items().filter((i) => String(i.id) !== q && `${i.title} ${i.sub} ${pad(i.id)}`.toLowerCase().includes(q));
    return [...exact, ...rest].slice(0, 6);
  });

  pick(item: PickItem): void { this.selected.set(item.id); this.text.set(''); this.open.set(false); }
  clear(): void { this.selected.set(null); setTimeout(() => this.focus()); }
  focus(): void { this.box()?.nativeElement.focus(); }
  enter(e: Event): void {
    e.preventDefault();
    const first = this.matches()[0];
    if (first) this.pick(first);
  }
}
