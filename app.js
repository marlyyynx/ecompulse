// SMASH HOUSE — interactions
const $ = (s, c=document) => c.querySelector(s);
const $$ = (s, c=document) => [...c.querySelectorAll(s)];
const money = n => "$" + n.toFixed(2);
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const lerp = (a,b,t)=>a+(b-a)*t;
// DATA comes from data.js (global)

function toast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove("show"),2600); }

/* ---------- NAV ---------- */
$("#burger").addEventListener("click",()=>{
  const l=$("#navLinks"); const open=l.classList.toggle("open");
  $("#burger").setAttribute("aria-expanded",open);
});
$$("#navLinks a").forEach(a=>a.addEventListener("click",()=>$("#navLinks").classList.remove("open")));

/* ---------- TICKER ---------- */
(function(){
  const items=[...DATA.ticker, ...DATA.ticker];
  $("#tickerTrack").innerHTML = items.map(t=>`<span>◆ ${t}</span>`).join("");
})();

/* ---------- HERO ROTATING TRAY ---------- */
const heroDishes = DATA.dishes.slice(0,8);
let heroIdx = 0, heroRot = 0, heroTarget = 0;
const tray = $("#tray");
function buildTray(){
  tray.innerHTML = heroDishes.map((d,i)=>{
    const ang = (i/heroDishes.length)*360;
    return `<div class="tray-dish${i===0?' active':''}" data-i="${i}" style="transform:rotate(${ang}deg) translateY(-150%) rotate(${-ang}deg)" role="button" tabindex="0" aria-label="${d.name}"><img src="${d.img}" alt="${d.name}" loading="eager"/></div>`;
  }).join("");
  $$(".tray-dish",tray).forEach(el=>{
    el.addEventListener("click",()=>goHero(+el.dataset.i));
    el.addEventListener("keydown",e=>{ if(e.key==="Enter") goHero(+el.dataset.i); });
  });
  $("#heroProgress").innerHTML = heroDishes.map((_,i)=>`<i class="${i===0?'on':''}"></i>`).join("");
}
function renderHero(){
  const d = heroDishes[heroIdx];
  $("#heroIdx").textContent = String(heroIdx+1).padStart(2,"0");
  $("#heroTitleA").textContent = d.short.split(" ").slice(0,2).join(" ") || d.short;
  $("#heroTitleB").textContent = d.short.split(" ").slice(2).join(" ") || d.name.split(" ").slice(-1)[0];
  $("#heroDesc").textContent = d.desc;
  $("#heroPrice").textContent = money(d.price);
  $$("#heroProgress i").forEach((el,i)=>el.classList.toggle("on",i===heroIdx));
  $$(".tray-dish",tray).forEach((el,i)=>el.classList.toggle("active",i===heroIdx));
  tray.style.transform = `rotate(${heroRot}deg)`;
}
function goHero(i){
  heroIdx = ((i%heroDishes.length)+heroDishes.length)%heroDishes.length;
  heroTarget = -heroIdx*(360/heroDishes.length);
  // shortest path
  while(heroTarget - heroRot > 180) heroTarget -= 360;
  while(heroTarget - heroRot < -180) heroTarget += 360;
  renderHero();
}
$("#heroPrev").addEventListener("click",()=>goHero(heroIdx-1));
$("#heroNext").addEventListener("click",()=>goHero(heroIdx+1));
$("#viewDish").addEventListener("click",()=>{
  const d=heroDishes[heroIdx];
  toast(`${d.name} · ${money(d.price)} — added to your tray`);
  addToTray(d.id);
});
(function dragTray(){
  let down=false, startX=0, startRot=0;
  const stage=$(".hero-stage");
  stage.addEventListener("pointerdown",e=>{ down=true; startX=e.clientX; startRot=heroTarget; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener("pointermove",e=>{ if(!down) return; const dx=e.clientX-startX; heroTarget=startRot+dx*0.4; heroRot=heroTarget; tray.style.transform=`rotate(${heroRot}deg)`; });
  stage.addEventListener("pointerup",()=>{ if(!down) return; down=false; const step=360/heroDishes.length; const snapped=Math.round(heroTarget/step)*step; heroIdx=((Math.round(-snapped/step)%heroDishes.length)+heroDishes.length)%heroDishes.length; heroTarget=snapped; renderHero(); });
})();
(function heroLoop(){ heroRot=lerp(heroRot,heroTarget,0.08); tray.style.transform=`rotate(${heroRot}deg)`; requestAnimationFrame(heroLoop); })();
buildTray(); renderHero();

/* ---------- SET YOUR TRAY ---------- */
const order = {}; // id -> qty
let activeCat = "burgers";
function renderTabs(){
  $("#tabs").innerHTML = DATA.categories.map(c=>`<button role="tab" data-cat="${c.id}" class="${c.id===activeCat?'on':''}">${c.label}</button>`).join("");
  $$("#tabs button").forEach(b=>b.addEventListener("click",()=>{ activeCat=b.dataset.cat; renderTabs(); renderDishList(); }));
}
function renderDishList(){
  const list = DATA.dishes.filter(d=>d.cat===activeCat);
  $("#dishList").innerHTML = list.map(d=>`
    <div class="dish-row">
      <img src="${d.img}" alt="${d.name}"/>
      <div><h4>${d.name.toUpperCase()}</h4><p>${d.desc}</p></div>
      <span class="dish-price">${money(d.price)}</span>
      <button class="add-btn" data-id="${d.id}" aria-label="Add ${d.name}">+</button>
    </div>`).join("") || `<p style="color:var(--muted)">No dishes here yet.</p>`;
  $$("#dishList .add-btn").forEach(b=>b.addEventListener("click",()=>addToTray(b.dataset.id)));
}
const traySpots = [
  {x:33,y:12},{x:68,y:22},{x:78,y:55},{x:62,y:78},{x:28,y:72},{x:14,y:42},{x:50,y:50},{x:45,y:30}
];
function addToTray(id){
  order[id]=(order[id]||0)+1;
  renderTray();
}
function renderTray(){
  const entries = Object.entries(order);
  const totalQty = entries.reduce((s,[,q])=>s+q,0);
  const total = entries.reduce((s,[id,q])=>s + DATA.dishes.find(d=>d.id===id).price*q,0);
  $("#ticketCount").textContent = `${totalQty} ITEM${totalQty===1?"":"S"}`;
  $("#ticketTotal").textContent = money(total);
  if(!entries.length){
    $("#ticketLines").innerHTML = `<p class="ticket-empty">Your tray is empty — add something tasty.</p>`;
    $("#bigTrayInner").innerHTML = "";
    return;
  }
  $("#ticketLines").innerHTML = entries.map(([id,q])=>{
    const d=DATA.dishes.find(x=>x.id===id);
    return `<div class="ticket-line"><span>${q>1?`${q} × `:""}${d.name}</span><strong>${money(d.price*q)}</strong></div>`;
  }).join("");
  $("#bigTrayInner").innerHTML = entries.map(([id,q],i)=>{
    const d=DATA.dishes.find(x=>x.id===id);
    const s=traySpots[i%traySpots.length];
    return `<div class="placed" style="left:${s.x}%;top:${s.y}%"><img src="${d.img}" alt="${d.name}"/>${q>1?`<span class="placed-badge">×${q}</span>`:""}</div>`;
  }).join("");
}
$("#clearTray").addEventListener("click",()=>{ Object.keys(order).forEach(k=>delete order[k]); renderTray(); });
$("#orderWithBooking").addEventListener("click",()=>{
  const entries=Object.entries(order);
  if(!entries.length){ toast("Add at least one dish first"); return; }
  const total=entries.reduce((s,[id,q])=>s+DATA.dishes.find(d=>d.id===id).price*q,0);
  const names=entries.map(([id,q])=>`${q}× ${DATA.dishes.find(d=>d.id===id).name}`).join(", ");
  $("#bookingNote").textContent = `Pre-order · ${money(total)} · ${names}`;
  $("#booking").scrollIntoView({behavior:"smooth"});
  toast("Tray attached to your booking");
});
renderTabs(); renderDishList(); renderTray();

/* ---------- KITCHEN COMBOS ---------- */
$("#comboGrid").innerHTML = DATA.combos.map(c=>`
  <article class="combo-card reveal">
    <div class="combo-media"><img src="${c.img}" alt="${c.name}" loading="lazy"/><span class="combo-tag">${c.tag}</span><span class="combo-cat">${c.cat}</span><span class="combo-rate">${c.rating} ★ | ${c.votes}</span></div>
    <div class="combo-body"><h4>${c.name}</h4><p>${c.meta}</p>
      <div class="combo-price"><s>${money(c.was)}</s><strong>${money(c.price)}</strong><span class="save">Save ${money(c.was-c.price)}</span></div>
    </div>
  </article>`).join("");

/* ---------- STRIPS ---------- */
function renderStrips(){
  $("#strips").innerHTML = DATA.strips.map((s,i)=>`
    <div class="strip${i===1?' open':''}" data-id="${s.id}" tabindex="0" role="button" aria-label="${s.title}">
      <img src="${s.img}" alt="${s.title}" loading="lazy"/>
      <span class="strip-label">${s.label}</span>
      <span class="strip-title">${s.title}</span>
    </div>`).join("");
  $$(".strip").forEach(el=>{
    const open=()=>{ $$(".strip").forEach(x=>x.classList.remove("open")); el.classList.add("open"); };
    el.addEventListener("mouseenter",open);
    el.addEventListener("click",open);
    el.addEventListener("keydown",e=>{ if(e.key==="Enter") open(); });
  });
}
renderStrips();

/* ---------- SHAKE REEL ---------- */
const words=["Wildly","Seriously","Deliciously"];
let wi=0, wc=0, wdel=false;
(function typer(){
  const w=words[wi];
  $("#typeWord").textContent = w.slice(0,wc) || " ";
  if(!wdel){ wc++; if(wc>w.length){ wdel=true; setTimeout(typer,1200); return; } }
  else { wc--; if(wc===0){ wdel=false; wi=(wi+1)%words.length; } }
  setTimeout(typer, wdel?45:80);
})();
$("#reelTrack").innerHTML = DATA.shakes.map((s,i)=>`
  <article class="shake-card"><span class="shake-num">${String(i+1).padStart(2,"0")}</span><img src="${s.img}" alt="${s.name}" loading="lazy"/><h4>${s.name}</h4><p>${s.note}</p></article>`).join("");
(function reel(){
  const pin=$("#reelPin"), track=$("#reelTrack");
  let x=0, target=0;
  function measure(){
    const max = Math.max(0, track.scrollWidth - pin.clientWidth + 48);
    const rect = pin.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    const span = window.innerHeight * 1.6;
    return {max, top, span};
  }
  let m = measure();
  window.addEventListener("resize",()=>m=measure());
  function frame(){
    const y = window.scrollY;
    const p = clamp((y - m.top + window.innerHeight*0.3) / m.span, 0, 1);
    target = -p * m.max;
    x = lerp(x, target, 0.1);
    track.style.transform = `translateX(${x}px)`;
    const idx = clamp(Math.round(p*(DATA.shakes.length-1)),0,DATA.shakes.length-1);
    $("#reelCount").textContent = `${String(idx+1).padStart(2,"0")} / ${String(DATA.shakes.length).padStart(2,"0")}`;
    $("#reelBarFill").style.width = (p*100)+"%";
    requestAnimationFrame(frame);
  }
  frame();
})();

/* ---------- OFFERS ---------- */
let offerIdx=0;
function renderOffer(){
  const o=DATA.offers[offerIdx];
  $("#offerKicker").textContent=o.kicker; $("#offerTitle").textContent=o.title;
  $("#offerSub").textContent=o.sub; $("#offerBody").textContent=o.body;
  $("#offerImg").src=o.img; $("#offerBadge").textContent=o.badge; $("#offerCta").textContent=o.cta;
  $("#offerDots").innerHTML=DATA.offers.map((_,i)=>`<i class="${i===offerIdx?'on':''}"></i>`).join("");
}
$("#offerPrev").addEventListener("click",()=>{ offerIdx=(offerIdx-1+DATA.offers.length)%DATA.offers.length; renderOffer(); });
$("#offerNext").addEventListener("click",()=>{ offerIdx=(offerIdx+1)%DATA.offers.length; renderOffer(); });
setInterval(()=>{ offerIdx=(offerIdx+1)%DATA.offers.length; renderOffer(); },6000);
renderOffer();

/* ---------- MENU BOOK ---------- */
(function book(){
  const pages=$("#bookPages"), cover=$("#bookCover");
  const chapters=DATA.bookChapters;
  // build leaves: each chapter = one leaf (front=chapter, back=next chapter preview)
  pages.innerHTML = chapters.map((ch,i)=>`
    <div class="leaf" data-i="${i}">
      <div class="leaf-face front"><img src="${ch.img}" alt="${ch.title}"/><div class="leaf-copy"><p class="kicker">CHAPTER ${i+1}</p><h4>${ch.title}</h4><ul>${(ch.items||[ch.body]).map(t=>`<li>${t}</li>`).join("")}</ul><p style="color:var(--muted);font-size:13px">Veg · Non-veg · Taxes extra</p></div></div>
      <div class="leaf-face back"><div class="leaf-copy"><p class="kicker">NEXT</p><h4>${chapters[(i+1)%chapters.length].title}</h4><p style="color:var(--muted)">Keep scrolling to turn the page.</p></div></div>
    </div>`).join("");
  $("#bookChips").innerHTML = chapters.map((c,i)=>`<button data-i="${i}" class="${i===0?'on':''}">${c.label}</button>`).join("");
  const leaves=$$(".leaf",pages);
  let p=0;
  function frame(){
    const sec=$("#bookScroll");
    const rect=sec.getBoundingClientRect();
    const total=sec.offsetHeight - window.innerHeight;
    const scrolled=clamp(-rect.top,0,total);
    const target=(scrolled/total)*chapters.length;
    p=lerp(p,target,0.09);
    // cover
    const ct=clamp(p/0.8,0,1);
    cover.style.transform=`rotateY(${-180*ct}deg)`;
    cover.style.opacity = ct>0.98?0:1;
    cover.style.zIndex = ct>0.5?1:10;
    leaves.forEach((leaf,i)=>{
      const t=clamp((p-i-0.1)/0.8,0,1);
      const e=t*t*(3-2*t);
      if(t===0||t===1){ leaf.style.transform=`rotateY(${t?-180:0}deg)`; leaf.style.zIndex = t? i : (leaves.length-i); }
      else { leaf.style.transform=`rotateY(${-180*e}deg) translateZ(${Math.sin(Math.PI*e)*30}px)`; leaf.style.zIndex=50; }
    });
    const idx=clamp(Math.floor(p),0,chapters.length-1);
    $$("#bookChips button").forEach((b,i)=>b.classList.toggle("on",i===idx));
    requestAnimationFrame(frame);
  }
  frame();
  $$("#bookChips button").forEach(b=>b.addEventListener("click",()=>{
    const i=+b.dataset.i;
    const sec=$("#bookScroll");
    const top=sec.offsetTop + (sec.offsetHeight-window.innerHeight)*(i/chapters.length);
    window.scrollTo({top,behavior:"smooth"});
  }));
})();

/* ---------- FLAME & FROST WIPE ---------- */
(function wipe(){
  const frame=$("#wipeFrame"), flame=$("#wipeFlame"), handle=$("#wipeHandle");
  let pos=50, target=50, dragging=false, auto=true;
  function apply(){ flame.style.clipPath=`inset(0 ${100-pos}% 0 0)`; handle.style.left=pos+"%"; }
  function frameLoop(){
    if(auto && !dragging){ target = 50 + Math.sin(Date.now()/2200)*22; }
    pos=lerp(pos,target,0.08); apply(); requestAnimationFrame(frameLoop);
  }
  frameLoop();
  function fromEvent(e){ const r=frame.getBoundingClientRect(); target=clamp(((e.clientX-r.left)/r.width)*100,4,96); }
  handle.addEventListener("pointerdown",e=>{ dragging=true; auto=false; handle.setPointerCapture(e.pointerId); fromEvent(e); });
  handle.addEventListener("pointermove",e=>{ if(dragging) fromEvent(e); });
  handle.addEventListener("pointerup",()=>dragging=false);
  frame.addEventListener("pointerdown",e=>{ if(e.target.closest("a")) return; dragging=true; auto=false; fromEvent(e); });
  frame.addEventListener("pointermove",e=>{ if(dragging) fromEvent(e); });
  frame.addEventListener("pointerup",()=>dragging=false);
})();

/* ---------- MOOD ---------- */
(function mood(){
  const cards=[...DATA.moods, ...DATA.moods];
  $("#moodTrack").innerHTML = cards.map(m=>`
    <article class="mood-card" data-id="${m.id}">
      <img src="${m.img}" alt="${m.title}" loading="lazy"/>
      <span class="mood-pill">${m.day}</span>
      <div class="mood-bar"><h4>${m.title}</h4><button class="mood-arrow" aria-label="Details">↗</button></div>
      <div class="mood-details"><p><strong>When:</strong> ${m.when} · ${m.cat}</p><p>${m.desc}</p></div>
    </article>`).join("");
  $$(".mood-card").forEach(c=>{
    c.addEventListener("click",()=>{ $$(".mood-card").forEach(x=>x.classList.remove("open")); c.classList.add("open"); });
    c.addEventListener("mouseenter",()=>{ $$(".mood-card").forEach(x=>x.classList.remove("open")); c.classList.add("open"); });
  });
})();

/* ---------- BOOKING ---------- */
(function booking(){
  const today=new Date();
  const days=[...Array(7)].map((_,i)=>{ const d=new Date(today); d.setDate(d.getDate()+i); return d; });
  const times=["12:00","13:00","14:00","18:00","19:00","20:00","21:00","22:00"];
  let selDay=0, selTime=2, selZone="counter", guests=2;
  function fmt(d){ return d.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"}); }
  function render(){
    $("#dateChips").innerHTML=days.map((d,i)=>`<button data-i="${i}" class="${i===selDay?'on':''}">${fmt(d)}</button>`).join("");
    $("#timeChips").innerHTML=times.map((t,i)=>`<button data-i="${i}" class="${i===selTime?'on':''}">${t}</button>`).join("");
    $("#zoneGrid").innerHTML=DATA.zones.map(z=>`<button class="zone${z.id===selZone?' on':''}" data-id="${z.id}"><img src="${z.img}" alt="${z.label}"/><span>${z.label}</span></button>`).join("");
    $("#guestCount").textContent=guests;
    const zone=DATA.zones.find(z=>z.id===selZone).label;
    $("#bookingTicket").textContent=`${fmt(days[selDay])} · ${times[selTime]} · ${guests} guest${guests>1?"s":""} · ${zone} — ready when you are.`;
    $$("#dateChips button").forEach(b=>b.addEventListener("click",()=>{ selDay=+b.dataset.i; render(); }));
    $$("#timeChips button").forEach(b=>b.addEventListener("click",()=>{ selTime=+b.dataset.i; render(); }));
    $$("#zoneGrid .zone").forEach(b=>b.addEventListener("click",()=>{ selZone=b.dataset.id; render(); }));
  }
  $("#guestMinus").addEventListener("click",()=>{ guests=clamp(guests-1,1,20); render(); });
  $("#guestPlus").addEventListener("click",()=>{ guests=clamp(guests+1,1,20); render(); });
  $("#requestTable").addEventListener("click",()=>{
    const name=$("#bookName").value.trim(), phone=$("#bookPhone").value.trim();
    if(!name||!phone){ toast("Add your name and phone"); return; }
    $("#bookingTicket").innerHTML=`<strong>Requested ✓</strong> — ${fmt(days[selDay])} · ${times[selTime]} · ${guests} guests · ${DATA.zones.find(z=>z.id===selZone).label} · ${name}`;
    toast("Table requested — we’ll confirm by text");
  });
  render();
})();

/* ---------- REVEAL ON SCROLL ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target);} }),{threshold:0.12});
$$(".reveal").forEach(el=>io.observe(el));

/* ---------- PARALLAX (subtle) ---------- */
window.addEventListener("scroll",()=>{
  const y=window.scrollY;
  $(".hero-glow").style.transform=`translateY(${y*0.15}px)`;
},{passive:true});
