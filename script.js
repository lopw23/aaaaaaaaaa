(function () {
  "use strict";

  var app              = document.getElementById("app");
  var input            = document.getElementById("input");
  var texto            = document.getElementById("texto");
  var opcoes           = document.getElementById("opcoes");
  var sangueOverlay    = document.getElementById("sangue-overlay");
  var pactoResposta    = document.getElementById("pacto-resposta");
  var pactoInput       = document.getElementById("pacto-input");
  var morteOverlay     = document.getElementById("morte-overlay");
  var morteTexto       = document.getElementById("morte-texto");
  var espiralResp      = document.getElementById("espiral-resposta");
  var espiralInput     = document.getElementById("espiral-input");
  var vorticeCanvas    = document.getElementById("vortice-canvas");
  var energiaOverlay   = document.getElementById("energia-overlay");
  var energiaTexto     = document.getElementById("energia-texto");
  var jogoResp         = document.getElementById("jogo-resposta");
  var jogoInput        = document.getElementById("jogo-input");
  var conhecimentoOver = document.getElementById("conhecimento-overlay");
  var conhecimentoTxt  = document.getElementById("conhecimento-texto");
  var conhecimentoResp = document.getElementById("conhecimento-resposta");
  var conhecimentoInp  = document.getElementById("conhecimento-input");
  var proximoEnigma    = document.getElementById("proximo-enigma");
  var enigmaTexto      = document.getElementById("enigma-texto");
  var enigmaInput      = document.getElementById("enigma-input");
  var finalDiv         = document.getElementById("final");

  var etapa = 1;
  var batimentoInterval = null;
  var audioCtx = null;
  var morteAudioCtx = null;
  var energiaAudioCtx = null;
  var conhecimentoAudioCtx = null;

  console.log("%cLIMIAR", "font-size:20px;font-weight:bold;color:#ff0000");
  console.log("Nem todos atravessam.");
  input.focus();

  /* ========== ETAPA 1 ========== */
  input.addEventListener("keydown", function (e) {
    if (e.key !== "Enter") return;
    var v = input.value.toLowerCase().trim();
    if (etapa === 1 && v === "limiar") {
      etapa = 2;
      texto.innerText = "Apenas um respondeu primeiro.";
      input.classList.add("hidden");
      opcoes.classList.remove("hidden");
    }
    if (etapa === 3 && v === "0") {
      revelar();
    }
  });

  /* ========== ETAPA 2 ========== */
  var botoes = document.querySelectorAll("#opcoes button");
  for (var i = 0; i < botoes.length; i++) {
    botoes[i].addEventListener("click", function () {
      var t = this.getAttribute("data-tipo");
      if (t === "sangue")       return ativarSangue();
      if (t === "morte")        return ativarMorte();
      if (t === "energia")      return ativarEnergia();
      if (t === "conhecimento") return ativarConhecimento();
    });
  }

  /* ========================================
     SANGUE
     ======================================== */
  function ativarSangue() {
    app.classList.add("hidden");
    sangueOverlay.classList.remove("hidden");
    setTimeout(function () { sangueOverlay.classList.add("ativo"); }, 100);
    iniciarBatimento();
    setTimeout(mostrarPactoInput, 17500);
  }

  function mostrarPactoInput() {
    pactoResposta.classList.remove("hidden");
    pactoResposta.classList.add("visivel");
    setTimeout(function () { pactoInput.focus(); }, 2000);
    pactoInput.addEventListener("keydown", function h(e) {
      if (e.key !== "Enter") return;
      if (pactoInput.value.toLowerCase().trim() === "sim") {
        pactoInput.removeEventListener("keydown", h);
        aceitarPacto();
      } else {
        sacudir(pactoInput);
      }
    });
  }

  function aceitarPacto() {
    if (batimentoInterval) { clearInterval(batimentoInterval); batimentoInterval = null; }
    if (audioCtx) batidaForte();
    sangueOverlay.classList.remove("ativo");
    sangueOverlay.classList.add("pacto-aceito");
    setTimeout(function () {
      sangueOverlay.classList.add("hidden");
      sangueOverlay.classList.remove("pacto-aceito");
      if (audioCtx) { audioCtx.close(); audioCtx = null; }
      document.body.style.background = "#000";
      iniciarProximoEnigma();
    }, 3500);
  }

  function iniciarBatimento() {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      function batida() {
        if (!audioCtx || audioCtx.state === "closed") return;
        var t = audioCtx.currentTime;
        var o1 = audioCtx.createOscillator();
        var g1 = audioCtx.createGain();
        o1.type = "sine"; o1.frequency.value = 60;
        g1.gain.setValueAtTime(0.4, t);
        g1.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        o1.connect(g1); g1.connect(audioCtx.destination);
        o1.start(t); o1.stop(t + 0.15);

        var o2 = audioCtx.createOscillator();
        var g2 = audioCtx.createGain();
        o2.type = "sine"; o2.frequency.value = 50;
        g2.gain.setValueAtTime(0.3, t + 0.2);
        g2.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        o2.connect(g2); g2.connect(audioCtx.destination);
        o2.start(t + 0.2); o2.stop(t + 0.35);
      }
      batida();
      batimentoInterval = setInterval(batida, 1200);
    } catch (err) {}
  }

  function batidaForte() {
    if (!audioCtx || audioCtx.state === "closed") return;
    var t = audioCtx.currentTime;
    var o = audioCtx.createOscillator();
    var g = audioCtx.createGain();
    o.type = "sine"; o.frequency.value = 40;
    g.gain.setValueAtTime(0.8, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(t); o.stop(t + 0.6);
  }

  /* ========================================
     MORTE
     ======================================== */
  function ativarMorte() {
    app.classList.add("hidden");
    morteOverlay.classList.remove("hidden");

    var canvas = document.getElementById("lodo-canvas");
    var ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    var W = canvas.width;
    var H = canvas.height;
    var lodoY = 0;
    var vel = H / 250;
    var frame = 0;

    var numP = 20;
    var ondas = [];
    for (var i = 0; i <= numP; i++) {
      ondas.push({
        x: (W / numP) * i,
        amp: Math.random() * 40 + 20,
        spd: Math.random() * 0.03 + 0.01,
        off: Math.random() * Math.PI * 2
      });
    }

    var gotas = [];
    for (var g = 0; g < 15; g++) {
      gotas.push({
        x: Math.random() * W,
        y: -Math.random() * 100,
        v: Math.random() * 3 + 2,
        s: Math.random() * 4 + 2,
        d: Math.random() * 40
      });
    }

    iniciarSomMorte();

    function loop() {
      ctx.clearRect(0, 0, W, H);
      frame++;

      ctx.fillStyle = "#000";
      for (var g = 0; g < gotas.length; g++) {
        var gt = gotas[g];
        if (frame < gt.d) continue;
        gt.y += gt.v;
        ctx.beginPath();
        ctx.ellipse(gt.x, gt.y, gt.s, gt.s * 2, 0, 0, Math.PI * 2);
        ctx.fill();
        if (gt.y > H + 20) { gt.y = -20; gt.x = Math.random() * W; }
      }

      lodoY += vel;
      ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(W, 0);
      ctx.lineTo(W, lodoY);
      for (var i = numP; i >= 0; i--) {
        var p = ondas[i];
        var py = lodoY + Math.sin(frame * p.spd + p.off) * p.amp + Math.sin(frame * 0.05 + i) * 10;
        ctx.lineTo(p.x, py);
      }
      ctx.lineTo(0, lodoY);
      ctx.closePath();
      ctx.fill();

      if (lodoY >= H + 60) {
        ctx.fillRect(0, 0, W, H);
        morteOverlay.style.background = "#000";
        setTimeout(function () {
          morteTexto.classList.remove("hidden");
          morteTexto.classList.add("ativo");
          setTimeout(mostrarEspiralInput, 19000);
        }, 800);
        return;
      }
      requestAnimationFrame(loop);
    }
    loop();
  }

  function mostrarEspiralInput() {
    espiralResp.classList.remove("hidden");
    espiralResp.classList.add("visivel");
    setTimeout(function () { espiralInput.focus(); }, 2000);
    espiralInput.addEventListener("keydown", function h(e) {
      if (e.key !== "Enter") return;
      if (espiralInput.value.toLowerCase().trim() === "sim") {
        espiralInput.removeEventListener("keydown", h);
        aceitarEspiral();
      } else {
        sacudir(espiralInput);
      }
    });
  }

  function aceitarEspiral() {
    morteTexto.style.transition = "opacity 1.5s ease";
    morteTexto.style.opacity = "0";
    setTimeout(function () {
      morteTexto.classList.add("hidden");
      document.getElementById("lodo-canvas").classList.add("hidden");
      iniciarAbsorcao();
    }, 1600);
  }

  function iniciarAbsorcao() {
    vorticeCanvas.classList.remove("hidden");
    var ctx = vorticeCanvas.getContext("2d");
    vorticeCanvas.width = window.innerWidth;
    vorticeCanvas.height = window.innerHeight;
    var W = vorticeCanvas.width;
    var H = vorticeCanvas.height;
    var cx = W / 2;
    var cy = H / 2;

    morteOverlay.style.background = "#fff";

    var espiralRaio = Math.min(W, H) * 0.15;
    var espiralRotacao = 0;
    var pedacos = [];
    var total = 300;

    for (var i = 0; i < total; i++) {
      var px, py, dist;
      do {
        px = Math.random() * W;
        py = Math.random() * H;
        dist = Math.sqrt((px - cx) * (px - cx) + (py - cy) * (py - cy));
      } while (dist < espiralRaio + 30);

      pedacos.push({
        x: px, y: py,
        tam: Math.random() * 12 + 5,
        op: 0.6 + Math.random() * 0.4,
        vivo: true,
        angulo: Math.atan2(py - cy, px - cx),
        distancia: dist,
        velAng: 0,
        velDist: 0
      });
    }

    var frame = 0;
    var fase = 0;
    var espiralCrescimento = 0;
    var absorvidos = 0;

    function desenharEspiral(raio, opacidade, rotacao) {
      ctx.beginPath();
      ctx.strokeStyle = "rgba(255,255,255," + opacidade + ")";
      ctx.lineWidth = 2;
      ctx.shadowColor = "rgba(255,255,255," + (opacidade * 0.4) + ")";
      ctx.shadowBlur = 10;

      for (var j = 0; j < 400; j++) {
        var t = j / 400;
        var a = t * 5 * Math.PI * 2 + rotacao;
        var r = t * raio;
        var sx = cx + Math.cos(a) * r;
        var sy = cy + Math.sin(a) * r;
        if (j === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.beginPath();
      ctx.fillStyle = "rgba(255,255,255," + opacidade + ")";
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    function loop() {
      frame++;
      ctx.clearRect(0, 0, W, H);
      espiralRotacao += 0.02;

      if (fase === 0) {
        espiralCrescimento += 1 / 90;
        if (espiralCrescimento >= 1) { espiralCrescimento = 1; fase = 1; }
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, W, H);
        desenharEspiral(espiralRaio * espiralCrescimento, espiralCrescimento * 0.8, espiralRotacao);
        requestAnimationFrame(loop);
        return;
      }

      var vivos = 0;
      var progresso = absorvidos / total;

      ctx.fillStyle = "rgba(0,0,0," + (1 - progresso) + ")";
      ctx.fillRect(0, 0, W, H);
      desenharEspiral(espiralRaio, 0.8, espiralRotacao);

      for (var i = 0; i < pedacos.length; i++) {
        var p = pedacos[i];
        if (!p.vivo) continue;

        p.velAng += 0.0003;
        if (p.velAng > 0.025) p.velAng = 0.025;
        p.velDist += 0.015;
        if (p.distancia < 100) p.velDist += 0.02;
        if (p.distancia < 40) p.velDist += 0.04;
        if (p.velDist > 1.8) p.velDist = 1.8;

        p.angulo += p.velAng;
        p.distancia -= p.velDist;
        p.x = cx + Math.cos(p.angulo) * p.distancia;
        p.y = cy + Math.sin(p.angulo) * p.distancia;

        if (p.distancia <= 10) { p.vivo = false; absorvidos++; continue; }

        vivos++;
        var esc = Math.min(1, p.distancia / 200);
        var tam = p.tam * Math.max(0.1, esc);
        ctx.fillStyle = "rgba(0,0,0," + (p.op * Math.max(0.2, esc)) + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, tam, 0, Math.PI * 2);
        ctx.fill();
      }

      if (vivos <= 0) {
        ctx.clearRect(0, 0, W, H);
        var fadeFrame = 0;
        function fade() {
          fadeFrame++;
          espiralRotacao += 0.02;
          ctx.clearRect(0, 0, W, H);
          var op = Math.max(0, 1 - fadeFrame / 50);
          desenharEspiral(espiralRaio, op * 0.8, espiralRotacao);
          if (fadeFrame < 50) {
            requestAnimationFrame(fade);
          } else {
            ctx.clearRect(0, 0, W, H);
            setTimeout(function () {
              if (morteAudioCtx) { morteAudioCtx.close(); morteAudioCtx = null; }
              morteOverlay.classList.add("hidden");
              vorticeCanvas.classList.add("hidden");
              document.body.style.background = "#000";
              iniciarProximoEnigma();
            }, 800);
          }
        }
        fade();
        return;
      }

      requestAnimationFrame(loop);
    }
    loop();
  }

  function iniciarSomMorte() {
    try {
      morteAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
      var sr = morteAudioCtx.sampleRate;
      var buf = morteAudioCtx.createBuffer(1, 2 * sr, sr);
      var data = buf.getChannelData(0);
      for (var i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

      var src = morteAudioCtx.createBufferSource();
      src.buffer = buf; src.loop = true;
      var filt = morteAudioCtx.createBiquadFilter();
      filt.type = "lowpass"; filt.frequency.value = 300;
      var gain = morteAudioCtx.createGain();
      gain.gain.setValueAtTime(0, morteAudioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.08, morteAudioCtx.currentTime + 3);
      src.connect(filt); filt.connect(gain); gain.connect(morteAudioCtx.destination);
      src.start();

      var drone = morteAudioCtx.createOscillator();
      var dg = morteAudioCtx.createGain();
      drone.type = "sine"; drone.frequency.value = 35;
      dg.gain.setValueAtTime(0, morteAudioCtx.currentTime);
      dg.gain.linearRampToValueAtTime(0.15, morteAudioCtx.currentTime + 4);
      drone.connect(dg); dg.connect(morteAudioCtx.destination);
      drone.start();
    } catch (e) {}
  }

  /* ========================================
     ENERGIA
     ======================================== */
  function ativarEnergia() {
    app.classList.add("hidden");
    energiaOverlay.classList.remove("hidden");

    var canvas = document.getElementById("raio-canvas");
    var ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    var W = canvas.width;
    var H = canvas.height;
    var cx = W / 2;
    var cy = H / 2;

    iniciarSomEnergia();

    var cores = [
      "#00ffff", "#ff00ff", "#ffff00", "#00ff00",
      "#ff4444", "#4444ff", "#ff8800", "#88ff00",
      "#ff00aa", "#00aaff", "#ffaa00", "#aa00ff"
    ];

    var raios = [];
    var frame = 0;
    var fase = 0;
    var faseFrame = 0;

    function criarRaio(destino) {
      var lado = Math.floor(Math.random() * 4);
      var ox, oy;
      if (lado === 0) { ox = Math.random() * W; oy = 0; }
      else if (lado === 1) { ox = Math.random() * W; oy = H; }
      else if (lado === 2) { ox = 0; oy = Math.random() * H; }
      else { ox = W; oy = Math.random() * H; }

      var dx, dy;
      if (destino === "centro") {
        dx = cx + (Math.random() - 0.5) * 40;
        dy = cy + (Math.random() - 0.5) * 40;
      } else {
        dx = Math.random() * W;
        dy = Math.random() * H;
      }

      var pontos = [];
      var segmentos = 8 + Math.floor(Math.random() * 8);
      for (var i = 0; i <= segmentos; i++) {
        var t = i / segmentos;
        var px = ox + (dx - ox) * t;
        var py = oy + (dy - oy) * t;
        if (i > 0 && i < segmentos) {
          px += (Math.random() - 0.5) * 80;
          py += (Math.random() - 0.5) * 80;
        }
        pontos.push({ x: px, y: py });
      }

      return {
        pontos: pontos,
        cor: cores[Math.floor(Math.random() * cores.length)],
        grossura: Math.random() * 2.5 + 1,
        vida: 8 + Math.floor(Math.random() * 12),
        vidaMax: 0,
        rams: []
      };
    }

    function gerarRams(raio) {
      var rams = [];
      for (var i = 0; i < raio.pontos.length - 1; i++) {
        if (Math.random() > 0.6) {
          var p = raio.pontos[i];
          var ang = Math.random() * Math.PI * 2;
          var comp = 20 + Math.random() * 40;
          var segs = 3 + Math.floor(Math.random() * 3);
          var pts = [{ x: p.x, y: p.y }];
          for (var s = 1; s <= segs; s++) {
            var t = s / segs;
            pts.push({
              x: p.x + Math.cos(ang) * comp * t + (Math.random() - 0.5) * 20,
              y: p.y + Math.sin(ang) * comp * t + (Math.random() - 0.5) * 20
            });
          }
          rams.push(pts);
        }
      }
      raio.rams = rams;
    }

    function desenharRaio(raio) {
      var alpha = raio.vida / raio.vidaMax;
      if (alpha <= 0) return;

      ctx.shadowColor = raio.cor;
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.strokeStyle = raio.cor;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = raio.grossura;
      for (var i = 0; i < raio.pontos.length; i++) {
        if (i === 0) ctx.moveTo(raio.pontos[i].x, raio.pontos[i].y);
        else ctx.lineTo(raio.pontos[i].x, raio.pontos[i].y);
      }
      ctx.stroke();

      ctx.lineWidth = raio.grossura * 0.5;
      ctx.globalAlpha = alpha * 0.6;
      for (var r = 0; r < raio.rams.length; r++) {
        var ram = raio.rams[r];
        ctx.beginPath();
        for (var j = 0; j < ram.length; j++) {
          if (j === 0) ctx.moveTo(ram[j].x, ram[j].y);
          else ctx.lineTo(ram[j].x, ram[j].y);
        }
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    }

    function loop() {
      frame++;
      faseFrame++;

      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.fillRect(0, 0, W, H);

      if (fase === 0) {
        if (faseFrame % 3 === 0) {
          var r = criarRaio("aleatorio");
          r.vidaMax = r.vida;
          gerarRams(r);
          raios.push(r);
        }
        if (faseFrame >= 300) { fase = 1; faseFrame = 0; }
      }

      if (fase === 1) {
        if (faseFrame % 2 === 0) {
          var r = criarRaio("centro");
          r.vidaMax = r.vida;
          gerarRams(r);
          raios.push(r);
        }
        var intensidade = faseFrame / 180;
        if (intensidade > 1) intensidade = 1;
        var gradSize = 50 + intensidade * 150;
        var grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, gradSize);
        grad.addColorStop(0, "rgba(255,255,255," + (intensidade * 0.4) + ")");
        grad.addColorStop(0.5, "rgba(0,255,255," + (intensidade * 0.15) + ")");
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.fillRect(cx - gradSize, cy - gradSize, gradSize * 2, gradSize * 2);
        if (faseFrame >= 180) { fase = 2; faseFrame = 0; }
      }

      if (fase === 2) {
        if (faseFrame === 1) {
          ctx.fillStyle = "rgba(255,255,255,0.8)";
          ctx.fillRect(0, 0, W, H);
          for (var e = 0; e < 20; e++) {
            var ang = Math.random() * Math.PI * 2;
            var dist = 200 + Math.random() * 400;
            var pts = [{ x: cx, y: cy }];
            var segs = 6 + Math.floor(Math.random() * 6);
            for (var s = 1; s <= segs; s++) {
              var t = s / segs;
              pts.push({
                x: cx + Math.cos(ang) * dist * t + (Math.random() - 0.5) * 60,
                y: cy + Math.sin(ang) * dist * t + (Math.random() - 0.5) * 60
              });
            }
            var er = {
              pontos: pts,
              cor: cores[Math.floor(Math.random() * cores.length)],
              grossura: Math.random() * 3 + 1.5,
              vida: 15 + Math.floor(Math.random() * 15),
              vidaMax: 0,
              rams: []
            };
            er.vidaMax = er.vida;
            gerarRams(er);
            raios.push(er);
          }
          try {
            var tt = energiaAudioCtx.currentTime;
            var osc = energiaAudioCtx.createOscillator();
            var gg = energiaAudioCtx.createGain();
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(200, tt);
            osc.frequency.exponentialRampToValueAtTime(30, tt + 0.5);
            gg.gain.setValueAtTime(0.5, tt);
            gg.gain.exponentialRampToValueAtTime(0.001, tt + 0.5);
            osc.connect(gg); gg.connect(energiaAudioCtx.destination);
            osc.start(tt); osc.stop(tt + 0.5);
          } catch (e) {}
        }

        if (faseFrame === 30) {
          ctx.fillStyle = "#000";
          ctx.fillRect(0, 0, W, H);
          energiaTexto.classList.remove("hidden");
          energiaTexto.classList.add("ativo");
          setTimeout(mostrarJogoInput, 21500);
        }

        if (faseFrame > 30 && faseFrame % 20 === 0) {
          var bg = criarRaio("aleatorio");
          bg.vidaMax = bg.vida;
          bg.grossura = 0.8;
          gerarRams(bg);
          raios.push(bg);
        }
      }

      for (var i = raios.length - 1; i >= 0; i--) {
        raios[i].vida--;
        if (raios[i].vida <= 0) raios.splice(i, 1);
        else desenharRaio(raios[i]);
      }

      requestAnimationFrame(loop);
    }
    loop();
  }

  function mostrarJogoInput() {
    jogoResp.classList.remove("hidden");
    jogoResp.classList.add("visivel");
    setTimeout(function () { jogoInput.focus(); }, 2000);
    jogoInput.addEventListener("keydown", function h(e) {
      if (e.key !== "Enter") return;
      if (jogoInput.value.toLowerCase().trim() === "sim") {
        jogoInput.removeEventListener("keydown", h);
        aceitarJogo();
      } else {
        sacudir(jogoInput);
      }
    });
  }

  function aceitarJogo() {
    if (energiaAudioCtx) { energiaAudioCtx.close(); energiaAudioCtx = null; }
    var canvas = document.getElementById("raio-canvas");
    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    energiaTexto.style.transition = "opacity 1s ease";
    energiaTexto.style.opacity = "0";
    setTimeout(function () {
      energiaOverlay.classList.add("hidden");
      energiaTexto.classList.add("hidden");
      document.body.style.background = "#000";
      iniciarProximoEnigma();
    }, 2000);
  }

  function iniciarSomEnergia() {
    try {
      energiaAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
      var o1 = energiaAudioCtx.createOscillator();
      var o2 = energiaAudioCtx.createOscillator();
      var g1 = energiaAudioCtx.createGain();
      o1.type = "sawtooth"; o1.frequency.value = 60;
      o2.type = "square"; o2.frequency.value = 120;
      g1.gain.setValueAtTime(0, energiaAudioCtx.currentTime);
      g1.gain.linearRampToValueAtTime(0.06, energiaAudioCtx.currentTime + 2);
      o1.connect(g1); o2.connect(g1);
      g1.connect(energiaAudioCtx.destination);
      o1.start(); o2.start();

      setInterval(function () {
        if (!energiaAudioCtx || energiaAudioCtx.state === "closed") return;
        try {
          var t = energiaAudioCtx.currentTime;
          var osc = energiaAudioCtx.createOscillator();
          var g = energiaAudioCtx.createGain();
          osc.type = "square";
          osc.frequency.setValueAtTime(800 + Math.random() * 2000, t);
          osc.frequency.exponentialRampToValueAtTime(100, t + 0.05);
          g.gain.setValueAtTime(0.15, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
          osc.connect(g); g.connect(energiaAudioCtx.destination);
          osc.start(t); osc.stop(t + 0.05);
        } catch (e) {}
      }, 300);
    } catch (e) {}
  }

  /* ========================================
     CONHECIMENTO
     ======================================== */
  function ativarConhecimento() {
    app.classList.add("hidden");
    conhecimentoOver.classList.remove("hidden");

    var canvas = document.getElementById("palavras-canvas");
    var ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    var W = canvas.width;
    var H = canvas.height;

    iniciarSomConhecimento();

    var palavras = [
      "Veritas", "Scientia", "Cognitio", "Sapientia", "Lux", "Anima",
      "Umbra", "Memento", "Fatum", "Arcanum", "Oculus", "Verbum",
      "Tempus", "Mortalis", "Ignis", "Nox", "Vita", "Dolor",
      "\u05D0\u05DE\u05EA", "\u05D7\u05D5\u05DB\u05DE\u05D4", "\u05D3\u05E2\u05EA",
      "\u05D0\u05D5\u05E8", "\u05E0\u05E9\u05DE\u05D4", "\u05E1\u05D5\u05D3",
      "\u05D7\u05D5\u05E9\u05DA", "\u05D6\u05D9\u05DB\u05E8\u05D5\u05DF",
      "\u05D2\u05D5\u05E8\u05DC", "\u05E2\u05D9\u05DF",
      "\u1F08\u03BB\u03AE\u03B8\u03B5\u03B9\u03B1", "\u03A3\u03BF\u03C6\u03AF\u03B1",
      "\u0393\u03BD\u1FF6\u03C3\u03B9\u03C2", "\u039B\u03CC\u03B3\u03BF\u03C2",
      "\u03A8\u03C5\u03C7\u03AE", "\u03A3\u03BA\u03B9\u03AC",
      "\u03A6\u1FF6\u03C2", "\u03A7\u03C1\u03CC\u03BD\u03BF\u03C2",
      "\u0398\u03AC\u03BD\u03B1\u03C4\u03BF\u03C2", "\u1F08\u03C1\u03C7\u03AE",
      "\u062D\u0642\u064A\u0642\u0629", "\u0645\u0639\u0631\u0641\u0629",
      "\u062D\u0643\u0645\u0629", "\u0646\u0648\u0631", "\u0631\u0648\u062D", "\u0633\u0631",
      "\u0938\u0924\u094D\u092F", "\u091C\u094D\u091E\u093E\u0928",
      "\u092A\u094D\u0930\u0915\u093E\u0936", "\u0906\u0924\u094D\u092E\u093E",
      "\u092E\u093E\u092F\u093E", "\u0915\u0930\u094D\u092E",
      "\u771F\u5B9F", "\u77E5\u8B58", "\u5149", "\u9B42",
      "\u5F71", "\u904B\u547D", "\u8A00\u8449", "\u6642", "\u95C7", "\u609F\u308A",
      "\u16A0", "\u16A2", "\u16A6", "\u16A8", "\u16B1", "\u16B2",
      "\u16B7", "\u16C3", "\u16C8", "\u16CA", "\u16CF", "\u16D2",
      "\u16D7", "\u16DA", "\u16DE", "\u16DF"
    ];

    var tons = [
      "#daa520", "#ffd700", "#b8860b", "#cd853f",
      "#d4af37", "#c5b358", "#e6c200", "#aa8800"
    ];

    var frame = 0;
    var totalColocadas = 0;
    var maxPalavras = 300;

    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);

    function loop() {
      frame++;

      if (totalColocadas < maxPalavras) {
        var qtd = 1;
        if (frame > 100) qtd = 2;
        if (frame > 250) qtd = 3;
        if (frame > 400) qtd = 4;

        for (var q = 0; q < qtd; q++) {
          if (totalColocadas >= maxPalavras) break;

          var palavra = palavras[Math.floor(Math.random() * palavras.length)];
          var tamanho = 14 + Math.floor(Math.random() * 28);
          var tom = tons[Math.floor(Math.random() * tons.length)];
          var px = Math.random() * W;
          var py = Math.random() * H;
          var opacidade = 0.3 + Math.random() * 0.7;

          ctx.font = tamanho + "px 'Times New Roman', serif";
          ctx.fillStyle = tom;
          ctx.globalAlpha = opacidade;
          ctx.shadowColor = tom;
          ctx.shadowBlur = 4 + Math.random() * 8;
          ctx.fillText(palavra, px, py);

          totalColocadas++;
        }

        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;

        var douradoProgresso = totalColocadas / maxPalavras;

        if (douradoProgresso > 0.3) {
          var forcaDourado = (douradoProgresso - 0.3) / 0.7;
          ctx.fillStyle = "rgba(218,165,32," + (forcaDourado * 0.02) + ")";
          ctx.fillRect(0, 0, W, H);
        }

        if (frame % 25 === 0) {
          var flashPalavra = palavras[Math.floor(Math.random() * palavras.length)];
          var flashTam = 30 + Math.floor(Math.random() * 40);
          var flashX = Math.random() * (W - 200) + 100;
          var flashY = Math.random() * (H - 60) + 30;

          ctx.font = "bold " + flashTam + "px 'Times New Roman', serif";
          ctx.fillStyle = "#ffd700";
          ctx.globalAlpha = 0.9;
          ctx.shadowColor = "#ffd700";
          ctx.shadowBlur = 25;
          ctx.fillText(flashPalavra, flashX, flashY);
          ctx.globalAlpha = 1;
          ctx.shadowBlur = 0;
        }

        requestAnimationFrame(loop);

      } else {
        transicaoDourado();
      }
    }

    function transicaoDourado() {
      var transFrame = 0;
      var transDuracao = 120;

      function trans() {
        transFrame++;

        var forca = transFrame / transDuracao;
        ctx.fillStyle = "rgba(218,165,32," + (forca * 0.06) + ")";
        ctx.fillRect(0, 0, W, H);

        if (transFrame % 5 === 0) {
          var p = palavras[Math.floor(Math.random() * palavras.length)];
          var tam = 20 + Math.floor(Math.random() * 30);
          ctx.font = tam + "px 'Times New Roman', serif";
          ctx.fillStyle = "#ffd700";
          ctx.globalAlpha = 0.3;
          ctx.shadowColor = "#ffd700";
          ctx.shadowBlur = 30;
          ctx.fillText(p, Math.random() * W, Math.random() * H);
          ctx.globalAlpha = 1;
          ctx.shadowBlur = 0;
        }

        if (transFrame < transDuracao) {
          requestAnimationFrame(trans);
        } else {
          ctx.shadowBlur = 0;
          ctx.globalAlpha = 1;
          ctx.fillStyle = "#daa520";
          ctx.fillRect(0, 0, W, H);

          conhecimentoOver.style.background = "#daa520";

          setTimeout(function () {
            conhecimentoTxt.classList.remove("hidden");
            conhecimentoTxt.classList.add("ativo");
            setTimeout(mostrarConhecimentoInput, 23500);
          }, 800);
        }
      }

      trans();
    }

    loop();
  }

  function mostrarConhecimentoInput() {
    conhecimentoResp.classList.remove("hidden");
    conhecimentoResp.classList.add("visivel");
    setTimeout(function () { conhecimentoInp.focus(); }, 2000);

    conhecimentoInp.addEventListener("keydown", function h(e) {
      if (e.key !== "Enter") return;
      if (conhecimentoInp.value.toLowerCase().trim() === "sim") {
        conhecimentoInp.removeEventListener("keydown", h);
        aceitarConhecimento();
      } else {
        sacudir(conhecimentoInp);
      }
    });
  }

  function aceitarConhecimento() {
    if (conhecimentoAudioCtx) { conhecimentoAudioCtx.close(); conhecimentoAudioCtx = null; }

    conhecimentoTxt.style.transition = "opacity 2s ease";
    conhecimentoTxt.style.opacity = "0";

    var canvas = document.getElementById("palavras-canvas");
    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    setTimeout(function () {
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      conhecimentoOver.style.background = "#000";
    }, 800);

    setTimeout(function () {
      conhecimentoOver.classList.add("hidden");
      conhecimentoTxt.classList.add("hidden");
      document.body.style.background = "#000";
      iniciarProximoEnigma();
    }, 2500);
  }

  function iniciarSomConhecimento() {
    try {
      conhecimentoAudioCtx = new (window.AudioContext || window.webkitAudioContext)();

      var osc1 = conhecimentoAudioCtx.createOscillator();
      var g1 = conhecimentoAudioCtx.createGain();
      osc1.type = "sine"; osc1.frequency.value = 110;
      g1.gain.setValueAtTime(0, conhecimentoAudioCtx.currentTime);
      g1.gain.linearRampToValueAtTime(0.06, conhecimentoAudioCtx.currentTime + 3);
      osc1.connect(g1); g1.connect(conhecimentoAudioCtx.destination);
      osc1.start();

      var osc2 = conhecimentoAudioCtx.createOscillator();
      var g2 = conhecimentoAudioCtx.createGain();
      osc2.type = "sine"; osc2.frequency.value = 165;
      g2.gain.setValueAtTime(0, conhecimentoAudioCtx.currentTime);
      g2.gain.linearRampToValueAtTime(0.03, conhecimentoAudioCtx.currentTime + 4);
      osc2.connect(g2); g2.connect(conhecimentoAudioCtx.destination);
      osc2.start();

      var bufSize = 2 * conhecimentoAudioCtx.sampleRate;
      var buf = conhecimentoAudioCtx.createBuffer(1, bufSize, conhecimentoAudioCtx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      var src = conhecimentoAudioCtx.createBufferSource();
      src.buffer = buf; src.loop = true;
      var filt = conhecimentoAudioCtx.createBiquadFilter();
      filt.type = "lowpass"; filt.frequency.value = 200;
      var gN = conhecimentoAudioCtx.createGain();
      gN.gain.setValueAtTime(0, conhecimentoAudioCtx.currentTime);
      gN.gain.linearRampToValueAtTime(0.04, conhecimentoAudioCtx.currentTime + 5);
      src.connect(filt); filt.connect(gN); gN.connect(conhecimentoAudioCtx.destination);
      src.start();
    } catch (e) {}
  }

  /* ========================================
     PRÓXIMO ENIGMA
     ======================================== */
  function iniciarProximoEnigma() {
    etapa = 4;
    proximoEnigma.classList.remove("hidden");
    proximoEnigma.classList.add("visivel");
    enigmaTexto.innerText = "Quatro passaram.\nQuantos ficaram para tr\u00E1s?";
    enigmaInput.type = "number";
    enigmaInput.value = "";
    setTimeout(function () { enigmaInput.focus(); }, 500);

    enigmaInput.addEventListener("keydown", function h(e) {
      if (e.key !== "Enter") return;
      if (etapa === 4 && enigmaInput.value.trim() === "0") {
        enigmaInput.removeEventListener("keydown", h);
        revelar();
      }
    });
  }

  /* ========================================
     REVELAR FINAL
     ======================================== */
  function revelar() {
    app.classList.add("hidden");
    sangueOverlay.classList.add("hidden");
    morteOverlay.classList.add("hidden");
    energiaOverlay.classList.add("hidden");
    conhecimentoOver.classList.add("hidden");
    proximoEnigma.classList.add("hidden");

    document.body.style.background = "#fff";

    finalDiv.classList.remove("hidden");

    setTimeout(function () {
      finalDiv.classList.add("visivel");
    }, 50);

    var simbolo = document.getElementById("simbolo");
    setTimeout(function () {
      simbolo.classList.add("visivel");
    }, 1500);

    var finalTexto = document.getElementById("final-texto");
    var frase = "Voc\u00EA atravessou.";
    var indice = 0;

    setTimeout(function () {
      var intervalo = setInterval(function () {
        if (indice < frase.length) {
          finalTexto.textContent += frase[indice];
          indice++;
        } else {
          clearInterval(intervalo);
        }
      }, 150);
    }, 3500);

    console.log("Registro conclu\u00EDdo.");
  }

  function sacudir(el) {
    el.style.animation = "none";
    void el.offsetHeight;
    el.style.animation = "shake 0.5s ease";
    el.value = "";
    el.placeholder = "...";
  }

})();