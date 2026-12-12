// SMASH HOUSE — interactions & motion (vanilla JS, no dependencies)
// DATA comes from data.js (global window.DATA)
(function(){
"use strict";

const $  = (s, c=document) => c.querySelector(s);
const $$ = (s, c=document) => [...c.querySelectorAll(s)];
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const lerp  = (a,b,t) => a + (b-a)*t;
const ease  = t => t*t*(3-2*t);
const money = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") + "\u00a0DA";
const pad2  = n => String(n).padStart(2, "0");
const root  = document.documentElement;
const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
const D = window.DATA;

function toast(msg){
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2600);
}
// re-trigger a CSS animation class
function retrigger(el, cls="swap"){ el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

/* ==========================================================
   ONE SCROLL/RAF LOOP — every scroll-driven effect registers here
   ========================================================== */
const tickers = [];
let scrollY = window.scrollY, lastY = scrollY, velocity = 0, vh = window.innerHeight, vw = window.innerWidth;
window.addEventListener("resize", () => { vh = window.innerHeight; vw = window.innerWidth; }, {passive:true});
function loop(){
  scrollY = window.scrollY;
  velocity = lerp(velocity, scrollY - lastY, 0.18);
  lastY = scrollY;
  for (const fn of tickers) fn();
  requestAnimationFrame(loop);
}

/* ==========================================================
   SPLIT TEXT (word reveal)
   ========================================================== */
function splitWords(el){
  const nodes = [...el.childNodes]; el.textContent = ""; let i = 0;
  const wrap = node => {
    const w = document.createElement("span"); w.className = "w";
    const wi = document.createElement("span"); wi.className = "wi"; wi.style.setProperty("--i", i++);
    wi.append(node); w.append(wi); return w;
  };
  nodes.forEach(n => {
    if (n.nodeType === 3) {
      n.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) el.append(" ");
        else el.append(wrap(document.createTextNode(part)));
      });
    } else if (n.nodeName === "BR") el.append(n);
    else el.append(wrap(n));
  });
}
$$("[data-split]").forEach(splitWords);

/* ==========================================================
   PRELOADER
   ========================================================== */
(function loader(){
  const countEl = $("#loaderCount");
  const imgs = $$("#hero img, .tray-dish img");
  let target = 10, shown = 0, done = false;
  const start = performance.now();
  const MIN = reduced ? 0 : 1500;
  function update(){
    const loaded = imgs.filter(i => i.complete).length;
    target = Math.max(target, imgs.length ? (loaded / imgs.length) * 100 : 100);
    const elapsed = performance.now() - start;
    if (elapsed > 3800) target = 100;                     // never block longer than ~4s
    const cap = clamp((elapsed / MIN) * 100, 0, 100);      // keep the counter readable
    shown = lerp(shown, Math.min(target, cap), 0.12);
    if (Math.min(target, cap) >= 100 && shown > 99.4) shown = 100;
    countEl.textContent = Math.round(shown);
    if (shown >= 100 && !done) { done = true; setTimeout(finish, 180); return; }
    if (!done) requestAnimationFrame(update);
  }
  function finish(){
    root.classList.add("loaded");
    setTimeout(() => $(".hero-title").classList.add("split-in"), 350);
  }
  update();
})();

/* ==========================================================
   NAV — burger, hide on scroll down, active link, progress bar
   ========================================================== */
(function nav(){
  const wrap = $(".nav-wrap"), links = $("#navLinks"), burger = $("#burger"), bar = $("#progress");
  burger.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    burger.setAttribute("aria-expanded", open);
  });
  $$("#navLinks a").forEach(a => a.addEventListener("click", () => { links.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }));

  let acc = 0;
  tickers.push(() => {
    wrap.classList.toggle("scrolled", scrollY > 20);
    if (links.classList.contains("open")) { wrap.classList.remove("hide"); return; }
    acc = clamp(acc + velocity, -120, 120);
    if (scrollY < 120 || acc < -30) wrap.classList.remove("hide");
    else if (acc > 60) wrap.classList.add("hide");
    const max = document.documentElement.scrollHeight - vh;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  });

  const map = {menu:"#menu", shakes:"#shakes", kitchen:"#kitchen", find:"#find"};
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    $$("#navLinks a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
  }), {rootMargin: "-45% 0px -50% 0px"});
  Object.values(map).forEach(s => { const el = $(s); if (el) io.observe(el); });
})();

