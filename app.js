const PIECES=[{"slug":"ivory-panjabi","name":"Ivory panjabi","kind":"Panjabi","price":3250,"line":"Cotton, stitched placket","day":["friday"],"kinds":"Panjabis","img":"ivory-m","w":420,"sold":[],"one":false,"tag":"friday","colour":"ivory"},{"slug":"maroon-panjabi","name":"Maroon panjabi","kind":"Panjabi","price":3450,"line":"Cotton, tone-on-tone stitch","day":["friday","eid"],"kinds":"Panjabis","img":"maroon-m","w":420,"sold":[46],"one":false,"tag":"friday","colour":"maroon"},{"slug":"olive-panjabi","name":"Olive panjabi","kind":"Panjabi","price":2950,"line":"Linen, wooden buttons","day":["everyday","friday"],"kinds":"Panjabis","img":"olive-m","w":420,"sold":[],"one":false,"tag":"everyday","colour":"olive"},{"slug":"black-panjabi","name":"Black panjabi","kind":"Panjabi","price":3650,"line":"Cotton, stitched placket","day":["friday"],"kinds":"Panjabis","img":"black-m","w":420,"sold":[],"one":false,"tag":"friday","colour":"black"},{"slug":"white-panjabi","name":"White panjabi","kind":"Panjabi","price":3250,"line":"Cotton, white on white","day":["friday"],"kinds":"Panjabis","img":"white-m","w":420,"sold":[],"one":false,"tag":"friday","colour":"white"},{"slug":"brown-panjabi","name":"Brown panjabi","kind":"Panjabi","price":3150,"line":"Linen, stitched collar","day":["everyday","friday"],"kinds":"Panjabis","img":"brown-m","w":420,"sold":[],"one":false,"tag":"everyday","colour":"brown"},{"slug":"sand-panjabi","name":"Sand panjabi","kind":"Panjabi","price":3350,"line":"Cotton, maroon stitch","day":["friday","eid"],"kinds":"Panjabis","img":"sand-m","w":420,"sold":[],"one":false,"tag":"friday","colour":"sand"},{"slug":"gold-thread-panjabi","name":"Gold thread panjabi","kind":"Panjabi","price":null,"line":"Limited piece, gold thread","day":["eid"],"kinds":"Panjabis","img":"eid","w":420,"sold":[],"one":false,"tag":"eid","colour":"maroon"},{"slug":"t-shirt","name":"Maroon T-shirt","kind":"T-shirt","price":null,"line":"One small letter, left chest","day":["everyday"],"kinds":"T-shirts","img":"tee","w":420,"sold":[],"one":false,"tag":"everyday","colour":"maroon"},{"slug":"ivory-blazer","name":"Ivory blazer","kind":"Blazer","price":8900,"line":"Wool blend, two buttons","day":["eid"],"kinds":"Blazers","img":"ivory-blazer","w":640,"sold":[],"one":false,"tag":"eid","colour":"ivory"},{"slug":"sand-blazer","name":"Sand blazer","kind":"Blazer","price":8900,"line":"Wool blend, two buttons","day":["everyday","eid"],"kinds":"Blazers","img":"sand-blazer","w":640,"sold":[],"one":false,"tag":"everyday","colour":"sand"},{"slug":"watch","name":"Moulvi watch","kind":"Watch","price":6500,"line":"Ivory face, maroon strap","day":["everyday","eid"],"kinds":"Watches","img":"watch","w":640,"sold":[],"one":true,"tag":"everyday","colour":null},{"slug":"oud-oil","name":"Oud oil","kind":"Perfume","price":1200,"line":"Dark wood, a little smoke, 6 ml","day":["everyday"],"kinds":"Perfume","img":"oil-oud","w":420,"sold":[],"one":true,"tag":"everyday","colour":null},{"slug":"rose-oil","name":"Rose oil","kind":"Perfume","price":950,"line":"Taif rose, green stem, 6 ml","day":["everyday"],"kinds":"Perfume","img":"oil-rose","w":420,"sold":[],"one":true,"tag":"everyday","colour":null},{"slug":"amber-oil","name":"Amber oil","kind":"Perfume","price":850,"line":"Warm resin, soft musk, 6 ml","day":["everyday"],"kinds":"Perfume","img":"oil-amber","w":420,"sold":[],"one":true,"tag":"everyday","colour":null}];const MEASURES={"38":{"chest":40,"length":40,"sleeve":23.5,"shoulder":17},"40":{"chest":42,"length":41,"sleeve":24,"shoulder":17.5},"42":{"chest":44,"length":42,"sleeve":24.5,"shoulder":18},"44":{"chest":46,"length":43,"sleeve":25,"shoulder":18.5},"46":{"chest":48,"length":44,"sleeve":25.5,"shoulder":19}};const GIFT=450;const WA=null;
// Moulvi shop. Bag, size, filters, and the few things that move.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const R = document.body.dataset.root, SIZES = Object.keys(MEASURES).map(Number);
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, hover = matchMedia('(hover:hover)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t), part = (p, a, b) => ease(clamp((p - a) / (b - a)));
const taka = (n) => '৳ ' + n.toLocaleString('en-US'), piece = (s) => PIECES.find((p) => p.slug === s);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('moulvi.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('moulvi.' + k, JSON.stringify(v)); } catch { /* private window: the bag lives for this page */ } } };
if (still) document.documentElement.classList.add('no-motion');

/* ---------- size: picked once, used everywhere ---------- */
let mine = store.get('size', null), waiting = null;
function setSize(z) {
  mine = z; store.set('size', z); showSize(); document.dispatchEvent(new Event('sized'));
}
// a chosen size, kind or day can always be let go: press it again, or press Clear
document.addEventListener('pointerdown', (e) => { const i = e.target.closest?.('.tab,.chip')?.querySelector('input'); if (i) i.was = i.checked; });
document.addEventListener('keydown', (e) => { if (e.key === ' ' && e.target.matches?.('.tab input,.chip input')) e.target.was = e.target.checked; });
document.addEventListener('click', (e) => { const i = e.target; if (!i.matches('.tab input,.chip input') || !i.was) return; i.was = false; if (i.name === 'shelf') return; i.checked = false; i.dispatchEvent(new Event('change', { bubbles: true })); });
document.addEventListener('click', (e) => { if (!e.target.closest('[data-unsize]')) return; const next = e.target.parentElement.querySelector('.tab input,.lnk') || $('#size .tab input'); setSize(null); useFilter(); toast('Size cleared. You see every size again.'); next?.focus({ preventScroll: true }); });
function showSize() {
  $$('[data-mysize]').forEach((e) => e.textContent = mine || '');
  $$('[data-unsize]').forEach((b) => b.hidden = !mine);
  $$('[data-insize]').forEach((e) => e.textContent = mine ? `in ${mine}` : '');
  $$('input[name=mine],input[name=f-size]').forEach((i) => i.checked = +i.value === mine);
  $$('.sizes [data-s]').forEach((c) => c.classList.toggle('on', +c.dataset.s === mine));
  $$('[data-buy]').forEach((b) => {
    const p = piece(b.dataset.buy), out = !p.one && p.sold.includes(mine), add = $('[data-add]', b);
    add.firstChild.textContent = out ? `No ${mine} left` : 'Add'; $('[data-in]', b).textContent = !out && mine && !p.one ? ` in ${mine}` : '';
  });
  const a = $('[data-ans]');
  if (a && !waiting) a.textContent = mine ? `The garment measures ${MEASURES[mine].chest} in round the chest. It fits a chest up to ${mine} in.` : 'No size chosen. You see every size.';
}

/* ---------- bag ---------- */
const kept = () => store.get('bag', []).map((i) => i.c ? { s: i.c + '-oil', z: null, n: i.n } : i).filter((i) => piece(i.s)?.price != null);   // bags from before the oils were three products
let bag = kept(), gift = store.get('gift', { on: false, text: '' }), gone = null;
const unit = (i) => piece(i.s).price;
const sum = () => bag.reduce((t, i) => t + unit(i) * i.n, 0) + (gift.on && bag.length ? GIFT : 0);
const count = () => bag.reduce((t, i) => t + i.n, 0);
const label = (i) => piece(i.s).name;
function put(s, z, n) {
  const f = bag.find((i) => i.s === s && i.z === z);
  if (f) f.n = Math.min(20, f.n + n); else bag.push({ s, z, n });
  gone = null; save();
}
function save() { store.set('bag', bag); store.set('gift', gift); draw(); }

const X = (n) => `<div class="qty" role="group" aria-label="How many"><button type="button" data-q="-1" aria-label="One less">−</button><output>${n}</output><button type="button" data-q="1" aria-label="One more">+</button></div>`;
// the size of a line in the bag can be changed there: press it, five sizes unfold, press one
let edit = null, fresh = false, said = null;
const key = (i) => i.s + '|' + i.z;
const pickZ = (i, p) => `<div class="rezs${fresh ? ' unfold' : ''}" role="group" aria-label="Another size for ${p.name}">${SIZES.map((z) => { const no = p.sold.includes(z) && z !== i.z; return `<button type="button" data-z="${z}" aria-pressed="${z === i.z}"${no ? ` disabled aria-label="${z}, sold out"` : ''}>${z}</button>`; }).join('')}</div>`;
const row = (i, k) => { const p = piece(i.s); return `<div class="it" data-k="${k}"><a href="${R}piece/${p.slug}/"><img src="${R}img/${p.img}-${p.w}.webp" alt=""></a><h3>${label(i)}</h3><p class="tot">${taka(unit(i) * i.n)}</p><p class="sub">${p.line}</p><div class="ctl">${i.z ? `<button type="button" class="sz" data-edit aria-expanded="${edit === key(i)}" aria-label="Size ${i.z}, change it" title="Change the size">${i.z}<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7.5l5 5 5-5"/></svg></button>` : ''}${X(i.n)}<button type="button" class="rm" data-rm>Remove</button>${edit === key(i) ? pickZ(i, p) : ''}${said === key(i) ? `<p class="said" role="status">You had this size already, so they are together now: ${i.n} in ${i.z}.</p>` : ''}</div></div>`; };
const undo = () => gone ? `<p class="undo" role="status">${label(gone.i)} is out of the bag. <button type="button" class="lnk" data-undo>Put it back</button></p>` : '';
const totalBox = (where) => `<div class="total"><h2>Total</h2><p class="sumv">${taka(sum())}</p><dl><div><dt>${count()} ${count() === 1 ? 'piece' : 'pieces'}</dt><dd>${taka(sum() - (gift.on ? GIFT : 0))}</dd></div>${gift.on ? `<div><dt>Gift box and card</dt><dd>${taka(GIFT)}</dd></div>` : ''}<div><dt>Delivery, 2 to 4 days</dt><dd>Free</dd></div></dl>${where === 'sum' ? '' : `<a class="btn" href="${R}checkout/">Checkout</a>`}${where === 'side' ? `<a class="lnk" href="${R}bag/">Open the full bag, gift box and card</a>` : '<p class="ways"><span>Cash on delivery</span><span>bKash</span><span>Nagad</span><span>Card</span></p>'}</div>`;
const nothing = `<div class="empty"><p>Nothing in it yet. The Friday panjabis are a good place to start.</p><a class="btn" href="${R}friday/">Shop Friday panjabis</a></div>`;

function draw() {
  $$('[data-count]').forEach((e) => e.textContent = count());
  const side = $('[data-bag=side]'), page = $('[data-bag=page]'), s = $('[data-bag=sum]'), rows = bag.map(row).join('');
  side.innerHTML = undo() + (bag.length ? rows + totalBox('side') : nothing);
  if (page) {
    if (!bag.length) page.innerHTML = undo() + nothing;
    else {
      if (!$('.bag-g', page)) page.innerHTML = `<div class="bag-g"><div><div data-rows-b></div><section class="gift"><img src="${R}img/box-1100.webp" alt="A maroon box opened by two hands"><div><div class="gh"><h3>Make it a gift</h3><label class="sw"><input type="checkbox" data-gift aria-label="Gift box and handwritten card"><span></span></label></div><p>Tissue, seal and maroon box, with a card written by hand.</p><label><span class="vh">Words for the card</span><textarea data-card-text maxlength="160" placeholder="Your words, by our hand"></textarea></label><p class="tot">${taka(GIFT)}</p></div></section></div><aside data-tot></aside></div>`;
      $('[data-rows-b]', page).innerHTML = undo() + rows; $('[data-tot]', page).innerHTML = totalBox('page');
      const g = $('[data-gift]', page), t = $('[data-card-text]', page); g.checked = gift.on; if (document.activeElement !== t) t.value = gift.text; t.disabled = !gift.on;
    }
  }
  if (s) s.innerHTML = bag.length ? totalBox('sum') : '';
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-q],[data-rm],[data-undo],[data-edit],[data-z]'); if (!b || !b.closest('[data-bag]')) return;
  const where = b.closest('[data-bag]').dataset.bag, k = +b.closest('.it')?.dataset.k;
  said = null;
  if (b.matches('[data-edit],[data-z]')) {
    let at = k; const i = bag[k];
    if (b.matches('[data-edit]')) { edit = edit === key(i) ? null : key(i); fresh = true; draw(); fresh = false; }
    else {
      const z = +b.dataset.z, same = bag.findIndex((o) => o !== i && o.s === i.s && o.z === z); edit = null;
      if (same < 0) i.z = z;
      else { bag[same].n = Math.min(20, bag[same].n + i.n); said = key(bag[same]); bag.splice(k, 1); at = same - (same > k); }   // that size is in the bag already: one line, not two
      save();
    }
    $(`[data-bag=${where}] [data-k="${at}"] ${edit ? '[aria-pressed=true]' : '[data-edit]'}`)?.focus(); return;
  }
  const sel = b.matches('[data-q]') ? `[data-bag=${where}] [data-k="${k}"] [data-q="${b.dataset.q}"]` : `[data-bag=${where}] [data-undo]`;
  if (b.matches('[data-undo]')) { const f = bag.find((i) => key(i) === key(gone.i)); if (f) f.n = Math.min(20, f.n + gone.i.n); else bag.splice(gone.k, 0, gone.i); gone = null; }
  else if (b.matches('[data-rm]') || bag[k].n + +b.dataset.q < 1) { gone = { i: bag[k], k }; bag.splice(k, 1); }
  else bag[k].n = Math.min(20, bag[k].n + +b.dataset.q);
  save(); $(sel)?.focus();
});
document.addEventListener('change', (e) => { if (e.target.matches('[data-gift]')) { gift.on = e.target.checked; save(); if (gift.on) $('[data-card-text]').focus(); } });
document.addEventListener('input', (e) => { if (e.target.matches('[data-card-text]')) { gift.text = e.target.value; store.set('gift', gift); } });
// Escape folds the sizes first, then closes the bag
const fold = (b) => { const k = $('[aria-expanded=true]', b)?.closest('.it').dataset.k; edit = null; draw(); $(`[data-k="${k}"] [data-edit]`, b)?.focus(); };
$('#bag').addEventListener('cancel', (e) => { if (edit) { e.preventDefault(); fold(e.currentTarget); } });
document.addEventListener('keydown', (e) => { const b = e.key === 'Escape' && edit && e.target.closest?.('[data-bag=page]'); if (b) fold(b); });
addEventListener('storage', (e) => { if (e.key === 'moulvi.bag') { bag = kept(); draw(); } });

/* ---------- panels ---------- */
function open(id) { const d = document.getElementById(id); $$('dialog[open]').forEach((o) => o !== d && o.close()); if (!d.open) d.showModal(); if (id === 'search') find(''); if (id === 'size') $('input:checked', d)?.focus(); }
document.addEventListener('click', (e) => {
  const o = e.target.closest('[data-open]'); if (o) return open(o.dataset.open);
  if (e.target.closest('[data-close]') || e.target.matches('dialog')) e.target.closest('dialog').close();
});
$('#bag').addEventListener('close', () => { if (edit || said) { edit = said = null; draw(); } });
$('#size').addEventListener('close', () => { waiting = null; $$('#size input').forEach((i) => { i.disabled = false; i.closest('.tab').classList.remove('sold'); }); $('#size h2').textContent = 'My size'; showSize(); });
let toastT;
function toast(t) { const el = $('[data-toast]'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600); }

// asks for the size once, then goes on with what he wanted
function needSize(slugs, then) {
  const sold = slugs.flatMap((s) => piece(s).one ? [] : piece(s).sold), need = slugs.some((s) => !piece(s).one);
  if (!need || (mine && !sold.includes(mine))) return then();
  const was = mine; open('size'); waiting = then; $('#size h2').textContent = 'Which size?';
  $('[data-ans]').textContent = was && sold.includes(was) ? `Size ${was} is sold out in this one.` : '';
  $$('#size input').forEach((i) => { const no = sold.includes(+i.value); i.checked = false; i.disabled = no; i.closest('.tab').classList.toggle('sold', no); });
}
$('#size').addEventListener('change', (e) => {
  if (!e.target.checked) { setSize(null); return useFilter(); }
  const then = waiting; waiting = null; setSize(+e.target.value); useFilter();
  if (then) setTimeout(() => { $('#size').close(); then(); }, still ? 0 : 420);
});

/* ---------- counters and Add beside every price ---------- */
$$('[data-buy]').forEach((b) => {
  const p = piece(b.dataset.buy), out = $('[data-n]', b);
  const priceEl = $('.price', b.closest('.card')); let n = 1;
  const show = () => { out.textContent = n; priceEl.textContent = taka(p.price * n); };
  $('[data-less]', b).onclick = () => { n = Math.max(1, n - 1); show(); }; $('[data-more]', b).onclick = () => { n = Math.min(20, n + 1); show(); };
  $('[data-add]', b).onclick = () => needSize([p.slug], () => { put(p.slug, p.one ? null : mine, n); toast(`${n > 1 ? n + ' x ' : ''}${p.name}${p.one ? '' : ', size ' + mine}, in your bag`); n = 1; show(); });
});
$$('[data-both]').forEach((b) => b.onclick = () => { const l = b.dataset.both.split(','); needSize(l, () => { l.forEach((s) => put(s, mine, 1)); open('bag'); }); });

/* ---------- filters ---------- */
const form = $('[data-filters]');
function useFilter(clear) {
  if (!form) return;
  const go = () => {
    const f = new FormData(form), z = +f.get('f-size') || null, kind = f.get('kind'), day = f.get('day'), cols = f.getAll('colour'), cloth = f.get('cloth'), sort = f.get('sort'), grid = $('[data-grid]'), cards = $$('.card', grid);
    cards.forEach((c, i) => c.dataset.i ??= i);
    let n = 0;
    for (const c of cards) { const d = c.dataset, ok = !(z && d.sold.split(',').includes(String(z))) && (!cols.length || cols.includes(d.colour)) && (!cloth || cloth === d.cloth) && (!kind || kind === d.kind) && (!day || d.day.split(',').includes(day)); c.hidden = !ok; n += ok; }
    cards.sort((a, b) => sort ? ((+a.dataset.p || 1e9) - (+b.dataset.p || 1e9)) * (sort === 'low' ? 1 : -1) || a.dataset.i - b.dataset.i : a.dataset.i - b.dataset.i);
    if (sort === 'high') cards.sort((a, b) => !+a.dataset.p - !+b.dataset.p);
    const fact = $('.fact', grid); cards.forEach((c) => grid.append(c));
    const seen = cards.filter((c) => !c.hidden), lone = grid.classList.contains('lone');
    if (fact) { fact.hidden = lone ? !n : !!(cols.length || cloth || sort || kind || day || n < 5); (seen[2] || seen.at(-1))?.after(fact); }
    $('[data-note]').textContent = z ? `${n} ${n === 1 ? 'piece' : 'pieces'} in stock in size ${z}` : `${n} ${n === 1 ? 'piece' : 'pieces'}`;
    const word = (nm, v) => { const s = $(`[name=${nm}][value="${v}"]`, form).nextElementSibling; return ($('[data-l]', s) || s).textContent; }, on = [z && ['f-size', z, 'Size ' + z], kind && ['kind', kind, word('kind', kind)], day && ['day', day, word('day', day)], ...cols.map((c) => ['colour', c, c[0].toUpperCase() + c.slice(1)]), cloth && ['cloth', cloth, cloth]].filter(Boolean);
    $('[data-chips]').innerHTML = on.map(([k, v, l]) => `<button type="button" class="off" data-off="${k}" data-v="${v}" aria-label="Remove ${l}">${l}<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg></button>`).join('') + (on.length > 1 ? '<button type="button" class="lnk" data-clear>Clear all</button>' : '');
    const m = $('[data-more-f]', form), k = on.length - !!z - !!day; if (m) m.textContent = k ? `Filter and order (${k})` : 'Filter and order';
    // nothing for that day in this category: say so, and show the way to the day itself
    const only = !n && on.length === 1 && day, a = $('[data-none-a]'); $('[data-none]').hidden = n > 0; a.hidden = !only;
    $('[data-none-t]').textContent = only ? $(`[name=day][value="${day}"]`, form).dataset.noneFor : 'Nothing here in that mix.'; if (only) { a.textContent = 'See what we have'; a.href = `${R}${day}/`; }
    if (form.elements.day) { const u = new URL(location); day ? u.searchParams.set('day', day) : u.searchParams.delete('day'); history.replaceState(history.state, '', u); }
  };
  if (clear || still || !document.startViewTransition) return go();
  document.startViewTransition(go);
}
if (form) {
  form.addEventListener('change', (e) => { if (e.target.name === 'f-size') setSize(e.target.checked ? +e.target.value : null); useFilter(); });
  form.addEventListener('submit', (e) => e.preventDefault());
  const more = $('[data-more-f]', form); if (more) more.onclick = () => more.setAttribute('aria-expanded', form.classList.toggle('open'));
  const from = new URLSearchParams(location.search).get('day'), d0 = from && $$('[name=day]', form).find((i) => i.value === from); if (d0) d0.checked = true;   // the choice survives the way back from a piece
  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-off]');
    if (o) { const { off, v } = o.dataset; if (off === 'f-size') setSize(null); else if (off === 'cloth') form.elements[off].value = ''; else $(`[name=${off}][value="${v}"]`, form).checked = false; }
    else if (e.target.closest('[data-clear]')) { form.reset(); setSize(null); } else return;
    useFilter(); $('[data-note]').scrollIntoView({ block: 'nearest' });
  });
}

