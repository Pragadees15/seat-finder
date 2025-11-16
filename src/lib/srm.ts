import * as cheerio from 'cheerio';
import type { AnyNode } from 'domhandler';

export type VenueCode = 'main' | 'tp' | 'bio' | 'ub' | 'tp2';
export type SessionCode = 'FN' | 'AN';

export interface SeatRecord {
  date: string; // DD/MM/YYYY as used by the SRM portal
  session: SessionCode;
  room_number: string;
  exam_date: string;
  exam_session: string;
  department: string;
  seat_number: string;
  registration_number: string;
  venue_code: VenueCode;
  venue_name: string;
  extracted_at: string; // ISO
}

const VENUE_URLS: Record<VenueCode, string> = {
  main: 'https://examcell.srmist.edu.in/main/seating/bench/get_datewise_report.php',
  tp: 'https://examcell.srmist.edu.in/tp/seating/bench/get_datewise_report.php',
  bio: 'https://examcell.srmist.edu.in/bio/seating/bench/get_datewise_report.php',
  ub: 'https://examcell.srmist.edu.in/ub/seating/bench/get_datewise_report.php',
  tp2: 'https://examcell.srmist.edu.in/tp2/seating/bench/get_datewise_report.php',
};

const VENUE_NAMES: Record<VenueCode, string> = {
  main: 'Main Campus',
  tp: 'Tech Park',
  bio: 'Biotech and Architecture',
  ub: 'University Building',
  tp2: 'Tech Park 2',
};

const COMMON_HEADERS: HeadersInit = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
  Connection: 'keep-alive',
  'Upgrade-Insecure-Requests': '1',
};

