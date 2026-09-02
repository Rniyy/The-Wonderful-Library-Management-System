'use strict';

const AuditLog = require('../models/AuditLog');
const Staff = require('../models/Staff');
const { getSessionStaffId } = require('../auth');
const { sendJson } = require('../router');

function register(router) {
  router.get('/api/audit-log', (req, res) => {
    const currentId = getSessionStaffId(req.cookies?.session);
    if (!Staff.isAdmin(currentId)) {
      return sendJson(res, 403, { error: 'Only an admin can view the audit log.' });
    }
    const entries = AuditLog.recent(200).map((entry) => {
      const staff = entry.staffId ? Staff.getById(entry.staffId) : null;
      return { ...entry, staffUsername: staff ? staff.username : null };
    });
    sendJson(res, 200, entries);
  });
}

module.exports = { register };
