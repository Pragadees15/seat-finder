import * as cheerio from 'cheerio';
import type { AnyNode } from 'domhandler';

export type VenueCode = 'main' | 'tp' | 'bio' | 'ub' | 'tp2' | 'fshet';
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
  fshet: 'https://examcell.srmist.edu.in/fshet/seating/bench/get_datewise_report.php',
};

const VENUE_NAMES: Record<VenueCode, string> = {
  main: 'Main Campus',
  tp: 'Tech Park',
  bio: 'Biotech and Architecture',
  ub: 'University Building',
  tp2: 'Tech Park 2',
  fshet: 'FSHET',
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
  
  // If div itself is #datessesinfo, use it directly
  let ds = div.is('#datessesinfo') ? div : div.find('#datessesinfo').first();
  if (!ds || ds.length === 0) {
    // Try to get text from div itself
    ds = div;
  }
  
  // Get text from h4 or the div itself
  const h4 = ds.find('h4');
  const text = (h4.length > 0 ? h4.text() : ds.text()).trim();
  
  if (!text) return info;
  
  // Enhanced parsing with multiple patterns
  const findAfter = (label: string, length: number) => {
    const idx = text.toUpperCase().indexOf(label.toUpperCase());
    if (idx === -1) return undefined;
    const slice = text.slice(idx + length).trim();
    // Find the end - either space, newline, or end of string
    const endMatch = slice.match(/^([^\s\n]+)/);
    return endMatch ? endMatch[1] : slice.slice(0, 20).trim();
  };
  
  // Try multiple room number patterns
  const roomPatterns = [
    { label: 'ROOM NO:', length: 8 },
    { label: 'ROOM NO', length: 7 },
    { label: 'ROOM:', length: 5 },
    { label: 'ROOM', length: 4 },
  ];
  
  for (const pattern of roomPatterns) {
    const rn = findAfter(pattern.label, pattern.length);
    if (rn && rn !== 'Unknown') {
      info.room_number = rn;
      break;
    }
  }
  
  // Date patterns
  const datePatterns = [
    { label: 'DATE : ', length: 7 },
    { label: 'DATE:', length: 5 },
    { label: 'DATE', length: 4 },
  ];
  
  for (const pattern of datePatterns) {
    const dt = findAfter(pattern.label, pattern.length);
    if (dt && dt !== 'Unknown') {
      info.exam_date = dt;
      break;
    }
  }
  
  // Session patterns
  const sessionPatterns = [
    { label: 'SESSION : ', length: 10 },
    { label: 'SESSION:', length: 8 },
    { label: 'SESSION', length: 7 },
  ];
  
  for (const pattern of sessionPatterns) {
    const ss = findAfter(pattern.label, pattern.length);
    if (ss && ss !== 'Unknown') {
      info.exam_session = ss;
      break;
    }
  }
  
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
    const texts = cells.slice(0, 6).map((c) => $(c).text().trim().replace(/\s+/g, ' '));
    const [dept1, seat1, reg1, dept2, seat2, reg2] = texts;
    
    // Clean registration numbers - remove any extra whitespace
    const cleanReg1 = reg1 ? reg1.trim().replace(/\s+/g, '') : '';
    const cleanReg2 = reg2 ? reg2.trim().replace(/\s+/g, '') : '';
    
    if (dept1 && seat1 && cleanReg1) {
      records.push({
        date: ctx.date,
        session: ctx.session,
        room_number: room.room_number,
        exam_date: room.exam_date,
        exam_session: room.exam_session,
        department: dept1,
        seat_number: seat1,
        registration_number: cleanReg1,
        venue_code: ctx.venue,
        venue_name: VENUE_NAMES[ctx.venue],
        extracted_at: nowIso,
      });
    }
    if (dept2 && seat2 && cleanReg2) {
      records.push({
        date: ctx.date,
        session: ctx.session,
        room_number: room.room_number,
        exam_date: room.exam_date,
        exam_session: room.exam_session,
        department: dept2,
        seat_number: seat2,
        registration_number: cleanReg2,
        venue_code: ctx.venue,
        venue_name: VENUE_NAMES[ctx.venue],
        extracted_at: nowIso,
      });
    }
  }

  return records;
}