/* ==========================================================
   TICKER — speed reacts to scroll velocity & direction
   ========================================================== */
(function ticker(){
  const track = $("#tickerTrack");
  const set = D.ticker.map(t => `<span>${t}</span>`).join("");
  track.innerHTML = set + set + set + set;
  let x = 0, dir = 1;
  tickers.push(() => {
    if (reduced) return;
    if (Math.abs(velocity) > 0.5) dir = velocity > 0 ? 1 : -1;
    x -= (0.6 + Math.min(Math.abs(velocity) * 0.25, 14)) * dir;
    const half = track.scrollWidth / 2;
    if (half > 0) { if (x <= -half) x += half; if (x > 0) x -= half; }
    track.style.transform = `translate3d(${x}px,0,0)`;
  });
})();

/* ==========================================================
   OPEN / CLOSED (Africa/Algiers time)
   ========================================================== */
(function openStatus(){
  const el = $("#openText"), pill = $("#openPill");
  function check(){
    let now;
    try { now = new Date(new Date().toLocaleString("en-US", {timeZone: "Africa/Algiers"})); } catch(e) { now = new Date(); }
    const day = now.getDay(), h = now.getHours() + now.getMinutes()/60; // 5 = Friday
    let open = false, until = "00:00", opens = "11:00";
    if (day === 5) { open = h >= 14; until = "01:00"; opens = "14:00"; }
    else if (day === 6 && h < 1) { open = true; until = "01:00"; }       // Friday night spill-over
    else { open = h >= 11; until = "00:00"; }
    pill.classList.toggle("closed", !open);
    el.textContent = open ? `Open now · till ${until}` : `Closed · opens ${opens}`;
  }
  check(); setInterval(check, 60000);
})();

/* ==========================================================
   HERO — rotating tray with centre plate
   ========================================================== */
const heroDishes = D.dishes.slice(0, 8);
let heroIdx = 0, heroRot = 0, heroTarget = 0;
const tray = $("#tray");
(function hero(){
  const step = 360 / heroDishes.length;
  tray.innerHTML = heroDishes.map((d, i) => {
    const ang = i * step;
    return `<div class="tray-dish${i===0?" active":""}" data-i="${i}" style="transform:rotate(${ang}deg) translateY(-155%) rotate(${-ang}deg)" role="button" tabindex="0" aria-label="${d.name}"><img src="${d.img}" alt="${d.name}" draggable="false"/></div>`;
  }).join("");
  $("#heroProgress").innerHTML = heroDishes.map((_, i) => `<i class="${i===0?"on":""}"></i>`).join("");
  $$(".tray-dish", tray).forEach(el => el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goHero(+el.dataset.i); } }));

  function render(animate=true){
    const d = heroDishes[heroIdx];
    $("#heroIdx").textContent = pad2(heroIdx + 1);
    $("#heroTitleA").textContent = d.name;
    $("#heroDesc").textContent = d.desc;
    $("#heroPrice").textContent = money(d.price);
    $("#trayCenterImg").src = d.img; $("#trayCenterImg").alt = d.name;
    $$("#heroProgress i").forEach((el, i) => el.classList.toggle("on", i === heroIdx));
    $$(".tray-dish", tray).forEach((el, i) => el.classList.toggle("active", i === heroIdx));
    if (animate) { retrigger($(".hero-dish-name")); retrigger($("#heroDesc")); retrigger($("#trayCenter")); }
  }
  window.goHero = function(i){
    heroIdx = ((i % heroDishes.length) + heroDishes.length) % heroDishes.length;
    let t = -heroIdx * step;
    while (t - heroRot > 180) t -= 360;
    while (t - heroRot < -180) t += 360;
    heroTarget = t; render();
  };
  $("#heroPrev").addEventListener("click", () => goHero(heroIdx - 1));
  $("#heroNext").addEventListener("click", () => goHero(heroIdx + 1));
  $("#viewDish").addEventListener("click", e => {
    const d = heroDishes[heroIdx];
    addToTray(d.id, $("#trayCenterImg"));
    toast(`${d.name} added · ${money(d.price)}`);
  });

  // drag to spin (tap a plate = select it)
  const stage = $(".hero-stage");
  let down = false, sx = 0, sy = 0, startRot = 0, moved = false, downTarget = null;
  stage.addEventListener("pointerdown", e => {
    down = true; moved = false; sx = e.clientX; sy = e.clientY; startRot = heroTarget;
    downTarget = e.target.closest(".tray-dish");
  });
  window.addEventListener("pointermove", e => {
    if (!down) return;
    const dx = e.clientX - sx;
    if (!moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - sy)) { moved = true; stage.setPointerCapture && stage.setPointerCapture(e.pointerId); }
    if (moved) { heroTarget = startRot + dx * 0.45; heroRot = heroTarget; }
  });
  window.addEventListener("pointerup", () => {
    if (!down) return; down = false;
    if (!moved) { if (downTarget) goHero(+downTarget.dataset.i); return; }
    const snapped = Math.round(heroTarget / step) * step;
    heroIdx = ((Math.round(-snapped / step) % heroDishes.length) + heroDishes.length) % heroDishes.length;
    heroTarget = snapped; render();
  });

  // gentle auto-advance until the user interacts
  let auto = setInterval(() => goHero(heroIdx + 1), 5200);
  ["pointerdown", "keydown"].forEach(ev => stage.addEventListener(ev, () => { clearInterval(auto); auto = null; }, {once:true}));
  [$("#heroPrev"), $("#heroNext")].forEach(b => b.addEventListener("click", () => { clearInterval(auto); }));

  tickers.push(() => {
    heroRot = lerp(heroRot, heroTarget, 0.085);
    tray.style.transform = `rotate(${heroRot}deg)`;
  });
  render(false);
})();