/* ---------- the shelf on the home page: one press shows one category ---------- */
const sh = $('[data-shelf]');
if (sh) {
  const cards = $$('.card', sh), go = () => { const v = $('input:checked', sh).value; let n = 0; for (const c of cards) { c.hidden = v ? c.dataset.kind !== v : !('top' in c.dataset); if (!c.hidden) c.style.setProperty('--k', n++ % 4); } $('.row4', sh).dataset.n = n; const a = $('.end a', sh); a.textContent = $('input:checked', sh).dataset.go; a.href = R + (v || 'shop') + '/'; };
  sh.addEventListener('change', (e) => { if (e.target.name === 'shelf') still || !document.startViewTransition ? go() : document.startViewTransition(go); });
}

/* ---------- search ---------- */
function find(q) {
  const w = q.toLowerCase().split(/\s+/).filter(Boolean), l = PIECES.filter((p) => { const t = [p.name, p.kind, p.kinds, p.line, ...p.day, p.colour, p.tag, p.kind === 'Perfume' ? 'attar' : ''].join(' ').toLowerCase(); return w.every((x) => t.includes(x)); });
  $('[data-hits]').innerHTML = l.length ? l.slice(0, w.length ? 13 : 6).map((p) => `<a class="mini" href="${R}piece/${p.slug}/"><img src="${R}img/${p.img}-${p.w}.webp" alt=""><span><b>${p.name}</b><small>${p.line}</small></span><span class="price">${p.price ? taka(p.price) : 'Soon'}</span></a>`).join('') : `<p>No piece called “${esc(q)}”. Try a colour, a cloth or a scent.</p>`;
}
$('[data-q]').addEventListener('input', (e) => find(e.target.value));

