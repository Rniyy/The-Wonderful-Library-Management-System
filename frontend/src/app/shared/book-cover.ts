import { Component, input } from '@angular/core';
import { Book } from '../core/models';
import { hue } from '../core/utils';

@Component({
  selector: 'app-book-cover',
  template: `
    <div class="card-cover" [attr.aria-hidden]="book().cover ? null : 'true'">
      @if (book().cover) {
        <img [src]="book().cover" loading="lazy" [alt]="'Cover of ' + book().title" />
      } @else {
        <div class="cover pat-{{ book().id % 4 }}" [style.--h]="hue(book().id, book().title)">
          <b>{{ book().title }}</b><i>{{ book().author }}</i>
        </div>
      }
    </div>`,
})
export class BookCover {
  readonly book = input.required<Book>();
  readonly hue = hue;
}
