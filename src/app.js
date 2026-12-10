(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); };
  var norm = function (s) { return (s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
  function readJSON(id) { try { return JSON.parse($(id).textContent); } catch (e) { return null; } }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* theme: system by default, remembered per viewer */
  var tb = $("theme-btn"), root = document.documentElement;
  function isDark() { var t = root.dataset.theme; return t ? t === "dark" : !window.matchMedia("(prefers-color-scheme: light)").matches; }
  function label() { if (tb) tb.textContent = isDark() ? "House lights" : "Lights down"; }
  if (tb) { label(); tb.addEventListener("click", function () { var n = isDark() ? "light" : "dark"; root.dataset.theme = n; store("flyer-theme", n); label(); }); }

  /* reading progress */
  var pr = $("progress");
  if (pr) window.addEventListener("scroll", function () {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    pr.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }, { passive: true });

  /* footnotes: hover or focus shows the source title */
  all("sup.fn a").forEach(function (a) {
    var li = $("src-" + a.dataset.n); if (li) a.title = li.textContent.trim();
  });

  /* chip groups + search filter helper */
  function filter(input, chipsSel, items, attrS, attrK) {
    var q = $(input), k = "", chips = all(chipsSel);
    function go() {
      var t = norm(q ? q.value.trim() : ""), n = 0;
      items.forEach(function (el) {
        var m = (!t || norm(el.dataset[attrS] || el.textContent).indexOf(t) > -1) && (!k || el.dataset[attrK] === k);
        el.classList.toggle("hide", !m); if (m) n++;
      });
      return n;
    }
    chips.forEach(function (b) { b.addEventListener("click", function () { k = b.dataset[attrK]; chips.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); after(go()); }); });
    var cnt = null, after = function (n) { if (cnt) cnt.textContent = n + " of " + items.length; };
    if (q) q.addEventListener("input", function () { after(go()); });
    return function (c) { cnt = c; after(go()); };
  }
  [["de", "#designs"], ["dn", "#designers"], ["me", "#methods"], ["ar", "#archives"]].forEach(function (t) {
    var rows = all("#" + t[0] + "-list tr");
    if (rows.length) filter(t[0] + "-q", t[1] + " .chips button", rows, "s", "k")($(t[0] + "-cnt"));
  });
  var gl = all("#gl-list li");
  if (gl.length) filter("gl-q", "#glossary .chips button", gl, "s", "x")(null);
  var tl = all("#tl-list li");
  if (tl.length) filter(null, "#timeline .chips button", tl, "s", "era")(null);

  /* the pole: every tap staples an invented flyer from the next era on top of the last */
  var fl = $("fl"), nx = $("next"), er = $("era");
  if (fl && nx) {
    var F = [
      ["1956 · letterpress and wood type", "lp", '<p class="s">One night only · in person</p><p class="h">Night Train Revue</p><p class="b">AND HIS ORCHESTRA</p><p class="y">DANCE 9 TIL 1 · ADM. $1.50</p><p class="s">Union Hall · Friday</p>'],
      ["1967 · psychedelic offset", "ps", '<p class="s">Friday + Saturday</p><p class="h">The Electric Mayfly</p><p class="m">Velvet Static · Orbit lights</p><p class="s">Tickets at the record shop</p>'],
      ["1979 · photocopier", "pk", '<p class="t">SAT · BASEMENT · ALL AGES · $3</p><p class="h"><span>THE</span> <span>CHEAP</span> <span>SEATS</span></p><p class="t">+ Wet Paint + Dial Tone<br>NO DOOR LIST NO EXCEPTIONS</p>'],
      ["1980 · Bronx party flyer", "hh", '<p class="p">The Uptown Four presents</p><p class="h">Back to School Jam</p><p class="t">DJ Spinwell on the wheels of steel<br>MCs Rhymeline + K-Note</p><p class="p">Ladies $2 · Fellas $3 before 11</p>'],
      ["1991 · rave flyer", "rv", '<p class="s">An all night dance experience</p><p class="h">Outersphere</p><p class="t">12 hours · 4 arenas · lasers · lights</p><p class="i">INFO LINE FROM 8PM ON THE NIGHT<br>MAP POINT GIVEN AT 10PM</p>'],
      ["2006 · screenprinted gig poster", "gp", '<p class="h">Hollow Pines</p><div class="art"></div><p class="s">w/ Lantern Fish · the Grange · Oct 14</p><p class="n">42/150</p>'],
      ["2026 · the feed", "fd", '<p class="s">Sat · 10pm til late</p><p class="h">Soft Focus Night</p><div class="g"><span>Mira Vale</span><span>Tolu B2B Kai</span><span>Dot Matrix</span><span>Low Gloss</span></div><p class="bar"><span>LINK IN BIO</span><span>18+</span></p>']
    ], k = -1;
    function staple() {
      k = (k + 1) % F.length;
      all(".fly", fl).forEach(function (el, i, a) { el.classList.add("old"); if (a.length > 3 && i < a.length - 3) el.remove(); });
      var d = document.createElement("div"); d.className = "fly " + F[k][1];
      d.style.setProperty("--r", ((k % 2 ? 1 : -1) * (1 + (k * 7) % 4)) + "deg");
      d.innerHTML = F[k][2]; fl.appendChild(d); er.textContent = F[k][0];
    }
    nx.addEventListener("click", staple); staple();
  }
  /* quiz */
  var qd = readJSON("quiz-data"), qz = $("quiz");
  if (qd && qz) {
    var score = 0, done = 0;
    qd.forEach(function (q, i) {
      var d = document.createElement("div"); d.className = "q";
      d.innerHTML = "<p><b>" + (i + 1) + ".</b> " + q.q.replace(/</g, "&lt;") + "</p>";
      q.options.forEach(function (o, j) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = o;
        b.addEventListener("click", function () {
          if (d.dataset.done) return; d.dataset.done = 1; done++;
          if (j === q.answer) { score++; b.classList.add("right"); } else { b.classList.add("wrong"); d.querySelectorAll("button")[q.answer].classList.add("right"); }
          var w = document.createElement("p"); w.className = "why";
          w.innerHTML = q.why.replace(/</g, "&lt;") + (q.section ? ' <a href="/' + q.section + '/">Read more</a>' : "") + (done === qd.length ? " <b>Score: " + score + " of " + qd.length + ".</b>" : "");
          d.appendChild(w);
        });
        d.appendChild(b);
      });
      qz.appendChild(d);
    });
  }
})();