/* ==========================================================
   STATS — animated counters
   ========================================================== */
(function stats(){
  const grid = $("#statsGrid");
  grid.classList.add("stagger");
  grid.innerHTML = D.stats.map((s, i) => `
    <div class="stat" style="--i:${i}"><div class="stat-num"><span data-count="${s.value}" data-dec="${s.decimals||0}">0</span><sup>${s.suffix}</sup></div><p>${s.label}</p></div>`).join("");
  const fmt = (v, dec) => dec ? v.toFixed(dec) : String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    grid.classList.add("in");
    $$("[data-count]", grid).forEach((el, i) => {
      const to = +el.dataset.count, dec = +el.dataset.dec, dur = 1800, t0 = performance.now() + i * 120;
      (function step(now){
        const t = clamp((now - t0) / dur, 0, 1), e2 = 1 - Math.pow(1 - t, 4);
        el.textContent = fmt(to * e2, dec);
        if (t < 1) requestAnimationFrame(step);
      })(performance.now());
    });
  }), {threshold: .35});
  io.observe(grid);
})();

/* ==========================================================
   SET YOUR TRAY
   ========================================================== */
const order = {};
let activeCat = "burgers";
const traySpots = [{x:24,y:26},{x:52,y:22},{x:78,y:30},{x:30,y:66},{x:58,y:62},{x:82,y:70},{x:44,y:44},{x:14,y:48}];
const dishById = id => D.dishes.find(d => d.id === id);
function renderTabs(){
  $("#tabs").innerHTML = D.categories.map(c => `<button role="tab" aria-selected="${c.id===activeCat}" data-cat="${c.id}" class="${c.id===activeCat?"on":""}">${c.label}</button>`).join("");
  $$("#tabs button").forEach(b => b.addEventListener("click", () => { activeCat = b.dataset.cat; renderTabs(); renderDishList(); }));
}
function renderDishList(){
  const list = D.dishes.filter(d => d.cat === activeCat);
  $("#dishList").innerHTML = list.map((d, i) => `
    <div class="dish-row" style="animation-delay:${i*60}ms">
      <img src="${d.img}" alt="${d.name}" loading="lazy"/>
      <div><h4>${d.name}</h4><p>${d.desc}</p></div>
      <span class="dish-price">${money(d.price)}</span>
      <button class="add-btn" data-id="${d.id}" aria-label="Add ${d.name}">+</button>
    </div>`).join("");
  $$("#dishList .add-btn").forEach(b => b.addEventListener("click", () => addToTray(b.dataset.id, b.closest(".dish-row").querySelector("img"))));
}
function flyTo(srcImg){
  if (reduced || !srcImg) return;
  const board = $("#bigTray"); const r1 = srcImg.getBoundingClientRect(), r2 = board.getBoundingClientRect();
  if (r2.bottom < 0 || r2.top > vh) return; // tray not visible — skip the flight
  const f = srcImg.cloneNode(); f.className = "flyer"; f.removeAttribute("loading");
  const size = Math.min(r1.width, 90);
  Object.assign(f.style, {left: r1.left + r1.width/2 - size/2 + "px", top: r1.top + r1.height/2 - size/2 + "px", width: size + "px", height: size + "px"});
  document.body.append(f);
  const dx = r2.left + r2.width/2 - (r1.left + r1.width/2), dy = r2.top + r2.height/2 - (r1.top + r1.height/2);
  requestAnimationFrame(() => { f.style.transform = `translate(${dx}px,${dy}px) scale(.5) rotate(200deg)`; f.style.opacity = ".2"; });
  setTimeout(() => f.remove(), 800);
}
window.addToTray = function(id, srcImg){
  order[id] = (order[id] || 0) + 1;
  flyTo(srcImg);
  setTimeout(renderTray, reduced ? 0 : 450);
};
function renderTray(){
  const entries = Object.entries(order);
  const qty = entries.reduce((s, [, q]) => s + q, 0);
  const total = entries.reduce((s, [id, q]) => s + dishById(id).price * q, 0);
  $("#ticketCount").textContent = `${qty} item${qty===1?"":"s"}`;
  const tot = $("#ticketTotal"); tot.textContent = money(total); if (qty) retrigger(tot, "bump");
  $("#bigTray").classList.toggle("has-items", qty > 0);
  if (!entries.length) {
    $("#ticketLines").innerHTML = `<p class="ticket-empty">Nothing yet — tap + to add.</p>`;
    $("#bigTrayInner").innerHTML = ""; return;
  }
  $("#ticketLines").innerHTML = entries.map(([id, q]) => {
    const d = dishById(id);
    return `<div class="ticket-line"><span>${q>1?`${q} × `:""}${d.name}</span><strong>${money(d.price*q)}</strong></div>`;
  }).join("");
  $("#bigTrayInner").innerHTML = entries.slice(0, traySpots.length).map(([id, q], i) => {
    const d = dishById(id), s = traySpots[i];
    return `<div class="placed" style="left:${s.x}%;top:${s.y}%"><img src="${d.img}" alt="${d.name}"/>${q>1?`<span class="placed-badge">×${q}</span>`:""}</div>`;
  }).join("");
}
$("#clearTray").addEventListener("click", () => { Object.keys(order).forEach(k => delete order[k]); renderTray(); });
$("#orderWithBooking").addEventListener("click", () => {
  const entries = Object.entries(order);
  if (!entries.length) { toast("Add at least one dish first"); return; }
  const total = entries.reduce((s, [id, q]) => s + dishById(id).price * q, 0);
  $("#bookingNote").textContent = `Pre-order attached · ${money(total)} · ` + entries.map(([id, q]) => `${q}× ${dishById(id).name}`).join(", ");
  $("#booking").scrollIntoView({behavior: "smooth"});
  toast("Tray attached to your booking");
});
renderTabs(); renderDishList(); renderTray();

