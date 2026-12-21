import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const EXPORT_PATH = path.join(__dirname, '..', 'data', 'meetings.json');

/**
 * Write the scraped meetings as a stable JSON feed (data/meetings.json) for
 * other sites to read. Contains no scrape timestamp, so the file only changes
 * when the city's calendar does.
 * @param {Array} raw - meetings from scrapeMeetings()
 * @param {Array} formatted - the same meetings run through formatMeeting()
 */
export async function exportMeetings(raw, formatted) {
  const meetings = raw
    .map((m, i) => ({
      title: m.title,
      start: formatted[i].start.dateTime,
      end: formatted[i].end.dateTime,
      timeText: m.time || null,
      location: m.location || null,
      board: m.board || null,
      url: m.detailsUrl || null,
    }))
    .sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title));

  await fs.mkdir(path.dirname(EXPORT_PATH), { recursive: true });
  const feed = { source: 'https://www.portsmouthnh.gov/city-municipal-meetings-calendar', meetings };
  await fs.writeFile(EXPORT_PATH, JSON.stringify(feed, null, 2) + '\n');
  console.log(`💾 Wrote ${meetings.length} meetings to data/meetings.json`);
}
