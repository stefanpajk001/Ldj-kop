// LDJ KOP — meni na telefonu, blago pojavljivanje sekcija, godina u footeru.
(function () {
  document.documentElement.classList.add('js');

  // uvod: betonska ploča pukne iz jedne tačke i raspadne se na 3D komade (canvas), jednom po poseti
  (function () {
    var uvod = document.querySelector('.uvod');
    if (!uvod) return;
    var html = document.documentElement;
    if (html.classList.contains('bez-uvoda') || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) { uvod.remove(); return; }
    try { sessionStorage.setItem('ldj-uvod', '1'); } catch (e) {}
    var cv = document.createElement('canvas');
    var ctx = cv.getContext && cv.getContext('2d');
    if (!ctx) return; // bez canvasa ostaje CSS ploča koja sama nestane
    uvod.classList.add('radi');
    setTimeout(function () { if (uvod.parentNode) uvod.remove(); }, 4000); // osigurač ako nešto zapne

    var lice = uvod.querySelector('.uvod-lice');
    var W = uvod.clientWidth || window.innerWidth, H = uvod.clientHeight || window.innerHeight;
    var mali = W < 700;
    var dpr = Math.min(window.devicePixelRatio || 1, mali ? 1.5 : 1.75);
    cv.className = 'uvod-platno';
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    uvod.appendChild(cv);

    var seme = 7;
    function sl() { seme = (seme * 16807) % 2147483647; return (seme - 1) / 2147483646; }
    function pl(a, b) { return a + (b - a) * sl(); }

    // ---------- tekstura betona (jednom, pre udarca) ----------
    function napraviTeksturu() {
      var t = document.createElement('canvas');
      t.width = cv.width; t.height = cv.height;
      var c = t.getContext('2d');
      c.scale(dpr, dpr);
      c.fillStyle = '#a19d95'; c.fillRect(0, 0, W, H);
      // krupne mrlje: mala nasumična slika razvučena preko cele ploče
      var mw = 40, mh = Math.max(12, Math.round(40 * H / W)), m = document.createElement('canvas'); m.width = mw; m.height = mh;
      var mc = m.getContext('2d'), md = mc.createImageData(mw, mh);
      for (var i = 0; i < md.data.length; i += 4) { var v = 120 + sl() * 70; md.data[i] = v; md.data[i + 1] = v - 2; md.data[i + 2] = v - 6; md.data[i + 3] = 255; }
      mc.putImageData(md, 0, 0);
      c.imageSmoothingEnabled = true; c.globalAlpha = 0.24; c.drawImage(m, 0, 0, W, H); c.globalAlpha = 1;
      // sitna zrnatost + agregat + pore u pločici 256 px, ponovljeno preko ploče
      var p = document.createElement('canvas'); p.width = p.height = 256;
      var pc = p.getContext('2d'), pd = pc.createImageData(256, 256);
      for (i = 0; i < pd.data.length; i += 4) { var n = (sl() - 0.5) * 46; pd.data[i] = 128 + n; pd.data[i + 1] = 127 + n; pd.data[i + 2] = 124 + n; pd.data[i + 3] = 34; }
      pc.putImageData(pd, 0, 0);
      for (i = 0; i < 520; i++) { // zrna agregata
        pc.fillStyle = sl() < 0.55 ? 'rgba(84,80,74,' + pl(0.25, 0.55).toFixed(2) + ')' : 'rgba(214,210,202,' + pl(0.25, 0.6).toFixed(2) + ')';
        pc.beginPath(); pc.ellipse(sl() * 256, sl() * 256, pl(0.5, 1.8), pl(0.4, 1.4), sl() * 3, 0, 6.3); pc.fill();
      }
      for (i = 0; i < 16; i++) { // pore (mehurići vazduha)
        var x = pl(6, 250), y = pl(6, 250), r = pl(0.8, 2.6);
        pc.fillStyle = 'rgba(225,222,215,.55)'; pc.beginPath(); pc.arc(x + 0.6, y + 0.8, r, 0, 6.3); pc.fill();
        pc.fillStyle = 'rgba(52,49,45,.75)'; pc.beginPath(); pc.arc(x, y, r, 0, 6.3); pc.fill();
      }
      c.fillStyle = c.createPattern(p, 'repeat'); c.fillRect(0, 0, W, H);
      // svetlo odozgo levo i tamnije ivice
      var g = c.createRadialGradient(W * 0.3, H * 0.15, 0, W * 0.4, H * 0.3, Math.max(W, H) * 0.95);
      g.addColorStop(0, 'rgba(255,255,255,.14)'); g.addColorStop(0.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,18,16,.32)');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      return t;
    }
    var lomUzorak = null;
    function napraviLom() { // unutrašnjost slomljenog betona: grublja, sa vidljivim agregatom
      var p = document.createElement('canvas'); p.width = p.height = 128;
      var c = p.getContext('2d');
      c.fillStyle = '#8f8b83'; c.fillRect(0, 0, 128, 128);
      var d = c.getImageData(0, 0, 128, 128);
      for (var i = 0; i < d.data.length; i += 4) { var n = (sl() - 0.5) * 38; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; }
      c.putImageData(d, 0, 0);
      for (i = 0; i < 70; i++) { // kamenčići
        var x = sl() * 128, y = sl() * 128, r = pl(1, 4.2), ton = Math.round(pl(95, 175));
        c.fillStyle = 'rgb(' + ton + ',' + (ton - 3) + ',' + (ton - 9) + ')';
        c.beginPath(); c.ellipse(x, y, r, r * pl(0.55, 0.95), sl() * 3, 0, 6.3); c.fill();
        c.fillStyle = 'rgba(30,28,25,.35)'; c.beginPath(); c.ellipse(x + r * 0.35, y + r * 0.4, r * 0.8, r * 0.5, 0, 0, 6.3); c.fill();
      }
      for (i = 0; i < 30; i++) { c.fillStyle = 'rgba(40,37,33,.7)'; c.beginPath(); c.arc(sl() * 128, sl() * 128, pl(0.6, 1.8), 0, 6.3); c.fill(); }
      lomUzorak = ctx.createPattern(p, 'repeat');
    }

    // ---------- lom: nepravilni komadi (Voronoi), sitni oko udarca, krupni ka ivicama ----------
    var cx = W * (mali ? 0.5 : 0.6), cy = H * 0.52;
    var Dmax = 0; [[0, 0], [W, 0], [0, H], [W, H]].forEach(function (u) { Dmax = Math.max(Dmax, Math.hypot(u[0] - cx, u[1] - cy)); });
    var seme2 = [];
    var NU = mali ? 46 : 80, NS = mali ? 26 : 44;
    for (var i0 = 0; i0 < NU; i0++) { // gusto oko udarca
      var ug = sl() * Math.PI * 2, rr = Dmax * 0.75 * Math.pow(sl(), 1.9) + 6;
      seme2.push([cx + Math.cos(ug) * rr, cy + Math.sin(ug) * rr]);
    }
    var kol = Math.round(Math.sqrt(NS * W / H)), red2 = Math.ceil(NS / kol);
    for (var ry = 0; ry < red2; ry++) for (var rx = 0; rx < kol; rx++) { // ređe po celoj ploči
      seme2.push([(rx + pl(0.15, 0.85)) / kol * W, (ry + pl(0.15, 0.85)) / red2 * H]);
    }
    function odseci(poli, a, b) { // zadrži deo bliži tački a nego b
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = b[0] - a[0], ny = b[1] - a[1], out = [];
      for (var i = 0; i < poli.length; i++) {
        var P = poli[i], Q = poli[(i + 1) % poli.length];
        var dp = (P[0] - mx) * nx + (P[1] - my) * ny, dq = (Q[0] - mx) * nx + (Q[1] - my) * ny;
        if (dp <= 0) out.push(P);
        if ((dp < 0) !== (dq < 0) && dp !== dq) { var t = dp / (dp - dq); out.push([P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t]); }
      }
      return out;
    }
    function zaokr(p) { return [Math.round(p[0] * 2) / 2, Math.round(p[1] * 2) / 2]; }
    var delovi = {};
    function pomeri(A, B, amp) { // tačka između A i B, pomerena popreko
      var dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1, o = pl(-amp, amp) * d, t = pl(0.4, 0.6);
      return [A[0] + dx * t - dy / d * o, A[1] + dy * t + dx / d * o];
    }
    function deoIvice(A, B) { // nazubljena ivica (3 tačke), ista za oba susedna komada
      var ka = A.join(), kb = B.join(), obrnuto = kb < ka, kl = obrnuto ? kb + '|' + ka : ka + '|' + kb;
      if (!delovi[kl]) {
        var P = obrnuto ? B : A, Q = obrnuto ? A : B, d = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
        if (d < 14) delovi[kl] = [];
        else { var M = pomeri(P, Q, 0.11); delovi[kl] = [pomeri(P, M, 0.14), M, pomeri(M, Q, 0.14)]; }
      }
      var r = delovi[kl];
      return obrnuto ? r.slice().reverse() : r;
    }
    var komadi = [], ivice = [], vidjene = {};
    var okvir = [[-30, -30], [W + 30, -30], [W + 30, H + 30], [-30, H + 30]];
    seme2.forEach(function (a, i) {
      var poli = okvir;
      for (var j = 0; j < seme2.length && poli.length; j++) if (j !== i) poli = odseci(poli, a, seme2[j]);
      if (poli.length < 3) return;
      poli = poli.map(zaokr);
      var p = [];
      for (var k = 0; k < poli.length; k++) {
        var A = poli[k], B = poli[(k + 1) % poli.length];
        if (A[0] === B[0] && A[1] === B[1]) continue;
        var dl = deoIvice(A, B);
        p.push(A); dl.forEach(function (q) { p.push(q); });
        var ka = A.join(), kb = B.join(), kl = ka < kb ? ka + '|' + kb : kb + '|' + ka;
        if (!vidjene[kl]) {
          vidjene[kl] = 1;
          // pukotina: ista linija kao ivica komada, plus sitno cik-cak lomljenje
          var tacke = [A].concat(dl, [B]), fina = [tacke[0]];
          for (var q = 1; q < tacke.length; q++) {
            var P = tacke[q - 1], Q = tacke[q];
            if (Math.hypot(Q[0] - P[0], Q[1] - P[1]) > 10) fina.push(pomeri(P, Q, 0.09));
            fina.push(Q);
          }
          var dA = Math.hypot(A[0] - cx, A[1] - cy), dB = Math.hypot(B[0] - cx, B[1] - cy);
          if (dB < dA) { fina.reverse(); var tmp = dA; dA = dB; dB = tmp; }
          var uu = Math.min(1, dA / Dmax);
          // daleko od udarca vidi se samo poneka glavna pukotina; ostale se otvore tek kad komadi krenu
          if (uu < 0.42 || sl() < 0.3 * (1 - uu)) ivice.push({ t: fina, d: fina.map(function (r) { return Math.hypot(r[0] - cx, r[1] - cy); }), u: uu });
        }
      }
      komadi.push({ p: p });
    });
    // sitne pukotine koje se granaju sa glavnih (samo dok ploča puca)
    var grane = [];
    ivice.forEach(function (iv) {
      if (sl() > (mali ? 0.22 : 0.3) || iv.t.length < 3) return;
      var o = iv.t[1 + Math.floor(sl() * (iv.t.length - 2))], ug = sl() * Math.PI * 2, duz = pl(8, 34) * (1.2 - iv.u), tt = [o];
      for (var z = 0; z < 3; z++) { ug += pl(-0.6, 0.6); var zadnja = tt[tt.length - 1]; tt.push([zadnja[0] + Math.cos(ug) * duz / 3, zadnja[1] + Math.sin(ug) * duz / 3]); }
      grane.push({ t: tt, d: Math.hypot(o[0] - cx, o[1] - cy) });
    });

    // ---------- fizika i izgled svakog komada ----------
    var F = 950, L = [-0.42, -0.62, 0.66], cxe = W / 2, cye = H / 2;
    komadi.forEach(function (km) {
      var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, sx = 0, sy = 0;
      km.p.forEach(function (t) { sx += t[0]; sy += t[1]; x0 = Math.min(x0, t[0]); y0 = Math.min(y0, t[1]); x1 = Math.max(x1, t[0]); y1 = Math.max(y1, t[1]); });
      sx /= km.p.length; sy /= km.p.length;
      km.gx = sx; km.gy = sy; km.bb = [x0, y0, x1, y1];
      km.loc = km.p.map(function (t) { return [t[0] - sx, t[1] - sy]; });
      var vel = Math.max(x1 - x0, y1 - y0);
      km.deb = Math.max(10, Math.min(58, vel * 0.22));
      var dx = sx - cx, dy = sy - cy, d = Math.hypot(dx, dy) || 1, u = Math.min(1, d / Dmax);
      km.u = u;
      km.t0 = u * 0.32 + sl() * 0.05;
      var brz = (1 - u) * 950 + 60 + sl() * 140;
      km.vx = dx / d * brz; km.vy = dy / d * brz * 0.75 - (1 - u) * 260;
      km.vz = Math.pow(1 - u, 2) * 1500 + 60 + sl() * 120;
      var w = (1 - u * 0.55);
      km.wx = pl(-8, 8) * w; km.wy = pl(-8, 8) * w; km.wz = pl(-3.5, 3.5) * w;
    });
    var tekstura, teksturaPukotine;
    function pripremiKomade() {
      komadi.forEach(function (km) {
        var b = km.bb, w = Math.ceil((b[2] - b[0]) * dpr) + 2, h = Math.ceil((b[3] - b[1]) * dpr) + 2;
        var c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h);
        var x = c.getContext('2d');
        x.scale(dpr, dpr); x.translate(-b[0], -b[1]);
        x.beginPath(); km.p.forEach(function (t, i) { i ? x.lineTo(t[0], t[1]) : x.moveTo(t[0], t[1]); }); x.closePath();
        x.save(); x.clip();
        x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(teksturaPukotine, -b[0] * dpr, -b[1] * dpr);
        x.lineJoin = 'round';
        x.restore();
        x.lineWidth = 0.7; x.strokeStyle = 'rgba(29,27,24,.35)'; x.stroke(); // jedva vidljiva ivica loma
        km.slika = c;
      });
    }

    // ---------- 3D crtanje ----------
    function rot(km, p) { // p = [x, y, z] lokalno
      var x = p[0], y = p[1], z = p[2], c, s, t;
      c = Math.cos(km.rx); s = Math.sin(km.rx); t = y * c - z * s; z = y * s + z * c; y = t;
      c = Math.cos(km.ry); s = Math.sin(km.ry); t = x * c + z * s; z = -x * s + z * c; x = t;
      c = Math.cos(km.rz); s = Math.sin(km.rz); t = x * c - y * s; y = x * s + y * c; x = t;
      return [x, y, z];
    }
    function proj(km, p) {
      var r = rot(km, p), X = km.x + r[0], Y = km.y + r[1], Z = km.z + r[2], k = F / Math.max(60, F - Z);
      return [cxe + (X - cxe) * k, cye + (Y - cye) * k];
    }
    function svetlo(n) { var d = n[0] * L[0] + n[1] * L[1] + n[2] * L[2]; return Math.max(0, d); }
    function put(t) { ctx.beginPath(); t.forEach(function (q, i) { i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); }

    function crtajKomad(km) {
      var n = rot(km, [0, 0, 1]);
      var prednje = km.loc.map(function (q) { return proj(km, [q[0], q[1], 0]); });
      var zadnje = km.loc.map(function (q) { return proj(km, [q[0], q[1], -km.deb]); });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // bočne strane (debljina komada); komad koji još miruje ih nema
      for (var i = 0; km.tt > 0 && i < km.loc.length; i++) {
        var j = (i + 1) % km.loc.length, A = km.loc[i], B = km.loc[j];
        var ex = B[1] - A[1], ey = A[0] - B[0], el = Math.hypot(ex, ey) || 1;
        var ns = rot(km, [ex / el, ey / el, 0]);
        if (ns[2] < -0.05) continue;
        var sv = 0.32 + 0.55 * svetlo(ns);
        put([prednje[i], prednje[j], zadnje[j], zadnje[i]]);
        ctx.fillStyle = lomUzorak || '#8f8b83'; ctx.fill();
        ctx.fillStyle = 'rgba(14,12,10,' + (0.85 - sv * 0.85).toFixed(3) + ')'; ctx.fill();
      }
      if (n[2] > 0) { // lice okrenuto ka nama: tekstura preko afine transformacije
        var o = proj(km, [0, 0, 0]), ax = proj(km, [100, 0, 0]), ay = proj(km, [0, 100, 0]);
        var a = (ax[0] - o[0]) / 100, b = (ax[1] - o[1]) / 100, c = (ay[0] - o[0]) / 100, d = (ay[1] - o[1]) / 100;
        var e = o[0] - a * km.gx - c * km.gy, f = o[1] - b * km.gx - d * km.gy;
        ctx.setTransform(a * dpr, b * dpr, c * dpr, d * dpr, e * dpr, f * dpr);
        ctx.drawImage(km.slika, km.bb[0], km.bb[1], km.slika.width / dpr, km.slika.height / dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (km.tt > 0) { put(prednje); ctx.lineJoin = 'round'; ctx.lineWidth = 2.2; ctx.strokeStyle = 'rgba(24,22,19,.38)'; ctx.stroke(); } // oštra ivica komada u letu
        var sv2 = svetlo(n), ref = svetlo([0, 0, 1]);
        if (sv2 < ref) { ctx.fillStyle = 'rgba(16,14,12,' + Math.min(0.6, (ref - sv2) * 1.1).toFixed(3) + ')'; put(prednje); ctx.fill(); }
        else if (sv2 > ref) { ctx.fillStyle = 'rgba(255,252,246,' + Math.min(0.25, (sv2 - ref) * 0.9).toFixed(3) + ')'; put(prednje); ctx.fill(); }
      } else { // vidi se poleđina: hrapava, tamnija
        var sv3 = 0.3 + 0.5 * svetlo([-n[0], -n[1], -n[2]]);
        put(zadnje);
        ctx.fillStyle = lomUzorak || '#8f8b83'; ctx.fill();
        ctx.fillStyle = 'rgba(14,12,10,' + (0.8 - sv3 * 0.8).toFixed(3) + ')'; ctx.fill();
      }
    }

    // ---------- prašina i mrve ----------
    var oblaci = [], mrve = [];
    function napraviPrasinu() {
      for (var i = 0; i < (mali ? 16 : 26); i++) {
        var u = sl() * Math.PI * 2, b = pl(60, 420);
        oblaci.push({ x: cx + pl(-20, 20), y: cy + pl(-20, 20), vx: Math.cos(u) * b, vy: Math.sin(u) * b * 0.7 - 40, r: pl(30, 90), rv: pl(120, 260), a: pl(0.25, 0.5), t0: sl() * 0.12 });
      }
      for (i = 0; i < (mali ? 40 : 70); i++) {
        var v = sl() * Math.PI * 2, br = pl(300, 1400);
        mrve.push({ x: cx + pl(-15, 15), y: cy + pl(-15, 15), vx: Math.cos(v) * br, vy: Math.sin(v) * br * 0.8 - 200, s: pl(1.5, 5.5), r: sl() * 6, w: pl(-14, 14), c: sl() < 0.5 ? '#6f6b64' : '#9b978f' });
      }
    }

    // ---------- tok animacije ----------
    var PUC = 0.3, KRAJ = 1.75, GRAV = 2900;
    var BRZINA = 2; // ceo tok ide duplo brže: ~0,9 s umesto ~1,75 s
    var start = 0, gotovo = false, rafId = 0, tajmer = 0;
    function kraj() { if (gotovo) return; gotovo = true; cancelAnimationFrame(rafId); clearTimeout(tajmer); uvod.remove(); }

    function mreza(R) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    function deo(tacke, dist) { // deo pukotine do kog je talas stigao
      var out = [tacke[0]];
      for (var i = 1; i < tacke.length; i++) {
        if (dist[i] <= R) { out.push(tacke[i]); continue; }
        var a = dist[i - 1], b = dist[i];
        if (b > a && R > a) { var f = (R - a) / (b - a); out.push([tacke[i - 1][0] + (tacke[i][0] - tacke[i - 1][0]) * f, tacke[i - 1][1] + (tacke[i][1] - tacke[i - 1][1]) * f]); }
        break;
      }
      return out;
    }
    function linija(tt, dx, dy) { ctx.beginPath(); tt.forEach(function (q, i) { i ? ctx.lineTo(q[0] + dx, q[1] + dy) : ctx.moveTo(q[0] + dx, q[1] + dy); }); ctx.stroke(); }
    var vidljive = [];
    ivice.forEach(function (iv) { if (iv.d[0] > R) return; var tt = deo(iv.t, iv.d); if (tt.length > 1) vidljive.push([tt, 0.45 + 2.5 * Math.pow(1 - iv.u, 3)]); });
    // 1) mek taman trag oko pukotine (udubljenje), 2) svetla odlomljena ivica, 3) tamno jezgro
    ctx.strokeStyle = 'rgba(30,27,24,.1)';
    vidljive.forEach(function (v) { if (v[1] > 1) { ctx.lineWidth = v[1] * 2.4; linija(v[0], 0, 0); } });
    ctx.strokeStyle = 'rgba(238,234,226,.32)';
    vidljive.forEach(function (v) { ctx.lineWidth = v[1] * 0.6 + 0.3; linija(v[0], v[1] * 0.4 + 0.5, v[1] * 0.5 + 0.6); });
    ctx.strokeStyle = 'rgba(29,27,24,.9)';
    vidljive.forEach(function (v) { ctx.lineWidth = v[1]; linija(v[0], 0, 0); });
    ctx.strokeStyle = 'rgba(29,27,24,.75)'; ctx.lineWidth = 0.7;
    grane.forEach(function (g) { if (g.d < R * 0.9) linija(g.t, 0, 0); });
    }

    function crtajPukotine(t) {
      var talas = Math.min(1, t / PUC); talas = 1 - Math.pow(1 - talas, 3);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var tres = t < 0.22 ? (1 - t / 0.22) * 7 : 0;
      ctx.translate(pl(-1, 1) * tres, pl(-1, 1) * tres);
      ctx.fillStyle = '#9a968e'; ctx.fillRect(-12, -12, W + 24, H + 24); // pozadina da se pri drmanju ne vide ivice
      ctx.drawImage(tekstura, 0, 0, W, H);
      mreza(talas * Dmax * 1.05);
      // bljesak udarca
      var bl = Math.max(0, 1 - t / 0.25);
      if (bl > 0) { var gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, 160); gr.addColorStop(0, 'rgba(245,242,236,' + (0.85 * bl).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(245,242,236,0)'); ctx.fillStyle = gr; ctx.fillRect(cx - 160, cy - 160, 320, 320); }
    }

    function korak(sad) {
      if (gotovo) return;
      if (!start) start = sad;
      var t = (sad - start) / 1000 * BRZINA;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (t < PUC) { crtajPukotine(t); rafId = requestAnimationFrame(korak); return; }
      var tb = t - PUC, ziv = 0;
      // dalji komadi prvi, bliži (koji lete ka nama) poslednji
      komadi.forEach(function (km) {
        var tt = Math.max(0, tb - km.t0);
        km.tt = tt; km.x = km.gx + km.vx * tt; km.y = km.gy + km.vy * tt + 0.5 * GRAV * tt * tt; km.z = km.vz * tt;
        km.rx = km.wx * tt; km.ry = km.wy * tt; km.rz = km.wz * tt;
      });
      komadi.sort(function (a, b) { return a.z - b.z; });
      // senke komada koji lete, na ploči i na sajtu iza
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      komadi.forEach(function (km) {
        if (km.tt <= 0 || km.z > F * 0.8) return;
        var ox = 8 + km.z * 0.06, oy = 14 + km.z * 0.09, a = Math.min(0.28, km.tt * 1.4) * Math.max(0, 1 - km.z / F);
        if (a < 0.02) return;
        ctx.fillStyle = 'rgba(10,9,8,' + a.toFixed(3) + ')';
        put(km.loc.map(function (q) { var p = proj(km, [q[0], q[1], 0]); return [p[0] + ox, p[1] + oy]; })); ctx.fill();
      });
      komadi.forEach(function (km) {
        if (km.z > F * 0.8) return;
        var b = km.bb, vel = Math.max(b[2] - b[0], b[3] - b[1]) * (F / Math.max(60, F - km.z));
        if (km.y - vel > H + 40 || km.x + vel < -60 || km.x - vel > W + 60) return;
        ziv++; crtajKomad(km);
      });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mrve.forEach(function (m) {
        var x = m.x + m.vx * tb, y = m.y + m.vy * tb + 0.5 * GRAV * tb * tb;
        if (y > H + 20) return;
        ctx.save(); ctx.translate(x, y); ctx.rotate(m.r + m.w * tb); ctx.fillStyle = m.c;
        ctx.beginPath(); ctx.moveTo(-m.s, -m.s * 0.4); ctx.lineTo(m.s * 0.6, -m.s * 0.7); ctx.lineTo(m.s, m.s * 0.5); ctx.lineTo(-m.s * 0.3, m.s * 0.8); ctx.closePath(); ctx.fill(); ctx.restore();
      });
      oblaci.forEach(function (o) {
        var tt = tb - o.t0; if (tt < 0) return;
        var a = o.a * Math.max(0, 1 - tt / 1.2); if (a <= 0.01) return;
        var x = o.x + o.vx * tt * (1 - tt * 0.35), y = o.y + o.vy * tt * (1 - tt * 0.35) + 40 * tt * tt, r = o.r + o.rv * tt;
        var gr = ctx.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, 'rgba(206,201,192,' + a.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(206,201,192,0)');
        ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      });
      if (tb > 0.9) cv.style.opacity = String(Math.max(0, 1 - (tb - 0.9) / (KRAJ - PUC - 0.9)));
      if (t >= KRAJ || (tb > 0.4 && ziv === 0)) { kraj(); return; }
      rafId = requestAnimationFrame(korak);
    }

    function udari() {
      if (start || gotovo) return;
      uvod.style.pointerEvents = 'none';
      rafId = requestAnimationFrame(korak);
    }

    // priprema u sledećem frejmu da prvi prikaz strane ne čeka
    requestAnimationFrame(function () {
      if (gotovo) return;
      tekstura = napraviTeksturu();
      napraviLom();
      // tekstura sa svim pukotinama: od nje se seku komadi, pa pukotine ostaju na njihovim ivicama
      var tp = document.createElement('canvas'); tp.width = tekstura.width; tp.height = tekstura.height;
      var tc = tp.getContext('2d'), glavni = ctx;
      tc.drawImage(tekstura, 0, 0); tc.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx = tc; mreza(Dmax * 2); ctx = glavni;
      teksturaPukotine = tp;
      pripremiKomade();
      napraviPrasinu();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.drawImage(tekstura, 0, 0, W, H);
      if (lice) lice.style.visibility = 'hidden';
      tajmer = setTimeout(udari, 80);
    });
    uvod.addEventListener('click', function () { clearTimeout(tajmer); if (tekstura) udari(); });
    document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { kraj(); document.removeEventListener('keydown', esc); } });
  })();

  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        toggle.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
      }
    });
  }

  // "Besplatna procena": na telefonu zove (tel:), na računaru vodi do kontakta,
  // jer tel: link na računaru obično ne radi ništa
  if (window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('a[data-racunar]').forEach(function (a) { a.setAttribute('href', a.getAttribute('data-racunar')); });
  }

  // podmeni "Usluge": otvara se klikom, zatvara klikom van, Esc-om ili izborom stavke
  document.querySelectorAll('.ima-podmeni').forEach(function (li) {
    var dugme = li.querySelector('.podmeni-dugme');
    function postavi(otvoren) { li.classList.toggle('is-open', otvoren); dugme.setAttribute('aria-expanded', String(otvoren)); }
    dugme.addEventListener('click', function (e) { e.stopPropagation(); postavi(!li.classList.contains('is-open')); });
    document.addEventListener('click', function (e) { if (!li.contains(e.target)) postavi(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && li.classList.contains('is-open')) { postavi(false); dugme.focus(); } });
    li.querySelectorAll('.podmeni a').forEach(function (a) { a.addEventListener('click', function () { postavi(false); }); });
  });

  // O nama: "6 godina" se odbroji, crta naraste, ime uđe sa strane
  var potpis = document.querySelector('.o-nama-potpis');
  if (potpis && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var brojEl = potpis.querySelector('.onp-broj strong');
    var cilj = parseInt(brojEl.textContent, 10) || 0;
    potpis.classList.add('ceka');
    var ioP = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      ioP.disconnect();
      potpis.classList.remove('ceka');
      potpis.classList.add('krece');
      var t0 = null, trajanje = 900;
      brojEl.textContent = '0';
      requestAnimationFrame(function korak(t) {
        if (t0 === null) t0 = t;
        var p = Math.min((t - t0) / trajanje, 1);
        brojEl.textContent = Math.round(cilj * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(korak);
      });
    }, { rootMargin: '0px 0px -15% 0px' });
    ioP.observe(potpis);
  }

  // forma za upit: šalje preko Web3Forms na mejl vlasnika
  var upit = document.getElementById('upit');
  if (upit) {
    var status = upit.querySelector('.upit-status');
    var dugmeU = upit.querySelector('.upit-dugme');
    var obavezna = upit.querySelectorAll('[required]');
    var proveri = function (el) {
      var ok = el.value.trim() !== '' && el.checkValidity();
      el.closest('.polje').classList.toggle('ima-gresku', !ok);
      el.setAttribute('aria-invalid', ok ? 'false' : 'true');
      return ok;
    };
    obavezna.forEach(function (el) {
      el.setAttribute('aria-describedby', el.id + '-g');
      el.addEventListener('blur', function () { if (el.value) proveri(el); });
      el.addEventListener('input', function () { if (el.closest('.polje').classList.contains('ima-gresku')) proveri(el); });
    });
    upit.addEventListener('submit', function (e) {
      e.preventDefault();
      var prvi = null;
      obavezna.forEach(function (el) { if (!proveri(el) && !prvi) prvi = el; });
      if (prvi) { prvi.focus(); return; }
      var kljuc = upit.querySelector('[name="access_key"]').value;
      status.className = 'upit-status';
      if (!kljuc || kljuc.charAt(0) === '[') {
        status.classList.add('greska');
        status.textContent = 'Slanje forme još nije uključeno. Pozovite 069 357 1234.';
        return;
      }
      dugmeU.disabled = true;
      status.textContent = 'Šaljemo…';
      fetch(upit.action, { method: 'POST', headers: { 'Accept': 'application/json' }, body: new FormData(upit) })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (!d.success) throw new Error();
          upit.reset();
          status.classList.add('ok');
          status.textContent = 'Hvala! Upit je poslat, javićemo vam se.';
        })
        .catch(function () {
          status.classList.add('greska');
          status.textContent = 'Slanje nije uspelo. Pozovite 069 357 1234 ili pišite na alexadjurovic@gmail.com.';
        })
        .then(function () { dugmeU.disabled = false; });
    });
  }

  // traka za poziv se pojavljuje tek kad dugme u hero sekciji ode sa ekrana
  var bar = document.querySelector('.call-bar');
  var heroCta = document.querySelector('.hero .btn-zuto, .stranica-hero .btn-zuto');
  if (bar && heroCta && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      bar.classList.toggle('is-shown', !entries[0].isIntersecting);
    }).observe(heroCta);
  } else if (bar) { bar.classList.add('is-shown'); }

  // usluge: otvaranje teksta na klik
  document.querySelectorAll('.usluga-dugme').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      btn.closest('.usluga-klik').classList.toggle('is-open', !open);
      var t = btn.querySelector('.usluga-dugme-tekst');
      if (t) t.textContent = open ? 'Pročitajte više' : 'Zatvorite';
    });
  });

  var y = document.getElementById('godina');
  if (y) y.textContent = new Date().getFullYear();
})();