/* ---------- one piece: the back of the tag is the buy panel ---------- */
const pp = $('[data-piece]');
if (pp) {
  const p = piece(pp.dataset.piece), f = $('[data-form]', pp), out = $('[data-n]', f), big = $('[data-big]', f), total = $('[data-total]', f); let n = 1;
  const val = (k) => f.elements[k]?.value || null;
  const show = () => { if (out) out.textContent = n; if (p.price) total.textContent = taka(p.price * n); if (big) { big.textContent = val('size') || 'Size'; big.classList.toggle('no', !val('size')); }; };
  if (mine && !p.sold.includes(mine)) $$('[name=size]', f).forEach((i) => i.checked = +i.value === mine);
  f.addEventListener('change', (e) => { if (e.target.name === 'size') { setSize(e.target.checked ? +e.target.value : null); $('[data-err]', f).textContent = ''; } show(); });
  document.addEventListener('sized', () => { $$('[name=size]', f).forEach((i) => i.checked = !i.disabled && +i.value === mine); show(); });
  f.addEventListener('click', (e) => { if (e.target.closest('[data-less]')) n = Math.max(1, n - 1); else if (e.target.closest('[data-more]')) n = Math.min(20, n + 1); else return; show(); });
  f.addEventListener('submit', (e) => {
    e.preventDefault(); const z = +val('size') || null;
    if (!p.one && !z) { $('[data-err]', f).textContent = 'Pick a size first.'; $('[name=size]:not(:disabled)', f).focus(); return; }
    put(p.slug, z, n); n = 1; show(); open('bag');
  });
  show();
  const tag = $('[data-turn]', pp); if (!still) { tag.classList.add('turning'); setTimeout(() => tag.classList.remove('turning'), 1150); }
  $('[data-view]').onclick = () => $('#view').showModal(); $('#view img').onclick = () => $('#view').close();
}
// the picture he pressed travels to the next page
document.addEventListener('click', (e) => {
  const a = e.target.closest('.card a[href*="piece/"]'); if (!a) return; const c = a.closest('.card'), i = $('.card-pic:hover .b', c) || $('.a', c);
  $$('.piece-pic img').forEach((x) => x.style.viewTransitionName = 'none'); i.style.viewTransitionName = 'piece';
});
addEventListener('pageshow', (e) => { if (e.persisted) { $$('.card img').forEach((i) => i.style.viewTransitionName = ''); bag = kept(); mine = store.get('size', null); showSize(); draw(); } });