/* ==========================================================
   COMBOS — with 3D tilt
   ========================================================== */
(function combos(){
  const grid = $("#comboGrid"); grid.classList.add("stagger");
  grid.innerHTML = D.combos.map((c, i) => `
    <article class="combo-card" style="--i:${i}">
      <div class="combo-inner">
        <div class="combo-media"><img src="${c.img}" alt="${c.name}" loading="lazy"/><span class="combo-tag">${c.tag}</span><span class="combo-rate">★ ${c.rating} · ${c.votes}</span></div>
        <div class="combo-body"><span class="combo-cat">${c.cat}</span><h4>${c.name}</h4><p>${c.meta}</p>
          <div class="combo-price"><strong>${money(c.price)}</strong><s>${money(c.was)}</s><span class="save">−${money(c.was - c.price)}</span></div>
        </div>
      </div>
    </article>`).join("");
  if (!finePointer || reduced) return;
  $$(".combo-card", grid).forEach(card => {
    const inner = $(".combo-inner", card);
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      inner.style.transform = `perspective(900px) rotateY(${px*10}deg) rotateX(${-py*10}deg) translateY(-6px)`;
    });
    card.addEventListener("pointerleave", () => { inner.style.transform = ""; });
  });
})();

/* ==========================================================
   HOW WE SMASH — sticky stacked cards that shrink as you scroll
   ========================================================== */
