/**
 * Daily clean-up that enforces the retention periods in the privacy policy:
 *  - contact / suggestion / data-request messages: deleted FEEDBACK_RETENTION_DAYS after receipt;
 *  - copyright complaints: deleted COMPLAINT_RETENTION_DAYS after they were closed;
 *  - admin log entries: deleted after COMPLAINT_RETENTION_DAYS.
 */
import { getStore } from '@netlify/blobs';
import { COMPLAINT_RETENTION_DAYS, FEEDBACK_RETENTION_DAYS } from '../lib/common.mts';

const DAY = 86_400_000;

export default async () => {
  const now = Date.now();
  let removed = 0;
  const feedback = getStore('feedback');
  for (const b of (await feedback.list()).blobs) {
    const day = Date.parse(b.key.slice(0, 10));
    if (Number.isFinite(day) && now - day > FEEDBACK_RETENTION_DAYS * DAY) { await feedback.delete(b.key); removed++; }
  }
  const complaints = getStore('copyright-complaints');
  for (const b of (await complaints.list()).blobs) {
    const c = (await complaints.get(b.key, { type: 'json' })) as { closedAt?: string } | null;
    if (c?.closedAt && now - Date.parse(c.closedAt) > COMPLAINT_RETENTION_DAYS * DAY) { await complaints.delete(b.key); removed++; }
  }
  const adminLog = getStore('admin-log');
  for (const b of (await adminLog.list()).blobs) {
    const at = Date.parse(b.key.slice(0, 24));
    if (Number.isFinite(at) && now - at > COMPLAINT_RETENTION_DAYS * DAY) { await adminLog.delete(b.key); removed++; }
  }
  console.log(`purge: removed ${removed} expired records`);
};

export const config = { schedule: '@daily' };