function extractFromRoomSections($: cheerio.CheerioAPI, root: cheerio.Cheerio<AnyNode>, ctx: { date: string; session: SessionCode; venue: VenueCode }): SeatRecord[] {
  const records: SeatRecord[] = [];
  const nowIso = new Date().toISOString();
  
  // Find all tables with id="maintable"
  const tables = root.find('table#maintable').toArray();
  
  for (const tableEl of tables) {
    const $table = $(tableEl);
    
    // Try to find the associated datessesinfo div
    // Strategy: Look backwards through siblings, then check parent and all its children
    let roomInfoDiv: cheerio.Cheerio<AnyNode> | null = null;
    
    // First, try looking backwards through siblings
    let current: cheerio.Cheerio<AnyNode> = $table.prev();
    for (let i = 0; i < 15 && current.length > 0; i++) {
      if (current.is('#datessesinfo')) {
        roomInfoDiv = current;
        break;
      }
      const ds = current.find('#datessesinfo').first();
      if (ds.length > 0) {
        roomInfoDiv = $(ds);
        break;
      }
      current = current.prev();
    }
    
    // If not found, search in parent and all its previous siblings
    if (!roomInfoDiv || roomInfoDiv.length === 0) {
      const parent = $table.parent();
      // Check parent's previous siblings
      let parentSibling = parent.prev();
      for (let i = 0; i < 10 && parentSibling.length > 0; i++) {
        const ds = parentSibling.find('#datessesinfo').first();
        if (ds.length > 0) {
          roomInfoDiv = $(ds);
          break;
        }
        if (parentSibling.is('#datessesinfo')) {
          roomInfoDiv = parentSibling;
          break;
        }
        parentSibling = parentSibling.prev();
      }
      
      // Also check within parent
      if (!roomInfoDiv || roomInfoDiv.length === 0) {
        const ds = parent.find('#datessesinfo').first();
        if (ds.length > 0) {
          roomInfoDiv = $(ds);
        }
      }
    }
    
    // Additional strategy: Find the h2#heading1 before this table, then find datessesinfo after it
    if (!roomInfoDiv || roomInfoDiv.length === 0) {
      let searchBack = $table.prev();
      let foundHeading = false;
      for (let i = 0; i < 30 && searchBack.length > 0; i++) {
        if (searchBack.is('h2#heading1') || searchBack.find('h2#heading1').length > 0) {
          foundHeading = true;
          // Now search forward from this heading to find datessesinfo
          let searchForward = searchBack.next();
          for (let j = 0; j < 10 && searchForward.length > 0; j++) {
            if (searchForward.is('#datessesinfo')) {
              roomInfoDiv = searchForward;
              break;
            }
            const ds = searchForward.find('#datessesinfo').first();
            if (ds.length > 0) {
              roomInfoDiv = $(ds);
              break;
            }
            searchForward = searchForward.next();
          }
          break;
        }
        searchBack = searchBack.prev();
      }
    }
    
    // Parse room info
    let room = { room_number: 'Unknown', exam_date: ctx.date, exam_session: ctx.session as SessionCode };
    if (roomInfoDiv && roomInfoDiv.length > 0) {
      const parsed = parseRoomInfoFromDiv($, roomInfoDiv);
      room = {
        room_number: parsed.room_number,
        exam_date: parsed.exam_date,
        exam_session: (parsed.exam_session === 'FN' || parsed.exam_session === 'AN' ? parsed.exam_session : ctx.session) as SessionCode,
      };
    }
    
    // Enhanced fallback: search in surrounding text more thoroughly
    if (room.room_number === 'Unknown') {
      // Get all text before this table
      let searchText = '';
      let searchElement: cheerio.Cheerio<AnyNode> = $table.prev();
      for (let i = 0; i < 20 && searchElement.length > 0; i++) {
        searchText = searchElement.text() + ' ' + searchText;
        searchElement = searchElement.prev();
      }
      searchText = ($table.parent().text() || '') + ' ' + searchText;
      searchText = searchText.toUpperCase();
      
      // Try multiple patterns
      const patterns = [
        /ROOM\s*NO\s*:?\s*([A-Z0-9-]+)/,
        /ROOM\s*:?\s*([A-Z0-9-]+)/,
        /ROOM\s*NO\.?\s*:?\s*([A-Z0-9-]+)/,
      ];
      
      for (const pattern of patterns) {
        const match = searchText.match(pattern);
        if (match && match[1]) {
          room.room_number = match[1].trim();
          break;
        }
      }
    }
    
    // Extract records from this table
    const tbody = $table.find('tbody');
    const rows = (tbody.length ? tbody.find('tr') : $table.find('tr')).toArray();
    
      for (let i = 1; i < rows.length; i++) {
        const row = $(rows[i]);
        const cells = row.find('td').toArray();
        if (cells.length < 6) continue;
        const texts = cells.slice(0, 6).map((c) => $(c).text().trim().replace(/\s+/g, ' '));
        const [dept1, seat1, reg1, dept2, seat2, reg2] = texts;
        
        // Clean registration numbers - remove any extra whitespace
        const cleanReg1 = reg1 ? reg1.trim().replace(/\s+/g, '') : '';
        const cleanReg2 = reg2 ? reg2.trim().replace(/\s+/g, '') : '';
        
        if (dept1 && seat1 && cleanReg1) {
          records.push({
            date: ctx.date,
            session: ctx.session,
            room_number: room.room_number,
            exam_date: room.exam_date,
            exam_session: room.exam_session,
            department: dept1,
            seat_number: seat1,
            registration_number: cleanReg1,
            venue_code: ctx.venue,
            venue_name: VENUE_NAMES[ctx.venue],
            extracted_at: nowIso,
          });
        }
        if (dept2 && seat2 && cleanReg2) {
          records.push({
            date: ctx.date,
            session: ctx.session,
            room_number: room.room_number,
            exam_date: room.exam_date,
            exam_session: room.exam_session,
            department: dept2,
            seat_number: seat2,
            registration_number: cleanReg2,
            venue_code: ctx.venue,
            venue_name: VENUE_NAMES[ctx.venue],
            extracted_at: nowIso,
          });
        }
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
      const cells = row.find('td,th').toArray().map((c) => $(c).text().trim().replace(/\s+/g, ' '));
      if (cells.length >= 6) {
        const [d1, s1, r1, d2, s2, r2] = cells;
        const cleanR1 = r1 ? r1.trim().replace(/\s+/g, '') : '';
        const cleanR2 = r2 ? r2.trim().replace(/\s+/g, '') : '';
        if (d1 && s1 && cleanR1) {
          records.push({
            date: ctx.date,
            session: ctx.session,
            room_number,
            exam_date,
            exam_session,
            department: d1,
            seat_number: s1,
            registration_number: cleanR1,
            venue_code: ctx.venue,
            venue_name: VENUE_NAMES[ctx.venue],
            extracted_at: nowIso,
          });
        }
        if (d2 && s2 && cleanR2) {
          records.push({
            date: ctx.date,
            session: ctx.session,
            room_number,
            exam_date,
            exam_session,
            department: d2,
            seat_number: s2,
            registration_number: cleanR2,
            venue_code: ctx.venue,
            venue_name: VENUE_NAMES[ctx.venue],
            extracted_at: nowIso,
          });
        }
      } else if (cells.length >= 3) {
        const [dept, seat, reg] = cells;
        const cleanReg = reg ? reg.trim().replace(/\s+/g, '') : '';
        if (dept && seat && cleanReg) {
          records.push({
            date: ctx.date,
            session: ctx.session,
            room_number,
            exam_date,
            exam_session,
            department: dept,
            seat_number: seat,
            registration_number: cleanReg,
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
    // Standard structure with content-and-table divs
    contentDivs.each((_i, el) => {
      const div = $(el);
      all = all.concat(extractFromMaintable($, div, ctx));
    });
  } else {
    // Try to extract from room sections (h2 headings marking room sections)
    const roomSections = extractFromRoomSections($, $.root(), ctx);
    if (roomSections.length > 0) {
      all = roomSections;
    } else {
      // Fallback to generic table extraction
      all = extractFallback($, $.root(), ctx);
    }
  }
  return all;
}

export async function searchSeatByRollAndDate(params: {
  date: string; // DD/MM/YYYY
  rollNumber: string; // registration substring to match
}): Promise<SeatRecord[]> {
  const { date, rollNumber } = params;
  const sessions: SessionCode[] = ['FN', 'AN'];
  const venues: VenueCode[] = ['main', 'tp', 'tp2', 'bio', 'ub', 'fshet'];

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
  // Clean the search query - remove whitespace and convert to lowercase
  const q = rollNumber.trim().replace(/\s+/g, '').toLowerCase();
  return flat.filter((r) => r.registration_number.toLowerCase().includes(q));
}


