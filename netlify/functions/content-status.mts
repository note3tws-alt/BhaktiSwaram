/**
 * Public list of songs temporarily disabled because of a copyright complaint.
 *   GET /api/content-status → { disabled: string[] }
 * Only song ids are returned – never any complaint or complainant details.
 */
import { getStore } from '@netlify/blobs';
import { json } from '../lib/common.mts';

export default async () => {
  const list = ((await getStore({ name: 'content-status', consistency: 'strong' }).get('disabled', { type: 'json' })) as { songId: string }[] | null) ?? [];
  return json({ disabled: list.map((x) => x.songId) }, 200, {
    'Cache-Control': 'public, max-age=0, must-revalidate',
    'Netlify-CDN-Cache-Control': 'public, s-maxage=30',
  });
};