/* ---------- checkout ---------- */
const co = $('[data-checkout]');
if (co && !bag.length) { const g = $('.out-g'); g.style.display = 'block'; g.innerHTML = nothing; }
else if (co) {
  const rules = { name: (v) => v.trim().length > 1 ? '' : 'Write your name.', phone: (v) => /^(\+?88)?01[3-9]\d{8}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Eleven digits, starting with 01.', address: (v) => v.trim().length > 7 ? '' : 'House, road and area, so we find you.', district: (v) => $$('#dist option').some((o) => o.value.toLowerCase() === v.trim().toLowerCase()) ? '' : 'Pick one of the 64 districts.' };
  const check = (k) => { const i = co.elements[k], m = rules[k](i.value); i.classList.toggle('bad', !!m); i.setAttribute('aria-invalid', !!m); i.closest('.fld').querySelector('em').textContent = m; return !m; };
  for (const k in rules) { co.elements[k].addEventListener('blur', () => co.elements[k].value && check(k)); co.elements[k].addEventListener('input', () => co.elements[k].classList.contains('bad') && check(k)); }
  co.addEventListener('submit', (e) => {
    e.preventDefault(); const bad = Object.keys(rules).filter((k) => !check(k)); if (bad.length) return co.elements[bad[0]].focus();
    // only what the next page shows; name, number and address are not kept
    try { sessionStorage.setItem('moulvi.order', JSON.stringify({ bag, gift: gift.on, total: sum(), pay: $('[name=pay]:checked', co).closest('label').querySelector('b').textContent })); } catch { /* the page then says less */ }
    bag = []; gift = { on: false, text: '' }; save(); location.href = R + 'order/';
  });
}
const th = $('[data-thanks]');
if (th) {
  let o = null; try { o = JSON.parse(sessionStorage.getItem('moulvi.order')); } catch { /* nothing kept */ }
  th.innerHTML = o ? `<h1>Thank you.</h1><p class="l">${o.bag.map((i) => `<span>${i.n > 1 ? i.n + ' x ' : ''}${label(i)}${i.z ? ', size ' + i.z : ''}</span>`).join('')}${o.gift ? '<span>In a gift box, with a card</span>' : ''}</p><p>${taka(o.total)}, ${esc(o.pay)}. With you in 2 to 4 days.</p><p class="need">This is a preview of the shop. No order was sent and nothing was charged.</p><a class="btn" href="${R}">Back to the shop</a>` : `<h1>No order yet.</h1><p>When you place one, you see it here.</p><a class="btn" href="${R}shop/">See all pieces</a>`;
}
$('[data-first]').addEventListener('submit', (e) => { e.preventDefault(); const i = e.target.email, m = $('.msg', e.target); if (!i.checkValidity()) { m.textContent = 'Write a full email address.'; return i.focus(); } m.textContent = 'Good. The mailing list is not connected in this preview, so nothing was sent.'; i.value = ''; });

/* ---------- header ---------- */
const top = $('[data-top]'); let last = scrollY;
const head = () => { const y = scrollY; top.classList.toggle('solid', y > innerHeight * .6); if (Math.abs(y - last) > 6) { top.classList.toggle('away', y > last && y > 160); last = y; } };
addEventListener('scroll', head, { passive: true }); head();
top.addEventListener('focusin', () => top.classList.remove('away'));

/* ---------- headings and cards come in, and go back when he scrolls up past them ---------- */
const watch = (m) => new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) e.target.classList.add('in'); else e.target.classList.remove('in'); }), { rootMargin: m });
const io = watch('99999px 0px -7% 0px'), ioCards = watch('99999px 0px 0px 0px');
$$('h1,h2').filter((h) => $('.ln', h)).forEach((h) => io.observe(h));
$$('.row4,.grid,.duo').forEach((g) => $$('.card', g).forEach((c, i) => { c.style.setProperty('--k', i % (g.classList.contains('row4') ? 4 : 3)); ioCards.observe(c); }));
$$('[data-rows]').forEach((r) => { $$('.m', r).forEach((m, i) => m.style.setProperty('--r', Math.floor(i / (innerWidth < 761 ? 4 : 8)))); io.observe(r); });

