const admin = require('firebase-admin');
const { onDocumentWritten } = require('firebase-functions/v2/firestore');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { logger } = require('firebase-functions');

admin.initializeApp();
const db = admin.firestore();
function sanitize(value) {
  const blocked = /password|secret|token|passport|booking|reservation|phone|room|medical|health|email/i;
  if (value instanceof admin.firestore.Timestamp) return value;
  if (Array.isArray(value)) return value.map(sanitize);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value)
      .filter(([key]) => !blocked.test(key))
      .map(([key, child]) => [key, sanitize(child)]));
  }
  return value;
}

function cleanSnapshot(snapshot) {
  return snapshot ? sanitize(snapshot.data() || {}) : null;
}

function makeAuditTrigger(collection) {
  return onDocumentWritten(`${collection}/{docId}`, async event => {
    const before = cleanSnapshot(event.data.before.exists ? event.data.before : null);
    const after = cleanSnapshot(event.data.after.exists ? event.data.after : null);
    const actor = event.authId || 'system';
    const action = !before ? 'create' : !after ? 'delete' : 'update';
    const createdAt = admin.firestore.Timestamp.now();
    // Fixed retention horizon: one year after Mission 3 ends (15 March 2027, Vientiane time).
    const expireAt = admin.firestore.Timestamp.fromDate(new Date('2028-03-15T00:00:00+07:00'));
    await db.collection('activityLogs').add({
      actorUid: actor,
      actorType: event.authType || 'system',
      action,
      collection,
      documentId: event.params.docId,
      before,
      after,
      createdAt,
      expireAt
    });
  });
}

exports.audit_mission = makeAuditTrigger('mission');
exports.audit_schedule = makeAuditTrigger('schedule');
exports.audit_tasks = makeAuditTrigger('tasks');
exports.audit_members = makeAuditTrigger('members');
exports.audit_flights = makeAuditTrigger('flights');
exports.audit_accommodation = makeAuditTrigger('accommodation');
exports.audit_transportation = makeAuditTrigger('transportation');
exports.audit_logistics = makeAuditTrigger('logistics');
exports.audit_dress_code = makeAuditTrigger('dressCode');
exports.audit_contingencies = makeAuditTrigger('contingencies');
exports.audit_announcements = makeAuditTrigger('announcements');
exports.audit_system_settings = makeAuditTrigger('systemSettings');

exports.cleanupExpiredActivityLogs = onSchedule('every day 03:15', async () => {
  const now = admin.firestore.Timestamp.now();
  const expired = await db.collection('activityLogs').where('expireAt', '<=', now).limit(400).get();
  if (expired.empty) return;
  const batch = db.batch();
  expired.docs.forEach(doc => batch.delete(doc.ref));
  await batch.commit();
  logger.info(`Removed ${expired.size} expired Mission 3 audit records.`);
});
