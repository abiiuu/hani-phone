/* ♡ Hani Phone ♡  by @Hani - Nettie
 * El celular de tu char: mensajes, fotos, notas, música, búsquedas y llamadas que salen de su historia.
 *
 * 1. Textos   2. Ajustes y datos del chat   3. Lo que se le pide a la IA   4. Leer la respuesta
 * 5. Llenar y contestar   6. Memoria de la historia   7. Celular   8. Pantallas   9. Panel e inicio
 */
const BASE = new URL('.', import.meta.url).href;
const KEY = 'haniPhone';
const ctx = () => SillyTavern.getContext();

/* ── 1. Textos ─────────────────────────────────────────── */
const ES = /^es\b/i.test(localStorage.getItem('language') || '') || /^es\b/i.test(navigator.language || '');
const T = ES ? {
    of: n => `Celular de ${n}`, open: 'Abrir celular', back: 'Regresar', home: 'Inicio', close: 'Cerrar',
    sms: 'Mensajes', foto: 'Fotos', nota: 'Notas', musica: 'Música', buscar: 'Búsquedas', tel: 'Llamadas', ajustes: 'Ajustes', nuevo: 'Actualizar',
    first: n => `Aún no hay nada en el celular de ${n}.`, firstTip: 'Se llena con lo que va pasando en su historia. Gasta tokens, más o menos como una respuesta del chat.', on: 'Encender',
    loading: 'Buscando señal…', cancel: 'Cancelar', empty: 'Aquí no hay nada todavía.',
    you: n => `${n} y tú`, saved: n => `Te tiene como “${n}”`, write: 'Escribe un mensaje', send: 'Enviar', again: 'Otra respuesta', ask: 'Que conteste', now: 'Tu última: ',
    find: 'Buscarla en YouTube', q: 'Historial', miss: 'Perdida', in: 'Entrante', out: 'Saliente',
    look: 'Color', wall: 'Fondo', colors: { rosa: 'Rosa', blanco: 'Blanco', lila: 'Lila' }, walls: { garabatos: 'Garabatos', agenda: 'Agenda', cuadros: 'Cuadritos', foto: 'Su foto' },
    story: 'Con la historia', memo: 'Recordar los mensajes', memoTip: 'Lo que se escriban aquí también cuenta en el chat.', peek: 'Que te pueda descubrir', peekTip: n => `${n} puede darse cuenta de que le revisaste el celular.`,
    auto: 'Actualizar solo', never: 'Nunca', every: n => `Cada ${n} mensajes`, wipe: 'Borrar este celular', sure: 'Toca otra vez para borrar',
    noChat: 'Abre un chat primero para ver el celular de tu char.', noApi: 'Conecta tu API primero.', busy: 'Espera a que termine la respuesta del chat.', bad: 'La IA no mandó nada que se pudiera leer. Intenta otra vez.',
    fail: m => `No se pudo: ${m}`, moved: 'Cambiaste de chat, así que no se guardó.', done: n => `El celular de ${n} tiene cosas nuevas`,
    enabled: 'Activar', read: 'Mensajes del chat que lee', max: 'Largo máximo (tokens)', maxTip: 'Si el celular sale incompleto, súbelo. Los modelos que piensan necesitan más.', btnTip: 'También está en el menú de la varita, junto al cuadro de escribir.', btn: 'Botón en la barra de escribir',
} : {
    of: n => `${n}'s phone`, open: 'Open phone', back: 'Back', home: 'Home', close: 'Close',
    sms: 'Messages', foto: 'Photos', nota: 'Notes', musica: 'Music', buscar: 'Searches', tel: 'Calls', ajustes: 'Settings', nuevo: 'Refresh',
    first: n => `${n}'s phone is still empty.`, firstTip: 'It fills up with what happens in your story. It uses tokens, about as many as a chat reply.', on: 'Turn on',
    loading: 'Looking for signal…', cancel: 'Cancel', empty: 'Nothing here yet.',
    you: n => `${n} and you`, saved: n => `You are saved as “${n}”`, write: 'Write a message', send: 'Send', again: 'Another reply', ask: 'Get a reply', now: 'You: ',
    find: 'Find it on YouTube', q: 'History', miss: 'Missed', in: 'Incoming', out: 'Outgoing',
    look: 'Color', wall: 'Wallpaper', colors: { rosa: 'Pink', blanco: 'White', lila: 'Lilac' }, walls: { garabatos: 'Doodles', agenda: 'Planner', cuadros: 'Gingham', foto: 'Their photo' },
    story: 'In the story', memo: 'Remember the texts', memoTip: 'What you text here also counts in the chat.', peek: 'You can get caught', peekTip: n => `${n} may notice you went through the phone.`,
    auto: 'Refresh by itself', never: 'Never', every: n => `Every ${n} messages`, wipe: 'Erase this phone', sure: 'Tap again to erase',
    noChat: 'Open a chat first to see the phone.', noApi: 'Connect your API first.', busy: 'Wait for the chat reply to finish.', bad: 'The AI sent nothing readable. Try again.',
    fail: m => `It did not work: ${m}`, moved: 'You switched chats, so nothing was saved.', done: n => `There is something new on ${n}'s phone`,
    enabled: 'Enabled', read: 'Chat messages it reads', max: 'Maximum length (tokens)', maxTip: 'Raise it if the phone comes out incomplete. Thinking models need more.', btnTip: 'It is also in the wand menu, next to the message box.', btn: 'Button next to the message box',
};