/* ---------- hang tags: a tag on a cord, two pendulums ---------- */
class Hang {
  constructor(el) {
    this.el = el; this.tag = $('.tag', el); this.c = $$('.cord', el); this.glint = $('.glint', el); this.soft = el.dataset.hang === 'soft';
    this.a = still ? 0 : this.soft ? .009 : .05 + Math.random() * .03; this.b = this.a * .6; this.va = this.vb = 0; this.f = 0; this.on = false; this.run = false; this.size(); this.draw();
    new ResizeObserver(() => { this.size(); this.draw(); }).observe(el);
    new IntersectionObserver(([e]) => { this.on = e.isIntersecting; this.wake(); }, { rootMargin: '80px' }).observe(this.tag);
  }
  size() { this.w = this.el.clientWidth; const m = getComputedStyle(this.el).getPropertyValue('--len'), t = document.createElement('i'); t.style.cssText = `position:absolute;height:${m}`; this.el.append(t); this.len = t.offsetHeight; t.remove(); }
  push(f) { if (still) return; this.f += this.soft ? f * .1 : f; this.wake(); }
  wake() { if (this.run || !this.on || still) return; this.run = true; this.t = 0; requestAnimationFrame((t) => this.step(t)); }
  step(t) {
    const h = this.t ? Math.min(.032, (t - this.t) / 1000) : .016; this.t = t;
    for (let i = 0; i < 2; i++) { const d = h / 2, aa = -18 * Math.sin(this.a) - 1.6 * this.va + this.f, bb = -26 * Math.sin(this.b) - 1.4 * this.vb - .9 * aa; this.va += aa * d; this.a += this.va * d; this.vb += bb * d; this.b += this.vb * d; }
    this.a = clamp(this.a, -.5, .5); this.b = clamp(this.b, -.6, .6); this.f *= .82; this.draw();
    if (this.on && Math.abs(this.a) + Math.abs(this.b) + Math.abs(this.va) + Math.abs(this.vb) > .0025) requestAnimationFrame((n) => this.step(n)); else this.run = false;
  }
  draw() {
    // two strands of one cord: one goes into the eyelet from the front, the other leaves it at the back
    const x = Math.sin(this.a) * this.len, y = Math.cos(this.a) * this.len;
    this.tag.style.transform = `translate(${x.toFixed(2)}px,${(y - this.len).toFixed(2)}px) rotate(${(-(this.a * .35 + this.b)).toFixed(4)}rad)`;
    this.c.forEach((c, i) => { const s = i ? 1 : -1, g = this.soft ? 3.2 : 1.8; c.style.transform = `translateX(${s * g}px) rotate(${(-this.a + Math.atan2(s * g, this.len)).toFixed(4)}rad)`; });
    if (this.glint) this.glint.style.backgroundPosition = `${(50 + (this.a + this.b) * 420).toFixed(1)}% 0`;
  }
}
const hangs = $$('[data-hang]').map((e) => new Hang(e));
if (hangs.length && !still) {
  let y = scrollY; addEventListener('scroll', () => { const v = clamp(scrollY - y, -90, 90); y = scrollY; hangs.forEach((h, i) => h.on && h.push(v * -(.026 + (i % 3) * .005))); }, { passive: true });
  let px = 0; if (hover) addEventListener('pointermove', (e) => { const v = clamp(e.clientX - px, -60, 60); px = e.clientX; hangs.forEach((h) => { if (!h.on || h.soft) return; const r = h.tag.getBoundingClientRect(); if (e.clientX > r.left - 30 && e.clientX < r.right + 30 && e.clientY > r.top - 60 && e.clientY < r.bottom + 30) h.push(v * .05); }); }, { passive: true });
}

