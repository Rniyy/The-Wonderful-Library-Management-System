import { Routes } from '@angular/router';
import { Desk } from './desk/desk';
import { Catalog } from './catalog/catalog';

export const routes: Routes = [
  { path: '', component: Desk, title: 'The Library — Circulation Desk' },
  { path: 'catalog', component: Catalog, title: 'The Library — Browse the Catalog' },
  { path: 'catalog.html', redirectTo: 'catalog' },
  { path: '**', redirectTo: '' },
];