(function steps(){
  const stack = $("#stepsStack");
  stack.innerHTML = D.steps.map((s, i) => `
    <article class="step-card" style="--i:${i}">
      <div class="step-copy"><span class="step-n">${s.n}</span><div><h3>${s.title}</h3><p>${s.body}</p></div></div>
      <div class="step-media"><img src="${s.img}" alt="${s.title}" loading="lazy"/></div>
    </article>`).join("");
  const cards = $$(".step-card", stack);
  tickers.push(() => {
    if (reduced) return;
    cards.forEach((card, i) => {
      const next = cards[i + 1]; if (!next) return;
      const r = card.getBoundingClientRect(), nr = next.getBoundingClientRect();
      const p = clamp((r.bottom - nr.top) / r.height, 0, 1);
      card.style.transform = `scale(${1 - p * 0.07})`;
      card.style.filter = `brightness(${1 - p * 0.3})`;
    });
  });
})();

/* ==========================================================
   STRIPS — expanding photo panels
   ========================================================== */
(function strips(){
  $("#strips").innerHTML = D.strips.map((s, i) => `
    <div class="strip${i===0?" open":""}" tabindex="0" role="button" aria-label="${s.title}">
      <img src="${s.img}" alt="${s.title}" loading="lazy"/>
      <span class="strip-num">${pad2(i+1)}</span>
      <span class="strip-label">${s.label}</span>
      <span class="strip-title">${s.title}</span>
    </div>`).join("");
  $$(".strip").forEach(el => {
    const open = () => { $$(".strip").forEach(x => x.classList.remove("open")); el.classList.add("open"); };
    if (finePointer) el.addEventListener("mouseenter", open);
    el.addEventListener("click", open);
    el.addEventListener("keydown", e => { if (e.key === "Enter") open(); });
  });
})();

/* ==========================================================
   SHAKE REEL — vertical scroll → horizontal, jelly skew
   ========================================================== */
(function reel(){
  const words = ["Wildly", "Seriously", "Stupidly", "Properly"];
  let wi = 0, wc = 0, del = false;
  const tw = $("#typeWord");
  (function type(){
    const w = words[wi];
    tw.textContent = w.slice(0, wc) || "\u00a0";
    if (!del) { wc++; if (wc > w.length) { del = true; return setTimeout(type, 1400); } }
    else { wc--; if (wc === 0) { del = false; wi = (wi + 1) % words.length; } }
    setTimeout(type, del ? 45 : 95);
  })();

  const track = $("#reelTrack"), sec = $("#shakes");
  track.innerHTML = D.shakes.map((s, i) => `
    <article class="shake-card" style="--rot:${i%2? 2.2 : -2.2}deg">
      <div class="shake-media"><img src="${s.img}" alt="${s.name}" loading="lazy"/><span class="shake-num">${pad2(i+1)}</span><span class="shake-price">${money(s.price)}</span></div>
      <h4>${s.name}</h4><p>${s.note}</p>
    </article>`).join("");
  let x = 0, skew = 0;
  const n = D.shakes.length;
  tickers.push(() => {
    const r = sec.getBoundingClientRect();
    if (r.bottom < -50 || r.top > vh + 50) return;
    const total = sec.offsetHeight - vh;
    const p = clamp(-r.top / total, 0, 1);
    const max = Math.max(0, track.scrollWidth - vw + 80);
    x = lerp(x, -p * max, 0.12);
    skew = lerp(skew, reduced ? 0 : clamp(-velocity * 0.12, -7, 7), 0.15);
    track.style.transform = `translate3d(${x}px,0,0) skewX(${skew}deg)`;
    $("#reelBarFill").style.width = (p * 100) + "%";
    $("#reelCount").textContent = `${pad2(clamp(Math.round(p * (n - 1)) + 1, 1, n))} / ${pad2(n)}`;
  });
})();

/* ==========================================================
   OFFERS
   ========================================================== */