/* ---------- scenes tied to the scroll. One smoothed number each, both ways ---------- */
const scenes = [];
const scene = (el, draw, pin) => { if (el && !still) scenes.push({ el, draw, pin, p: -1, on: false }); };
const pl = $('[data-placket]');
if (pl) {
  const l = $('.half.l', pl), r = $('.half.r', pl), bs = $$('.half.r .button', pl), inside = $('.inside img', pl), closer = $('.closer', pl), opened = $('.opened', pl);
  scene(pl, (p) => {
    bs.forEach((b, i) => { const q = part(p, .1 + i * .1, .24 + i * .1); b.style.transform = `translate(-50%,-50%) perspective(500px) translateZ(${Math.sin(q * Math.PI) * 60}px) rotateY(${q * 90}deg)`; b.style.opacity = q > .985 ? 0 : 1; });
    const v = part(p, .42, .7), o = part(p, .62, .9), out = innerWidth < 761 ? 50 : 56;
    const deg = v * 9 + o * 5, up = innerWidth / 2 * Math.tan(deg / 57.3);   // lifted as it turns, so the shoulder line stays above the screen
    l.style.transform = `translate3d(${-o * out - v}%,${-up}px,0) rotate(${-deg}deg)`; r.style.transform = `translate3d(${o * out + v}%,${-up}px,0) rotate(${deg}deg)`;
    inside.style.transform = `scale(${1.12 - .12 * part(p, .42, .95)})`;
    closer.style.opacity = 1 - part(p, .4, .52); opened.style.opacity = part(p, .76, .9); opened.style.transform = `translateY(${(1 - part(p, .76, .92)) * 24}px)`;
  }, true);
}
const st = $('[data-strokes]');
if (st) { const lit = $$('.lit', st), li = $$('.st-t li', st), im = $('.st-pic img', st); scene(st, (p) => { lit.forEach((e, i) => { const q = part(p, .06 + i * .2, .24 + i * .2); e.style.opacity = q; li[i].classList.toggle('on', q > .5); }); im.style.transform = `scale(${1.1 - .1 * p})`; }, true); }
$$('[data-zoom]').forEach((b) => scene(b, (p) => b.style.setProperty('--z', ease(clamp(p * 1.5)).toFixed(4))));
$$('.look').forEach((b) => scene(b, (p) => b.style.setProperty('--shift', `${((p - .5) * 9).toFixed(3)}%`)));
if (scenes.length) {
  let run = false;
  const want = (s) => { const r = s.el.getBoundingClientRect(), h = innerHeight; return s.pin ? clamp(-r.top / (r.height - h)) : clamp((h - r.top) / (h + r.height)); };
  const tick = () => { let go = false; for (const s of scenes) { if (!s.on) continue; const w = want(s), d = w - s.p; if (s.p < 0 || Math.abs(d) < .0004) { if (s.p !== w) s.draw(s.p = w); } else { s.draw(s.p += d * .16); go = true; } } run = go; if (go) requestAnimationFrame(tick); };
  const go = () => { if (!run) { run = true; requestAnimationFrame(tick); } };
  const seen = new IntersectionObserver((l) => { l.forEach((e) => { const s = scenes.find((x) => x.el === e.target); s.on = e.isIntersecting; if (!s.on) s.draw(s.p = want(s)); }); go(); }, { rootMargin: '60% 0px' });
  scenes.forEach((s) => { s.draw(s.p = want(s)); seen.observe(s.el); }); addEventListener('scroll', go, { passive: true }); addEventListener('resize', go);
}