/* ── 2. Ajustes y datos del chat ───────────────────────── */
const DEF = { on: true, btn: false, color: 'rosa', wall: 'garabatos', memo: true, peek: false, auto: 0, read: 14, max: 6000 };
const CAP = { you: 80, line: 50, sms: 12, notes: 14, songs: 20, search: 30, photos: 18, calls: 24 };
let S;
const save = () => ctx().saveSettingsDebounced();
/** Avisos: dentro del celular si está abierto; si no, los de SillyTavern. */
let hush;
function say(m, k = 'info') {
    if (!isOpen()) return void window.toastr?.[k]?.(m, 'Hani Phone', k === 'info' ? { onclick: open } : {});
    velo.querySelector('.recado')?.remove(); clearTimeout(hush);
    const r = el('div', 'recado', m); r.setAttribute('role', 'status'); velo.querySelector('.tapa').append(r);
    hush = setTimeout(() => r.remove(), 6000); r.onclick = () => r.remove();
}

/** Chars de este chat: uno, o todos los del grupo. */
function people() {
    const c = ctx();
    if (c.groupId) return (c.groups.find(g => g.id == c.groupId)?.members || []).map(a => c.characters.find(x => x.avatar === a)).filter(Boolean);
    const one = c.characters?.[c.characterId];
    return one ? [one] : [];
}
/** Lo guardado en este chat: { who, phones: { avatar: celular } } */
function store() {
    const m = ctx().chatMetadata;
    const s = m[KEY] ??= {}; s.phones ??= {};
    return s;
}
function owner() {
    const p = people(), s = p.length ? store() : null;
    if (!s) return null;
    const last = [...ctx().chat].reverse().find(m => !m.is_user && p.some(x => x.avatar === m.original_avatar || x.name === m.name));
    return p.find(x => x.avatar === s.who) || p.find(x => last && (x.avatar === last.original_avatar || x.name === last.name)) || p[0];
}
const blank = () => ({ clock: '', battery: 0, me: '', you: [], unread: 0, sms: [], notes: [], songs: [], search: [], photos: [], calls: [], peek: [], at: 0 });
const phone = o => Object.assign(blank(), store().phones[o.avatar]);
function keep(o, p) { store().phones[o.avatar] = p; ctx().saveMetadataDebounced(); remember(); badge(); }
const news = p => p.unread + p.sms.reduce((n, t) => n + (t.unread || 0), 0);

/* ── 3. Lo que se le pide a la IA ──────────────────────── */
const cut = (s, n) => { s = String(s || '').trim(); return s.length > n ? s.slice(0, n) + '…' : s; };
const plain = s => String(s || '').replace(/<(think|thinking)>[\s\S]*?<\/\1>/gi, '').replace(/```[\s\S]*?```/g, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^<>]*>/g, '').replace(/\n{3,}/g, '\n\n').trim();

function background(o) {
    const c = ctx(), id = c.characters.indexOf(o), d = o.data || o;
    const f = c.getCharacterCardFields?.({ chid: id }) || {};
    const card = f.description || c.substituteParams(d.description || ''), mood = f.personality || d.personality, scene = f.scenario || d.scenario;
    const story = c.chat.filter(m => !m.is_system && m.mes).slice(-S.read).map(m => `${m.name}: ${cut(plain(m.mes), 2500)}`).join('\n\n');
    return [
        `# WHO OWNS THE PHONE: ${o.name}`, cut(plain(card), 7000), mood && `Personality: ${cut(plain(mood), 1500)}`, scene && `Scenario: ${cut(plain(scene), 1500)}`,
        `# ${c.name1} (the user's character, never write for them)`, cut(plain(f.persona), 2000),
        `# THE STORY SO FAR (latest part)`, story || '(it has not started yet)',
    ].filter(Boolean).join('\n\n');
}
const texts = (p, n, me, other) => p.slice(-n).map(m => `${m.o ? me : other}${m.h ? ` (${m.h})` : ''}: ${m.t}`).join('\n');

const RULES = (n, u) => `You write what is inside a fictional character's phone for an interactive story.
- Write in the same language as the story, and in ${n}'s own texting voice: typos, slang, emoji or perfect punctuation only if that is how ${n} would type.
- If the story happens in a world without phones, keep this format anyway and let the contents fit that world.
- Be specific to these people and to what just happened. Small, everyday, slightly private details beat dramatic statements. No clichés, no summaries of the plot.
- Do not decide anything ${u} says, does, feels or thinks.
- Output only the requested lines, exactly in the format given. No comments, no markdown.`;

const FORMAT = (n, u) => `#CLOCK 23:41
#BATTERY 38
#YOU the name ${n} saved ${u} under
OUT 23:40 | a text ${n} sends to ${u}
#CHAT contact name
IN 18:02 | a text from that contact
OUT 18:05 | what ${n} answered
#NOTE title | when
text of the note, one or more lines
#SONG title | artist | why ${n} keeps playing it, a few words
#SEARCH 02:13 | what ${n} typed in the search bar
#PHOTO kind | when | what the photo shows
#CALL kind | name | when | length
#END`;

