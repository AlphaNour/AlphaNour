// 2027: a numbered index of your own lines, one of them each day, over a lane of the year.
// The request: a sleek, cutting-edge widget focused on 2027, clean with no data of mine in it,
// so any user types their affirmations one by one and gets them back a day at a time, numbered.
// Change: black and sleek, 2027 at the top, a switch button to step through them, no colour at all.
// widget.json: "updates": [{"kind": "clock", "origin": "inferred", "every": 1440}]
// look: {"level":3,"style":"Year lane","move":"lane","archetype":"headline"}
const M = Modifier, P = ColorProvider, { Normal, Medium, SemiBold, Bold } = FontWeight;
const K = { ground: P("#0B0B0D", "#070709"), ink: P("#FAFAFB", "#F4F4F6"), soft: P("#A8A8AF", "#9C9CA4"), muted: P("#86868F", "#7C7C85"), box: P("#1E1E23", "#1A1A1F"), line: P("#4A4A52", "#3E3E46"), accent: P("#FAFAFB", "#F4F4F6"), onAccent: P("#0B0B0D", "#070709"), track: P("#2A2A2F", "#232327") };

// from start.js, as they are
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const well = (K, m, ...kids) => Column(m.background(K.box, RoundedCornerShape(16)).padding({ horizontal: 14, vertical: 12 }), ...kids);
const tile = (K, icon) => Box(M.size(36).background(K.box, RoundedCornerShape(12)), { contentAlignment: Alignment.Center }, Icon(icon, M.size(20), { tint: K.ink }));
const disc = (icon, says, onClick, fill, ink, m = M, size = 40, enabled = true) => FilledIconButton(m.size(size), { onClick, enabled, colors: IconButtonDefaults.filledIconButtonColors({ containerColor: fill, contentColor: ink }) }, Icon(icon, M.size(20), { bold: true, contentDescription: says }));
const lane = (K, share, head, says) => Box(M.fillMaxWidth().height(36).semantics({ contentDescription: says }), { contentAlignment: Alignment.CenterStart }, Box(M.fillMaxWidth().height(12).background(K.track, CircleShape)), Row(M.fillMaxWidth(), { verticalAlignment: Alignment.CenterVertically }, Box(M.weight(Math.max(0.001, share || 0)).height(12).background(K.accent, RoundedCornerShape({ topStart: 6, bottomStart: 6 }))), Box(M.size(36).background(K.accent, CircleShape), { contentAlignment: Alignment.Center }, head), Spacer(M.weight(Math.max(0.001, 1 - (share || 0))))));
// DATES AND COUNTS, as they are
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const YEAR = 2027;
const SEED = [
  "I do the hard part first, while the day is still mine.",
  "I keep my word to myself before I keep it to anyone else.",
  "I am allowed to begin badly.",
  "I finish one thing completely before I touch the next.",
  "I am not behind. I am early in something long.",
];
const HEAD = 40, ENDS = 18, LANE = 36, THIN = 12;   // the regions, so every size adds up before it is drawn
const pad = (n, w) => String(n).padStart(w, "0");
const wide = (t, size) => String(t).length * 0.6 * size;   // room a short label needs, counting every letter as a capital
const isFull = s => s.lines.length >= 100 || unescape(encodeURIComponent(JSON.stringify(s))).length > 60000;   // UTF-8

