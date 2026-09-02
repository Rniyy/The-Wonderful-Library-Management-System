'use strict';

const db = require('../data/db');

const stmts = {
  insert: db.prepare(`
    INSERT INTO audit_log (staff_id, action, target_type, target_id, details, timestamp)
    VALUES (?, ?, ?, ?, ?, ?)
  `),
  selectRecent: db.prepare('SELECT * FROM audit_log ORDER BY id DESC LIMIT ?'),
};

function rowToEntry(row) {
  let details = null;
  if (row.details) {
    try {
      details = JSON.parse(row.details);
    } catch {
      details = null;
    }
  }
  return {
    id: row.id,
    staffId: row.staff_id,
    action: row.action,
    targetType: row.target_type,
    targetId: row.target_id,
    details,
    timestamp: row.timestamp,
  };
}

const AuditLog = {
  /** Records one administrative action. Never throws — a logging failure
   *  should never block the action it's trying to record. */
  record(staffId, action, targetType, targetId, details) {
    try {
      stmts.insert.run(
        staffId ?? null,
        action,
        targetType,
        targetId ?? null,
        details ? JSON.stringify(details) : null,
        new Date().toISOString()
      );
    } catch (err) {
      console.error('[audit-log] failed to record entry:', err.message);
    }
  },

  recent(limit = 100) {
    return stmts.selectRecent.all(limit).map(rowToEntry);
  },
};

module.exports = AuditLog;