function fillPrompt(o, p) {
    const u = ctx().name1, n = o.name, old = p.at > 0;
    const amount = old
        ? `The phone already has things on it (below). Continue it: only what is NEW since then, never repeat what is there. 1 or 2 #CHAT blocks with 2 to 4 new texts each (reuse a contact's exact name to continue that chat), and at most 1 note, 2 songs, 3 searches, 2 photos and 2 calls. In #YOU, 1 or 2 new texts only if ${n} would write to ${u} now.`
        : `Fill the whole phone: 3 #CHAT blocks with different contacts (4 to 7 texts each), 1 to 3 texts in #YOU, 3 notes, 5 real songs that exist, 6 searches, 5 photos and 4 calls.`;
    const have = old && [`# ALREADY ON THE PHONE (clock ${p.clock || '?'})`, p.me && `${u} is saved as: ${p.me}`,
        p.you.length && `Chat with ${u}:\n${texts(p.you, 10, n, u)}`, ...p.sms.slice(0, 6).map(t => `Chat with ${t.n}:\n${texts(t.m, 5, n, t.n)}`),
        p.notes.length && `Notes: ${p.notes.slice(0, 6).map(x => x.t).join('; ')}`, p.songs.length && `Songs: ${p.songs.slice(0, 10).map(x => x.t).join('; ')}`,
        p.search.length && `Searches: ${p.search.slice(0, 8).map(x => x.q).join('; ')}`, p.photos.length && `Photos: ${p.photos.slice(0, 5).map(x => x.c).join('; ')}`].filter(Boolean).join('\n\n');
    return [
        { role: 'system', content: RULES(n, u) },
        { role: 'user', content: [background(o), have, `# TASK\n${amount}\nTexts go from oldest to newest; everything else from newest to oldest. #CHAT is never with ${u}. Times fit the story's clock.
PHOTO kind is one word: selfie (${n}), you (${u}), food, place, sky, animal or thing. CALL kind is one word: in, out or missed.
Keep the # words and IN / OUT in English, everything else in the story's language.\n\n# FORMAT\n${FORMAT(n, u)}`].filter(Boolean).join('\n\n') },
    ];
}
function replyPrompt(o, p) {
    const u = ctx().name1, n = o.name;
    return [
        { role: 'system', content: RULES(n, u) },
        { role: 'user', content: `${background(o)}\n\n# TEXT MESSAGES BETWEEN ${n} AND ${u}\n${texts(p.you, 24, n, u)}\n\n# TASK\nWrite only the next texts ${n} sends back to ${u}: 1 to 3 short messages, the way people really text. One per line, in this format:\nOUT ${p.clock || '23:41'} | the text` },
    ];
}