widget = {
  initialState: { lines: SEED.map((t, i) => ({ id: i + 1, t })), next: SEED.length + 1, skip: 0 },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },   // the next line at midnight; no code runs by itself until then
  actions: {
    add(ctx, a) {
      const t = String(a?.text ?? "").replace(/\s+/g, " ").trim();
      if (!t) throw new Error("Write a line first");
      if (isFull(ctx.state)) throw new Error("The index is full");
      ctx.state.lines = [...ctx.state.lines, { id: ctx.state.next, t }];
      ctx.state.next = ctx.state.next + 1;
    },
    step(ctx) { const n = ctx.state.lines.length; ctx.state.skip = n ? ((ctx.state.skip ?? 0) + 1) % n : 0; },   // one tap, the next line
  },
  leftOut: { small: ["step"], tall: ["step"] },   // in their narrowest cells only the add disc fits beside the year
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = edge(ctx), inner = W - 2 * E;
    const today = dayOf(ctx.now, ctx.timeZone);
    const first = dayAt(YEAR, 1, 1), total = dayAt(YEAR, 12, 31) - first + 1;
    const dn = today - first + 1, before = dn < 1, after = dn > total;
    const shareY = before ? 0 : after ? 1 : dn / total;
    const ls = ctx.state.lines, n = ls.length;
    const i = n ? (((today + (ctx.state.skip ?? 0)) % n) + n) % n : -1;
    const text = n ? ls[i].t : "No lines yet", full = isFull(ctx.state);
    const tight = W < 170, thin = W < 150 || H < 200, low = f === "wide" && H < 160, CELL = tight || f === "wide" ? 32 : 40;
    const fitN = room => Math.max(1, Math.floor((room + 6) / (CELL + 6)));
    const gridRows = (roomW, roomH) => Math.max(1, Math.min(Math.ceil(n / fitN(roomW)), fitN(roomH)));   // whole rows only, so no key is cut in half

    // THE HEAD. The year, then the switch to the next line, then the disc that opens the sheet to type one.
    const ts = inner >= 200 ? 20 : 17;
    const add = disc("add", full ? "The index is full" : "Add a line", action("add"), K.accent, K.onAccent, M, HEAD, !full);
    const step = Box(M.size(HEAD).border(1, K.line, CircleShape).clickable(action("step"), { enabled: n > 1 }).semantics({ contentDescription: "Show the next line" }), { contentAlignment: Alignment.Center },
      Icon("caretRight", M.size(20), { tint: n > 1 ? K.ink : K.muted }));
    const canStep = inner >= wide(YEAR, ts) + 8 + HEAD + 8 + HEAD;
    const head = Row(M.fillMaxWidth().height(HEAD), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(8) },
      say(YEAR, ts, SemiBold, K.ink, M.weight(1), { fontFeatureSettings: "tnum" }), canStep ? step : null, add);

    // THE LANE. The year edge to edge, today's share of it lit, a quote mark riding at today.
    const says = before ? YEAR + " has not started" : after ? YEAR + " is over" : "Day " + dn + " of " + total + " of " + YEAR;
    const dayForms = before ? ["Begins in " + count(1 - dn, "day"), "Not started", "Soon"] : after ? ["Year complete", "Complete", "Over"] : ["Day " + pad(dn, 3) + " of " + total, "Day " + pad(dn, 3), pad(dn, 3) + "/" + total];
    const lineForms = n ? ["Line " + pad(i + 1, 2) + " of " + pad(n, 2), "Line " + pad(i + 1, 2), pad(i + 1, 2) + "/" + pad(n, 2)] : ["No lines yet", "No lines", "Empty"];
    const shown = dayForms.find(t => wide(t, 13) <= (inner - 16) / 2) ?? dayForms[2];
    const mark = lineForms.find(t => wide(t, 13) <= inner - 16 - wide(shown, 13)) ?? lineForms[2];
    const ends = Row(M.fillMaxWidth().height(ENDS), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.SpaceBetween },
      say(shown, 13, Normal, K.muted), say(mark, 13, Normal, K.soft));
    const bar = Box(M.fillMaxWidth().height(THIN).clip(CircleShape).background(K.track).semantics({ contentDescription: says }), { contentAlignment: Alignment.CenterStart },
      Box(M.fillMaxWidth(Math.max(0.05, shareY)).height(THIN).background(K.accent, CircleShape)));
    const showEnds = H >= 260 && wide(shown, 13) + wide(mark, 13) + 16 <= inner;
    const shape = thin ? bar : [lane(K, shareY, Icon("quote", M.size(20), { tint: K.onAccent }), says), showEnds ? [Spacer(M.height(6)), ends] : null];
    const shapeH = thin ? THIN : LANE + (showEnds ? 6 + ENDS : 0);

    // THE LINE OF THE DAY. autoSize keeps it whole, whatever was typed and whatever the cell.
    const cap = f === "small" ? 5 : f === "wide" ? 7 : f === "tall" ? 10 : 12;   // so the picture stays inside its count of text lines
    const line = (room, high, most) => { const least = thin ? 11 : 13; return say(text, most, Bold, K.ink, M.fillMaxWidth(), { maxLines: Math.max(1, Math.min(cap, Math.floor(high / Math.round(least * 1.32)))), autoSize: TextAutoSize.StepBased({ minFontSize: least, maxFontSize: most }) }); };

    // THE INDEX, as numbered keys: every line the person has, today's lit.
    const keys = m => n
      ? LazyVerticalGrid(m, { columns: GridCells.Adaptive(CELL), horizontalArrangement: Arrangement.spacedBy(6), verticalArrangement: Arrangement.spacedBy(6) },
        itemsIndexed(ls, { key: (idx, o) => o.id }, (idx, o) => Box(M.height(CELL).background(idx === i ? K.accent : K.box, RoundedCornerShape(10)).semantics({ contentDescription: "Line " + pad(idx + 1, 2) + (idx === i ? ", showing" : "") }), { contentAlignment: Alignment.Center },
          say(pad(idx + 1, 2), 13, idx === i ? SemiBold : Medium, idx === i ? K.onAccent : K.soft, M, { fontFeatureSettings: "tnum" }))))
      : well(K, m, { verticalArrangement: Arrangement.Center, horizontalAlignment: Alignment.CenterHorizontally },
        tile(K, "quote"), Spacer(M.height(10)), say("Your index is empty", 15, Normal, K.soft, M.fillMaxWidth(), { maxLines: 2, textAlign: TextAlign.Center }));

    const root = (...parts) => Surface({ color: K.ground, contentColor: K.ink }, Column(M.fillMaxSize().padding(E), parts));

    // Wide and on its side: one row, the line and the controls. No room for the lane here.
    if (low) {
      const lh = Math.max(24, H - 16 - 21);   // a bounded box, so the line can never grow past the edge
      return Surface({ color: K.ground, contentColor: K.ink }, Row(M.fillMaxSize().padding({ horizontal: E, vertical: 8 }), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(12) },
        Column(M.weight(1), { verticalArrangement: Arrangement.Center }, say(YEAR, 13, SemiBold, K.ink), Spacer(M.height(4)),
          Box(M.fillMaxWidth().height(lh), { contentAlignment: Alignment.CenterStart }, line(inner - 100, lh, 20))), step, add));
    }

    // Wide: the line at the start, the index beside it, the lane under both.
    if (f === "wide") {
      const kw = Math.max(CELL, Math.min(140, Math.round(inner * 0.34))), body = H - 2 * E - HEAD - shapeH - 16;
      const gh = gridRows(kw, body) * (CELL + 6) - 6;
      return root(head, Spacer(M.height(8)),
        Row(M.fillMaxWidth().weight(1), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(14) },
          Box(M.weight(1).fillMaxHeight(), { contentAlignment: Alignment.CenterStart }, line(inner - kw - 14, body, 34)),
          keys(M.width(kw).height(gh))),
        Spacer(M.height(8)), shape);
    }

    // Large: the line, the lane, then the whole index filling the room that is left.
    if (f === "large") {
      const fixed = HEAD + 8 + 14 + shapeH + 14, gh = gridRows(inner, H - 2 * E - fixed - 56) * (CELL + 6) - 6;
      const lineH = Math.max(56, H - 2 * E - fixed - gh);
      return root(head, Spacer(M.height(8)), Box(M.fillMaxWidth().height(lineH), { contentAlignment: Alignment.CenterStart }, line(inner, lineH, lineH >= 240 ? 48 : 34)),
        Spacer(M.height(14)), shape, Spacer(M.height(14)), keys(M.fillMaxWidth().height(gh)));
    }

    // Small and tall: the line holds the open middle, the lane sits at the foot.
    // A tall cell also gets two rows of the index under the line.
    const kh = f === "tall" && H >= 360 ? 2 * CELL + 6 : 0;
    return root(head, Spacer(M.height(8)),
      Box(M.fillMaxWidth().weight(1), { contentAlignment: Alignment.CenterStart }, line(inner, H - 2 * E - HEAD - shapeH - (kh ? kh + 22 : 16), f === "small" ? 28 : 34)),
      kh ? [Spacer(M.height(12)), keys(M.fillMaxWidth().height(kh))] : null,
      Spacer(M.height(kh ? 10 : 8)), shape);
  },
};
