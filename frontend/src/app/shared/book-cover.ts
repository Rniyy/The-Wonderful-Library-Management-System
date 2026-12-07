import { Component, input } from '@angular/core';
import { Book } from '../core/models';
import { spineColor } from '../core/utils';

@Component({
  selector: 'app-book-cover',
  template: `
    @if (book().cover) {
      <div class="card-cover"><img [src]="book().cover" loading="lazy" [alt]="'Cover of ' + book().title" /></div>
    } @else {
      <div class="card-cover card-cover--art" aria-hidden="true">
        <div class="mini-book" [style.background-color]="color(book().id, book().title)">
          <b>{{ book().title }}</b><i>{{ book().author }}</i>
        </div>
      </div>
    }`,
})
export class BookCover {
  readonly book = input.required<Book>();
  readonly color = spineColor;
}
