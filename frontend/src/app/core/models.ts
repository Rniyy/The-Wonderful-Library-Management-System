// Inferred from the original app.js. Check these against your server.
export interface BranchAvailability { branchName: string; available: number; total: number }
export interface Book {
  id: number; title: string; author?: string; category?: string; categories?: string[]; cover?: string | null;
  availableCopies: number; totalCopies: number; isIssued?: boolean; nextDueDate?: string | null;
  holds?: number[]; holdCount?: number; branchAvailability?: BranchAvailability[];
}
export interface Customer { id: number; name: string; email?: string }
export interface Transaction {
  id: number; type: 'ISSUE' | 'RETURN' | 'RENEW'; bookId: number; customerId: number; staffId?: number;
  timestamp: string; dueDate?: string | null; wasOverdue?: boolean; fineAmount?: number;
}
export interface Branch { id: number; name: string; address?: string }
export interface Staff { id: number; username: string; role: 'admin' | 'staff'; createdAt: string }
export interface Leaderboard { books: { title: string; count: number }[]; members: { name: string; count: number }[] }
export interface Reminder { kind: 'overdue' | 'due_soon'; bookTitle: string; customerName: string; customerEmail?: string }
export interface Reminders { due: Reminder[]; webhookConfigured?: boolean }
export interface AuditEntry {
  action: string; staffUsername?: string; timestamp: string;
  details?: { title?: string; name?: string; username?: string; role?: string; changed?: string[] };
}

export interface Loan { bookId: number; customerId: number; dueDate: string | null; since: string }
