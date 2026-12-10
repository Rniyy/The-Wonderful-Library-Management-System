import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { LibraryStore } from '../core/library.store';
import { ToastService } from '../core/toast.service';
import { AuditEntry, Staff } from '../core/models';
import { download, pad, spineColor } from '../core/utils';

const emptyForm = () => ({ username: '', password: '', role: 'staff' as Staff['role'] });

@Component({ selector: 'app-staff', imports: [FormsModule, DatePipe], templateUrl: './staff.html' })
export class StaffPanel {
  readonly store = inject(LibraryStore);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  readonly pad = pad;
  readonly color = spineColor;
  readonly form = signal(emptyForm());
  readonly error = signal('');
  readonly editingId = signal<number | null>(null);
  readonly edit = signal(emptyForm());
  readonly editError = signal('');
  readonly backupError = signal('');
  readonly backupStatus = signal('');
  readonly preparing = signal(false);

  patch(change: Partial<ReturnType<typeof emptyForm>>) { this.form.update((f) => ({ ...f, ...change })); }
  patchEdit(change: Partial<ReturnType<typeof emptyForm>>) { this.edit.update((f) => ({ ...f, ...change })); }

  async add(): Promise<void> {
    const body = { ...this.form(), username: this.form().username.trim() };
    if (!body.username || !body.password) return this.error.set('Enter a username and password.');
    const error = await this.store.run(() => this.api.post('/api/staff', body), 'Staff account added.');
    this.error.set(error);
    if (!error) this.form.set(emptyForm());
  }

  startEdit(s: Staff): void {
    this.edit.set({ username: s.username, password: '', role: s.role });
    this.editError.set('');
    this.editingId.set(s.id);
  }

  async save(id: number): Promise<void> {
    const { username, password, role } = this.edit();
    const body = { username: username.trim(), ...(password ? { password } : {}), ...(this.store.isAdmin() ? { role } : {}) };
    const error = await this.store.run(() => this.api.put(`/api/staff/${id}`, body), 'Staff account updated.');
    this.editError.set(error);
    if (!error) this.editingId.set(null);
  }

  remove(id: number) { this.store.remove(`/api/staff/${id}`, 'Remove this staff account?', 'Staff account removed.'); }

  async backup(): Promise<void> {
    this.backupError.set('');
    this.backupStatus.set('');
    this.preparing.set(true);
    try {
      const res = await this.api.backup();
      const name = res.headers.get('Content-Disposition')?.match(/filename="([^"]+)"/)?.[1];
      download(res.body!, name || `library-backup-${new Date().toISOString().slice(0, 10)}.db`);
      this.backupStatus.set('Backup downloaded.');
    } catch { this.backupError.set('Backup failed.'); }
    finally { this.preparing.set(false); }
  }

  async restore(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    this.backupError.set('');
    this.backupStatus.set('');
    if (!file) return;
    const confirmed = window.confirm(`Restore the database from "${file.name}"?\n\nThe current database will be replaced (a safety copy is kept), and you’ll need to restart the server. This cannot be undone from here.`);
    if (confirmed) {
      this.backupStatus.set('Uploading…');
      try {
        const data = await this.api.restore<{ message?: string }>(file);
        this.backupStatus.set(data?.message || 'Restored. Restart the server for this to take effect.');
        this.toast.show('Database restored — restart the server to apply it.');
      } catch (e) {
        this.backupError.set((e as Error).message);
        this.backupStatus.set('');
      }
    }
    input.value = '';
  }

  describe({ action, details: d = {} }: AuditEntry): string {
    const text: Record<string, string> = {
      'book.create': `Added "${d.title || 'a book'}" to the catalog`,
      'book.update': `Edited "${d.title || 'a book'}"`,
      'book.remove': `Removed "${d.title || 'a book'}" from the catalog`,
      'branch.create': `Added branch "${d.name || ''}"`,
      'branch.remove': `Removed branch "${d.name || ''}"`,
      'staff.create': `Created staff account "${d.username || ''}" (${d.role || 'staff'})`,
      'staff.update': `Updated staff account "${d.username || ''}"${d.changed?.length ? ` (${d.changed.join(', ')})` : ''}`,
      'staff.remove': `Removed staff account "${d.username || ''}"`,
    };
    return text[action] ?? action;
  }
}
