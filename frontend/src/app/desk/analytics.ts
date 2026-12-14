import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { LibraryStore } from '../core/library.store';
import { cats } from '../core/utils';

type Range = 7 | 30 | 90;
const DAY = 86_400_000;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

interface Bar { label: string; value: number; sub?: string }

@Component({
  selector: 'app-analytics',
  imports: [DecimalPipe],
  templateUrl: './analytics.html',
})
export class Analytics {
  private store = inject(LibraryStore);
  readonly ranges: Range[] = [7, 30, 90];
  readonly range = signal<Range>(30);

  /** Transactions inside the chosen window, and the window just before it (for the ▲▼ comparison). */
  private windowed = computed(() => {
    const today = dayStart(new Date());
    const from = today - (this.range() - 1) * DAY;
    const prevFrom = from - this.range() * DAY;
    const inRange = (t: { timestamp: string }, a: number, b: number) => { const ms = new Date(t.timestamp).getTime(); return ms >= a && ms < b; };
    const all = this.store.transactions();
    return {
      from, today,
      now: all.filter((t) => inRange(t, from, today + DAY)),
      prev: all.filter((t) => inRange(t, prevFrom, from)),
    };
  });

  private delta(now: number, prev: number): { text: string; tone: 'up' | 'down' | 'flat' } {
    if (!prev) return { text: now ? 'new activity' : 'no change', tone: 'flat' };
    const pct = Math.round(((now - prev) / prev) * 100);
    return { text: `${pct > 0 ? '▲' : pct < 0 ? '▼' : '='} ${Math.abs(pct)}% vs previous ${this.range()} days`, tone: pct > 0 ? 'up' : pct < 0 ? 'down' : 'flat' };
  }

  readonly kpis = computed(() => {
    const w = this.windowed();
    const count = (list: typeof w.now, type: string) => list.filter((t) => t.type === type).length;
    const issued = count(w.now, 'ISSUE');
    const returned = count(w.now, 'RETURN');
    const members = new Set(w.now.filter((t) => t.type === 'ISSUE').map((t) => t.customerId)).size;
    const loans = this.store.loans().length;
    const overdue = this.store.overdue().length;
    const fines = w.now.reduce((sum, t) => sum + (t.fineAmount ?? 0), 0);
    return [
      { label: 'Books lent', value: String(issued), note: this.delta(issued, count(w.prev, 'ISSUE')) },
      { label: 'Books returned', value: String(returned), note: this.delta(returned, count(w.prev, 'RETURN')) },
      { label: 'Active members', value: String(members), note: { text: `${this.store.customers().length} enrolled`, tone: 'flat' as const } },
      { label: 'Overdue now', value: String(overdue), tone: overdue ? 'bad' : 'ok',
        note: { text: loans ? `${Math.round((overdue / loans) * 100)}% of ${loans} open loans` : 'no open loans', tone: 'flat' as const } },
      { label: 'Fines charged', value: '$' + fines.toFixed(2), note: { text: `$${this.store.fines().toFixed(2)} still owed`, tone: 'flat' as const } },
    ];
  });

  /** Daily bars for 7 and 30 days, weekly bars for 90. */
  readonly chart = computed(() => {
    const w = this.windowed();
    const step = this.range() === 90 ? 7 : 1;
    const buckets = Math.ceil(this.range() / step);
    const first = w.today - (buckets * step - 1) * DAY;
    const rows = Array.from({ length: buckets }, (_, i) => {
      const start = first + i * step * DAY;
      const inBucket = (t: { timestamp: string }) => { const ms = new Date(t.timestamp).getTime(); return ms >= start && ms < start + step * DAY; };
      const list = this.store.transactions().filter(inBucket);
      return {
        label: new Date(start).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
        issued: list.filter((t) => t.type === 'ISSUE').length,
        returned: list.filter((t) => t.type === 'RETURN').length,
      };
    });
    const max = Math.max(1, ...rows.flatMap((r) => [r.issued, r.returned]));
    const group = 680 / rows.length;
    const barW = Math.max(3, Math.min(14, group / 2 - 2));
    const every = Math.ceil(rows.length / 8);
    return {
      total: rows.reduce((n, r) => n + r.issued + r.returned, 0), step,
      max, barW,
      rows: rows.map((r, i) => ({
        ...r, x: 10 + i * group + group / 2, showLabel: i % every === 0,
        issuedH: (r.issued / max) * 160, returnedH: (r.returned / max) * 160,
      })),
    };
  });

