import { Component, computed, input, model, signal } from '@angular/core';

/** Chip-style multi-category field: type and press Enter or comma, click a suggestion, × to remove. */
@Component({
  selector: 'app-category-input',
  template: `
    <div class="field">
      <span class="field-label">Categories</span>
      <div class="chip-input" (click)="box.focus()">
        @for (c of value(); track c) {
          <span class="chip">{{ c }}<button type="button" [attr.aria-label]="'Remove ' + c" (click)="remove(c); $event.stopPropagation()">&times;</button></span>
        }
        <input #box type="text" autocomplete="off" [placeholder]="value().length ? 'Add another…' : 'e.g. Science Fiction'"
          [value]="text()" (input)="text.set($any($event.target).value)"
          (keydown)="key($event)" (blur)="commit()" />
      </div>
      @if (quick().length) {
        <div class="suggest-row">
          @for (s of quick(); track s) { <button type="button" class="suggest" (mousedown)="$event.preventDefault()" (click)="add(s)">+ {{ s }}</button> }
        </div>
      }
    </div>`,
})
export class CategoryInput {
  readonly value = model<string[]>([]);
  readonly suggestions = input<string[]>([]);
  readonly text = signal('');
  readonly quick = computed(() => {
    const have = new Set(this.value().map((v) => v.toLowerCase()));
    const q = this.text().trim().toLowerCase();
    return this.suggestions().filter((s) => !have.has(s.toLowerCase()) && (!q || s.toLowerCase().includes(q))).slice(0, 8);
  });

  add(raw: string): void {
    const have = new Set(this.value().map((v) => v.toLowerCase()));
    const next = [...this.value()];
    for (const part of raw.split(',').map((p) => p.trim()).filter(Boolean)) {
      if (!have.has(part.toLowerCase())) { have.add(part.toLowerCase()); next.push(part); }
    }
    this.value.set(next);
    this.text.set('');
  }
  remove(c: string): void { this.value.set(this.value().filter((v) => v !== c)); }
  commit(): void { if (this.text().trim()) this.add(this.text()); }
  key(e: KeyboardEvent): void {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); this.commit(); }
    else if (e.key === 'Backspace' && !this.text() && this.value().length) this.value.set(this.value().slice(0, -1));
  }
}
