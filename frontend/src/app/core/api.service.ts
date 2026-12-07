import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  readonly needsLogin = signal(false);

  get<T>(url: string) { return this.request<T>('GET', url); }
  post<T = unknown>(url: string, body?: unknown) { return this.request<T>('POST', url, body); }
  put<T = unknown>(url: string, body: unknown) { return this.request<T>('PUT', url, body); }
  delete<T = unknown>(url: string) { return this.request<T>('DELETE', url); }
  backup() { return firstValueFrom(this.http.get('/api/backup', { observe: 'response', responseType: 'blob' })); }
  restore<T>(file: File) {
    return this.request<T>('POST', '/api/backup/restore', file, { 'Content-Type': 'application/octet-stream' });
  }

  private async request<T>(method: string, url: string, body?: unknown, headers?: Record<string, string>): Promise<T> {
    try {
      return await firstValueFrom(this.http.request<T>(method, url, { body, headers }));
    } catch (e) {
      const err = e as HttpErrorResponse;
      if (err.status === 401 && url !== '/api/login') {
        this.needsLogin.set(true);
        throw new Error('Please sign in.');
      }
      throw new Error(err.error?.error || `Request failed (${err.status})`);
    }
  }
}