/* ---------- a tailor's glass over the small parts ---------- */
const lens = $$('[data-lens]');
if (lens.length) {
  const g = document.createElement('div'); g.className = 'glass'; g.setAttribute('aria-hidden', 'true'); document.body.append(g); let held = null, timer;
  const at = (fig, x, y) => {
    const im = $('img', fig), r = im.getBoundingClientRect(); if (x < r.left || x > r.right || y < r.top || y > r.bottom) return off();
    const big = im.srcset.split(', ').at(-1).split(' ')[0], k = Math.max(r.width / im.width0, r.height / im.height0), [ox, oy] = getComputedStyle(im).objectPosition.split(' ').map((s) => parseFloat(s) / 100), Z = 2.1, w = im.width0 * k, h = im.height0 * k;
    const u = x - r.left + (w - r.width) * ox, v = y - r.top + (h - r.height) * oy, half = g.offsetWidth / 2, lift = held ? 120 : 0;
    g.style.backgroundImage = `url("${big}")`; g.style.backgroundSize = `${w * Z}px ${h * Z}px`; g.style.backgroundPosition = `${half - u * Z}px ${half - v * Z}px`; g.style.transform = `translate(${x - half}px,${y - half - lift}px)`; g.classList.add('on');
  };
  const off = () => { g.classList.remove('on'); held = null; clearTimeout(timer); };
  lens.forEach((f) => {
    const im = $('img', f); im.width0 = +im.getAttribute('width'); im.height0 = +im.getAttribute('height');
    f.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') at(f, e.clientX, e.clientY); }); f.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && off());
    f.addEventListener('touchstart', (e) => { const t = e.touches[0]; timer = setTimeout(() => { held = f; at(f, t.clientX, t.clientY); }, 260); }, { passive: true });
    f.addEventListener('touchmove', (e) => { if (!held) return clearTimeout(timer); e.preventDefault(); at(f, e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
    f.addEventListener('touchend', off); f.addEventListener('touchcancel', off); f.addEventListener('contextmenu', (e) => held && e.preventDefault());
  });
  addEventListener('scroll', () => !held && g.classList.remove('on'), { passive: true });
}

/* ---------- gold foil in the footer: the light follows the hand, or the scroll ---------- */
const foil = $('[data-foil]');
if (foil && !still) {
  const gr = $('#foil'); let x = 200, tx = 200, y = 60, ty = 60, run = false;
  const step = () => { x += (tx - x) * .1; y += (ty - y) * .1; gr.setAttribute('cx', x.toFixed(1)); gr.setAttribute('cy', y.toFixed(1)); run = Math.abs(tx - x) + Math.abs(ty - y) > .5; if (run) requestAnimationFrame(step); };
  const to = (a, b) => { tx = a; ty = b; if (!run) { run = true; requestAnimationFrame(step); } };
  if (hover) foil.closest('.foot').addEventListener('pointermove', (e) => { const r = foil.getBoundingClientRect(); to((e.clientX - r.left) / r.width * 1328, (e.clientY - r.top) / r.height * 194); });
  else addEventListener('scroll', () => { const r = foil.getBoundingClientRect(); if (r.top < innerHeight) to(clamp((innerHeight - r.top) / 320) * 1328, 80); }, { passive: true });
}

/* ---------- the tailor's tape ---------- */
const tw = $('[data-tape]');
if (tw) {
  const tape = $('.tape', tw), strip = $('[data-strip]', tw), range = $('[data-range]', tw), big = $('[data-size]', tw), why = $('[data-why]', tw); const step = innerWidth < 761 ? 62 : 84; let pos = +range.value, v = 0, drag = null, goal = null, run = false;
  if (mine) pos = mine;
  let h = ''; for (let i = 30; i <= 52; i += .125) { const k = i % 1 === 0 ? 'f' : i % .5 === 0 ? 'h' : ''; h += `<i class="${k}" style="left:${(i - 34) * step}px"></i>`; if (k === 'f') h += `<span style="left:${(i - 34) * step}px">${i}</span>`; } strip.innerHTML = h;
  const sizeFor = (c) => SIZES.find((s) => s >= c) || SIZES.at(-1); let shown = 0;
  const draw = () => {
    strip.style.transform = `translate3d(${-(pos - 34) * step}px,0,0)`; const c = Math.round(pos * 2) / 2, s = sizeFor(c), m = MEASURES[s]; range.value = c; range.setAttribute('aria-valuetext', `${c} inches, size ${s}`);
    const air = m.chest - c; why.textContent = c > 46 ? `Your chest is ${c} in. Our largest measures ${m.chest} in, so it sits close. We have nothing larger yet.` : `Your chest is ${c} in. Size ${s} measures ${m.chest} in, so you have ${air} in of air.`;
    if (s !== shown) { shown = s; big.textContent = s; for (const k in m) { const e = $(`[data-m=${k}]`, tw); if (e) e.textContent = m[k]; } $$('[data-shirt]', tw).forEach((b) => b.classList.toggle('on', +b.dataset.shirt === s)); $('[data-use]', tw).textContent = `Use ${s} everywhere`; }
  };
  const tick = () => {
    if (drag) { run = false; return; }
    if (goal == null) { pos += v; v *= .93; if (pos < 34 || pos > 48) { pos = clamp(pos, 34, 48); v = 0; } if (Math.abs(v) < .012) goal = clamp(Math.round(pos * 2) / 2, 34, 48); } else { pos += (goal - pos) * .18; if (Math.abs(goal - pos) < .003) { pos = goal; draw(); run = false; return; } }
    draw(); requestAnimationFrame(tick);
  };
  const go = () => { if (still) { pos = goal ?? Math.round(pos * 2) / 2; return draw(); } if (!run) { run = true; requestAnimationFrame(tick); } };
  tape.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, p: pos, t: e.timeStamp }; goal = null; v = 0; tape.setPointerCapture(e.pointerId); });
  tape.addEventListener('pointermove', (e) => { if (!drag) return; const n = clamp(drag.p - (e.clientX - drag.x) / step, 34, 48); v = v * .6 + (n - pos) * .4; pos = n; draw(); });
  const up = () => { if (drag) { drag = null; v = clamp(v, -.35, .35); go(); } }; tape.addEventListener('pointerup', up); tape.addEventListener('pointercancel', up);
  range.addEventListener('input', () => { goal = +range.value; v = 0; go(); });
  $$('[data-shirt]', tw).forEach((b) => b.onclick = () => { goal = +b.dataset.shirt; v = 0; go(); });
  $('[data-use]', tw).onclick = (e) => { setSize(shown); e.target.textContent = `${shown} is your size now`; e.target.classList.add('done'); };
  draw();
}