  private rank(items: Map<string, number>, limit: number): Bar[] {
    return [...items].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([label, value]) => ({ label, value }));
  }

  readonly topBooks = computed<Bar[]>(() => {
    const n = new Map<string, number>();
    for (const t of this.windowed().now) if (t.type === 'ISSUE') n.set(this.store.bookTitle(t.bookId), (n.get(this.store.bookTitle(t.bookId)) ?? 0) + 1);
    return this.rank(n, 5);
  });
  readonly topMembers = computed<Bar[]>(() => {
    const n = new Map<string, number>();
    for (const t of this.windowed().now) if (t.type === 'ISSUE') n.set(this.store.customerName(t.customerId), (n.get(this.store.customerName(t.customerId)) ?? 0) + 1);
    return this.rank(n, 5);
  });
  readonly categories = computed<Bar[]>(() => {
    const byBook = new Map(this.store.books().map((b) => [b.id, cats(b)]));
    const n = new Map<string, number>();
    for (const t of this.windowed().now) {
      if (t.type !== 'ISSUE') continue;
      const list = byBook.get(t.bookId) ?? [];
      for (const c of list.length ? list : ['Uncategorised']) n.set(c, (n.get(c) ?? 0) + 1);
    }
    return this.rank(n, 6);
  });
  readonly weekdays = computed(() => {
    const counts = new Array(7).fill(0);
    for (const t of this.windowed().now) if (t.type === 'ISSUE') counts[new Date(t.timestamp).getDay()]++;
    const max = Math.max(1, ...counts);
    // Monday first
    return [1, 2, 3, 4, 5, 6, 0].map((d) => ({ label: WEEKDAYS[d], value: counts[d], pct: (counts[d] / max) * 100, top: counts[d] === max && max > 1 }));
  });

  /** Where every copy is right now: on the shelf, out on time, or out and late. */
  readonly collection = computed(() => {
    const total = this.store.books().reduce((n, b) => n + b.totalCopies, 0);
    const shelf = this.store.books().reduce((n, b) => n + b.availableCopies, 0);
    const late = this.store.overdue().length;
    const out = Math.max(0, total - shelf - late);
    const pct = (n: number) => (total ? (n / total) * 100 : 0);
    return { total, shelf, out, late, parts: [
      { key: 'shelf', label: 'On the shelf', n: shelf, pct: pct(shelf) },
      { key: 'out', label: 'Out on loan', n: out, pct: pct(out) },
      { key: 'late', label: 'Overdue', n: late, pct: pct(late) },
    ] };
  });

  readonly branches = computed(() => {
    const m = new Map<string, { available: number; total: number }>();
    for (const b of this.store.books()) for (const a of b.branchAvailability ?? []) {
      const cur = m.get(a.branchName) ?? { available: 0, total: 0 };
      cur.available += a.available; cur.total += a.total; m.set(a.branchName, cur);
    }
    return [...m].map(([name, v]) => ({ name, ...v, pct: v.total ? (v.available / v.total) * 100 : 0 }));
  });

  /** Plain-language takeaways, so the numbers lead somewhere. */
  readonly insights = computed(() => {
    const out: string[] = [];
    const days = this.weekdays();
    const busiest = [...days].sort((a, b) => b.value - a.value)[0];
    if (busiest?.value) out.push(`${busiest.label} is the busiest day for lending.`);
    const book = this.topBooks()[0];
    if (book) out.push(`“${book.label}” is the most borrowed title (${book.value}×).`);
    const worst = this.store.overdue()[0];
    if (worst) out.push(`Longest overdue: “${this.store.bookTitle(worst.bookId)}” with ${this.store.customerName(worst.customerId)}.`);
    const empty = this.store.books().filter((b) => b.availableCopies === 0).length;
    if (empty) out.push(`${empty} title${empty > 1 ? 's have' : ' has'} no copies on the shelf — consider buying more.`);
    const idle = this.store.books().filter((b) => !this.store.transactions().some((t) => t.bookId === b.id && t.type === 'ISSUE')).length;
    if (idle) out.push(`${idle} title${idle > 1 ? 's have' : ' has'} never been borrowed.`);
    return out;
  });

  barPct(list: Bar[], v: number) { return (v / Math.max(1, ...list.map((b) => b.value))) * 100; }
}