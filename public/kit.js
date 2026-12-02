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
        var b = document.createElement("button"); b.className = "a" + (it.emo ? " emo" : ""); b.style.background = G.COLS[i % 4]; b.textContent = it.label;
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
})();