showSize(); draw(); useFilter(true);

/* ---------- WhatsApp: one press, the message is ready ---------- */
const hello = (t) => 'Hello Moulvi, ' + t;
function ask() {
  const s = $('[data-piece]')?.dataset.piece, p = s && piece(s);
  if (p) { const z = !p.one && +$('.panel .tab input:checked')?.value; return hello(`I have a question about the ${p.name}${z ? ', size ' + z : ''}.`); }
  if ($('.pg-bag [data-bag]') && bag.length) return hello('I have a question about my bag: ' + bag.map((i) => `${i.n} x ${piece(i.s).name}${i.z ? ', size ' + i.z : ''}`).join('; ') + '.');
  return hello('I have a question.');
}
const chat = (t) => `https://wa.me/${WA || ''}?text=${encodeURIComponent(t)}`;
function send(t) {
  if (WA) return window.open(chat(t), '_blank', 'noopener');
  $('[data-wa-say]').textContent = t; $('[data-wa-go]').href = chat(t); open('wa');
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-wa]'), s = e.target.closest('[data-soon]');
  if (a && WA) a.href = chat(ask()); else if (a) { e.preventDefault(); send(ask()); }
  if (s) { $('dialog[open]')?.close(); toast(`The ${s.dataset.soon} link is still to come from Moulvi.`); }
});
const talk = $('[data-talk]');
if (talk) {
  const f = talk.elements, em = $('em', talk), check = () => { const m = f.text.value.trim() ? '' : 'Write a few words first.'; em.textContent = m; f.text.classList.toggle('bad', !!m); f.text.setAttribute('aria-invalid', !!m); return !m; };
  f.text.addEventListener('input', () => f.text.classList.contains('bad') && check());
  talk.addEventListener('submit', (e) => {
    e.preventDefault(); if (!check()) return f.text.focus();
    const n = f.name.value.trim(), b = f.about.value;
    send(`Hello Moulvi${n ? ', this is ' + n : ''}.${b ? ` It is about ${b}.` : ''}\n${f.text.value.trim()}`);
  });
}
// it pops up after a moment; on a phone's first screen it waits until he scrolls, so it never sits on the main button
const wab = $('.wa');
if (wab) {
  const met = (() => { try { return sessionStorage.getItem('moulvi.wa'); } catch { return 1; } })();
  const pop = () => {
    removeEventListener('scroll', far); wab.classList.add('on'); if (met || $('.piece')) return;   // on a piece there is a link with the same words already
    try { sessionStorage.setItem('moulvi.wa', 1); } catch { /* it says its name again on the next page */ }
    setTimeout(() => wab.classList.add('unroll'), 500); setTimeout(() => wab.classList.remove('unroll'), 5500);
  };
  const far = () => { if (scrollY > innerHeight * .5) pop(); };
  if ($('.hero') && innerWidth < 761) { addEventListener('scroll', far, { passive: true }); far(); } else setTimeout(pop, met ? 0 : 1800);
}
