import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly message = signal('');
  readonly isError = signal(false);
  readonly visible = signal(false);
  private timer?: ReturnType<typeof setTimeout>;

  show(message: string, isError = false): void {
    this.message.set(message);
    this.isError.set(isError);
    this.visible.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.visible.set(false), 2600);
  }
}
