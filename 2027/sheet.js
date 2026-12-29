// Reads the votes for the map straight from the Europe Elects election calendar (Google Sheets).
// SHEET is the published, read-only CSV of the "Mastersheet" tab (File > Share > Publish to web).
const SHEET = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSSf9yMeW9d5iFhTsKq-OFbBC4rMTPc7em-9Yg1symor1RdPMSkCfLrAOZ11zBfBI3Gg-g7QuxWwkgd/pub?gid=0&single=true&output=csv';
const BACKUP = 'data/calendar-backup.csv', BACKUP_DATE = '28 December 2026'; // used only if the sheet can't be read
const YEAR = 2027, TBA = 'date to be announced';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const TYPES = {
  'national parliament (lower house)': 'National parliament (lower house)',
  'national parliament (upper house)': 'National parliament (upper house)',
  'national parliament (unicameral)': 'National parliament',
  'head of state/presidential': 'President',
  'regional parliament (unicameral)': 'Regional parliament',
  'regional government': 'Regional government',
  'head of region/presidential': 'Head of region',
  'single vote regional parliament and president': 'Regional parliament and president',
  'dependent territory parliament (unicameral)': 'Parliament',
  'local (nationwide)': 'Local elections',
  'local (not nationwide but including the capital)': 'Local elections'
};
// Votes that can't be held yet. The country gets its own pattern and this note until a national vote is marked Confirmed in the sheet.
const CONDITIONAL = { Ukraine: 'Overdue. Elections cannot be held under martial law, in force because of Russia’s invasion.' };
const tidy = s => (s || '').replace(/\s+/g, ' ').trim();

function parseDay(s) {
  let m;
  if ((m = s.match(/^(\d{1,2}) ([A-Za-z]+) (\d{4})$/))) { const i = MONTHS.findIndex(x => x.slice(0, 3).toLowerCase() === m[2].slice(0, 3).toLowerCase()); return i < 0 ? null : { y: +m[3], m: i, d: +m[1] }; }
  if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})/))) return { y: +m[1], m: m[2] - 1, d: +m[3] };
  if ((m = s.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/))) return { y: +m[3], m: m[2] - 1, d: +m[1] }; // day first
  return null;
}

function typeOf(r) {
  const by = r.type.endsWith(' by-election'), base = r.type.replace(/ by-election$/, '');
  let t = TYPES[base] || base[0].toUpperCase() + base.slice(1);
  if (by) t = 'By-election, ' + t[0].toLowerCase() + t.slice(1);
  if (r.country === 'San Marino' && t === 'President') t = 'Heads of state';
  if (r.country === 'Svalbard' && t === 'Parliament') t = 'Longyearbyen community council';
  if (r.mode === 'indirect') t = t.endsWith(')') ? t.slice(0, -1) + ', indirect)' : t + ' (indirect)';
  return t;
}

// Turns the sheet's text into a list of votes: { country, where: [..], type, kind, direct, by, date, sort }.
// Rows whose status isn't "Confirmed" never carry their expected date any further than this function.
function readCalendar(text) {
  const [head, ...body] = d3.csvParseRows(text.replace(/^\uFEFF/, '')), names = (head || []).map(h => tidy(h).toLowerCase());
  const at = n => names.findIndex(h => h.includes(n));
  const C = { country: at('country'), where: at('specification'), type: at('type'), mode: at('mode'), seq: at('sequence'), date: at('date)') < 0 ? at('date') : at('date)'), status: at('status') };
  if (Object.values(C).some(i => i < 0)) throw new Error('The sheet is missing a column: ' + Object.keys(C).filter(k => C[k] < 0));
  const rows = body.map(b => Object.fromEntries(Object.entries(C).map(([k, i]) => [k, tidy(b[i])])))
    .map(r => ({ ...r, type: r.type, seq: r.seq.toLowerCase(), mode: r.mode.toLowerCase(), day: parseDay(r.date), ok: r.status.toLowerCase() === 'confirmed' }))
    .filter(r => r.country && r.type && r.day && r.day.y === YEAR && !/referendum/i.test(r.type)) // referendums are not shown;
  const votes = new Map();
  for (const r of rows) {
    const second = /second round|third round|fourth round/.test(r.seq);
    if (second && !r.ok) continue;                 // run-offs only once confirmed
    if (r.seq.includes('second day')) continue;    // folded into the first day below
    let date = TBA, sort = 9999;
    if (r.ok) {
      date = `${r.day.d} ${MONTHS[r.day.m]}`; sort = r.day.m * 100 + r.day.d;
      const next = r.seq.includes('first day') && rows.find(q => q.ok && q.seq === r.seq.replace('first day', 'second day') && ['country', 'where', 'type'].every(k => q[k] === r[k]) && (q.day.m - r.day.m) * 31 + q.day.d - r.day.d > 0 && (q.day.m - r.day.m) * 31 + q.day.d - r.day.d < 5);
      if (next) date = next.day.m === r.day.m ? `${r.day.d}–${next.day.d} ${MONTHS[r.day.m]}` : `${date} – ${next.day.d} ${MONTHS[next.day.m]}`;
    }
    const type = typeOf(r) + (second ? ', run-off' : ''), key = [r.country, type, date].join('|');
    const kind = /^local/.test(r.type) ? 'local' : /region/.test(r.type) ? 'regional' : /^dependent/.test(r.type) ? 'territory' : /^(national|head of state)/.test(r.type) ? 'national' : 'other';
    if (!votes.has(key)) votes.set(key, { country: r.country, where: [], type, kind, direct: r.mode !== 'indirect', by: / by-election$/.test(r.type), date, sort });
    const w = r.where.replace(/^\((.*)\)$/, '$1').replace('Westfalia', 'Westphalia'), v = votes.get(key);
    if (w && !v.where.includes(w)) v.where.push(w);
  }
  const list = [...votes.values()].sort((a, b) => a.sort - b.sort || a.country.localeCompare(b.country, 'en') || a.type.localeCompare(b.type, 'en'));
  if (list.length < 20) throw new Error(`Only ${list.length} votes found for ${YEAR}`);
  return list;
}

// Live sheet first; the copy in this repository if the sheet is unreachable, unpublished or unreadable.
async function loadVotes() {
  try {
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 10000);
    const r = await fetch(SHEET, { credentials: 'omit', signal: stop.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const text = await r.text(); clearTimeout(timer);
    return { votes: readCalendar(text), live: true };
  } catch (e) {
    console.warn('Election calendar not readable, using the stored copy:', e.message);
    return { votes: readCalendar(await d3.text(BACKUP)), live: false };
  }
}

// Region names in the sheet vary ("Penza", "Penza Oblast"); this makes them comparable with the shapes.
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, ' ').trim();
const ALIASES = { 'tentino alto adige': 'trentino alto adige', shaffhouse: 'schaffhouse', gagauzia: 'autonomous territorial unit of gagauzia', vojvodina: 'autonomous province of vojvodina', 'north ossetia': 'north ossetia alania' };
function regionFinder(regions) {
  const full = new Map(regions.map(r => [r.country + '|' + plain(r.region), r]));
  return (country, name) => {
    const n = plain(name), short = n.replace(/ republic of .*$/, '').replace(/ yugra$/, '').replace(/ region$/, ' oblast');
    for (const k of [n, ALIASES[n], short, short + ' oblast', short + ' krai', short.replace(/^republic of /, '')]) { const hit = k && full.get(country + '|' + k); if (hit) return hit; }
  };
}
