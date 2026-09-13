const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

initializeApp();
const db = getFirestore();

function cleanKey(value, fallback) {
  const result = String(value || fallback)
    .replace(/[.#[/\\*\]]/g, '_')
    .slice(0, 120);
  return result || fallback;
}

function dayKey(value) {
  const date = value instanceof Date ? value : new Date();
  return date.toISOString().slice(0, 10);
}

exports.aggregatePageView = onDocumentCreated(
  'site_events/{eventId}',
  async (event) => {
    const snapshot = event.data;
    if (!snapshot) return;

    const data = snapshot.data();
    if (data.event !== 'page_view') return;

    const eventId = event.params.eventId;
    const createdAt = data.createdAt?.toDate?.() || new Date();
    const date = dayKey(createdAt);
    const path = cleanKey(data.path, '/');
    const browser = cleanKey(data.browser, 'Other browser');
    const device = cleanKey(data.device, 'Other device');
    const os = cleanKey(data.os, 'Other OS');
    const sessionId = cleanKey(data.sessionId, 'unknown-session');
    const visitorId = cleanKey(data.visitorId, 'unknown-visitor');

    const lockRef = db.doc(`site_event_locks/${eventId}`);
    const statsRef = db.doc(`site_stats/${date}`);
    const sessionRef = db.doc(`site_sessions/${date}_${sessionId}`);
    const visitorRef = db.doc(`site_visitors/${date}_${visitorId}`);

    await db.runTransaction(async (transaction) => {
      const lock = await transaction.get(lockRef);
      if (lock.exists) return;

      const session = await transaction.get(sessionRef);
      const visitor = await transaction.get(visitorRef);
      const update = {
        date,
        updatedAt: FieldValue.serverTimestamp(),
        pageviews: FieldValue.increment(1),
        [`pages.${path}`]: FieldValue.increment(1),
        [`browsers.${browser}`]: FieldValue.increment(1),
        [`devices.${device}`]: FieldValue.increment(1),
        [`operatingSystems.${os}`]: FieldValue.increment(1),
      };

      if (!session.exists) {
        update.sessions = FieldValue.increment(1);
        transaction.create(sessionRef, { createdAt: FieldValue.serverTimestamp() });
      }

      if (!visitor.exists) {
        update.visitors = FieldValue.increment(1);
        transaction.create(visitorRef, { createdAt: FieldValue.serverTimestamp() });
      }

      transaction.set(statsRef, update, { merge: true });
      transaction.create(lockRef, {
        eventId,
        processedAt: FieldValue.serverTimestamp(),
      });
    });
  }
);
