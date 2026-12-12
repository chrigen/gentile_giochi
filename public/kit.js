// Gentile Giochi - funzioni comuni a tutti i giochi
(function(){
  var G = window.G = {};
  G.$ = function(id){ return document.getElementById(id); };
  G.rnd = function(n){ return Math.floor(Math.random() * n); };
  G.pick = function(a){ return a[G.rnd(a.length)]; };
  G.shuffle = function(a){ for (var i = a.length - 1; i > 0; i--) { var j = G.rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  G.E = function(){ return String.fromCodePoint.apply(null, arguments); };
  G.STARS = 10; // stelle per vincere una coppa
  G.COLS = ["#ef5350","#ab47bc","#29b6f6","#ff9800","#66bb6a","#ec407a","#7e57c2","#26a69a"];
  G.norm = function(s){ return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(); };
  G.NUM = ["zero","uno","due","tre","quattro","cinque","sei","sette","otto","nove","dieci","undici","dodici","tredici","quattordici","quindici","sedici","diciassette","diciotto","diciannove","venti"];


  // parole con sillabe ed emoji (per dettato e lettura)
  G.WORDS = [
    ["APE",["A","PE"],[0x1F41D]],["UVA",["U","VA"],[0x1F347]],["ORSO",["OR","SO"],[0x1F43B]],
    ["CANE",["CA","NE"],[0x1F436]],["LUNA",["LU","NA"],[0x1F319]],["MELA",["ME","LA"],[0x1F34E]],["PERA",["PE","RA"],[0x1F350]],
    ["SOLE",["SO","LE"],[0x2600,0xFE0F]],["NAVE",["NA","VE"],[0x1F6A2]],["TOPO",["TO","PO"],[0x1F42D]],["RANA",["RA","NA"],[0x1F438]],
    ["CASA",["CA","SA"],[0x1F3E0]],["MANO",["MA","NO"],[0x270B]],["PANE",["PA","NE"],[0x1F35E]],["LUPO",["LU","PO"],[0x1F43A]],
    ["DADO",["DA","DO"],[0x1F3B2]],["FATA",["FA","TA"],[0x1F9DA]],["MARE",["MA","RE"],[0x1F30A]],["NASO",["NA","SO"],[0x1F443]],
    ["PATATA",["PA","TA","TA"],[0x1F954]],["BANANA",["BA","NA","NA"],[0x1F34C]],["GELATO",["GE","LA","TO"],[0x1F366]],
    ["LIMONE",["LI","MO","NE"],[0x1F34B]],["PECORA",["PE","CO","RA"],[0x1F411]],["BALENA",["BA","LE","NA"],[0x1F433]],
    ["CAROTA",["CA","RO","TA"],[0x1F955]],["CAMION",["CA","MION"],[0x1F69A]],["MATITA",["MA","TI","TA"],[0x270F,0xFE0F]],
    ["TELEFONO",["TE","LE","FO","NO"],[0x1F4DE]],["POMODORO",["PO","MO","DO","RO"],[0x1F345]]
  ];
  // "questo/questa/questi/queste" giusto per una parola: art = il, lo, la, l', i, gli, le
  G.FEM_L = ["uva","arancia","anguria","insalata","aquila","anatra","ape","oca","altalena","ambulanza","automobile","elica","isola","ombra","orsa"];
  G.isFem = function(art, word){ return art === "la" || art === "le" || (art === "l'" && G.FEM_L.indexOf(word) >= 0); };
  G.isPlur = function(art){ return art === "i" || art === "gli" || art === "le"; };
  G.questo = function(art, word){ var f = G.isFem(art, word); return G.isPlur(art) ? (f ? "queste sono" : "questi sono") : (f ? "questa \u00E8" : "questo \u00E8"); };
  G.e = function(art){ return G.isPlur(art) ? "sono" : "\u00E8"; };
  G.cap = function(s){ return s.charAt(0).toUpperCase() + s.slice(1); };
  G.wemo = function(w){ return G.E.apply(null, w[2]); };
  // nome delle lettere come si pronunciano
  G.LETTER = { A:"a",B:"bi",C:"ci",D:"di",E:"e",F:"effe",G:"gi",H:"acca",I:"i",L:"elle",M:"emme",N:"enne",O:"o",P:"pi",Q:"cu",R:"erre",S:"esse",T:"ti",U:"u",V:"vu",Z:"zeta" };

  // ---- giocatore e salvataggi ----
  G.name = function(){ return window.NM ? NM() : ""; };
  G.key = function(k){ return window.PK ? PK(k) : k; };
  G.load = function(k, def){ try { var v = JSON.parse(localStorage.getItem(G.key(k)) || "null"); if (v) return v; } catch (e) {} return JSON.parse(JSON.stringify(def)); };
  G.save = function(k, v){ try { localStorage.setItem(G.key(k), JSON.stringify(v)); } catch (e) {} };
  // maschio/femmina: dal profilo, altrimenti dal nome
  G.sex = function(){
    var n = G.name(); if (!n) return "m";
    try { var ps = JSON.parse(localStorage.getItem("giocatori") || "[]"); for (var i = 0; i < ps.length; i++) if (ps[i].name === n && ps[i].g) return ps[i].g; } catch (e) {}
    var l = G.norm(n).split(" ")[0];
    if (/^(luca|andrea|nicola|mattia|elia|tobia|enea|gianluca|battista|ilia|joshua|noah|zaccaria|giosua|isaia)$/.test(l)) return "m";
    return /a$/.test(l) ? "f" : "m";
  };
  // complimenti grandi e sempre diversi
  var PRAISE = {
    m: ["Bravissimo {n}!", "Super {n}!", "Sei bravissimo, {n}!", "Fantastico {n}!", "Sei un campione, {n}!", "Wow {n}, sei un genio!", "Grandioso {n}!", "Eccezionale {n}!", "Bravo bravissimo {n}!", "Che bravo che sei, {n}!", "Sei un fenomeno, {n}!", "Evviva {n}, perfetto!"],
    f: ["Bravissima {n}!", "Super {n}!", "Sei bravissima, {n}!", "Fantastica {n}!", "Sei una campionessa, {n}!", "Wow {n}, sei un genio!", "Grandiosa {n}!", "Eccezionale {n}!", "Brava bravissima {n}!", "Che brava che sei, {n}!", "Sei un fenomeno, {n}!", "Evviva {n}, perfetto!"]
  };
  var lastP = -1;
  G.praise = function(){
    var list = PRAISE[G.sex()], i; do { i = G.rnd(list.length); } while (i === lastP); lastP = i;
    var n = G.name(); return list[i].replace(n ? "{n}" : /,? ?\{n\}/, n || "") + " ";
  };
  window.BR = G.praise;
  G.bravo = G.praise;

  // ---- registro risposte (per la pagina genitori) ----
  G.log = function(game, ok, tag){
    try {
      var k = G.key("stats"), s = JSON.parse(localStorage.getItem(k) || "{}"), g = s[game] || (s[game] = { ok: 0, ko: 0, tags: {}, days: {} });
      var d = new Date().toISOString().slice(0, 10);
      ok ? g.ok++ : g.ko++; g.last = Date.now(); g.days[d] = (g.days[d] || 0) + 1;
      if (tag !== undefined && tag !== null && tag !== "") { var t = g.tags[tag] || (g.tags[tag] = [0, 0]); t[ok ? 0 : 1]++; }
      var ks = Object.keys(g.days).sort(); while (ks.length > 60) delete g.days[ks.shift()];
      localStorage.setItem(k, JSON.stringify(s));
    } catch (e) {}
  };
  window.LOG = G.log;

  // ---- voce ----
  var voice = null;
  function pickVoice(){ try { var v = speechSynthesis.getVoices(); for (var i = 0; i < v.length; i++) if (/^it/i.test(v[i].lang)) { voice = v[i]; if (/google|alice|federica|elsa/i.test(v[i].name)) break; } } catch (e) {} }
  if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  G.say = function(t, then, rate){
    var done = false, poll = null, t0 = Date.now(), len = String(t).length;
    function fin(){ if (!done) { done = true; if (poll) clearInterval(poll); if (then) then(); } }
    if (!("speechSynthesis" in window)) { setTimeout(fin, 50); return; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(t); u.lang = "it-IT"; if (voice) u.voice = voice; u.rate = rate || 0.9; u.pitch = 1.12;
    u.onend = fin; u.onerror = fin; speechSynthesis.speak(u);
    // se il telefono non avvisa la fine della frase, controllo io quando smette di parlare
    if (then) poll = setInterval(function(){ var el = Date.now() - t0; if ((el > 1200 && !speechSynthesis.speaking && !speechSynthesis.pending) || el > 4000 + len * 150) fin(); }, 250);
  };
  var voices = {};
  G.sayLang = function(t, lang, then){
    var done = false, poll = null, t0 = Date.now();
    function fin(){ if (!done) { done = true; if (poll) clearInterval(poll); if (then) then(); } }
    if (!("speechSynthesis" in window)) { setTimeout(fin, 50); return; }
    if (!voices[lang]) { try { var v = speechSynthesis.getVoices(), best = null; for (var i = 0; i < v.length; i++) if (v[i].lang.replace("_", "-").toLowerCase().indexOf(lang.toLowerCase()) === 0) { best = best || v[i]; if (/google|samantha|daniel|serena/i.test(v[i].name)) { best = v[i]; break; } } voices[lang] = best; } catch (e) {} }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(t); u.lang = lang; if (voices[lang]) u.voice = voices[lang]; u.rate = 0.85; u.onend = fin; u.onerror = fin; speechSynthesis.speak(u);
    if (then) poll = setInterval(function(){ var el = Date.now() - t0; if ((el > 1200 && !speechSynthesis.speaking && !speechSynthesis.pending) || el > 4000 + t.length * 150) fin(); }, 250);
  };
  G.hush = function(){ try { speechSynthesis.cancel(); } catch (e) {} };

  // ---- ascolto (riconoscimento vocale) ----
  G.SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var rec = null;
  G.listen = function(onText, onFail, onState){
    if (!G.SR) { onFail && onFail("nosr"); return; }
    var got = false; G.stopListen();
    rec = new G.SR(); rec.lang = "it-IT"; rec.interimResults = false; rec.maxAlternatives = 5; rec.continuous = false;
    function st(v){ if (onState) onState(v); }
    rec.onresult = function(e){ if (got) return; got = true; st(false); var a = [], r = e.results[0]; for (var i = 0; i < r.length; i++) a.push(r[i].transcript); onText(a); };
    rec.onerror = function(e){ if (got) return; got = true; st(false); onFail && onFail(e.error || "errore"); };
    rec.onend = function(){ st(false); if (!got) { got = true; onFail && onFail("no-speech"); } };
    try { rec.start(); st(true); } catch (e) { got = true; st(false); onFail && onFail("start"); }
  };
  G.stopListen = function(){ try { if (rec) rec.abort(); } catch (e) {} rec = null; };

  // ---- suoni ----
  var ac = null;
  G.audio = function(){ if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } else if (ac.state === "suspended") ac.resume(); return ac; };
  G.tone = function(f, d, type, when, vol){
    if (!ac) return; var t = ac.currentTime + (when || 0);
    var o = ac.createOscillator(), g = ac.createGain(); o.type = type || "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d);
  };
  G.yay = function(){ [523, 659, 784, 1047].forEach(function(f, i){ G.tone(f, 0.3, "triangle", i * 0.1, 0.25); }); };
  G.boo = function(){ G.tone(220, 0.25, "sine", 0, 0.2); G.tone(180, 0.3, "sine", 0.15, 0.2); };
  G.blip = function(i){ G.tone(600 + (i || 0) * 50, 0.1, "triangle", 0, 0.2); };
  G.confetti = function(){
    for (var i = 0; i < 40; i++) {
      var c = document.createElement("div"); c.className = "conf";
      c.style.left = Math.random() * 100 + "vw"; c.style.background = G.COLS[i % G.COLS.length];
      c.style.animationDuration = (1.5 + Math.random() * 1.5) + "s"; c.style.animationDelay = Math.random() * 0.4 + "s";
      document.body.appendChild(c);
      (function(el){ setTimeout(function(){ el.remove(); }, 3500); })(c);
    }
  };
  G.drawStars = function(n){
    var el = G.$("stars"); if (!el) return; var s = "";
    for (var i = 0; i < G.STARS; i++) s += i < n ? "\u2B50" : "\u2606";
    el.textContent = s; el.style.fontSize = "min(4.6vw,1.15rem)"; el.style.letterSpacing = "0";
  };
  G.again = function(el, cls){ cls = cls || "pop"; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };


  // ---- PIN genitori (blocco per i bambini, predefinito 060495) ----
  G.PIN_DEF = "060495";
  G.getPin = function(){ try { return localStorage.getItem("pinGenitori") || G.PIN_DEF; } catch (e) { return G.PIN_DEF; } };
  G.setPin = function(p){ try { localStorage.setItem("pinGenitori", p); } catch (e) {} };
  G.pinOk = function(){ try { return Date.now() - Number(sessionStorage.getItem("pinOk") || 0) < 15 * 60 * 1000; } catch (e) { return false; } };
  // chiede un PIN: onOk(pin) se giusto; check(pin) puo' sostituire il controllo (es. per scegliere un PIN nuovo)
  G.askPin = function(opt){
    opt = opt || {};
    var o = document.createElement("div");
    o.style.cssText = "position:fixed;inset:0;z-index:99;background:rgba(38,50,56,.97);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;font-family:system-ui,-apple-system,sans-serif;color:#fff;padding:20px";
    o.innerHTML = '<div style="font-size:3rem">\uD83D\uDD12</div><div style="font-size:1.3rem;font-weight:700;text-align:center" class="t"></div>' +
      '<div class="dots" style="display:flex;gap:12px;height:22px"></div><div class="err" style="color:#ff8a80;min-height:1.2em"></div>' +
      '<div class="pad" style="display:grid;grid-template-columns:repeat(3,76px);gap:12px"></div>';
    o.querySelector(".t").textContent = opt.title || "Area genitori: inserisci il PIN";
    var val = "", dots = o.querySelector(".dots"), pad = o.querySelector(".pad"), err = o.querySelector(".err");
    function draw(){ dots.innerHTML = ""; for (var i = 0; i < 6; i++) { var d = document.createElement("span"); d.style.cssText = "width:18px;height:18px;border-radius:50%;border:2px solid #fff;background:" + (i < val.length ? "#fff" : "transparent"); dots.appendChild(d); } }
    function key(lbl, fn, bg){ var b = document.createElement("button"); b.textContent = lbl; b.style.cssText = "height:76px;border:0;border-radius:20px;font-size:1.8rem;font-weight:700;color:#fff;background:" + (bg || "rgba(255,255,255,.14)"); b.onclick = fn; pad.appendChild(b); }
    "123456789".split("").forEach(function(d){ key(d, function(){ press(d); }); });
    key("\u2715", function(){ o.remove(); if (opt.onCancel) opt.onCancel(); }, "rgba(229,57,53,.6)");
    key("0", function(){ press("0"); });
    key("\u232B", function(){ val = val.slice(0, -1); err.textContent = ""; draw(); }, "rgba(255,255,255,.08)");
    function press(d){
      if (val.length >= 6) return; val += d; draw();
      if (val.length === 6) setTimeout(function(){
        var ok = opt.check ? opt.check(val) : val === G.getPin();
        if (ok) { if (!opt.check) { try { sessionStorage.setItem("pinOk", String(Date.now())); } catch (e) {} } o.remove(); opt.onOk && opt.onOk(val); }
        else { err.textContent = opt.wrong || "PIN sbagliato"; val = ""; draw(); if (navigator.vibrate) navigator.vibrate(200); }
      }, 150);
    }
    draw(); document.body.appendChild(o);
  };
  // apre una cosa riservata ai genitori: se il PIN e' stato inserito da poco non lo richiede
  G.parents = function(onOk, onCancel){ if (G.pinOk()) onOk(); else G.askPin({ onOk: onOk, onCancel: onCancel }); };

  // ---- album degli adesivi: ogni coppa ne regala uno ----
  G.STICKERS = [0x1F981,0x1F42F,0x1F43C,0x1F428,0x1F98A,0x1F43B,0x1F430,0x1F438,0x1F984,0x1F992,0x1F993,0x1F418,0x1F42C,0x1F433,0x1F419,0x1F988,0x1F422,0x1F98B,0x1F41E,0x1F41D,
    0x1F996,0x1F995,0x1F409,0x1F98E,0x1F40A,0x1F427,0x1F989,0x1F99C,0x1F9A9,0x1F99A,
    0x1F697,0x1F3CE,0x1F693,0x1F692,0x1F691,0x1F69C,0x1F682,0x2708,0x1F681,0x1F680,0x1F6F8,0x26F5,0x1F6A2,0x1F3CD,
    0x1F680,0x1FA90,0x1F319,0x2B50,0x1F308,0x2600,0x26C4,0x1F30B,
    0x1F355,0x1F366,0x1F369,0x1F36D,0x1F382,0x1F353,0x1F349,0x1F34C,
    0x26BD,0x1F3C0,0x1F3A8,0x1F3B8,0x1F941,0x1F451,0x1F48E,0x1F3F0,0x1F3A0,0x1F9F8];
  G.STICKERS = G.STICKERS.filter(function(c, i){ return G.STICKERS.indexOf(c) === i; });
  G.album = function(){ return G.load("album", { have: [] }); };
  G.award = function(){
    var a = G.album(), left = G.STICKERS.filter(function(c){ return a.have.indexOf(c) < 0; });
    var c = left.length ? G.pick(left) : G.pick(G.STICKERS); if (a.have.indexOf(c) < 0) a.have.push(c);
    G.save("album", a); return G.E(c);
  };
  G.toast = function(html, ms){
    var t = document.createElement("div"); t.style.cssText = "position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 24px);transform:translateX(-50%);z-index:120;background:#fff;color:#333;border-radius:22px;padding:12px 22px;font:800 1.1rem system-ui;box-shadow:0 8px 24px rgba(0,0,0,.25);text-align:center;animation:pop .35s";
    t.innerHTML = html; document.body.appendChild(t); setTimeout(function(){ t.remove(); }, ms || 3500);
  };
  // da chiamare quando si vince una coppa: regala un adesivo e lo mostra
  G.awardToast = function(){ var s = G.award(); G.toast('<div style="font-size:3rem;line-height:1">' + s + '</div>Nuovo adesivo per il tuo album!', 4000); return s; };

  // ---- trascinamento (dito o mouse) ----
  G.drag = function(el, onDrop){
    var sx, sy, ox, oy, on = false;
    el.style.touchAction = "none";
    el.addEventListener("pointerdown", function(e){ on = true; el.setPointerCapture(e.pointerId); sx = e.clientX; sy = e.clientY; var r = el.getBoundingClientRect(); ox = r.left; oy = r.top; el.style.zIndex = 20; el.style.transition = "none"; });
    el.addEventListener("pointermove", function(e){ if (!on) return; el.style.transform = "translate(" + (e.clientX - sx) + "px," + (e.clientY - sy) + "px) scale(1.08)"; });
    function end(e){ if (!on) return; on = false; el.style.zIndex = ""; el.style.transition = "transform .2s"; var ok = onDrop(e.clientX, e.clientY, el); if (!ok) el.style.transform = ""; }
    el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
  };

  // ---- schermata iniziale "Gioca" ----
  G.start = function(opt){
    var o = document.createElement("div"); o.className = "overlay"; o.id = "gStart"; o.style.background = opt.bg || "rgba(79,195,247,.97)";
    o.innerHTML = '<div class="big"></div><h2></h2><p></p><button class="play">▶ GIOCA</button>';
    o.querySelector(".big").textContent = opt.emoji; o.querySelector("h2").textContent = opt.title; o.querySelector("p").textContent = opt.text || "";
    o.querySelector("button").onclick = function(){ G.audio(); o.remove(); opt.go(); };
    document.body.appendChild(o);
  };

  // ---- gioco con livelli, stelle e coppa ----
  // opt: { key, levels, round(level), starsEl }
  G.Game = function(opt){
    var g = this; g.opt = opt; g.busy = false; g.qText = "";
    g.st = G.load(opt.key, { level: 0, stars: 0 });
    g.level = function(){ return Math.min(g.st.level, (opt.levels || 3) - 1); };
    g.drawStars = function(){ G.drawStars(g.st.stars); };
    g.ask = function(text, speech){ var q = G.$("q"); if (q) q.textContent = text; g.qText = speech || text; G.say(g.qText); };
    g.next = function(){ g.busy = false; opt.round(g.level()); };
    g.win = function(msg, tag, delay){
      if (g.busy) return; g.busy = true; G.yay(); G.confetti(); G.log(opt.key, true, tag);
      g.st.stars++;
      if (g.st.stars >= G.STARS) {
        g.st.stars = 0; var up = g.st.level < (opt.levels || 3) - 1; if (up) g.st.level++; G.save(opt.key, g.st); g.drawStars();
        G.say(msg + " Hai vinto una coppa!", function(){ g.cup(up ? "Livello " + (g.st.level + 1) + "!" : ""); });
      } else { G.save(opt.key, g.st); g.drawStars(); G.say(msg, function(){ setTimeout(g.next, delay || 600); }); }
    };
    g.wrong = function(msg, tag){ G.boo(); G.log(opt.key, false, tag); if (msg) G.say(msg); };
    g.cup = function(sub){
      var w = G.$("gWin");
      if (!w) { w = document.createElement("div"); w.id = "gWin"; w.className = "overlay"; w.innerHTML = '<div class="big">🏆</div><h2>Hai vinto una coppa!</h2><p style="color:#5d4037;font-size:1.4rem;font-weight:800"></p><button class="play">▶ ANCORA</button>'; document.body.appendChild(w); }
      var st = G.award();
      w.querySelector("p").innerHTML = (sub ? sub + "<br>" : "") + '<span style="font-size:3.2rem;line-height:1.2">' + st + '</span><br><span style="font-size:1rem">Nuovo adesivo per il tuo album!</span>';
      w.querySelector("button").onclick = function(){ w.style.display = "none"; g.next(); };
      w.style.display = "flex"; G.confetti(); G.confetti();
    };
    // bottoni di risposta: items = [{label, value, emo, tag}]
    g.choice = function(box, items, correct, okMsg, wrongMsg, tag, after){
      box.innerHTML = ""; box.className = "ans" + (items.length === 4 ? " four" : "");
      items.forEach(function(it, i){
        var b = document.createElement("button"); b.className = "a" + (it.emo ? " emo" : ""); b.style.background = G.COLS[i % 4]; b.textContent = it.label; if (it.col) { b.innerHTML = '<span style="display:inline-block;width:62%;height:62%;border-radius:50%;border:3px solid rgba(0,0,0,.15);background:' + it.col + '"></span>'; b.style.background = "#fff"; } if (it.html) b.innerHTML = it.html; if (it.word) b.classList.add("word");
        b.onclick = function(){
          if (g.busy || b.classList.contains("no")) return;
          if (it.value === correct) { b.classList.add("ok"); if (after) after(); g.win(typeof okMsg === "function" ? okMsg() : okMsg, tag); }
          else { b.classList.add("no"); g.wrong(wrongMsg ? wrongMsg(it) : "Riprova!", tag); }
        };
        box.appendChild(b);
      });
    };
    var rep = G.$("rep"); if (rep) rep.onclick = function(){ G.say(g.qText); };
    g.drawStars();
  };

  // ================= helper aggiunti =================
  // n opzioni mescolate che contengono sempre quella giusta
  G.opts = function(list, right, n){ var o = [right]; G.shuffle(list.slice()).forEach(function(x){ if (o.length < n && o.indexOf(x) < 0) o.push(x); }); return G.shuffle(o); };
  // quiz standard: make(level, game) -> { vis, q, say, items, ok, okMsg, wrongMsg, tag }
  G.quiz = function(o){
    var game = new G.Game({ key: o.key, levels: o.levels || 3, round: function(L){
      var r = o.make(L, game); if (!r) return; var v = G.$("vis"); if (v) { v.innerHTML = r.vis || ""; G.again(v); }
      game.choice(G.$("ans"), r.items, r.ok, r.okMsg, r.wrongMsg, r.tag);
      if (r.word) G.$("ans").querySelectorAll(".a").forEach(function(b){ b.classList.add("word"); });
      game.ask(r.q, r.say);
      if (r.readOpts) G.readOpts(G.$("ans"), r.say, r.readOpts);
    } });
    G.start({ emoji: o.emoji, title: o.title, text: o.text, bg: o.bg, go: function(){ game.next(); } });
    return game;
  };
  // legge ad alta voce le risposte una alla volta, illuminando il bottone (per chi non sa ancora leggere)
  G.readOpts = function(box, intro, texts){
    var bs = box.querySelectorAll(".a"), i = 0, tok = {}; box._read = tok;
    function nx(){ if (box._read !== tok) return; bs.forEach(function(b){ b.classList.remove("reading"); }); if (i >= texts.length) return; var b = bs[i]; b.classList.add("reading"); var t = (i === texts.length - 1 && i > 0 ? "oppure: " : "") + texts[i]; i++; G.say(t, function(){ setTimeout(nx, 250); }); }
    G.say(intro, function(){ setTimeout(nx, 300); });
    bs.forEach(function(b){ b.addEventListener("click", function(){ box._read = null; bs.forEach(function(x){ x.classList.remove("reading"); }); }); });
  };
  // domande adatte all'età (usate da Sfida e Gara)
  (function(){
    var COL = [["rosso","#e53935"],["blu","#1e88e5"],["giallo","#fdd835"],["verde","#43a047"],["arancione","#fb8c00"],["viola","#8e24aa"],["rosa","#f48fb1"]];
    var ANI = [["il cane",0x1F436],["il gatto",0x1F431],["la mucca",0x1F42E],["il maiale",0x1F437],["la rana",0x1F438],["il leone",0x1F981],["l'elefante",0x1F418],["la papera",0x1F986],["il cavallo",0x1F434],["il pesce",0x1F41F],["la giraffa",0x1F992],["il coniglio",0x1F430]];
    var CNT = [0x1F34E,0x2B50,0x1F697,0x1F388,0x1F41F,0x1F33C,0x1F36A];
    function il(w){ return (/^[aeiou]/.test(w) ? "l'" : "il ") + w; }
    function num(list){ return list.map(function(v){ return { label: String(v), value: v }; }); }
    var Q = {
      conta: function(max){ var n = 1 + G.rnd(max), e = G.E(G.pick(CNT)), s = ""; for (var i = 0; i < n; i++) s += e; return { vis: s, text: "Quanti sono?", items: num(G.opts([n - 2, n - 1, n + 1, n + 2].filter(function(v){ return v > 0; }), n, 3)), ok: n, okMsg: "Sono " + n + "!" }; },
      colore: function(){ var c = G.pick(COL); return { vis: G.E(0x1F3A8), text: "Tocca " + il(c[0]) + "!", items: G.opts(COL, c, 3).map(function(x){ return { label: "", value: x[0], col: x[1] }; }), ok: c[0], okMsg: "È " + il(c[0]) + "!" }; },
      animale: function(){ var a = G.pick(ANI); return { vis: G.E(0x1F50D), text: "Dov'è " + a[0] + "?", items: G.opts(ANI, a, 3).map(function(x){ return { label: G.E(x[1]), value: x[0], emo: true }; }), ok: a[0], okMsg: "Ecco " + a[0] + "!" }; },
      lettera: function(){ var w = G.pick(G.WORDS), l = w[0][0]; return { vis: G.wemo(w), text: "Con che lettera inizia " + w[0].toLowerCase() + "?", items: G.opts("AEIOUBCDFLMNPRST".split(""), l, 3).map(function(x){ return { label: x, value: x }; }), ok: l, okMsg: G.cap(w[0].toLowerCase()) + " inizia con la " + G.LETTER[l] + "!" }; },
      somma: function(max){ var a = 1 + G.rnd(max - 1), b = 1 + G.rnd(Math.max(1, max - a)), r = a + b; return { vis: '<span class="w">' + a + " + " + b + "</span>", text: "Quanto fa " + a + " più " + b + "?", items: num(G.opts([r - 2, r - 1, r + 1, r + 2].filter(function(v){ return v >= 0; }), r, 3)), ok: r, okMsg: a + " più " + b + " fa " + r + "!" }; },
      meno: function(max){ var a = 2 + G.rnd(max - 1), b = 1 + G.rnd(a - 1), r = a - b; return { vis: '<span class="w">' + a + " − " + b + "</span>", text: "Quanto fa " + a + " meno " + b + "?", items: num(G.opts([r - 1, r + 1, r + 2].filter(function(v){ return v >= 0; }), r, 3)), ok: r, okMsg: a + " meno " + b + " fa " + r + "!" }; },
      leggi: function(){ var w = G.pick(G.WORDS); return { vis: '<span class="w">' + w[0] + "</span>", text: "Leggi la parola e trova la figura!", items: G.opts(G.WORDS, w, 3).map(function(x){ return { label: G.wemo(x), value: x[0], emo: true }; }), ok: w[0], okMsg: "C'è scritto " + w[0].toLowerCase() + "!" }; }
    };
    var last = "";
    G.ageQ = function(age){
      age = Number(age) || 5;
      var pool = age <= 4 ? [["conta", 5], ["colore"], ["animale"]] : age === 5 ? [["conta", 10], ["lettera"], ["animale"], ["somma", 5]] : age === 6 ? [["somma", 10], ["meno", 10], ["lettera"], ["leggi"]] : [["somma", 20], ["meno", 20], ["leggi"]];
      var k; do { k = G.pick(pool); } while (k[0] === last && pool.length > 1); last = k[0]; return Q[k[0]](k[1]);
    };
    G.age = function(){ var n = G.name(); try { var ps = JSON.parse(localStorage.getItem("giocatori") || "[]"); for (var i = 0; i < ps.length; i++) if (ps[i].name === n) return Number(ps[i].age) || 5; } catch (e) {} return 5; };
  })();
  // microfono: level() = volume 0..1, low() = energia dei bassi (soffio)
  G.mic = function(ok, fail){
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { fail && fail(); return; }
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function(st){
      var ctx = G.audio(), src = ctx.createMediaStreamSource(st), an = ctx.createAnalyser(); an.fftSize = 1024; src.connect(an);
      var t = new Float32Array(an.fftSize), f = new Uint8Array(an.frequencyBinCount);
      ok({ level: function(){ an.getFloatTimeDomainData(t); var s = 0; for (var i = 0; i < t.length; i++) s += t[i] * t[i]; return Math.min(1, Math.sqrt(s / t.length) * 4); },
        low: function(){ an.getByteFrequencyData(f); var s = 0, n = Math.max(4, Math.round(500 / (ctx.sampleRate / an.fftSize))); for (var i = 1; i < n; i++) s += f[i]; return s / (n - 1) / 255; },
        stop: function(){ st.getTracks().forEach(function(x){ x.stop(); }); } });
    }).catch(function(){ fail && fail(); });
  };
  // macchina disegnata (vista di lato) — opt: { color, wheels(0-2), lights, spoiler, w, clean }
  G.CAR_WHEELS = [[78, 116], [222, 116]];
  G.car = function(o){
    o = o || {}; var c = o.color || "#e53935", w = o.wheels === undefined ? 2 : o.wheels, s = "";
    s += '<svg viewBox="0 0 300 150" width="' + (o.w || 300) + '" xmlns="http://www.w3.org/2000/svg">';
    if (o.spoiler) s += '<rect x="14" y="44" width="46" height="9" rx="4" fill="#263238"/><rect x="30" y="52" width="7" height="20" fill="#263238"/>';
    s += '<path d="M20 112 L20 84 Q22 70 40 68 L84 64 L108 32 Q114 26 124 26 L192 26 Q204 26 212 34 L238 64 L270 70 Q284 74 284 90 L284 112 Z" fill="' + c + '" stroke="rgba(0,0,0,.25)" stroke-width="3"/>';
    s += '<path d="M116 36 L102 62 L154 62 L154 36 Z" fill="#b3e5fc" stroke="rgba(0,0,0,.2)" stroke-width="2"/><path d="M162 36 L162 62 L226 62 L204 38 Q200 36 196 36 Z" fill="#b3e5fc" stroke="rgba(0,0,0,.2)" stroke-width="2"/>';
    s += '<rect x="150" y="76" width="16" height="5" rx="2" fill="rgba(0,0,0,.3)"/><rect x="216" y="76" width="16" height="5" rx="2" fill="rgba(0,0,0,.3)"/>';
    if (o.lights) s += '<ellipse cx="276" cy="84" rx="8" ry="7" fill="#fff59d" stroke="#f9a825" stroke-width="2"/><rect x="18" y="80" width="8" height="12" rx="3" fill="#ef5350"/>';
    for (var i = 0; i < w; i++) { var p = G.CAR_WHEELS[i]; s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="24" fill="#263238"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="11" fill="#cfd8dc"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="#546e7a"/>'; }
    if (o.dirt) s += o.dirt;
    return s + "</svg>";
  };

  // scelta dei giocatori per i giochi in compagnia: opt { title, min, max, cpu } -> cb([{name, age, g, cpu}])
  G.pickPlayers = function(opt, cb){
    var ps = []; try { ps = JSON.parse(localStorage.getItem("giocatori") || "[]"); } catch (e) {}
    var me = G.name(), sel = ps.filter(function(p){ return p.name === me; }), o = document.createElement("div");
    o.className = "overlay"; o.style.background = "rgba(55,71,79,.98)"; o.style.zIndex = 60;
    o.innerHTML = '<a class="btn" href="/" style="position:absolute;top:calc(env(safe-area-inset-top) + 10px);left:12px">🏠</a><div class="big">' + (opt.emoji || "🎲") + '</div><h2 style="color:#fff;margin:0">' + (opt.title || "Chi gioca?") + '</h2><p class="hp"></p><div class="pp" style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;max-width:420px"></div><button class="play">▶ VIA!</button>';
    var box = o.querySelector(".pp"), hp = o.querySelector(".hp"), go = o.querySelector(".play");
    if (!ps.length) ps = [{ name: "Giocatore 1", age: 6, g: "m" }, { name: "Giocatore 2", age: 6, g: "m" }];
    function draw(){
      box.innerHTML = ""; ps.forEach(function(p){ var b = document.createElement("button"), on = sel.indexOf(p) >= 0;
        b.style.cssText = "border:0;border-radius:18px;padding:10px 14px;font:900 1.15rem system-ui;color:" + (on ? "#263238" : "#fff") + ";background:" + (on ? "#ffd54f" : "rgba(255,255,255,.18)");
        b.textContent = (p.g === "f" ? "👧 " : "👦 ") + p.name + (on ? " ✔" : ""); b.onclick = function(){ var i = sel.indexOf(p); if (i >= 0) sel.splice(i, 1); else if (sel.length < opt.max) sel.push(p); draw(); }; box.appendChild(b); });
      var ok = sel.length >= opt.min || (opt.cpu && sel.length === 1);
      hp.textContent = sel.length === 1 && opt.cpu ? "Giochi contro il telefono 🤖 (oppure scegli un altro giocatore)" : "Tocca chi gioca (" + opt.min + (opt.max > opt.min ? "–" + opt.max : "") + ")";
      go.style.opacity = ok ? 1 : 0.4; go.disabled = !ok;
    }
    go.onclick = function(){ G.audio(); var out = sel.map(function(p){ return { name: p.name, age: Number(p.age) || 6, g: p.g || "m" }; }); if (out.length === 1 && opt.cpu) out.push({ name: "Robottino", age: out[0].age, g: "m", cpu: true }); o.remove(); cb(out); };
    draw(); document.body.appendChild(o); G.say(opt.title || "Chi gioca?");
  };

  // ---- sensori del telefono: inclinazione e movimento ----
  // G.sensors({ tilt(x, y), motion(dyn, g), orient(alpha, abs) }) -> { calib(), stop(), touch }
  // x, y vanno da -1 a 1 (telefono inclinato a sinistra/destra e avanti/indietro rispetto a come lo tieni all'inizio)
  G.sensors = function(h){
    var b0 = null, g0 = 0, got = false, s = { touch: false, x: 0, y: 0 }, tx = 0, ty = 0;
    function clamp(v){ return Math.max(-1, Math.min(1, v)); }
    function ori(e){ if (e.beta === null || e.beta === undefined) return; got = true;
      if (b0 === null) { b0 = e.beta; g0 = e.gamma || 0; }
      var so = (screen.orientation && screen.orientation.angle) || window.orientation || 0, gx = (e.gamma || 0), by = e.beta - b0;
      if (so === 90) { gx = e.beta; by = -(e.gamma - g0); } else if (so === -90 || so === 270) { gx = -e.beta; by = e.gamma - g0; }
      s.x = clamp(gx / 35); s.y = clamp(by / 35); if (h.tilt) h.tilt(s.x, s.y);
      if (h.orient) h.orient(e.webkitCompassHeading !== undefined ? 360 - e.webkitCompassHeading : e.alpha, !!e.absolute || e.webkitCompassHeading !== undefined); }
    function absO(e){ if (h.orient && e.alpha !== null) h.orient(e.alpha, true); }
    function mot(e){ var a = e.accelerationIncludingGravity, b = e.acceleration, dyn = 0;
      if (b && b.x !== null && b.x !== undefined) dyn = Math.hypot(b.x || 0, b.y || 0, b.z || 0); else if (a) dyn = Math.abs(Math.hypot(a.x || 0, a.y || 0, a.z || 0) - 9.81);
      if (h.motion) h.motion(dyn, a || { x: 0, y: 0, z: 0 }); }
    function on(){ window.addEventListener("deviceorientation", ori); if ("ondeviceorientationabsolute" in window) window.addEventListener("deviceorientationabsolute", absO); window.addEventListener("devicemotion", mot); }
    var P = window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission, M = window.DeviceMotionEvent && DeviceMotionEvent.requestPermission;
    if (P || M) Promise.all([P ? DeviceOrientationEvent.requestPermission() : 1, M ? DeviceMotionEvent.requestPermission() : 1]).then(on, on); else on();
    // senza sensori (computer): si inclina trascinando il dito sullo schermo
    setTimeout(function(){ if (got || s.stopped) return; s.touch = true; var sx = 0, sy = 0, d = false;
      function dn(e){ d = true; sx = e.clientX; sy = e.clientY; } function mv(e){ if (!d) return; s.x = clamp((e.clientX - sx) / 90); s.y = clamp((e.clientY - sy) / 90); if (h.tilt) h.tilt(s.x, s.y); }
      function up(){ d = false; s.x = s.y = 0; if (h.tilt) h.tilt(0, 0); }
      window.addEventListener("pointerdown", dn); window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up);
      if (h.noSensors) h.noSensors(); }, 1500);
    window.__tilt = function(x, y){ got = true; s.x = x; s.y = y; if (h.tilt) h.tilt(x, y); };
    window.__motion = function(d, g){ if (h.motion) h.motion(d, g || { x: 0, y: 0, z: 9.8 }); };
    window.__orient = function(a){ if (h.orient) h.orient(a, true); };
    s.calib = function(){ b0 = null; };
    s.stop = function(){ s.stopped = true; window.removeEventListener("deviceorientation", ori); window.removeEventListener("deviceorientationabsolute", absO); window.removeEventListener("devicemotion", mot); };
    return s;
  };
  G.keepAwake = function(){ try { if (navigator.wakeLock) navigator.wakeLock.request("screen").catch(function(){}); } catch (e) {} };
  // ---- registro di tutti i giochi: [chiave, nome, emoji, età da, età a, sezione] ----
  G.GAMES = [["avvento", "Calendario dell'Avvento", "📅", 3, 9, "natale"], ["letterababbo", "Lettera a Babbo Natale", "🎅", 4, 9, "natale"], ["albero2", "Addobba l'albero", "🎄", 3, 7, "natale"], ["slitta", "La slitta dei regali", "🛷", 4, 8, "natale"], ["pupazzo", "Vesti il pupazzo di neve", "☃️", 3, 7, "natale"], ["alfabeto", "Impara l'alfabeto", "🔤", 3, 5, "piccoli"], ["numeri", "Impara i numeri", "🔢", 3, 5, "piccoli"], ["imparacolori", "Impara i colori", "🌈", 2, 4, "piccoli"], ["lettere", "Le lettere", "🔤", 3, 5, "piccoli"], ["conta", "Conta con me", "🧮", 3, 5, "piccoli"], ["colori", "Colori e forme", "🎨", 2, 5, "piccoli"], ["versi", "Chi fa questo verso?", "🐮", 2, 5, "piccoli"], ["memory", "Memory", "🃏", 3, 8, "piccoli"], ["concetti", "Grande e piccolo", "🐘", 3, 5, "piccoli"], ["ombre", "Indovina l'ombra", "🕵️", 3, 6, "piccoli"], ["puzzle", "Puzzle", "🧩", 3, 7, "piccoli"], ["colora", "Album da colorare", "🖍️", 3, 8, "piccoli"], ["piano", "Piano degli animali", "🎹", 2, 6, "piccoli"], ["sequenze", "Cosa viene dopo?", "🔁", 4, 6, "piccoli"], ["ordina", "Mettili in fila", "📏", 3, 6, "piccoli"], ["differenze", "Trova le differenze", "🔍", 4, 8, "piccoli"], ["casetta", "Chi c'è nella casetta?", "🏠", 3, 6, "piccoli"], ["vesti", "Vesti la stagione", "🧥", 3, 6, "piccoli"], ["manca", "Cosa manca?", "🙈", 3, 7, "piccoli"], ["tangram", "Forme e figure", "🔺", 4, 8, "piccoli"], ["labirinto", "Labirinti", "🌀", 4, 8, "piccoli"], ["posizioni", "Sopra, sotto, dentro", "📦", 3, 5, "piccoli"], ["destra", "Destra e sinistra", "🤚", 4, 6, "piccoli"], ["primadopo", "Prima e dopo", "🐣", 3, 6, "piccoli"], ["bolle", "Acchiappa le bolle", "🫧", 3, 7, "piccoli"], ["forme", "Disegna una forma", "🔺", 4, 8, "piccoli"], ["rumori", "Indovina il rumore", "👂", 3, 7, "piccoli"], ["scuola", "Italiano e matematica", "🎒", 6, 7, "scuola"], ["leggi", "Leggi ad alta voce", "📖", 6, 8, "scuola"], ["dettato", "Dettato", "✏️", 6, 8, "scuola"], ["spesa", "La spesa", "🛒", 5, 8, "scuola"], ["orologio", "Che ore sono?", "⏰", 6, 8, "scuola"], ["scrivi", "Scrivi col dito: A a", "✍️", 4, 7, "scuola"], ["problemi", "Problemi a voce", "🧮", 6, 8, "scuola"], ["rime", "Rime e doppie", "🎵", 5, 8, "scuola"], ["calendario", "Giorni, mesi e stagioni", "📅", 5, 7, "scuola"], ["inglese", "Primo inglese", "🇬🇧", 4, 8, "scuola"], ["cruciverba", "Cruciverba", "🧩", 6, 8, "scuola"], ["tabelline", "Le tabelline", "✖️", 7, 9, "scuola"], ["negozio", "Il negozio", "🛍️", 6, 9, "scuola"], ["intruso", "Detective delle parole", "🕵️", 5, 8, "scuola"], ["robot", "Il robot", "🤖", 5, 9, "scuola"], ["puntini", "Unisci i puntini", "✏️", 4, 7, "scuola"], ["sillabe", "Batti le sillabe", "👏", 5, 7, "scuola"], ["frazioni", "La pizza delle frazioni", "🍕", 7, 9, "scuola"], ["simmetria", "Lo specchio magico", "🦋", 6, 9, "scuola"], ["bilancia", "La bilancia", "⚖️", 5, 8, "scuola"], ["rigori", "Rigori di matematica", "⚽", 5, 9, "scuola"], ["completa", "Completa la parola", "🔤", 5, 8, "scuola"], ["pupazzoparola", "Salva il pupazzo (indovina la parola)", "⛄", 6, 9, "scuola"], ["memoryabc", "Memory delle lettere", "🃏", 4, 7, "scuola"], ["oca", "Gioco dell'oca", "🎲", 4, 9, "tavolo"], ["tris", "Tris", "❌", 5, 9, "tavolo"], ["forza4", "Forza 4", "🔴", 6, 9, "tavolo"], ["tombola", "Tombola", "🎟️", 5, 9, "tavolo"], ["rubamazzetto", "Rubamazzetto", "🃏", 5, 9, "tavolo"], ["officina", "Officina", "🔧", 3, 8, "auto"], ["autolavaggio", "Autolavaggio", "🧽", 3, 6, "auto"], ["gara", "Gara di macchinine", "🏎️", 4, 8, "auto"], ["segnali", "Segnali stradali", "🚦", 4, 8, "auto"], ["viaggio", "Giro in macchina", "🚗", 4, 9, "auto"], ["biglia", "La biglia birichina", "⚽", 3, 6, "sensori"], ["albero", "Scuoti l'albero", "🌳", 3, 5, "sensori"], ["pesciolino", "Il pesciolino affamato", "🐠", 3, 6, "sensori"], ["torcia", "La torcia nel buio", "🔦", 3, 6, "sensori"], ["bebe", "Fai la nanna al bebè", "👶", 3, 5, "sensori"], ["cameriere", "Il cameriere", "🍽️", 4, 7, "sensori"], ["ruggisci", "Ruggisci!", "🦁", 3, 5, "sensori"], ["buffo", "Lo specchio buffo", "🤡", 3, 8, "sensori"], ["volante", "Il volante", "🛞", 5, 8, "sensori"], ["saltanumeri", "Salta i numeri", "🦘", 5, 7, "sensori"], ["indovina", "Indovina chi sono", "🤔", 5, 9, "sensori"], ["bussola", "La bussola dei pirati", "🧭", 6, 9, "sensori"], ["saltoalto", "Quanto salti in alto?", "📏", 5, 9, "sensori"], ["torre", "La torre in equilibrio", "🗼", 5, 8, "sensori"], ["patata", "Patata bollente", "🥔", 5, 9, "sensori"], ["nascondino", "Nascondino col telefono", "🙈", 3, 7, "sensori"], ["stella", "Un, due, tre, stella!", "⭐", 4, 9, "sensori"], ["tesoro", "Caccia al tesoro", "🗺️", 4, 9, "movimento"], ["statue", "Statue musicali", "🗿", 3, 7, "movimento"], ["contakm", "Contachilometri", "🏎️", 3, 8, "movimento"], ["cacciacolori", "Caccia ai colori", "📷", 3, 7, "movimento"], ["simon", "Zio Christian dice", "🙋", 4, 8, "movimento"], ["contapassi", "Contapassi", "👟", 4, 9, "movimento"], ["silenzio", "Il gioco del silenzio", "🤫", 3, 8, "movimento"], ["soffia", "Soffia!", "💨", 3, 6, "movimento"], ["corpo", "Il corpo umano", "🧍", 4, 8, "mondo"], ["dadove", "Da dove viene?", "🐄", 4, 7, "mondo"], ["mestieri", "I mestieri", "👷", 3, 6, "mondo"], ["mondo", "Il giro del mondo", "🌍", 5, 9, "mondo"], ["emozioni", "Lo specchio delle emozioni", "🪞", 3, 7, "mondo"], ["dinosauri", "Dinosauri", "🦖", 4, 9, "mondo"], ["pianeti", "Il sistema solare", "🪐", 5, 9, "mondo"], ["italia", "L'Italia", "🇮🇹", 6, 9, "mondo"], ["ecografia", "Il dottore delle ecografie", "🩺", 3, 8, "mondo"], ["supereroe", "Super Gentile", "🦸", 3, 8, "scuola"], ["pallarossa", "Segui la palla rossa", "🔴", 3, 9, "scuola"], ["inventa", "Inventa la storia", "🪄", 4, 8, "crea"], ["musica", "Fai la tua musica", "🎛️", 4, 9, "crea"], ["mostro", "Il mio mostriciattolo", "👾", 3, 8, "crea"], ["ritmo", "Il ritmo", "🥁", 4, 8, "crea"], ["album", "Album degli adesivi", "📒", 3, 9, "extra"], ["storia", "Storia della buonanotte", "🌙", 3, 8, "extra"], ["sfida", "Sfida tra fratelli", "⚔️", 4, 9, "extra"], ["denti", "Lavati i denti", "🪥", 3, 8, "giorno"], ["routine", "Le mie stelline", "⭐", 4, 9, "giorno"], ["diario", "Il diario della giornata", "📔", 4, 9, "giorno"], ["ninna", "Ninna nanna", "🌙", 2, 8, "giorno"], ["cucciolo", "Il mio cucciolo", "🐶", 3, 8, "giorno"], ["orto", "Il mio orto", "🌱", 3, 9, "giorno"]];
  G.SECS = {"natale": "🎄 Natale", "piccoli": "👶 Per i piccoli", "scuola": "🎒 A scuola", "tavolo": "🎲 Giochi da tavolo", "auto": "🚗 Macchine", "sensori": "📱 Muovi il telefono", "movimento": "🏃 Movimento", "mondo": "🌍 Scopri il mondo", "crea": "🎨 Creatività", "extra": "✨ Extra", "giorno": "🗓️ Ogni giorno"};
  // giochi nuovi: data di uscita (restano in "Novità" per 7 giorni)
  G.NEWS = { completa: "2026-12-06", pupazzoparola: "2026-12-06", memoryabc: "2026-12-06", stella: "2026-12-06", forme: "2026-12-06", rumori: "2026-12-06", orto: "2026-12-06", avvento: "2026-12-06", letterababbo: "2026-12-06", albero2: "2026-12-06", slitta: "2026-12-06", pupazzo: "2026-12-06", ecografia: "2026-12-10", supereroe: "2026-12-10", pallarossa: "2026-12-12" };
  G.isNew = function(k){ var d = G.NEWS[k]; if (!d) return false; var ms = Date.now() - new Date(d + "T00:00:00").getTime(); return ms >= 0 && ms < 7 * 864e5; };
  G.cfg = function(){ try { var c = JSON.parse(localStorage.getItem("giochiCfg") || "null"); if (c) { c.off = c.off || {}; c.age = c.age || {}; return c; } } catch (e) {} return { off: {}, age: {}, filtro: false }; };
  G.saveCfg = function(c){ try { localStorage.setItem("giochiCfg", JSON.stringify(c)); } catch (e) {} };
  G.gameInfo = function(k){ for (var i = 0; i < G.GAMES.length; i++) if (G.GAMES[i][0] === k) return G.GAMES[i]; return null; };
  G.gameAge = function(k){ var c = G.cfg(), g = G.gameInfo(k); return c.age[k] || (g ? [g[3], g[4]] : [0, 99]); };
  G.gameOn = function(k){ return !G.cfg().off[k]; };
  // nasconde in home i giochi spenti (e, se richiesto, quelli non adatti all'età di chi gioca)
  G.filterCards = function(p){
    var c = G.cfg(), age = p && p.age ? Number(p.age) : 0;
    document.querySelectorAll(".card").forEach(function(el){ var k = (el.getAttribute("href") || "").slice(1); if (!G.gameInfo(k)) return; var a = G.gameAge(k), hide = !!c.off[k] || (c.filtro && age && (age < a[0] || age > a[1])); el.style.display = hide ? "none" : ""; });
    document.querySelectorAll(".sec").forEach(function(s){ var vis = Array.prototype.some.call(s.querySelectorAll(".card"), function(x){ return x.style.display !== "none"; }); s.style.display = vis ? "" : "none"; });
  };
  // se un gioco è stato spento dai genitori non si apre
  (function(){ var k = location.pathname.replace(/^\/|\/$/g, ""); if (!k || !G.gameInfo(k) || G.gameOn(k)) return;
    window.addEventListener("load", function(){ var o = document.createElement("div"); o.className = "overlay"; o.style.background = "rgba(55,71,79,.98)"; o.style.zIndex = 99;
      o.innerHTML = '<div class="big">🔒</div><h2 style="color:#fff">Questo gioco è spento</h2><p>Mamma o papà lo possono accendere dall\'area genitori.</p><a class="play" href="/" style="text-decoration:none">🏠 Casa</a>'; document.body.appendChild(o); }); })();
  // ---- tempo di gioco: limite al giorno deciso dai genitori ----
  (function(){
    var path = location.pathname.replace(/\/$/, "") || "/";
    var FREE = /^\/(genitori|admin|storia|ninna|routine|denti|diario)$/; // non contano come gioco
    function today(){ return new Date().toISOString().slice(0, 10); }
    G.playTime = function(name){ var k = "tempo" + (name !== undefined ? (name ? "@" + name.toLowerCase() : "") : (window.PK ? PK("") : "")); try { var t = JSON.parse(localStorage.getItem(k) || "null"); if (t && t.d === today()) return t; } catch (e) {} return { d: today(), s: 0, extra: 0 }; };
    function save(t){ try { localStorage.setItem("tempo" + (window.PK ? PK("") : ""), JSON.stringify(t)); } catch (e) {} }
    G.limit = function(){ return Number(localStorage.getItem("limiteMin") || 0); };
    var warned = false, shown = false;
    function block(){
      if (shown || document.getElementById("gLimit")) return; shown = true;
      var o = document.createElement("div"); o.id = "gLimit"; o.className = "overlay"; o.style.background = "rgba(26,35,126,.98)"; o.style.zIndex = 98;
      o.innerHTML = '<div class="big">🌙</div><h2 style="color:#fff">Basta giochi per oggi!</h2><p>Hai giocato tanto e sei stat' + (G.sex() === "f" ? "a bravissima" : "o bravissimo") + '. Ci vediamo domani!</p><a class="play" href="/" style="text-decoration:none">🏠 Casa</a><button class="btn" id="gMore" style="font-size:1rem;margin-top:10px">🔒 Genitori: altri 15 minuti</button>';
      document.body.appendChild(o); G.hush(); G.say("Basta giochi per oggi! Ci vediamo domani!");
      if (path === "/") o.querySelector("a").style.display = "none";
      o.querySelector("#gMore").onclick = function(){ G.askPin({ onOk: function(){ var t = G.playTime(); t.extra += 900; save(t); o.remove(); shown = false; warned = false; } }); };
    }
    function check(count){
      var L = G.limit(); var t = G.playTime(); if (count) { t.s += 10; save(t); }
      if (!L) return; var left = L * 60 + t.extra - t.s;
      if (left <= 0) { if (!FREE.test(path)) block(); }
      else if (left <= 300 && !warned && count) { warned = true; G.toast("⏰ Ancora 5 minuti di gioco!", 4000); G.say("Ancora cinque minuti di gioco!"); }
    }
    if (path === "/admin") return;
    window.addEventListener("load", function(){ check(false); });
    if (!FREE.test(path) && path !== "/") setInterval(function(){ if (document.visibilityState === "visible") check(true); }, 10000);
  })();

  // ================= famiglia: stessi dati su tutti i telefoni =================
  (function(){
    var LS = window.localStorage, SP = Storage.prototype, oSet = SP.setItem, oRem = SP.removeItem, MK = "__sync";
    var SKIP = /^(__sync|giocatore|chiesto)$/; // "giocatore" = chi sta giocando su QUESTO telefono
    function meta(){ try { var m = JSON.parse(LS.getItem(MK) || "null"); if (m && m.code) { m.t = m.t || {}; m.dirty = m.dirty || {}; return m; } } catch (e) {} return null; }
    function saveMeta(m){ try { oSet.call(LS, MK, JSON.stringify(m)); } catch (e) {} }
    var timer = null, busy = false, again = false;
    function mark(k){ var m = meta(); if (!m || SKIP.test(k)) return; m.t[k] = Date.now(); m.dirty[k] = 1; saveMeta(m); clearTimeout(timer); timer = setTimeout(G.sync, 2500); }
    SP.setItem = function(k, v){ var old = this === LS ? LS.getItem(k) : null; oSet.call(this, k, v); if (this === LS && old !== String(v)) mark(k); };
    SP.removeItem = function(k){ var had = this === LS && LS.getItem(k) !== null; oRem.call(this, k); if (had) mark(k); };
    G.famCode = function(){ var m = meta(); return m ? m.code : ""; };
    G.sync = function(keep){
      var m = meta(); if (!m || !navigator.onLine) return Promise.resolve(false);
      if (busy) { again = true; return Promise.resolve(false); } busy = true;
      var ks = Object.keys(m.dirty), ch = ks.map(function(k){ return { k: k, v: LS.getItem(k), t: m.t[k] || Date.now() }; });
      return fetch("/api/sync", { method: "POST", headers: { "content-type": "application/json" }, keepalive: !!keep && JSON.stringify(ch).length < 60000, body: JSON.stringify({ code: m.code, since: m.since || 0, ch: ch }) })
        .then(function(r){ if (r.status === 404) { G.toast("Codice famiglia non trovato", 3000); throw 0; } return r.json(); })
        .then(function(d){
          var m2 = meta(); if (!m2) return false; ch.forEach(function(c){ if (m2.t[c.k] === c.t) delete m2.dirty[c.k]; });
          var changed = [];
          (d.rows || []).forEach(function(r){ if (!m2.t[r.k] || r.t > m2.t[r.k]) { if (r.v === null) oRem.call(LS, r.k); else oSet.call(LS, r.k, r.v); m2.t[r.k] = r.t; delete m2.dirty[r.k]; changed.push(r.k); } if (r.s > (m2.since || 0)) m2.since = r.s; });
          m2.last = Date.now(); saveMeta(m2);
          if (changed.length) try { window.dispatchEvent(new CustomEvent("gsync", { detail: changed })); } catch (e) {}
          return true;
        }).catch(function(){ return false; }).then(function(x){ busy = false; if (again) { again = false; setTimeout(G.sync, 300); } return x; });
    };
    function allKeys(){ var a = []; for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (!SKIP.test(k)) a.push(k); } return a; }
    // nuova famiglia: carica tutto quello che c'è su questo telefono
    G.famCreate = function(){ return fetch("/api/fam/new", { method: "POST" }).then(function(r){ return r.json(); }).then(function(d){ if (!d.code) throw 0; var m = { code: d.code, since: 0, t: {}, dirty: {} }, now = Date.now(); allKeys().forEach(function(k){ m.t[k] = now; m.dirty[k] = 1; }); saveMeta(m); return G.sync().then(function(){ return d.code; }); }); };
    // unisciti: prima prendo i dati della famiglia, poi aggiungo quelli che mancano
    G.famJoin = function(code){
      code = String(code || "").toUpperCase().replace(/[^A-Z2-9]/g, ""); if (code.length !== 8) return Promise.reject("codice"); code = code.slice(0, 4) + "-" + code.slice(4);
      return fetch("/api/fam/check", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code: code }) }).then(function(r){ return r.json(); }).then(function(d){
        if (!d.ok) throw "codice"; var local = allKeys(), lp = []; try { lp = JSON.parse(LS.getItem("giocatori") || "[]"); } catch (e) {} saveMeta({ code: code, since: 0, t: {}, dirty: {} });
        return G.sync().then(function(){ var m = meta(), now = Date.now(), srv = m.t; local.forEach(function(k){ if (!srv[k]) { m.t[k] = now - 1; m.dirty[k] = 1; } });
          saveMeta(m);
          // i bambini registrati si uniscono, non si sovrascrivono
          var sp = []; try { sp = JSON.parse(LS.getItem("giocatori") || "[]"); } catch (e) {}
          lp.forEach(function(p){ if (!sp.some(function(x){ return x.name.toLowerCase() === p.name.toLowerCase(); })) sp.push(p); });
          if (sp.length) LS.setItem("giocatori", JSON.stringify(sp)); return G.sync(); }).then(function(){ return code; }); });
    };
    G.famLeave = function(){ oRem.call(LS, MK); };
    G.famInfo = function(){ return meta(); };
    if (meta()) {
      window.addEventListener("load", function(){ G.sync(); });
      setInterval(function(){ if (document.visibilityState === "visible") G.sync(); }, 20000);
      document.addEventListener("visibilitychange", function(){ if (document.visibilityState === "hidden") G.sync(true); else G.sync(); });
      window.addEventListener("online", function(){ G.sync(); });
    }
  })();
})();