/* ── 4. Leer la respuesta ──────────────────────────────── */
const KINDS = { selfie: 'selfie', you: 'you', food: 'comida', place: 'lugar', sky: 'cielo', animal: 'animal', thing: 'objeto' };
const cells = s => s.split('|').map(x => x.trim().replace(/^["“]|["”]$/g, ''));
const LINE = /^\W*(IN|OUT)\b\s*:?\s*(?:[([]?(\d{1,2}:\d{2}(?:\s*[ap]\.?\s?m\.?)?)[)\]]?)?\s*[|:–-]?\s*(.+)$/i;
function parse(raw) {
    const r = Object.assign(blank(), { ok: 0 });
    let at = null; /* bloque donde caen las líneas que siguen */
    for (let l of raw.replace(/<(think|thinking)>[\s\S]*?(<\/\1>|$)/gi, '').split('\n')) {
        l = l.trim().replace(/^```\w*$/, '').replace(/\*\*/g, '');
        const m = l.match(/^[^\w#]*#+\s*(CLOCK|BATTERY|YOU|CHAT|NOTE|SONG|SEARCH|PHOTO|CALL|END)\b\s*[:|]?\s*(.*)$/i);
        if (m) {
            const k = m[1].toUpperCase(), v = m[2].trim(), c = cells(v); at = null;
            if (k === 'CLOCK') r.clock = cut(v, 9);
            else if (k === 'BATTERY') r.battery = Math.max(1, Math.min(100, parseInt(v) || 50));
            else if (k === 'YOU') { r.me = cut(v, 40); at = r.you; }
            else if (k === 'CHAT' && v) { const t = { n: cut(v, 40), m: [] }; r.sms.push(t); at = t.m; }
            else if (k === 'NOTE') { const t = { t: cut(c[0], 80), h: cut(c[1], 30), b: '' }; r.notes.push(t); at = t; }
            else if (k === 'SONG' && c[0]) r.songs.push({ t: cut(c[0], 90), a: cut(c[1], 80), w: cut(c.slice(2).join(' '), 200) });
            else if (k === 'SEARCH' && v) { const q = c.slice(1).join(' ') || c[0]; r.search.push({ h: c[1] ? cut(c[0], 16) : '', q: cut(q, 200) }); }
            else if (k === 'PHOTO' && c[1]) r.photos.push({ k: KINDS[c[0].toLowerCase()] || 'objeto', h: c[2] ? cut(c[1], 24) : '', c: cut(c.slice(2).join(' ') || c[1], 400) });
            else if (k === 'CALL' && c[1]) r.calls.push({ k: /^miss/i.test(c[0]) ? 'miss' : /^out/i.test(c[0]) ? 'out' : 'in', n: cut(c[1], 40), h: cut(c[2], 24), d: cut(c[3], 20) });
            continue;
        }
        if (Array.isArray(at)) { const t = l.match(LINE); if (t) at.push({ o: /out/i.test(t[1]) ? 1 : 0, h: t[2] || '', t: cut(t[3], 900) }); }
        else if (at) at.b = (at.b + '\n' + l).replace(/^\n+/, '').slice(0, 1600);
    }
    r.you = r.you.filter(m => m.o); /* nunca se escribe por ti */
    r.sms = r.sms.filter(t => t.m.length);
    r.notes = r.notes.map(n => ({ ...n, b: n.b.trim() })).filter(n => n.t || n.b);
    r.ok = r.you.length + r.sms.length + r.notes.length + r.songs.length + r.search.length + r.photos.length + r.calls.length;
    return r;
}
const same = s => String(s || '').toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]+/gu, '');
/** Junta lo nuevo con lo que ya había, sin repetir. */
function merge(p, r) {
    const fresh = (list, had) => list.filter(m => !had.slice(-12).some(x => x.o === m.o && same(x.t) === same(m.t) && x.t === m.t));
    const top = (k, id) => { p[k] = [...r[k], ...p[k].filter(x => !r[k].some(y => same(y[id]) === same(x[id])))].slice(0, CAP[k]); };
    const mine = fresh(r.you, p.you);
    p.you = [...p.you, ...mine].slice(-CAP.you); p.unread += mine.length;
    for (const t of [...r.sms].reverse()) {
        const i = p.sms.findIndex(x => same(x.n) === same(t.n)), old = i < 0 ? { n: t.n, m: [], unread: 0 } : p.sms.splice(i, 1)[0], add = fresh(t.m, old.m);
        old.m = [...old.m, ...add].slice(-CAP.line); { let k = 0; while (k < add.length && !add.at(-1 - k).o) k++; old.unread = k + (k === add.length ? old.unread || 0 : 0); } /* si ya contestó, no queda nada sin leer */
        p.sms.unshift(old);
    }
    p.sms.length = Math.min(p.sms.length, CAP.sms);
    top('notes', 't'); top('songs', 't'); top('search', 'q'); top('photos', 'c');
    p.calls = [...r.calls, ...p.calls].slice(0, CAP.calls);
    p.clock = r.clock || p.clock; p.battery = r.battery || p.battery; p.me = r.me || p.me;
    return p;
}

/* ── 5. Llenar y contestar ─────────────────────────────── */
let job = null; /* { kind: 'fill' | 'reply', avatar } */
async function run(kind, o, prompt, limit, use) {
    const c = ctx(), chat = c.getCurrentChatId();
    if (job) return false;
    if (c.onlineStatus === 'no_connection') { say(T.noApi, 'warning'); return false; }
    if (c.isGenerating?.()) { say(T.busy, 'warning'); return false; }
    const me = job = { kind, avatar: o.avatar }; draw();
    try {
        const raw = await c.generateRaw({ prompt, responseLength: limit, trimNames: false });
        if (job !== me) return false; /* se canceló */
        if (ctx().getCurrentChatId() !== chat) { say(T.moved, 'warning'); return false; }
        return use(String(raw || ''));
    } catch (e) {
        if (job === me) { console.error('[Hani Phone]', e); say(/No message generated/i.test(e?.message) ? T.bad : T.fail(cut(e?.message || e?.error?.message || String(e), 160)), 'error'); }
        return false;
    } finally { if (job === me) job = null; draw(); }
}
function cancel() { if (!job) return; job = null; const c = ctx(); c.eventSource.emit(c.eventTypes.GENERATION_STOPPED); draw(); }

const fill = o => run('fill', o, fillPrompt(o, phone(o)), S.max, raw => {
    const r = parse(raw);
    if (!r.ok) { console.warn('[Hani Phone]', raw); say(T.bad, 'warning'); return false; }
    const p = merge(phone(o), r); p.at = ctx().chat.length || 1;
    if (isOpen() && view[0] === 'hilo') read(p, view[1]);
    keep(o, p); buzz();
    return true;
});
const answer = o => run('reply', o, replyPrompt(o, phone(o)), Math.min(S.max, 3000), raw => {
    const p = phone(o), got = [];
    for (const l of raw.replace(/<(think|thinking)>[\s\S]*?(<\/\1>|$)/gi, '').split('\n').map(x => x.trim()).filter(Boolean)) {
        const t = l.match(LINE);
        if (t) { if (/out/i.test(t[1])) got.push({ o: 1, h: t[2] || p.clock, t: cut(t[3], 900) }); }
        else if (!/^[#`]/.test(l)) got.push({ o: 1, h: p.clock, t: cut(l.replace(new RegExp('^' + o.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*(\\([^)]*\\))?:\\s*', 'i'), ''), 900) });
    }
    if (!got.length) { say(T.bad, 'warning'); return false; }
    p.you = [...p.you, ...got.slice(0, 5)].slice(-CAP.you); p.clock = got.at(-1).h || p.clock;
    if (!(isOpen() && view[0] === 'hilo' && view[1] === -1)) { p.unread += got.length; buzz(); }
    keep(o, p);
    return true;
});
function sendText(o, t) {
    const p = phone(o); p.you = [...p.you, { o: 0, h: p.clock, t: cut(t, 900) }].slice(-CAP.you); p.at ||= 1;
    keep(o, p); draw(); answer(o);
}
function again(o) {
    const p = phone(o); let i = p.you.length; while (i && p.you[i - 1].o) i--;
    if (!i) return;
    const old = p.you; p.you = old.slice(0, i); keep(o, p);
    answer(o).then(ok => { if (ok === false && ctx().chatMetadata[KEY]?.phones[o.avatar] === p) { p.you = old; keep(o, p); draw(); } });
}

/* ── 6. Memoria de la historia ─────────────────────────── */
function remember() {
    const c = ctx(), out = [];
    if (S.on && c.chatMetadata[KEY]) for (const o of people()) {
        const p = c.chatMetadata[KEY].phones?.[o.avatar]; if (!p) continue;
        if (S.memo && p.you?.some(m => !m.o)) out.push(`[Text messages between ${o.name} and ${c.name1}, already sent and read:\n${texts(p.you, 12, o.name, c.name1)}]`);
        if (S.peek && p.peek?.length) out.push(`[${c.name1} secretly went through ${o.name}'s phone and saw: ${p.peek.join('; ')}. ${o.name} does not know yet, but could notice when it makes sense.]`);
    }
    c.setExtensionPrompt('HANI_PHONE', out.join('\n\n'), 1, 4, false, 0);
}
const PEEK = { nota: ['notes', 't'], buscar: ['searches', 'q'], foto: ['photos', 'c'] };
function notice(k) {
    const o = owner(), p = o && phone(o), [n, id] = PEEK[k] || []; if (!S.peek || !n) return;
    const list = p[n === 'searches' ? 'search' : n]; if (list.length) saw(o, p, `the ${n} (${list.slice(0, 3).map(x => cut(x[id], 70)).join(' / ')})`);
}
function saw(o, p, what) { p.peek = [what, ...p.peek.filter(x => x !== what)].slice(0, 6); keep(o, p); }

/* ── 7. Celular ────────────────────────────────────────── */
const el = (t, c, ...kids) => { const e = document.createElement(t); if (c) e.className = c; e.append(...kids.filter(k => k != null && k !== false)); return e; };
const btn = (c, fn, ...kids) => { const b = el('button', c, ...kids); b.type = 'button'; b.onclick = fn; return b; };
const pic = (src, c, alt = '') => { const i = el('img', c); i.src = src; i.alt = alt; i.draggable = false; return i; };
const art = n => `${BASE}img/${n}.svg`;
const icon = n => pic(art('i-' + n));
/** Título de calcomanía: letras que alternan blanco y rosa. */
const bubble = (t, tag = 'h2') => { const b = el(tag, 'bub'); b.setAttribute('aria-label', t); [...t].forEach((c, i) => { const s = el('i', i % 2 ? 'r' : '', c); s.ariaHidden = 'true'; b.append(s); }); return b; };
const face = o => `/characters/${encodeURIComponent(o.avatar)}`;
const thumb = o => ctx().getThumbnailUrl('avatar', o.avatar);
const myFace = () => [...document.querySelectorAll('#chat .mes[is_user="true"] .avatar img')].at(-1)?.src;

let host, root, velo, body, view = ['inicio'], trail = [], full = 0, chosen = 0;
const isOpen = () => !!host?.isConnected;
const go = (...v) => { trail.push(view); view = v; notice(v[0]); draw(true); };
const back = () => { if (view[0] === 'inicio') return shut(); view = trail.pop() || ['inicio']; draw(true); };
const home = () => { trail = []; view = ['inicio']; draw(true); };

async function open() {
    if (isOpen()) return;
    if (!owner()) { say(T.noChat); return; }
    host = el('div'); host.id = 'hani_phone_host';
    host.style.cssText = 'all:initial;position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;z-index:9990;display:block';
    root = host.attachShadow({ mode: 'open' });
    const css = el('link'); css.rel = 'stylesheet'; css.href = BASE + 'phone.css';
    velo = el('div', 'velo abre'); velo.setAttribute('role', 'dialog'); velo.setAttribute('aria-modal', 'true'); velo.tabIndex = -1; velo.style.visibility = 'hidden';
    for (const v of ['garabatos', 'cadena:cadenita', 'estrella', 'corazon', 'feston']) { const [f, n] = v.split(':'); velo.style.setProperty('--' + (n || f), `url("${art(f)}")`); }
    body = el('div', 'pant');
    const key = (c, x, y, w, h, name, fn, t) => { const b = btn('k ' + c, fn, t || ''); b.style.cssText = `left:${x / 4}%;top:${y / 2.6}%;width:${w / 4}%;height:${h / 2.6}%`; b.setAttribute('aria-label', name); return b; };
    const pad = [key('', 44, 52, 88, 32, T.back, back), key('', 158, 44, 84, 62, T.home, home), key('', 268, 52, 88, 32, T.close, shut),
        ...[...'123456789*0#'].map((t, i) => key('num', 44 + i % 3 * 107, 118 + (i / 3 | 0) * 31, 98, 25, APPS[i] ? `${t}, ${T[APPS[i]]}` : t, () => { if (APPS[i] && !firstTime()) { trail = []; view = ['inicio']; go(APPS[i]); } }, t))];
    velo.append(el('div', 'celu', el('div', 'tapa', body, pic('', 'forro')), el('div', 'base', pic('', 'forro'), ...pad)));
    velo.onclick = e => { if (e.target === velo) shut(); };
    velo.addEventListener('animationend', e => { if (e.animationName === 'abre') velo.classList.remove('abre'); });
    /* que los atajos y toques de SillyTavern no se activen debajo del celular */
    for (const t of ['keydown', 'keyup', 'keypress']) host.addEventListener(t, e => { e.stopPropagation(); if (t === 'keydown' && e.key === 'Escape') shut(); });
    for (const t of ['mousedown', 'touchstart', 'pointerdown', 'click']) host.addEventListener(t, e => e.stopPropagation(), { passive: true });
    velo.addEventListener('focusin', typing); velo.addEventListener('focusout', () => setTimeout(typing, 60));
    root.append(css, velo); trail = []; view = ['inicio']; full = 0;
    const loaded = new Promise(y => { css.onload = css.onerror = y; });
    document.documentElement.append(host); /* fuera del body: hay themes que lo mueven */ typing(); draw(true);
    window.visualViewport?.addEventListener('resize', typing); window.visualViewport?.addEventListener('scroll', typing); addEventListener('resize', typing);
    await Promise.race([Promise.all([loaded, ...[...velo.querySelectorAll('.forro')].map(i => i.decode().catch(() => 0))]), new Promise(y => setTimeout(y, 2500))]);
    velo.style.visibility = ''; velo.focus({ preventScroll: true });
}
function shut() {
    if (!isOpen()) return;
    window.visualViewport?.removeEventListener('resize', typing); window.visualViewport?.removeEventListener('scroll', typing); removeEventListener('resize', typing);
    host.remove(); host = null; badge();
}
/** Con el teclado abierto la pantalla ocupa lo que queda libre. */
function typing() {
    if (!isOpen()) return;
    const v = window.visualViewport, h = v?.height || innerHeight, write = root.activeElement?.tagName === 'INPUT';
    if (!write || h > full) full = h;
    velo.style.setProperty('--alto', full + 'px'); velo.style.setProperty('--valto', h + 'px'); velo.style.setProperty('--vtop', (v?.offsetTop || 0) + 'px');
    const was = velo.classList.contains('tecleando'), now = write && h < full * .82;
    velo.classList.toggle('tecleando', now);
    if (now !== was) toEnd();
}
const toEnd = () => { const v = body?.querySelector('.vista.chat'); if (v) v.scrollTop = v.scrollHeight; };

/* ── 8. Pantallas ──────────────────────────────────────── */
const APPS = ['sms', 'foto', 'nota', 'musica', 'buscar', 'tel'];
const firstTime = () => { const o = owner(); return !o || !phone(o).at; };
function draw(moved) {
    if (!isOpen()) return;
    const o = owner(); if (!o) return shut();
    const p = phone(o), old = body.querySelector('.vista'), top = old?.scrollTop, low = old && old.scrollHeight - old.scrollTop - old.clientHeight < 40, typed = body.querySelector('.escribe input');
    const focus = root.activeElement === typed && typed, text = typed?.value;
    velo.className = `velo ${S.color} ${S.wall}` + (velo.classList.contains('abre') ? ' abre' : '') + (velo.classList.contains('tecleando') ? ' tecleando' : '') + (job ? ' trabaja' : '');
    velo.setAttribute('aria-label', T.of(o.name)); velo.style.setProperty('--retrato', `url("${face(o)}")`);
    velo.querySelector('.base .forro').src = art('base-' + S.color); velo.querySelector('.tapa .forro').src = art('tapa-' + S.color);
    const fillBar = el('i'); fillBar.style.width = (p.battery || 100) + '%';
    const bar = el('div', 'barra', el('div', 'senal', el('i'), el('i'), el('i'), el('i'), el('b', '', p.clock || '')), el('div', 'pila', `${p.battery || 100}%`, el('span', '', fillBar)));
    const mine = job?.avatar === o.avatar ? job.kind : '';
    body.replaceChildren(bar, ...(!p.at && view[0] !== 'ajustes' ? start(o, mine) : SCREENS[view[0]](o, p, mine)));
    const v = body.querySelector('.vista'), input = body.querySelector('.escribe input');
    if (v?.classList.contains('chat') && (moved || low)) v.scrollTop = v.scrollHeight; else if (!moved && v && top) v.scrollTop = top;
    if (input && !moved && text) input.value = text;
    if (input && !moved && focus) input.focus({ preventScroll: true });
}
const title = (k, sub, name) => el('div', 'titulo', icon(k), bubble(name || T[k]), el('span', 'sub', sub || ''));
const page = (c, ...kids) => el('div', 'vista ' + c, ...(kids.length ? kids : [el('p', 'nada', T.empty)]));
const avatar = (src, name) => { const letter = () => { const i = el('i', '', [...(name || '?')][0].toUpperCase()); return el('span', 'cara', i); }; if (!src) return letter(); const i = pic(src, 'cara'); i.onerror = () => i.replaceWith(letter()); return i; };
const count = n => n ? el('span', 'globo', String(n)) : null;

function head(o, p) {
    const group = people(), img = pic(face(o)), move = d => () => { const i = group.indexOf(o); store().who = group[(i + d + group.length) % group.length].avatar; ctx().saveMetadataDebounced(); home(); };
    const arrow = (t, d) => { const b = btn('', move(d), t); b.setAttribute('aria-label', group[(group.indexOf(o) + d + group.length) % group.length].name); return b; };
    return el('div', 'portada', el('div', 'marco', img, pic(art('mono'), 'monito')),
        el('div', 'dueno', p.clock ? el('div', 'hora', p.clock) : null, bubble(o.name), group.length > 1 ? el('div', 'quien', arrow('‹', -1), arrow('›', 1)) : null));
}
function start(o, mine) {
    if (mine) return [page('quieta', head(o, blank()), el('div', 'cadena'), el('div', 'nada', el('p', '', el('span', 'hl', T.loading)), btn('enlace', cancel, T.cancel)))];
    return [page('quieta', head(o, blank()), el('div', 'cadena'), el('div', 'nada tarj', el('p', '', T.first(o.name)), el('p', '', T.firstTip), el('br'), btn('boton', () => fill(o), T.on)), el('div', 'pie', btn('', () => go('ajustes'), icon('ajustes'), T.ajustes)))];
}
function read(p, i) { if (i === -1) p.unread = 0; else if (p.sms[i]) p.sms[i].unread = 0; }

const SCREENS = {
    inicio(o, p, mine) {
        const last = p.you.at(-1), n = news(p);
        const app = k => { const b = btn('app', () => go(k), icon(k), el('span', '', T[k]), k === 'sms' ? count(n) : null); return b; };
        return [page('quieta', head(o, p),
            p.unread && last ? btn('tarj aviso', () => { trail = [['inicio'], ['sms']]; view = ['hilo', -1]; opened(o, -1); }, icon('sms'), el('span', '', el('b', '', o.name + ': '), last.t)) : el('div', 'cadena'),
            el('div', 'apps', ...APPS.map(app)),
            el('div', 'pie', mine ? btn('', cancel, icon('nuevo'), T.cancel) : btn('', () => fill(o), icon('nuevo'), T.nuevo), btn('', () => go('ajustes'), icon('ajustes'), T.ajustes)))];
    },
    sms(o, p) {
        const row = (src, name, last, n, i, c = '') => btn('tarj hilo ' + c, () => { trail.push(view); view = ['hilo', i]; opened(o, i); }, avatar(src, name), el('div', '', el('b', '', name), el('small', '', last || T.write)), count(n));
        const y = p.you.at(-1);
        return [title('sms'), page('lista', row(thumb(o), T.you(o.name), y && (y.o ? '' : T.now) + y.t, p.unread, -1, 'tu'), ...p.sms.map((t, i) => row('', t.n, t.m.at(-1).t, t.unread, i)))];
    },
    hilo(o, p, mine) {
        const you = view[1] === -1, t = you ? { n: o.name, m: p.you } : p.sms[view[1]];
        if (!t) { view = ['sms']; return SCREENS.sms(o, p); }
        /* contigo, tus mensajes van a la derecha; en los demás chats el celular es de tu char */
        const kids = t.m.flatMap((m, i) => { const me = you ? !m.o : m.o, next = t.m[i + 1]; return [el('div', 'sms' + (me ? ' mio' : ''), m.t), m.h && (!next || next.o !== m.o || next.h !== m.h) ? el('div', 'hr' + (me ? ' mio' : ''), m.h) : null].filter(Boolean); });
        const last = p.you.at(-1), asked = p.you.some(m => !m.o);
        if (you && mine === 'reply') kids.push(el('div', 'sms puntos', el('i'), el('i'), el('i')), btn('enlace opc', cancel, T.cancel));
        else if (you && !job && last && !last.o) kids.push(btn('enlace opc', () => answer(o), T.ask));
        else if (you && !job && last && asked) kids.push(btn('enlace opc', () => again(o), T.again));
        const out = [title('sms', '', cut(t.n, 18)), page('chat', ...(you && p.me ? [el('div', 'apodo', el('span', 'hl', T.saved(p.me)))] : []), ...kids)];
        if (you) {
            const i = el('input'); i.type = 'text'; i.placeholder = T.write; i.setAttribute('aria-label', T.write); i.enterKeyHint = 'send'; i.autocomplete = 'off';
            const send = () => { const v = i.value.trim(); if (!v || job) return; i.value = ''; sendText(o, v); };
            i.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); send(); } };
            const b = btn('', send); b.setAttribute('aria-label', T.send); b.disabled = !!job; b.onpointerdown = e => e.preventDefault(); /* el teclado se queda abierto */
            out.push(el('div', 'escribe', i, b));
        }
        return out;
    },
    foto(o, p) {
        const card = (f, big) => {
            const src = f.k === 'selfie' ? face(o) : f.k === 'you' ? myFace() : '', im = el('div', 'im', src ? pic(src, 'cara2') : icon(f.k === 'you' || f.k === 'selfie' ? 'foto' : f.k));
            return btn('pola' + (big ? ' grande' : ''), () => big ? back() : go('foto1', p.photos.indexOf(f)), im, el('span', '', f.c), f.h ? el('time', '', f.h) : null);
        };
        SCREENS.foto1 = (o2, p2) => { const f = p2.photos[view[1]]; if (!f) { view = ['foto']; return SCREENS.foto(o2, p2); } return [title('foto'), page('', card(f, true))]; };
        return [title('foto'), page(p.photos.length ? 'fotos' : '', ...p.photos.map(f => card(f)))];
    },
    nota: (o, p) => [title('nota'), page('lista notas', ...p.notes.map(n => el('article', 'hojita', el('h3', '', n.t), n.h ? el('time', '', n.h) : null, n.b ? el('p', '', n.b) : null)))],
    musica(o, p) {
        const s = p.songs[chosen] || p.songs[0]; if (!s) return [title('musica'), page('')];
        const a = el('a', 'enlace', T.find); a.href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(`${s.t} ${s.a}`); a.target = '_blank'; a.rel = 'noopener noreferrer';
        return [title('musica'), page('', el('div', 'tarj suena', el('div', 'disco', pic(art('i-musica'), 'cd')), el('div', '', el('b', '', s.t), el('small', '', s.a), s.w ? el('p', '', el('span', 'hl', s.w)) : null, a)),
            ...p.songs.map((x, i) => { const b = btn('rola', () => { chosen = i; draw(); }, el('span', '', String(i + 1)), el('div', '', el('b', '', x.t), el('small', '', x.a))); b.setAttribute('aria-pressed', x === s); return b; }))];
    },
    buscar: (o, p) => [title('buscar'), page('', el('div', 'tarj buscador', icon('buscar'), T.q), ...p.search.map(s => el('div', 'busq', el('time', '', s.h), el('span', '', s.q))))],
    tel(o, p) {
        const arrow = { in: 'M18 6L6 18M6 9V18H15', out: 'M6 18L18 6M9 6H18V15', miss: 'M6 6L18 18M18 6L6 18' };
        return [title('tel'), page('lista', ...p.calls.map(c => {
            const r = el('div', 'tarj llam ' + c.k), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), d = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            s.setAttribute('viewBox', '0 0 24 24'); d.setAttribute('d', arrow[c.k]); s.append(d);
            r.append(s, el('div', '', el('b', '', c.n), el('small', '', [T[c.k], c.k !== 'miss' && c.d].filter(Boolean).join(' · '))), el('time', '', c.h)); return r;
        }))];
    },
    ajustes(o, p) {
        const pick = (k, list) => el('div', 'past', ...Object.entries(list).map(([v, t]) => { const b = btn('', () => { S[k] = k === 'auto' ? +v : v; save(); draw(); }, t); b.setAttribute('aria-pressed', String(S[k]) === v); return b; }));
        const flag = (k, t, tip) => { const b = btn('sino', () => { S[k] = !S[k]; save(); remember(); draw(); }, el('span', '', el('b', '', t), el('small', '', tip)), el('i')); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', S[k]); return b; };
        let sure = false; const wipe = btn('boton claro', () => { if (!sure) { sure = true; wipe.textContent = T.sure; return; } cancel(); delete store().phones[o.avatar]; ctx().saveMetadataDebounced(); remember(); badge(); home(); }, T.wipe);
        return [title('ajustes'), page('aj', el('h3', '', T.look), pick('color', T.colors), el('h3', '', T.wall), pick('wall', T.walls),
            el('h3', '', T.auto), pick('auto', { 0: T.never, 10: T.every(10), 20: T.every(20), 40: T.every(40) }),
            el('h3', '', T.story), flag('memo', T.memo, T.memoTip), flag('peek', T.peek, T.peekTip(o.name)), p.at ? el('p', 'nada', wipe) : null)];
    },
};
/** Abrir una conversación: se marca como leída. */
function opened(o, i) {
    const p = phone(o); read(p, i);
    keep(o, p); if (i >= 0 && S.peek) saw(o, p, `texts with ${p.sms[i].n} ("${cut(p.sms[i].m.at(-1).t, 90)}")`);
    draw(true);
}

