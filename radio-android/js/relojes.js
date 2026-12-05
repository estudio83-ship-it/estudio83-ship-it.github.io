/* Página 3: los relojes (tres diseños; tocar el reloj cambia de diseño). Las imágenes son las de la app del iPhone.
   De noche solo se oscurece el fondo. */
'use strict';
const relojes = (() => {
	const p = pag.elementos[2];
	div(p, 0, 0, 320, S.H, 'background:linear-gradient(101deg,#c3c3c5 0%,#d1d1d3 45%,#dfdee1 75%,#e3e1e4 100%)');
	const oscuro = div(p, 0, 0, 320, S.H, 'background:#000;opacity:0');
	/* 1.48: el reloj un poco más arriba (14 pt); la fila de abajo (temperatura, play y día) queda donde estaba */
	const c = { x: 160, y: arribaDisco() + 26 + 130.5 - 14 }, yFila = arribaDisco() + 26 + 130.5 + 130 + 22;
	const LADO = 300;
	const DISENOS = 4;
	let diseno = Math.min(DISENOS - 1, Math.max(0, guardado.leer('disenoReloj', 0))), actual = null, tic = 0;
	const negro = () => diseno === 3 || noche.n >= 0.5;   /* 1.44: el reloj nuevo va sobre negro */
	const capa = (v, nombre, cx, cy, op) => {
		const im = img(nombre);
		const el = document.createElement('div');
		el.className = 'abs';
		const poner = () => { const w = im.naturalWidth / 2, h = im.naturalHeight / 2; el.style.cssText += `left:${cx - w / 2}px;top:${cy - h / 2}px;width:${w}px;height:${h}px;background:url(${im.src}) center/100% 100%;`; };
		if (im.complete && im.naturalWidth) poner(); else im.addEventListener('load', poner);
		if (op !== undefined) el.style.opacity = op;
		v.appendChild(el);
		return el;
	};
	function armar() {
		const v = div(p, c.x - LADO / 2, c.y - LADO / 2, LADO, LADO, 'transition:opacity .45s ease-in-out,transform .45s ease-in-out');
		if (diseno === 3) {   /* 1.44: esfera negra, números grandes, agujas blancas y segundero naranja (dibujado en vivo) */
			const l = lienzo(LADO, LADO, v);
			tocarTemporizador(v);
			return { v, lienzo: l };
		}
		const pf = 'reloj' + diseno + '_', m = LADO / 2;
		capa(v, pf + 'esfera', m, m);
		const op = diseno === 0 ? 0.55 : diseno === 1 ? 0.4 : 0.45;
		const aguja = (n, cx, cy, dy, o) => [capa(v, pf + n + '_sombra', cx, cy + dy, o), capa(v, pf + n, cx, cy)];
		const r = { v };
		if (diseno === 1) r.seg = aguja('chico', m, m + 50, 0.8, op);
		r.hora = aguja('hora', m, m, 1.4, op);
		r.min = aguja('minuto', m, m, 2, op);
		if (diseno !== 1) r.seg = aguja('segundo', m, m, 2.6, diseno === 2 ? 0.35 : op);
		capa(v, pf + 'frente', m, m);
		boton(v, siguiente);
		return r;
	}
	const girar = (par, ang, salto) => par.forEach(el => {
		el.style.transition = salto ? 'transform .16s cubic-bezier(.3,1.6,.6,1)' : 'none';
		el.style.transform = `rotate(${ang}rad)`;
	});
	let ultSeg = -1, vueltasSeg = 0;
	function ponerHora() {
		if (!actual) return;
		if (actual.lienzo) { const ctx = actual.lienzo.ctx; ctx.clearRect(0, 0, LADO, LADO); relojNegro(ctx, LADO / 2, LADO / 2, LADO / 2 - 6, new Date(), temporizador.estado()); return; }
		const d = new Date(), ms = d.getMilliseconds(), s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
		girar(actual.hora, h / 12 * 2 * Math.PI); girar(actual.min, m / 60 * 2 * Math.PI);
		if (diseno === 2) girar(actual.seg, (s + ms / 1000) / 60 * 2 * Math.PI);
		else if (s !== ultSeg) {
			if (s === 0 && ultSeg === 59) vueltasSeg++;   /* que no dé la vuelta para atrás al pasar por las 12 */
			ultSeg = s;
			girar(actual.seg, (vueltasSeg * 60 + s) / 60 * 2 * Math.PI, true);
		}
	}
	function siguiente(a) {
		diseno = typeof a === 'number' ? a : (diseno + 1) % DISENOS;
		pintarOscuro(0.45);
		guardado.poner('disenoReloj', diseno);
		const viejo = actual.v;
		actual = armar(); ultSeg = -1; vueltasSeg = 0;
		actual.v.style.opacity = 0; actual.v.style.transform = 'scale(.97)';
		requestAnimationFrame(() => requestAnimationFrame(() => { actual.v.style.opacity = 1; actual.v.style.transform = 'none'; viejo.style.opacity = 0; }));
		setTimeout(() => viejo.remove(), 500);
		ponerHora(); arrancar();
		for (const el of [luz, botonPlay, puntosD, compl, cuenta]) p.appendChild(el);
		pintarCompl();
		pintarPuntosDiseno();
		puntosD.style.transition = 'none'; puntosD.style.opacity = 1;
		setTimeout(() => { puntosD.style.transition = 'opacity .8s'; puntosD.style.opacity = 0; }, 1400);
	}
	/* 1.48: con el reloj negro, abajo a la izquierda la temperatura de ahora y a la derecha el día (tres letras y el
	   número en rojo) */
	/* lo que falta del temporizador: arriba del reloj, en rojo */
	const cuenta = lienzo(320, 34, p, 0, Math.round(c.y - (LADO / 2 - 6)) - 44);
	cuenta.style.pointerEvents = 'none';
	let cuentaVista = '';
	function pintarCuenta() {
		const k = temporizador.estado(), seg = Math.max(0, Math.ceil(k.min * 60));
		const t = k.suena ? (Math.floor(performance.now() / 400) % 2 ? '0:00' : '') : (k.min > 0 || k.cargando) ? Math.floor(seg / 60) + ':' + String(seg % 60).padStart(2, '0') : '';
		if (t === cuentaVista) return;
		cuentaVista = t;
		const ctx = cuenta.ctx; ctx.clearRect(0, 0, 320, 34);
		ctx.fillStyle = '#ff3b30'; ctx.font = `500 26px ${LETRA}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
		ctx.fillText(t, 160, 17);
		luz.style.opacity = t ? 0 : 1;
	}
	setInterval(pintarCuenta, 200);
	const compl = lienzo(320, 30, p, 0, Math.round(yFila) - 15);
	compl.style.pointerEvents = 'none'; compl.style.transition = 'opacity .45s';
	const DIAS3 = ['DOM', 'LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'];
	function pintarCompl() {
		const ctx = compl.ctx, d = new Date(), k = window.climaActual ? window.climaActual() : null;
		ctx.clearRect(0, 0, 320, 30);
		ctx.textBaseline = 'middle'; ctx.font = `500 19px ${LETRA}`;
		ctx.textAlign = 'left'; ctx.fillStyle = '#fff';
		ctx.fillText(k ? k.temp + '\u00b0' : '--\u00b0', 26, 15);
		ctx.textAlign = 'right'; ctx.fillStyle = '#ff453a'; ctx.fillText(String(d.getDate()), 294, 15);
		const w = ctx.measureText(String(d.getDate())).width;
		ctx.fillStyle = '#fff'; ctx.fillText(DIAS3[d.getDay()] + ' ', 294 - w, 15);
		compl.style.opacity = diseno === 3 ? 1 : 0;
	}
	setInterval(() => { if (pag.actual === 2) pintarCompl(); }, 20000);
	/* ---------- 1.48: el temporizador de cocina (como los de Braun): al mantener apretado el reloj se pone en 15
	   minutos; girando el dedo alrededor de la esfera, como una perilla, sube o baja de a un minuto (con un clic cada
	   uno), hasta una hora; al soltar empieza a contar. Los últimos 10 segundos hacen un bip por segundo, cada vez más
	   fuerte, y al terminar suena en grupos que van subiendo; tocar el reloj lo calla. ---------- */
	const temporizador = (() => {
		let fin = guardado.leer('temporizadorFin', 0), cargando = false, cargaMin = 0, suena = 0, ac = null, sonido = null, angAntes = null, giro = 0, ultimoBip = -1;
		const restante = () => fin ? Math.max(0, (fin - Date.now()) / 60000) : 0;
		function audio() { const C = window.AudioContext || window.webkitAudioContext; if (!ac && C) ac = new C(); if (ac && ac.state === 'suspended') ac.resume().catch(() => {}); return ac; }
		function clic() {   /* el clic de la perilla en cada minuto */
			const a = audio(); if (!a) return;
			const o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.value = 1800;
			g.gain.setValueAtTime(0.05, a.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.02);
			o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + 0.03);
		}
		function sonar() {   /* grupos de cuatro pitidos suaves (2,4 kHz), cada vez un poco más fuertes, durante un minuto */
			const a = audio(); if (!a) return;
			suena = Date.now();
			const g = a.createGain(); g.gain.value = 0; g.connect(a.destination);
			const o = a.createOscillator(); o.type = 'sine'; o.frequency.value = 2400; o.connect(g); o.start();
			const t0 = a.currentTime;
			for (let k = 0; k < 40; k++) {
				const vol = Math.min(0.32, 0.06 + k * 0.012);
				for (let b = 0; b < 4; b++) { const t = t0 + k * 1.5 + b * 0.16; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.setValueAtTime(vol, t + 0.08); g.gain.linearRampToValueAtTime(0, t + 0.09); }
			}
			o.stop(t0 + 60);
			sonido = { o, g };
			if (document.hidden && 'Notification' in window && Notification.permission === 'granted') try { new Notification('Radio B&O', { body: 'Terminó el temporizador', icon: 'icon-192.png' }); } catch (e) {}
		}
		function callar() { if (sonido) { try { sonido.g.gain.cancelScheduledValues(0); sonido.g.gain.value = 0; sonido.o.stop(); } catch (e) {} sonido = null; } suena = 0; }
		function bip(vol) {   /* la cuenta de los últimos segundos */
			const a = audio(); if (!a) return;
			const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = 2400;
			g.gain.setValueAtTime(0, a.currentTime); g.gain.linearRampToValueAtTime(vol, a.currentTime + 0.01);
			g.gain.setValueAtTime(vol, a.currentTime + 0.06); g.gain.linearRampToValueAtTime(0, a.currentTime + 0.07);
			o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + 0.1);
		}
		setInterval(() => {
			const falta = fin ? Math.ceil((fin - Date.now()) / 1000) : -1;
			if (falta > 0 && falta <= 10 && falta !== ultimoBip) { ultimoBip = falta; bip(0.03 + (10 - falta) * 0.018); }
			if (fin && Date.now() >= fin) { fin = 0; guardado.poner('temporizadorFin', 0); sonar(); }
			if (suena && Date.now() - suena > 60000) callar();
		}, 250);
		return {
			estado: () => ({ min: cargando ? cargaMin : restante(), cargando, suena: !!suena }),
			empezarCarga() { callar(); cargando = true; cargaMin = 15; angAntes = null; giro = 0; clic(); if (navigator.vibrate) navigator.vibrate(20); if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {}); },
			cargar(ang) {   /* el ángulo del dedo desde las 12, en vueltas: lo que cuenta es cuánto gira (6 grados = un minuto) */
				if (angAntes === null) { angAntes = ang; return; }
				let d = ang - angAntes; if (d > 0.5) d -= 1; if (d < -0.5) d += 1;
				angAntes = ang; giro += d * 60;
				while (giro >= 1) { giro -= 1; if (cargaMin < 60) { cargaMin++; clic(); } }
				while (giro <= -1) { giro += 1; if (cargaMin > 0) { cargaMin--; clic(); } }
			},
			soltar() { cargando = false; fin = cargaMin > 0 ? Date.now() + cargaMin * 60000 : 0; ultimoBip = -1; guardado.poner('temporizadorFin', fin); },
			activo: () => !!fin || !!suena || cargando,
			callar,
			suena: () => !!suena,
		};
	})();
	/* los toques sobre el reloj negro: tocar = otro diseño (o callar el pitido); mantener = cargar el temporizador */
	function tocarTemporizador(v) {
		let id = null, largo = 0, cargando = false, x0 = 0, y0 = 0;
		const angulo = e => { const q = enEscenario(e), a = Math.atan2(q.x - c.x, -(q.y - c.y)); return (a < 0 ? a + 2 * Math.PI : a) / (2 * Math.PI); };
		v.addEventListener('pointerdown', e => {
			if (id !== null) return;
			id = e.pointerId; cargando = false; const q = enEscenario(e); x0 = q.x; y0 = q.y;
			try { v.setPointerCapture(e.pointerId); } catch (_) {}
			largo = setTimeout(() => { cargando = true; temporizador.empezarCarga(); temporizador.cargar(angulo(e)); }, 600);
		});
		v.addEventListener('pointermove', e => {
			if (e.pointerId !== id) return;
			const q = enEscenario(e);
			if (!cargando && Math.hypot(q.x - x0, q.y - y0) > 12) clearTimeout(largo);
			if (cargando) temporizador.cargar(angulo(e));
		});
		const fin = e => {
			if (e.pointerId !== id) return;
			id = null; clearTimeout(largo);
			if (cargando) { cargando = false; temporizador.soltar(); return; }
			if (e.type === 'pointercancel' || fuePagina()) return;
			if (temporizador.suena()) { temporizador.callar(); return; }
			if (!temporizador.activo()) siguiente();
		};
		v.addEventListener('pointerup', fin); v.addEventListener('pointercancel', fin);
	}
	/* el LED arriba (como en la página 1) y el botón play / pausa abajo */
	const luz = div(p, c.x - 4, c.y - 130 - 22 - 4, 8, 8, 'border-radius:4px;transition:background .4s,box-shadow .4s');
	const botonPlay = div(p, c.x - 22, Math.round(yFila) - 22, 44, 44);
	const icono = lienzo(20, 20, botonPlay, 12, 12);
	boton(botonPlay, playPausa, { abajo: () => { icono.style.transform = 'translateY(.5px)'; icono.style.opacity = .7; }, arriba: () => { icono.style.transform = ''; icono.style.opacity = 1; } });
	const puntosD = div(p, c.x - 26, Math.round(yFila + 24) - 3, 52, 6, 'opacity:0;pointer-events:none');
	const pd = [0, 1, 2, 3].map(i => div(puntosD, 3.5 + 13 * i, 0, 6, 6, 'border-radius:3px'));
	function pintarPuntosDiseno() { pd.forEach((el, i) => { el.style.background = `rgba(${negro() ? '255,255,255' : '0,0,0'},${i === diseno ? .7 : .2})`; }); }
	function pintarIcono() {
		const ctx = icono.ctx, pausa = radio.on, nocheSi = negro(), d = 18;
		ctx.clearRect(0, 0, 20, 20);
		for (let k = 0; k < 2; k++) {
			let dy = k ? 0 : 0.6, col = k ? 'rgba(0,0,0,.3)' : 'rgba(255,255,255,.55)';
			if (nocheSi) { if (!k) continue; col = 'rgba(236,242,255,.5)'; dy = 0; }
			ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = 0.8;
			ctx.beginPath(); ctx.arc(1 + d / 2, 1 + d / 2 + dy, (d - 0.8) / 2, 0, 7); ctx.stroke();
			const cx = 1 + d / 2, cy = 1 + d / 2 + dy;
			if (pausa) { ctx.fillRect(cx - 2.6, cy - 3, 1.6, 6); ctx.fillRect(cx + 1, cy - 3, 1.6, 6); }
			else { ctx.beginPath(); ctx.moveTo(cx - 1.9, cy - 3.3); ctx.lineTo(cx + 3.2, cy); ctx.lineTo(cx - 1.9, cy + 3.3); ctx.fill(); }
		}
		icono.style.filter = nocheSi ? 'drop-shadow(0 0 2px rgba(236,242,255,.5))' : 'none';
	}
	function pintarLuz() {
		const e = radio.estadoLed(), col = e ? COLOR_LED[e] : G(0x3a, 0x3a, 0x37);
		luz.style.background = col;
		luz.style.boxShadow = e ? `0 0 7px 1px ${col}aa, 0 0 22px 6px ${col}44` : 'none';
	}
	function pintarOscuro(dura) { oscuro.style.transition = dura > 0 ? `opacity ${dura}s ease-in-out` : 'none'; oscuro.style.opacity = diseno === 3 ? 1 : noche.n; pintarPuntosDiseno(); pintarIcono(); }
	noche.alCambiar.push((n, dura) => pintarOscuro(dura));
	radio.alCambiar.push(() => { pintarLuz(); pintarIcono(); });
	/* esquinas, igual que en la página 1 */
	boton(div(p, 0, 0, 64, 64), () => pedirModo(0));
	boton(div(p, 0, S.H - 64, 64, 64), () => pedirModo(1));
	let vuelta = 0;   /* un solo ciclo andando a la vez */
	function andar(v) {
		if (v !== vuelta) return;
		if (pag.actual === 2 && !document.hidden) ponerHora();
		if ((diseno === 2 || diseno === 3) && pag.actual === 2) requestAnimationFrame(() => andar(v));
		else tic = setTimeout(() => andar(v), 1000 - new Date().getMilliseconds() + 5);
	}
	const arrancar = () => { clearTimeout(tic); andar(++vuelta); };
	pag.alCambiar.push(pg => { if (pg === 2) { arrancar(); pintarCompl(); } });
	return {
		empezar() { pintarOscuro(0); actual = armar(); for (const el of [luz, botonPlay, puntosD, compl, cuenta]) p.appendChild(el); ponerHora(); pintarLuz(); pintarIcono(); pintarPuntosDiseno(); arrancar(); pintarCompl(); setTimeout(pintarCompl, 4000); },
		/* 1.48: al volver de acostado queda siempre el reloj negro */
		ponerNegro() { if (diseno !== 3) siguiente(3); },
		/* dónde está el reloj (en la pantalla, en pixeles) y qué radio tiene: para la transición desde acostado */
		lugarReloj() { const r = app.getBoundingClientRect(); return { x: r.left + c.x * S.esc, y: r.top + c.y * S.esc, r: (LADO / 2 - 6) * S.esc }; },
	};
})();
