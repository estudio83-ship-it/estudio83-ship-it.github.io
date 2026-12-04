/* 1.47: página 5, la consola de cartuchos. Arriba la pantalla (160 x 120 pixeles gordos, con las líneas del tubo);
   abajo la consola: el frente negro acanalado con el cartucho puesto, la franja de madera con SELECT y RESET, el
   joystick y el botón rojo. Los juegos son los mismos del iPod (Cartucho.c pasado a WebAssembly). */
'use strict';
const cartuchos = (() => {
	const p = pag.elementos[4];
	const W = 320, H = S.H, PANT = { w: 320, h: 240 };
	const B = { arriba: 1, abajo: 2, izq: 4, der: 8, fuego: 16, select: 32, reset: 64 };
	let at = null, mem = null, activo = false, botonesToque = 0;
	p.style.background = '#0d0c0b';

	/* ---------- la pantalla ---------- */
	const pantalla = document.createElement('canvas'); pantalla.width = 160; pantalla.height = 120;
	pantalla.className = 'abs pix'; pantalla.style.cssText += `left:0;top:0;width:${PANT.w}px;height:${PANT.h}px;background:#000`;
	p.appendChild(pantalla);
	const pctx = pantalla.getContext('2d'), img = pctx.createImageData(160, 120);
	const tubo = lienzo(PANT.w, PANT.h, p, 0, 0);
	tubo.style.pointerEvents = 'none';   /* los toques pasan a la pantalla (para elegir cartucho) */
	(ctx => {   /* las líneas del tubo y la luz de los bordes */
		ctx.fillStyle = 'rgba(0,0,0,.22)';
		for (let y = 1; y < PANT.h; y += 2) ctx.fillRect(0, y, PANT.w, 0.6);
		const v = ctx.createRadialGradient(PANT.w / 2, PANT.h / 2, PANT.h * 0.35, PANT.w / 2, PANT.h / 2, PANT.w * 0.75);
		v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)');
		ctx.fillStyle = v; ctx.fillRect(0, 0, PANT.w, PANT.h);
		ctx.fillStyle = 'rgba(255,255,255,.04)'; ctx.fillRect(0, 0, PANT.w, PANT.h * 0.45);
	})(tubo.ctx);

	/* ---------- la consola ---------- */
	const yRayas = PANT.h, yMadera = yRayas + 34, yMandos = yMadera + 40;
	const frente = lienzo(W, H - PANT.h, p, 0, PANT.h);
	(ctx => {
		const h0 = H - PANT.h;
		/* el frente negro acanalado */
		ctx.fillStyle = '#121110'; ctx.fillRect(0, 0, W, 34);
		for (let y = 3; y < 34; y += 4) {
			ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(0, y, W, 1);
			ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, y + 1, W, 1.2);
		}
		ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(0, 0, W, 2);
		/* la madera: vetas largas y finas */
		const m = 34;
		ctx.fillStyle = degrade(ctx, ['#6b3f1f', '#5a3318', '#70431f'], 0, m, 0, m + 40); ctx.fillRect(0, m, W, 40);
		let s = 11;
		const az = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; };
		for (let i = 0; i < 70; i++) {
			const y = m + az() * 40, a = 0.05 + az() * 0.12, osc = az() < 0.6;
			ctx.strokeStyle = osc ? `rgba(40,18,6,${a})` : `rgba(200,140,80,${a * 0.6})`; ctx.lineWidth = 0.4 + az() * 1.2;
			ctx.beginPath(); ctx.moveTo(0, y);
			for (let x = 0; x <= W; x += 20) ctx.lineTo(x, y + Math.sin(x / (30 + az() * 40) + i) * 1.4);
			ctx.stroke();
		}
		ctx.fillStyle = 'rgba(255,220,170,.18)'; ctx.fillRect(0, m, W, 1);
		ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(0, m + 39, W, 1);
		/* la zona de los mandos: plástico negro mate con grano */
		ctx.fillStyle = degrade(ctx, ['#1a1917', '#0e0d0c'], 0, m + 40, 0, h0); ctx.fillRect(0, m + 40, W, h0 - m - 40);
		granulado(ctx, 0, m + 40, W, h0 - m - 40, 41, 0.05);
		ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(0, m + 40, W, 1);
	})(frente.ctx);

	/* el cartucho puesto en la ranura: la etiqueta dice cuál es */
	const cartucho = lienzo(120, 30, p, 100, yRayas + 2);
	/* 1.48: el nombre y los colores de cada cartucho salen de los juegos (hay 14) */
	function nombre(j) { const p0 = at.atNombre(j), b = new Uint8Array(mem.buffer); let t = ''; for (let i = p0; b[i] && t.length < 20; i++) t += String.fromCharCode(b[i]); return t; }
	function colorPaleta(i) { if (!at) return '#888'; const pal = new Uint8Array(mem.buffer, at.atPaleta(), 18 * 3); return `rgb(${pal[i * 3]},${pal[i * 3 + 1]},${pal[i * 3 + 2]})`; }
	const cuantos = () => (at && at.atCuantos ? at.atCuantos() : 4);
	function pintarCartucho(j) {
		const ctx = cartucho.ctx;
		ctx.clearRect(0, 0, 120, 30);
		ctx.fillStyle = '#050505'; ctx.fillRect(4, 24, 112, 6);   /* la ranura */
		ctx.fillStyle = '#1c1b1a'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(10, 0, 100, 27, 2) : ctx.rect(10, 0, 100, 27); ctx.fill();
		ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(10, 0, 100, 1);
		/* la etiqueta: franjas de color y el nombre */
		const c = [0, 1].map(k => colorPaleta(at ? at.atEtiqueta(j, k) : (k ? 6 : 4)));
		ctx.fillStyle = '#f2eee4'; ctx.fillRect(16, 3, 88, 18);
		ctx.fillStyle = c[0]; ctx.fillRect(16, 3, 88, 4);
		ctx.fillStyle = c[1]; ctx.fillRect(16, 7, 88, 2);
		ctx.fillStyle = '#1a1a1a'; ctx.font = `bold 9px ${LETRA}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
		ctx.fillText(at ? nombre(j) : 'CARTUCHOS', 60, 15.5);
	}
	pintarCartucho(-1);
	/* 1.48: tocar el cartucho = el siguiente (como SELECT); tocar la pantalla en el menú = elegir y jugar */
	boton(cartucho, () => { pendientes |= B.select; despertarSonido(); });
	pantalla.addEventListener('pointerup', e => {
		if (!at || fuePagina()) return;
		const q = enEscenario(e);
		at.atTocar(Math.floor(q.x / 2), Math.floor(q.y / 2));
		despertarSonido(); pintar();
	});

	/* SELECT y RESET: palanquitas de metal sobre la madera */
	function palanca(x, nombre, bit) {
		const z = div(p, x - 26, yMadera, 52, 40);
		const l = lienzo(52, 40, z, 0, 0);
		/* 1.48: una palanquita cromada y pulida: la ranura hundida en la madera, el vástago y la cabeza redondeada, que
		   baja al apretarla */
		const cromo = (ctx, x0, x1, y0) => degrade(ctx, ['#5e5e5c', '#d9d9d6', '#ffffff', '#a9a9a6', '#6d6d6a', '#c9c9c6'], x0, y0, x1, y0, [0, 0.22, 0.38, 0.6, 0.82, 1]);
		const pintar = abajo => {
			const ctx = l.ctx; ctx.clearRect(0, 0, 52, 40);
			/* la placa: un rectángulo hundido con bisel */
			ctx.fillStyle = 'rgba(255,220,170,.18)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(13, 3, 26, 24, 3) : ctx.rect(13, 3, 26, 24); ctx.fill();
			ctx.fillStyle = '#120904'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(14, 4, 24, 22, 2.5) : ctx.rect(14, 4, 24, 22); ctx.fill();
			ctx.fillStyle = degrade(ctx, ['rgba(0,0,0,.85)', 'rgba(0,0,0,0)'], 0, 4, 0, 10); ctx.fillRect(14, 4, 24, 6);
			ctx.fillStyle = '#000'; ctx.fillRect(22, 9, 8, 12);   /* la ranura */
			/* el vástago: del pivote (al medio) a la cabeza, arriba o abajo */
			const yc = abajo ? 21 : 9, yp = 15;
			ctx.fillStyle = cromo(ctx, 23, 29, 0); ctx.fillRect(23, Math.min(yc, yp), 6, Math.abs(yc - yp));
			/* la cabeza: un cilindro cromado acostado, con brillo arriba y sombra abajo */
			ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 2 * S.R; ctx.shadowOffsetY = (abajo ? 0.5 : 1.5) * S.R;
			ctx.fillStyle = cromo(ctx, 16, 36, 0); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(16, yc - 4, 20, 8, 4) : ctx.rect(16, yc - 4, 20, 8); ctx.fill(); ctx.restore();
			ctx.fillStyle = degrade(ctx, ['rgba(255,255,255,.75)', 'rgba(255,255,255,0)', 'rgba(0,0,0,.35)'], 0, yc - 4, 0, yc + 4, [0, 0.45, 1]);
			ctx.beginPath(); ctx.roundRect ? ctx.roundRect(16, yc - 4, 20, 8, 4) : ctx.rect(16, yc - 4, 20, 8); ctx.fill();
			ctx.strokeStyle = 'rgba(40,40,38,.6)'; ctx.lineWidth = 0.5; ctx.stroke();
			ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(19, yc - 2.6, 7, 0.8);
			ctx.fillStyle = 'rgba(255,230,190,.8)'; ctx.font = `bold 7px ${LETRA}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
			ctx.fillText(nombre, 26, 34);
		};
		pintar(false);
		boton(z, () => {}, { abajo: () => { pintar(true); botonesToque |= bit; pendientes |= bit; }, arriba: () => { pintar(false); setTimeout(() => { botonesToque &= ~bit; }, 60); }, cancelado: () => { pintar(false); botonesToque &= ~bit; } });
		return z;
	}
	palanca(60, 'SELECT', B.select);
	palanca(260, 'RESET', B.reset);

	/* el joystick: base cuadrada negra con el aro y la palanca; y el botón rojo */
	const zonaM = H - yMandos, cj = { x: 86, y: Math.round(yMandos + zonaM / 2) }, cb = { x: 248, y: cj.y };
	const K = Math.max(1, Math.min(1.35, zonaM / 165));   /* en pantallas altas, el joystick y el botón más grandes */
	const base = lienzo(130, 130, p, cj.x - 65, cj.y - 65);
	(ctx => {
		ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 8 * S.R; ctx.shadowOffsetY = 3 * S.R;
		ctx.fillStyle = '#151413'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(8, 8, 114, 114, 14) : ctx.rect(8, 8, 114, 114); ctx.fill(); ctx.restore();
		ctx.fillStyle = degrade(ctx, ['#2a2826', '#141312'], 0, 8, 0, 122); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(10, 10, 110, 110, 12) : ctx.rect(10, 10, 110, 110); ctx.fill();
		ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 1; ctx.stroke();
		/* el aro con las marcas de las direcciones */
		ctx.fillStyle = '#0b0a0a'; ctx.beginPath(); ctx.arc(65, 65, 36, 0, 7); ctx.fill();
		ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.arc(65, 65, 36, 0, 7); ctx.stroke();
		ctx.fillStyle = 'rgba(255,140,40,.55)';
		for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; ctx.beginPath(); ctx.arc(65 + Math.cos(a) * 47, 65 + Math.sin(a) * 47, 2, 0, 7); ctx.fill(); }
	})(base.ctx);
	const palo = lienzo(60, 60, p, cj.x - 30, cj.y - 30);
	(ctx => {
		ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 6 * S.R; ctx.shadowOffsetY = 3 * S.R;
		ctx.fillStyle = '#1b1a19'; ctx.beginPath(); ctx.arc(30, 30, 17, 0, 7); ctx.fill(); ctx.restore();
		const g = ctx.createRadialGradient(24, 23, 2, 30, 30, 17); g.addColorStop(0, '#4a4744'); g.addColorStop(1, '#121110');
		ctx.fillStyle = g; ctx.beginPath(); ctx.arc(30, 30, 17, 0, 7); ctx.fill();
		ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = 0.8;
		for (let r = 6; r < 16; r += 3) { ctx.beginPath(); ctx.arc(30, 30, r, 0, 7); ctx.stroke(); }
		/* 1.48: el brillo de la perilla pulida */
		ctx.fillStyle = degrade(ctx, ['rgba(255,255,255,.55)', 'rgba(255,255,255,0)'], 0, 15, 0, 27); ctx.beginPath(); ctx.ellipse(26, 21, 9, 5, -0.3, 0, 7); ctx.fill();
		ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(24, 19, 3, 1.4, -0.3, 0, 7); ctx.fill();
	})(palo.ctx);
	palo.style.transition = 'transform .05s';
	const rojo = lienzo(96, 96, p, cb.x - 48, cb.y - 48);
	/* 1.48: el botón rojo: aro de metal pulido, una canaleta negra y la cúpula roja brillante */
	function pintarRojo(ap) {
		const ctx = rojo.ctx; ctx.clearRect(0, 0, 96, 96);
		const dy = ap ? 1.5 : 0;
		ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 6 * S.R; ctx.shadowOffsetY = 2 * S.R;
		const aro = ctx.createLinearGradient(10, 6, 86, 90);
		[['#ffffff', 0], ['#a8a8a6', 0.25], ['#ededeb', 0.5], ['#6f6f6d', 0.78], ['#cfcfcc', 1]].forEach(([c, k]) => aro.addColorStop(k, c));
		ctx.fillStyle = aro; ctx.beginPath(); ctx.arc(48, 48, 44, 0, 7); ctx.fill(); ctx.restore();
		ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(48, 48, 43.5, Math.PI * 1.05, Math.PI * 1.7); ctx.stroke();
		ctx.fillStyle = '#060505'; ctx.beginPath(); ctx.arc(48, 48, 38, 0, 7); ctx.fill();
		ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = (ap ? 1.5 : 5) * S.R; ctx.shadowOffsetY = (ap ? 0.5 : 2.5) * S.R;
		const domo = ctx.createRadialGradient(42, 38 + dy, 2, 48, 48 + dy, 34);
		domo.addColorStop(0, ap ? '#e0452c' : '#ff6a4a'); domo.addColorStop(0.55, ap ? '#a51c0c' : '#cf2a12'); domo.addColorStop(1, ap ? '#5e0d05' : '#7c1407');
		ctx.fillStyle = domo; ctx.beginPath(); ctx.arc(48, 48 + dy, 33, 0, 7); ctx.fill(); ctx.restore();
		/* el brillo de la luz de arriba y el reflejo de abajo */
		ctx.fillStyle = degrade(ctx, ['rgba(255,255,255,.65)', 'rgba(255,255,255,0)'], 0, 18 + dy, 0, 40 + dy);
		ctx.beginPath(); ctx.ellipse(46, 30 + dy, 19, 10, 0, 0, 7); ctx.fill();
		ctx.strokeStyle = 'rgba(255,170,150,.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(48, 48 + dy, 30, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
	}
	pintarRojo(false);
	const etiqueta = div(p, cb.x - 40, cb.y + 44, 80, 12, `color:rgba(255,230,190,.55);font:bold 7px ${LETRA};text-align:center;letter-spacing:1px`);
	etiqueta.textContent = 'FUEGO';
	for (const el of [base, palo, rojo]) el.style.transform = `scale(${K})`;
	etiqueta.style.transform = `translateY(${(K - 1) * 48}px)`;

	/* los toques: varios dedos a la vez (joystick con una mano, fuego con la otra) */
	const dedos = new Map();
	const enJoy = q => Math.hypot(q.x - cj.x, q.y - cj.y) < 75 * K;
	const enRojo = q => Math.hypot(q.x - cb.x, q.y - cb.y) < 52 * K;
	pag.reserva.push((pg, x, y) => pg === 4 && (enJoy({ x, y }) || enRojo({ x, y }) || (y >= yMadera && y < yMadera + 40 && (Math.abs(x - 60) < 26 || Math.abs(x - 260) < 26))));
	function leerDedos() {
		let b = 0, dx = 0, dy = 0;
		for (const d of dedos.values()) {
			if (d.tipo === 'rojo') b |= B.fuego;
			else {
				const vx = d.x - cj.x, vy = d.y - cj.y, r = Math.hypot(vx, vy);
				if (r > 16 * K) {   /* 1.48: zona muerta más grande: un dedo apoyado no mueve nada */
					const a = Math.atan2(vy, vx), sec = Math.round(a / (Math.PI / 4));
					if (sec === 0 || sec === 1 || sec === -1) b |= B.der;
					if (Math.abs(sec) === 3 || Math.abs(sec) === 4) b |= B.izq;
					if (sec === 1 || sec === 2 || sec === 3) b |= B.abajo;
					if (sec === -1 || sec === -2 || sec === -3) b |= B.arriba;
					const k = Math.min(1, r / (36 * K));
					dx = vx / r * 12 * K * k; dy = vy / r * 12 * K * k;
				}
			}
		}
		palo.style.transform = `translate(${dx}px,${dy}px) scale(${K})`;
		pintarRojo((b & B.fuego) !== 0);
		return b;
	}
	let botonesJoy = 0, pendientes = 0;   /* lo apretado aunque se suelte antes del cuadro siguiente */
	p.addEventListener('pointerdown', e => {
		if (pag.actual !== 4) return;
		const q = enEscenario(e);
		if (!enJoy(q) && !enRojo(q)) return;
		try { p.setPointerCapture(e.pointerId); } catch (_) {}
		dedos.set(e.pointerId, { tipo: enRojo(q) ? 'rojo' : 'joy', x: q.x, y: q.y });
		botonesJoy = leerDedos(); pendientes |= botonesJoy; despertarSonido();
	});
	p.addEventListener('pointermove', e => { const d = dedos.get(e.pointerId); if (!d) return; const q = enEscenario(e); d.x = q.x; d.y = q.y; botonesJoy = leerDedos(); });
	const soltar = e => { if (dedos.delete(e.pointerId)) botonesJoy = leerDedos(); };
	p.addEventListener('pointerup', soltar); p.addEventListener('pointercancel', soltar);

	/* ---------- el sonido: dos voces, cuadrada o ruido ---------- */
	let ac = null, voces = [];
	function despertarSonido() {
		if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
		const C = window.AudioContext || window.webkitAudioContext;
		if (!C) return;
		ac = new C();
		const ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = ruido.getChannelData(0);
		for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
		for (let v = 0; v < 2; v++) {
			const g = ac.createGain(); g.gain.value = 0; g.connect(ac.destination);
			const o = ac.createOscillator(); o.type = 'square'; o.connect(g); o.start();
			const n = ac.createBufferSource(); n.buffer = ruido; n.loop = true;
			const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.7;
			const gn = ac.createGain(); gn.gain.value = 0;
			n.connect(f); f.connect(gn); gn.connect(ac.destination); n.start();
			voces.push({ g, o, f, gn });
		}
	}
	function sonido() {
		if (!ac || !at) return;
		const t = ac.currentTime;
		for (let v = 0; v < 2; v++) {
			const tipo = activo ? at.atVozTipo(v) : 0, fr = at.atVozFrec(v), vol = at.atVozVol(v) / 15 * 0.12, k = voces[v];
			k.g.gain.setTargetAtTime(tipo === 1 ? vol : 0, t, 0.005);
			k.gn.gain.setTargetAtTime(tipo === 2 ? vol * 2.2 : 0, t, 0.005);
			if (tipo === 1) k.o.frequency.setTargetAtTime(fr, t, 0.002);
			if (tipo === 2) k.f.frequency.setTargetAtTime(Math.max(60, fr * 4), t, 0.01);
		}
	}

	/* ---------- el ciclo ---------- */
	let antesJuego = -2, ultimo = 0, sobra = 0, guardadoT = 0;
	function cuadro(t) {
		if (!activo) return;
		requestAnimationFrame(cuadro);
		sobra += ultimo ? Math.min(100, t - ultimo) : 16.7; ultimo = t;
		let n = 0;
		while (sobra >= 16.6 && n < 4) {
			sobra -= 16.6; n++;
			const m = mando.botones8();
			const bm = (m & 31) | (m & 32 ? B.fuego : 0) | (m & 128 ? B.select : 0) | (m & 64 ? B.reset : 0);
			at.atPaso(botonesJoy | botonesToque | bm | pendientes);
			pendientes = 0;
		}
		if (!n) return;
		pintar();
		sonido();
		const j = at.atJuego() >= 0 ? at.atJuego() : at.atElegido();   /* 1.48: en el menú, el marcado */
		if (j !== antesJuego) { antesJuego = j; pintarCartucho(j); }
		if (t - guardadoT > 2000) { guardadoT = t; guardado.poner('recordsCartuchos', Array.from({ length: cuantos() }, (_, k) => at.atRecord(k))); }
	}
	function pintar() {
		const src = new Uint8Array(mem.buffer, at.atPixeles(), 160 * 120), pal = new Uint8Array(mem.buffer, at.atPaleta(), 18 * 3), d = img.data;
		for (let i = 0, j = 0; i < src.length; i++, j += 4) { const c = src[i] * 3; d[j] = pal[c]; d[j + 1] = pal[c + 1]; d[j + 2] = pal[c + 2]; d[j + 3] = 255; }
		pctx.putImageData(img, 0, 0);
	}
	function ponerActivo(si) {
		if (si === activo || !at) return;
		activo = si;
		if (si) { ultimo = 0; sobra = 0; requestAnimationFrame(cuadro); }
		else { dedos.clear(); botonesJoy = 0; leerDedos(); sonido(); }
	}
	pag.alCambiar.push(pg => ponerActivo(pg === 4 && !document.hidden));
	document.addEventListener('visibilitychange', () => ponerActivo(pag.actual === 4 && !document.hidden));
	return {
		empezar() {
			fetch('wasm/cartucho.wasm').then(r => r.arrayBuffer()).then(b => WebAssembly.instantiate(b)).then(({ instance }) => {
				at = instance.exports; mem = at.memory;
				at.atIniciar((Math.random() * 4294967295) >>> 0 || 1);
				guardado.leer('recordsCartuchos', []).forEach((v, k) => at.atPonerRecord(k, v | 0));
				at.atPaso(0);
				ponerActivo(pag.actual === 4 && !document.hidden);
				pintar();   /* que se vea el menú aunque todavía no esté en la página */
			}).catch(() => {});
		},
	};
})();