/* ── 9. Panel e inicio ─────────────────────────────────── */
function badge() {
    const s = ctx().chatMetadata?.[KEY], n = S.on && s ? people().reduce((t, o) => t + (s.phones?.[o.avatar] ? news(phone(o)) : 0), 0) : 0, t = n > 99 ? '99' : String(n);
    for (const id of ['hani_phone_btn', 'hani_phone_menu', S.btn ? '' : 'extensionsMenuButton']) { const b = id && document.getElementById(id); if (b) n ? b.dataset.hp = t : delete b.dataset.hp; }
    if (S.btn) delete document.getElementById('extensionsMenuButton')?.dataset.hp;
}
function buzz() {
    if (isOpen()) return;
    const o = owner(), b = document.getElementById(S.btn ? 'hani_phone_btn' : 'extensionsMenuButton'); if (o) say(T.done(o.name));
    if (b) { b.classList.remove('hp-buzz'); void b.offsetWidth; b.classList.add('hp-buzz'); }
}
function buttons() {
    const tap = (e, fn) => { e.tabIndex = 0; e.setAttribute('role', 'button'); e.addEventListener('click', fn); e.addEventListener('keydown', k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); fn(); } }); return e; };
    const bar = document.getElementById('leftSendForm'), wand = document.getElementById('extensionsMenu');
    document.getElementById('hani_phone_btn')?.remove(); document.getElementById('hani_phone_menu')?.remove();
    if (!S.on) return badge();
    if (bar && S.btn) { const b = tap(el('div', 'fa-solid fa-mobile-button interactable'), open); b.id = 'hani_phone_btn'; b.title = 'Hani Phone'; b.setAttribute('aria-label', T.open); bar.append(b); }
    if (wand) { const m = tap(el('div', 'list-group-item flex-container flexGap5 interactable', el('div', 'fa-solid fa-mobile-button extensionsMenuExtensionButton'), el('span', '', 'Hani Phone')), open); m.id = 'hani_phone_menu'; wand.append(m); }
    badge();
}
function panel() {
    if (document.getElementById('hani_phone')) return;
    (document.getElementById('extensions_settings2') || document.getElementById('extensions_settings')).insertAdjacentHTML('beforeend', `
    <div class="inline-drawer" id="hani_phone">
      <div class="inline-drawer-toggle inline-drawer-header"><b>Hani Phone ♡</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div>
      <div class="inline-drawer-content">
        <label class="checkbox_label"><input type="checkbox" id="hp_on"><span>${T.enabled}</span></label>
        <div class="menu_button menu_button_icon interactable" id="hp_open" role="button" tabindex="0"><i class="fa-solid fa-mobile-button"></i><span>${T.open}</span></div>
        <small class="hp-tip">${T.btnTip}</small>
        <label class="checkbox_label"><input type="checkbox" id="hp_btn"><span>${T.btn}</span></label>
        <label class="hp-row"><span>${T.read}</span><input type="number" id="hp_read" class="text_pole" min="2" max="60"></label>
        <label class="hp-row"><span>${T.max}</span><input type="number" id="hp_max" class="text_pole" min="800" max="32000" step="100"></label>
        <small class="hp-tip">${T.maxTip}</small>
      </div>
    </div>`);
    const $ = id => document.getElementById(id);
    $('hp_on').checked = S.on; $('hp_on').onchange = e => { S.on = e.target.checked; if (!S.on) shut(); save(); buttons(); remember(); };
    $('hp_btn').checked = S.btn; $('hp_btn').onchange = e => { S.btn = e.target.checked; save(); buttons(); };
    $('hp_open').onclick = () => S.on && open(); $('hp_open').onkeydown = e => { if (e.key === 'Enter') open(); };
    for (const [id, k, lo, hi] of [['hp_read', 'read', 2, 60], ['hp_max', 'max', 800, 32000]]) { $(id).value = S[k]; $(id).onchange = e => { S[k] = Math.max(lo, Math.min(hi, parseInt(e.target.value) || DEF[k])); e.target.value = S[k]; save(); }; }
}
/** Actualizar solo: espera a que el chat termine de contestar. */
async function auto(id, type) {
    if (!S.on || !S.auto || job || type === 'first_message') return;
    const o = owner(), chat = ctx().getCurrentChatId(); if (!o) return;
    const p = phone(o); if (!p.at || ctx().chat.length - p.at < S.auto) return;
    for (let i = 0; i < 240 && (i < 3 || ctx().isGenerating?.()); i++) await new Promise(y => setTimeout(y, 500));
    if (ctx().getCurrentChatId() === chat && !job && !ctx().isGenerating?.() && ctx().chat.length - phone(o).at >= S.auto) fill(o);
}

(() => {
    const all = ctx().extensionSettings; S = all[KEY] = Object.assign({}, DEF, all[KEY]);
    if (!document.getElementById('hani-phone-font')) {
        const f = el('link'); f.id = 'hani-phone-font'; f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=Cherry+Bomb+One&family=Zen+Maru+Gothic:wght@500;700&display=swap'; document.head.append(f);
    }
    buttons(); panel(); remember();
    const { eventSource: ev, eventTypes: k } = ctx();
    ev.on(k.CHAT_CHANGED, () => { if (job) cancel(); shut(); remember(); badge(); });
    ev.on(k.MESSAGE_RECEIVED, auto);
})();