(function offers(){
  let idx = 0, timer;
  const card = $("#offerCard");
  function render(anim=true){
    const o = D.offers[idx];
    $("#offerKicker").textContent = o.kicker; $("#offerTitle").textContent = o.title;
    $("#offerBody").textContent = o.body; $("#offerCta").textContent = o.cta;
    $("#offerImg").src = o.img; $("#offerBadge").textContent = o.badge;
    $("#offerDots").innerHTML = D.offers.map((_, i) => `<i class="${i===idx?"on":""}"></i>`).join("");
    if (anim) retrigger(card);
  }
  const go = d => { idx = (idx + d + D.offers.length) % D.offers.length; render(); restart(); };
  const restart = () => { clearInterval(timer); timer = setInterval(() => { idx = (idx + 1) % D.offers.length; render(); }, 6500); };
  $("#offerPrev").addEventListener("click", () => go(-1));
  $("#offerNext").addEventListener("click", () => go(1));
  card.addEventListener("mouseenter", () => clearInterval(timer));
  card.addEventListener("mouseleave", restart);
  // swipe on touch
  let sx = null;
  card.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, {passive:true});
  card.addEventListener("touchend", e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); sx = null; });
  render(false); restart();
})();

/* ==========================================================
   MENU BOOK — scroll-driven 3D page turns
   ========================================================== */
(function book(){
  const ch = D.bookChapters, n = ch.length;
  const book = $("#book"), sec = $("#bookScroll");
  const page = c => `<div class="face front page"><p class="page-k">Chapter ${pad2(ch.indexOf(c)+1)}</p><h4>${c.title}</h4><ul>${c.items.map(([name, p]) => `<li><span>${name}</span><b>${money(p)}</b></li>`).join("")}</ul><p class="page-foot">100% halal · prices include taxes · ask us about allergens</p></div>`;
  const photo = c => `<div class="face back"><img src="${c.img}" alt="${c.title}" loading="lazy"/><span class="page-tag">${c.title}</span></div>`;
  const cover = `<div class="leaf" data-k="0"><div class="face front cover-front"><span class="cover-sub">Menu · قائمة الطعام</span><div class="cover-logo">Smash<em>House</em></div><span class="cover-ar">قسنطينة · Constantine</span></div>${photo(ch[0])}</div>`;
  const leaves = ch.map((c, i) => `<div class="leaf" data-k="${i+1}">${page(c)}${i < n-1 ? photo(ch[i+1]) : `<div class="face back cover-front"><div class="cover-logo">Bon<em>appétit</em></div><span class="cover-ar">بالصحة</span></div>`}</div>`).join("");
  book.innerHTML = cover + leaves;
  const all = $$(".leaf", book);
  $("#bookChips").innerHTML = ch.map((c, i) => `<button data-i="${i}" class="${i===0?"on":""}">${c.label}</button>`).join("");
  const chips = $$("#bookChips button");
  let P = 0, lastChip = -1;
  tickers.push(() => {
    const r = sec.getBoundingClientRect();
    if (r.bottom < -50 || r.top > vh + 50) return;
    const total = sec.offsetHeight - vh;
    const target = clamp(-r.top / total, 0, 1) * (n + 0.3);
    P = lerp(P, clamp(target, 0, n), 0.1);
    const open = clamp(P, 0, 1);
    book.style.transform = `translateX(${-25 * (1 - ease(open))}%)`;
    book.style.setProperty("--spine", open);
    all.forEach((leaf, j) => {
      const t = j < n ? clamp(P - j, 0, 1) : 0;
      const e = ease(t);
      leaf.style.transform = `rotateY(${-180 * e}deg)` + (t > 0 && t < 1 ? ` translateZ(${Math.sin(Math.PI * e) * 40}px)` : "");
      leaf.style.zIndex = t <= 0 ? (all.length - j) : t >= 1 ? (j + 1) : 100;
    });
    const c = clamp(Math.round(P) - 1, 0, n - 1);
    if (c !== lastChip) { chips.forEach((b, i) => b.classList.toggle("on", i === c)); lastChip = c; }
  });
  chips.forEach(b => b.addEventListener("click", () => {
    const i = +b.dataset.i, top = sec.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({top: top + (sec.offsetHeight - vh) * ((i + 1) / (n + 0.3)), behavior: "smooth"});
  }));
})();

/* ==========================================================
   FLAME & FROST — drag comparison wipe (auto-sweeps until touched)
   ========================================================== */