function joinUrl(base: string, action: string): string {
  if (!action) return base;
  if (/^https?:\/\//i.test(action)) return action;
  const idx = base.lastIndexOf('/');
  const root = idx >= 0 ? base.slice(0, idx) : base;
  return `${root}/${action.replace(/^\//, '')}`;
}

function parseRoomInfoFromDiv($: cheerio.CheerioAPI, div: cheerio.Cheerio<AnyNode>) {
  const info = { room_number: 'Unknown', exam_date: 'Unknown', exam_session: 'Unknown' };
  const ds = div.find('#datessesinfo');
  if (!ds || ds.length === 0) return info;
  const h4 = ds.find('h4');
  const text = h4.text().trim();
  const findAfter = (label: string, length: number) => {
    const idx = text.indexOf(label);
    if (idx === -1) return undefined;
    const slice = text.slice(idx + length, idx + length + 20).trim();
    const spaceIdx = slice.indexOf(' ');
    return spaceIdx !== -1 ? slice.slice(0, spaceIdx) : slice;
  };
  const rn = findAfter('ROOM NO:', 8);
  const dt = findAfter('DATE : ', 7);
  const ss = findAfter('SESSION : ', 10);
  if (rn) info.room_number = rn;
  if (dt) info.exam_date = dt;
  if (ss) info.exam_session = ss;
  return info;
}

function extractFromMaintable(
  $: cheerio.CheerioAPI,
  div: cheerio.Cheerio<AnyNode>,
  ctx: { date: string; session: SessionCode; venue: VenueCode }
): SeatRecord[] {
  const records: SeatRecord[] = [];
  const table = div.find('table#maintable').first().length ? div.find('table#maintable').first() : div.find('table').first();
  if (!table || table.length === 0) return records;

  const tbody = table.find('tbody');
  const rows = (tbody.length ? tbody.find('tr') : table.find('tr')).toArray();
  if (rows.length <= 1) return records;

  const nowIso = new Date().toISOString();
  const room = parseRoomInfoFromDiv($, div);

  for (let i = 1; i < rows.length; i++) {
    const row = $(rows[i]);
    const cells = row.find('td').toArray();
    if (cells.length < 6) continue;
    const texts = cells.slice(0, 6).map((c) => $(c).text().trim());
    const [dept1, seat1, reg1, dept2, seat2, reg2] = texts;
    if (dept1 && seat1 && reg1) {
      records.push({
        date: ctx.date,
        session: ctx.session,
        room_number: room.room_number,
        exam_date: room.exam_date,
        exam_session: room.exam_session,
        department: dept1,
        seat_number: seat1,
        registration_number: reg1,
        venue_code: ctx.venue,
        venue_name: VENUE_NAMES[ctx.venue],
        extracted_at: nowIso,
      });
    }
    if (dept2 && seat2 && reg2) {
      records.push({
        date: ctx.date,
        session: ctx.session,
        room_number: room.room_number,
        exam_date: room.exam_date,
        exam_session: room.exam_session,
        department: dept2,
        seat_number: seat2,
        registration_number: reg2,
        venue_code: ctx.venue,
        venue_name: VENUE_NAMES[ctx.venue],
        extracted_at: nowIso,
      });
    }
  }

  return records;
}

function extractFallback($: cheerio.CheerioAPI, root: cheerio.Cheerio<AnyNode>, ctx: { date: string; session: SessionCode; venue: VenueCode }): SeatRecord[] {
  const records: SeatRecord[] = [];
  const tables = root.find('table').toArray();
  const nowIso = new Date().toISOString();
  for (const t of tables) {
    const table = $(t);
    const bodyRows = (table.find('tbody').length ? table.find('tbody').find('tr') : table.find('tr')).toArray();
    if (bodyRows.length <= 1) continue;

    // Try to guess nearby room info
  let room_number = 'Unknown';
  const exam_date = ctx.date;
  const exam_session = ctx.session;
    const parentText = table.parent().text().toUpperCase();
    const roomIdx = parentText.indexOf('ROOM');
    if (roomIdx !== -1) {
      const slice = parentText.slice(roomIdx, roomIdx + 20);
      const match = slice.match(/ROOM\s*(?:NO)?:?\s*([A-Z0-9-]+)/);
      if (match) room_number = match[1];
    }

    for (let i = 1; i < bodyRows.length; i++) {
      const row = $(bodyRows[i]);
      const cells = row.find('td,th').toArray().map((c) => $(c).text().trim());
      if (cells.length >= 6) {
        const [d1, s1, r1, d2, s2, r2] = cells;
        if (d1 && s1 && r1) {
          records.push({
            date: ctx.date,
            session: ctx.session,
            room_number,
            exam_date,
            exam_session,
            department: d1,
            seat_number: s1,
            registration_number: r1,
            venue_code: ctx.venue,
            venue_name: VENUE_NAMES[ctx.venue],
            extracted_at: nowIso,
          });
        }
        if (d2 && s2 && r2) {
          records.push({
            date: ctx.date,
            session: ctx.session,
            room_number,
            exam_date,
            exam_session,
            department: d2,
            seat_number: s2,
            registration_number: r2,
            venue_code: ctx.venue,
            venue_name: VENUE_NAMES[ctx.venue],
            extracted_at: nowIso,
          });
        }
      } else if (cells.length >= 3) {
        const [dept, seat, reg] = cells;
        if (dept && seat && reg) {
          records.push({
            date: ctx.date,
            session: ctx.session,
            room_number,
            exam_date,
            exam_session,
            department: dept,
            seat_number: seat,
            registration_number: reg,
            venue_code: ctx.venue,
            venue_name: VENUE_NAMES[ctx.venue],
            extracted_at: nowIso,
          });
        }
      }
    }
  }
  return records;
}

async function fetchVenueRecords(params: { date: string; session: SessionCode; venue: VenueCode }): Promise<SeatRecord[]> {
  const { date, session, venue } = params;
  const baseUrl = VENUE_URLS[venue];

  // Initial GET to establish session and discover form action
  const initRes = await fetch(baseUrl, { headers: COMMON_HEADERS, redirect: 'follow', cache: 'no-store' });
  if (!initRes.ok) return [];
  const initHtml = await initRes.text();
  const $init = cheerio.load(initHtml);
  let action = 'fetch_data.php';
  const form = $init('form').first();
  if (form && form.attr('action')) action = form.attr('action') as string;
  const postUrl = joinUrl(baseUrl, action);

  // Submit form
  const formData = new URLSearchParams();
  formData.set('dated', date);
  formData.set('session', session);
  formData.set('submit', 'Submit');

  const postRes = await fetch(postUrl, {
    method: 'POST',
    headers: {
      ...COMMON_HEADERS,
      Referer: baseUrl,
      Origin: baseUrl.slice(0, baseUrl.lastIndexOf('/')),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData.toString(),
    redirect: 'follow',
    cache: 'no-store',
  });

  if (!postRes.ok) return [];
  const html = await postRes.text();
  if (!html) return [];
  const lower = html.toLowerCase();
  if (lower.includes('no records found') || lower.includes('no data') || lower.includes('no results')) return [];

  const $ = cheerio.load(html);
  const contentDivs = $('div.content-and-table');
  const ctx = { date, session, venue } as const;
  let all: SeatRecord[] = [];
  if (contentDivs && contentDivs.length > 0) {
    contentDivs.each((_i, el) => {
      const div = $(el);
      all = all.concat(extractFromMaintable($, div, ctx));
    });
  } else {
    all = extractFallback($, $.root(), ctx);
  }
  return all;
}

export async function searchSeatByRollAndDate(params: {
  date: string; // DD/MM/YYYY
  rollNumber: string; // registration substring to match
}): Promise<SeatRecord[]> {
  const { date, rollNumber } = params;
  const sessions: SessionCode[] = ['FN', 'AN'];
  const venues: VenueCode[] = ['main', 'tp', 'tp2', 'bio', 'ub'];

  const jobs: Promise<SeatRecord[]>[] = [];
  for (const s of sessions) {
    for (const v of venues) {
      jobs.push(fetchVenueRecords({ date, session: s, venue: v }));
    }
  }
  const results = await Promise.allSettled(jobs);
  const flat: SeatRecord[] = results
    .filter((r): r is PromiseFulfilledResult<SeatRecord[]> => r.status === 'fulfilled')
    .flatMap((r) => r.value);

  if (!rollNumber) return flat;
  const q = rollNumber.toLowerCase();
  return flat.filter((r) => r.registration_number.toLowerCase().includes(q));
}