(function wipe(){
  const frame = $("#wipeFrame"), flame = $("#wipeFlame"), handle = $("#wipeHandle");
  let pos = 50, target = 50, dragging = false, auto = true;
  const set = e => { const r = frame.getBoundingClientRect(); target = clamp(((e.clientX - r.left) / r.width) * 100, 3, 97); };
  frame.addEventListener("pointerdown", e => { if (e.target.closest("a")) return; dragging = true; auto = false; frame.setPointerCapture(e.pointerId); set(e); });
  frame.addEventListener("pointermove", e => { if (dragging) set(e); else if (finePointer && !auto) set(e); });
  frame.addEventListener("pointerup", () => dragging = false);
  frame.addEventListener("pointercancel", () => dragging = false);
  tickers.push(() => {
    const r = frame.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    if (auto && !reduced) target = 50 + Math.sin(performance.now() / 1600) * 26;
    pos = lerp(pos, target, 0.1);
    flame.style.clipPath = `inset(0 ${100 - pos}% 0 0)`;
    handle.style.left = pos + "%";
  });
})();

/* ==========================================================
   GALLERY — three columns drifting at different speeds
   ========================================================== */
(function gallery(){
  const wrap = $("#galleryCols"), cols = [[], [], []];
  D.gallery.forEach((src, i) => cols[i % 3].push(src));
  wrap.innerHTML = cols.map(c => `<div class="g-col">${c.map(src => `<figure class="g-item" style="margin:0"><img src="${src}" alt="Smash House food" loading="lazy"/></figure>`).join("")}</div>`).join("");
  const colEls = $$(".g-col", wrap), speeds = [-1, 0.9, -0.6], sec = $("#gallery");
  tickers.push(() => {
    if (reduced) return;
    const r = sec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    const p = (vh - r.top) / (vh + r.height) - 0.5;
    colEls.forEach((c, i) => c.style.transform = `translate3d(0,${p * speeds[i] * 360}px,0)`);
  });
})();

/* ==========================================================
   MOOD — endless cards
   ========================================================== */
(function mood(){
  const cards = [...D.moods, ...D.moods];
  $("#moodTrack").innerHTML = cards.map(m => `
    <article class="mood-card" tabindex="0">
      <img src="${m.img}" alt="${m.title}" loading="lazy"/>
      <span class="mood-pill">${m.day}</span><span class="mood-cat">${m.cat}</span>
      <div class="mood-body"><h4>${m.title}</h4><div class="mood-details"><div><p><strong>${m.when}</strong> — ${m.desc}</p></div></div></div>
    </article>`).join("");
  $$(".mood-card").forEach(c => c.addEventListener("click", () => {
    const was = c.classList.contains("open");
    $$(".mood-card").forEach(x => x.classList.remove("open"));
    if (!was) c.classList.add("open");
  }));
})();

/* ==========================================================
   FIND US — branches + maps
   ========================================================== */
(function find(){
  const grid = $("#findGrid"); grid.classList.add("stagger");
  grid.innerHTML = D.locations.map((l, i) => `
    <article class="branch" style="--i:${i}">
      <div class="branch-info">
        <h3 class="branch-name">${l.name}</h3><span class="branch-ar">${l.arabic}</span>
        <p class="branch-addr">${l.address}<span>${l.city}</span></p>
        <div class="branch-hours">${l.hours.map(([d, h]) => `<div><b>${d}</b>${h}</div>`).join("")}</div>
        <p class="branch-note">${l.note}</p>
        <div class="branch-actions">
          <a class="btn btn-ink" href="${l.link}" target="_blank" rel="noopener">Directions <span class="btn-arrow">↗</span></a>
          <a class="btn btn-line" href="tel:${D.brand.phoneHref}">Call ${D.brand.phone}</a>
        </div>
      </div>
      <iframe src="${l.map}" title="Map — Smash House ${l.name}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
    </article>`).join("");
})();

/* ==========================================================
   BOOKING
   ========================================================== */
(function booking(){
  const today = new Date();
  const days = [...Array(7)].map((_, i) => { const d = new Date(today); d.setDate(d.getDate() + i); return d; });
  const timesFor = d => d.getDay() === 5 ? ["14:00","15:00","19:00","20:00","21:00","22:00","23:00","00:00"] : ["12:00","13:00","14:00","19:00","20:00","21:00","22:00","23:00"];
  let selBranch = 0, selDay = 0, selTime = 3, selZone = "ground", guests = 2;
  const fmt = d => d.toLocaleDateString("en-GB", {weekday: "short", day: "numeric", month: "short"});
  function render(){
    const times = timesFor(days[selDay]); selTime = clamp(selTime, 0, times.length - 1);
    $("#branchChips").innerHTML = D.locations.map((l, i) => `<button data-i="${i}" class="${i===selBranch?"on":""}">${l.name}</button>`).join("");
    $("#dateChips").innerHTML = days.map((d, i) => `<button data-i="${i}" class="${i===selDay?"on":""}">${i===0?"Today":i===1?"Tomorrow":fmt(d)}</button>`).join("");
    $("#timeChips").innerHTML = times.map((t, i) => `<button data-i="${i}" class="${i===selTime?"on":""}">${t}</button>`).join("");
    $("#zoneGrid").innerHTML = D.zones.map(z => `<button class="zone${z.id===selZone?" on":""}" data-id="${z.id}"><img src="${z.img}" alt="${z.label}" loading="lazy"/><span>${z.label}</span></button>`).join("");
    $("#guestCount").textContent = guests;
    const zone = D.zones.find(z => z.id === selZone).label, loc = D.locations[selBranch];
    $("#bookingTicket").innerHTML = `<b>${fmt(days[selDay])} · ${times[selTime]}</b> — ${guests} guest${guests>1?"s":""} · ${zone} · ${loc.name}, ${loc.address}`;
    $$("#branchChips button").forEach(b => b.addEventListener("click", () => { selBranch = +b.dataset.i; render(); }));
    $$("#dateChips button").forEach(b => b.addEventListener("click", () => { selDay = +b.dataset.i; render(); }));
    $$("#timeChips button").forEach(b => b.addEventListener("click", () => { selTime = +b.dataset.i; render(); }));
    $$("#zoneGrid .zone").forEach(b => b.addEventListener("click", () => { selZone = b.dataset.id; render(); }));
  }
  $("#guestMinus").addEventListener("click", () => { guests = clamp(guests - 1, 1, 20); render(); });
  $("#guestPlus").addEventListener("click", () => { guests = clamp(guests + 1, 1, 20); render(); });
  $("#requestTable").addEventListener("click", () => {
    const name = $("#bookName").value.trim(), phone = $("#bookPhone").value.replace(/[\s.-]/g, "");
    if (!name) { toast("Add your name"); $("#bookName").focus(); return; }
    if (!/^(\+213|0)[2-7]\d{7,8}$/.test(phone)) { toast("Enter an Algerian number, e.g. 0555 12 34 56"); $("#bookPhone").focus(); return; }
    const t = timesFor(days[selDay])[selTime];
    $("#bookingTicket").innerHTML = `<strong>Request sent ✓</strong> — ${fmt(days[selDay])} · ${t} · ${guests} guests · ${D.locations[selBranch].name} · ${name}. We'll confirm by SMS.`;
    toast(`Saha ${name}! We'll confirm by SMS.`);
  });
  render();
})();

/* ==========================================================
   REVEALS — words, images (clip), blocks, staggered grids
   ========================================================== */
(function reveals(){
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    if (el.hasAttribute("data-split")) el.classList.add("split-in"); else el.classList.add("in");
    io.unobserve(el);
  }), {threshold: .18, rootMargin: "0px 0px -6% 0px"});
  $$("[data-split]:not(.hero-title), [data-clip], .reveal, .stagger:not(#statsGrid)").forEach(el => io.observe(el));
})();

/* ==========================================================
   PARALLAX — any [data-speed] element (uses CSS `translate`
   so it never fights with transforms set in CSS)
   ========================================================== */
(function parallax(){
  if (reduced) return;
  const els = $$("[data-speed]");
  tickers.push(() => {
    els.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const off = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.speed);
      el.style.translate = `0 ${off.toFixed(1)}px`;
    });
  });
})();

/* ==========================================================
   MAGNETIC BUTTONS (desktop only)
   ========================================================== */
(function magnetic(){
  if (!finePointer || reduced) return;
  document.addEventListener("pointermove", e => {
    const b = e.target.closest && e.target.closest(".btn, .round-btn");
    $$(".btn.mag, .round-btn.mag").forEach(x => { if (x !== b) { x.classList.remove("mag"); x.style.setProperty("--mx", "0px"); x.style.setProperty("--my", "0px"); } });
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.classList.add("mag");
    b.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1) + "px");
    b.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1) + "px");
  });
})();

requestAnimationFrame(loop);
})();
