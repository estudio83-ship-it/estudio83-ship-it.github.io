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
	let diseno = 3, actual = null, tic = 0;   /* 1.75 del iPhone: queda solo el reloj negro (tocar no cambia de diseño) */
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
		if (actual.lienzo) { const ctx = actual.lienzo.ctx; ctx.clearRect(0, 0, LADO, LADO); relojNegro(ctx, LADO / 2, LADO / 2, 142, new Date(), temporizador.estado()); return; }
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
		for (const el of [luz, botonPlay, puntosD, compl, cuenta, ...dial.capas]) p.appendChild(el);
		pintarCompl();
		pintarPuntosDiseno();
		puntosD.style.transition = 'none'; puntosD.style.opacity = 1;
		setTimeout(() => { puntosD.style.transition = 'opacity .8s'; puntosD.style.opacity = 0; }, 1400);
	}
	/* 1.48: con el reloj negro, abajo a la izquierda la temperatura de ahora y a la derecha el día (tres letras y el
	   número en rojo) */
	/* lo que falta del temporizador: arriba del reloj, en rojo */
	const cuenta = lienzo(320, 34, p, 0, Math.round(c.y - 142) - 44);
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
		luz.style.visibility = t ? 'hidden' : 'visible';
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
		};
		v.addEventListener('pointerup', fin); v.addEventListener('pointercancel', fin);
	}
	/* el LED arriba (como en la página 1) y el botón play / pausa abajo */
	const luz = div(p, c.x - 4, c.y - 130 - 22 - 4, 8, 8, 'border-radius:4px;transition:background .4s,box-shadow .4s');
	const botonPlay = div(p, c.x - 22, Math.round(yFila) - 22, 44, 44);
	const icono = lienzo(20, 20, botonPlay, 12, 12);
	boton(botonPlay, playPausa, { abajo: () => { icono.style.transform = 'translateY(.5px)'; icono.style.opacity = .7; }, arriba: () => { icono.style.transform = ''; icono.style.opacity = 1; } });
	botonPlay.style.display = 'none';   /* 2.73: el play lo reemplaza el dial */
	const dial = dialReloj();
	const puntosD = div(p, c.x - 26, Math.round(yFila + 24) - 3, 52, 6, 'opacity:0;pointer-events:none;display:none');   /* 1.75: con un solo diseño no hacen falta */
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
	/* 2.73 (iPhone 2.69): prendida, el puntito queda fijo con su color; en pausa, naranja titilando */
	let colorLuz = null;
	function pintarLuz() {
		const e = radio.estadoLed();
		if (e) colorLuz = COLOR_LED[e];
		const col = e ? COLOR_LED[e] : COLOR_LED[1];   /* en pausa, siempre naranja */
		luz.style.background = col;
		luz.style.boxShadow = `0 0 7px 1px ${col}aa, 0 0 22px 6px ${col}44`;
		luz.style.animation = e ? 'none' : 'rboTitila .7s ease-in-out infinite alternate';
	}
	function pintarOscuro(dura) { oscuro.style.transition = dura > 0 ? `opacity ${dura}s ease-in-out` : 'none'; oscuro.style.opacity = diseno === 3 ? 1 : noche.n; pintarPuntosDiseno(); pintarIcono(); }
	noche.alCambiar.push((n, dura) => pintarOscuro(dura));
	radio.alCambiar.push(() => { pintarLuz(); pintarIcono(); });
	/* ---------- 2.73 (iPhone 2.69): el dial del medio de la fila de abajo, entre la temperatura y el día.
	   Quieto dice el nombre de la radio; deslizando aparecen las frecuencias de la banda (en vuelta), la del medio
	   blanca y las de los costados cada vez más tenues. Al soltar se acomoda en la más cercana y la sintoniza; un
	   toque = play / pausa; mantener = AM, FM o WT en píldoras abajo. A los 5 s quieto dice la banda en gris oscuro.
	   Un toque en el puntito de arriba = play / pausa; dos toques = sleep de 1 hora. ---------- */
	function dialReloj() {
		if (!document.getElementById('rboTitila')) {
			const st = document.createElement('style'); st.id = 'rboTitila';
			st.textContent = '@keyframes rboTitila{from{opacity:1}to{opacity:.12}}';
			document.head.appendChild(st);
		}
		const PASO = 50, VEC = 2, ANCHO = 170, fila = Math.round(yFila);
		const letra = t => `font:500 ${t}px ${LETRA};color:#fff;text-align:center;white-space:nowrap;pointer-events:none`;
		const zona = div(p, c.x - ANCHO / 2, fila - 22, ANCHO, 44, 'overflow:hidden;z-index:5;touch-action:none');
		const nombre = div(zona, 0, 0, ANCHO, 44, letra(19) + ';line-height:44px;transition:opacity .4s,color .6s');
		const nums = [];
		for (let j = 0; j < 2 * VEC + 1; j++) nums.push(div(zona, 0, 0, PASO + 30, 44, letra(19) + ';line-height:44px;opacity:0'));
		const opciones = ['AM', 'FM', 'WT'].map((t, k) => {
			const o = div(p, c.x - 29, fila + 30 + 26 * k - 11.5, 58, 23, letra(15) + ';line-height:23px;border-radius:11.5px;opacity:0;transition:opacity .2s;z-index:6');
			o.textContent = t; return o;
		});
		const zonaLuz = div(p, c.x - 30, c.y - 130 - 22 - 25, 60, 50, 'z-index:5');
		let enDial = false, actualDial = 0, turnoDial = 0, turnoBanda = 0, nombreRadio = '', modo = 0;
		const banda = () => radio.banda();
		const frecuencias = () => (banda() === 'AM' || banda() === 'FM') ? radio.emisoras().map(e => e[2] ? e[2].split(' ')[0] : e[0]) : [];
		function pintarDial(pos, anim) {
			const f = frecuencias(), n = f.length;
			if (!n) return;
			const base = Math.floor(pos + 0.5);
			nums.forEach((l, j) => {
				const k = base - VEC + j, d = Math.abs(k - pos);
				l.textContent = f[((k % n) + n) % n];
				l.style.transition = anim ? 'left .3s ease-out,opacity .3s' : 'none';
				l.style.left = Math.round(ANCHO / 2 + (k - pos) * PASO - (PASO + 30) / 2) + 'px';
				l.style.opacity = enDial ? Math.max(0, 1 - d * 0.7) : 0;
			});
		}
		function mostrarNombre() {
			nombre.dataset.banda = '';
			nombre.style.color = '#fff';
			nombre.textContent = nombreRadio;
			nombre.style.opacity = enDial ? 0 : (radio.on ? 1 : 0.4);
		}
		function bandaEnUnRato() {
			const t = ++turnoBanda;
			setTimeout(() => {
				if (t !== turnoBanda || enDial || modo) return;
				nombre.style.opacity = 0;
				setTimeout(() => { if (t !== turnoBanda || enDial) return; nombre.dataset.banda = '1'; nombre.textContent = banda(); nombre.style.color = 'rgb(77,77,77)'; nombre.style.opacity = 1; }, 600);
			}, 5000);
		}
		function ponerTodo() {
			const n = radio.actual()[0].toUpperCase();
			actualDial = frecuencias().length ? radio.pos[radio.b] : 0;
			if (nombre.dataset.banda === '1' && n === nombreRadio && !enDial) { nombre.textContent = banda(); return; }
			if (n !== nombreRadio) { nombreRadio = n; if (!enDial) { mostrarNombre(); bandaEnUnRato(); } return; }
			if (!enDial && nombre.dataset.banda !== '1') nombre.style.opacity = radio.on ? 1 : 0.4;
		}
		function volverNombre(t) {
			if (t !== turnoDial || modo) return;
			enDial = false;
			nums.forEach(l => { l.style.transition = 'opacity .8s'; l.style.opacity = 0; });
			mostrarNombre();
			bandaEnUnRato();
		}
		function opcionEn(q) { return opciones.findIndex((o, k) => Math.abs(q.x - c.x) < 69 && Math.abs(q.y - (fila + 30 + 26 * k)) < 13); }
		function marcarMenu(m) {
			opciones.forEach((o, k) => {
				o.style.color = o.textContent === banda() ? '#fff' : 'rgba(255,255,255,.5)';
				o.style.background = k === m ? 'rgba(255,255,255,.28)' : 'transparent';
			});
		}
		function elegirBanda(nom) {
			const i = BANDAS.findIndex(b => b[0] === nom), n = BANDAS.length;
			if (i < 0 || i === radio.b) return;
			radio.b = (i + n - 1) % n;   /* cambiarBanda pasa a la siguiente: queda en la elegida */
			cambiarBanda();
		}
		/* los toques del dial: 0 = nada, 1 = tocando, 2 = deslizando, 3 = menú */
		let id = null, x0 = 0, inicio = 0, largo = 0, marcada = -1;
		zona.addEventListener('pointerdown', e => {
			if (id !== null) return;
			id = e.pointerId; x0 = enEscenario(e).x; modo = 1;
			try { zona.setPointerCapture(e.pointerId); } catch (_) {}
			largo = setTimeout(() => {
				if (modo !== 1) return;
				modo = 3; marcada = -1; marcarMenu(-1);
				opciones.forEach(o => { o.style.opacity = 1; });
				if (navigator.vibrate) navigator.vibrate(15);
			}, 500);
		});
		zona.addEventListener('pointermove', e => {
			if (e.pointerId !== id) return;
			const q = enEscenario(e), dx = q.x - x0;
			if (modo === 3) { const m = opcionEn(q); if (m !== marcada) { marcada = m; marcarMenu(m); } return; }
			if (modo === 1 && Math.abs(dx) > 6 && frecuencias().length) {
				modo = 2; clearTimeout(largo); enDial = true; turnoBanda++; turnoDial++;
				inicio = actualDial; nombre.style.opacity = 0;
			}
			if (modo === 2) pintarDial(inicio - dx / PASO, false);
		});
		const fin = e => {
			if (e.pointerId !== id) return;
			id = null; clearTimeout(largo);
			const q = enEscenario(e), dx = q.x - x0, m = modo; modo = 0;
			if (m === 3) {
				const k = opcionEn(q);
				if (e.type === 'pointerup' && k >= 0) elegirBanda(opciones[k].textContent);
				setTimeout(() => opciones.forEach(o => { o.style.transition = 'opacity .35s'; o.style.opacity = 0; }), 150);
				return;
			}
			if (m === 2) {
				const n = frecuencias().length, pos = inicio - dx / PASO;
				let fin = Math.round(pos);
				if (fin === Math.round(inicio) && Math.abs(dx) > 12) fin += dx < 0 ? 1 : -1;
				pintarDial(fin, true);
				const i = ((fin % n) + n) % n;
				setTimeout(() => {
					actualDial = i;
					if (i !== radio.pos[radio.b]) paso(i - radio.pos[radio.b]);
					const t = ++turnoDial;
					setTimeout(() => volverNombre(t), 2000);
				}, 300);
				return;
			}
			if (m === 1 && e.type === 'pointerup') playPausa();
		};
		zona.addEventListener('pointerup', fin); zona.addEventListener('pointercancel', fin);
		/* el puntito: un toque = play / pausa (espera a ver que no sea doble); dos toques = sleep de 1 hora */
		let ultimoToque = 0, esperaToque = 0;
		zonaLuz.addEventListener('pointerup', () => {
			const ahora = performance.now();
			if (ahora - ultimoToque < 320) { clearTimeout(esperaToque); ultimoToque = 0; alternarSleep(); return; }
			ultimoToque = ahora;
			esperaToque = setTimeout(playPausa, 330);
		});
		radio.alCambiar.push(ponerTodo);
		/* los bordes del reloj: el izquierdo es el volumen y el derecho el brillo (deslizando arriba / abajo) */
		const nativo = window.RadioBO || null, ALTO = 150;
		const barra = div(p, 0, Math.round(c.y - ALTO / 2), 3, ALTO, 'border-radius:1.5px;opacity:0;pointer-events:none;z-index:6;background:rgba(255,255,255,.14)');
		const nivel = div(barra, 0, ALTO, 3, 0, 'border-radius:1.5px;background:#f2f2ee;box-shadow:0 0 3px rgba(255,255,255,.6)');
		let br = null, esconder = 0;
		pag.reserva.push((pg, x, y) => pg === 2 && x > 264 && !!(nativo && nativo.brillo) && Math.hypot(x - c.x, y - c.y) > 145 && y > 64 && y < fila - 24);
		p.addEventListener('pointerdown', e => {
			const q = enEscenario(e);
			if (br || !(q.x < 56 || q.x > 264) || Math.hypot(q.x - c.x, q.y - c.y) <= 145 || q.y <= 64 || q.y >= fila - 24) return;
			const vol = q.x < 56;
			if (vol) return;   /* 2.74: el volumen solo con los botones del costado */
			if (!(nativo && nativo.brillo)) return;
			let v0 = radio.vol;
			if (!vol) try { v0 = +nativo.brillo(); } catch (_) { v0 = 0.5; }
			br = { id: e.pointerId, y: q.y, v0, vol, activo: false };
		});
		p.addEventListener('pointermove', e => {
			if (!br || e.pointerId !== br.id) return;
			const q = enEscenario(e), dy = q.y - br.y;
			if (!br.activo) {
				if (Math.abs(dy) < 8) return;
				br.activo = true;
				barra.style.left = (br.vol ? 9 : 320 - 12) + 'px';
				clearTimeout(esconder); barra.style.transition = 'opacity .2s'; barra.style.opacity = 1;
			}
			const v = Math.min(1, Math.max(br.vol ? 0 : 0.06, br.v0 - dy / 300));
			if (br.vol) ponerVolumen(v); else try { nativo.ponerBrillo(v); } catch (_) {}
			const h = Math.round(ALTO * v); nivel.style.top = (ALTO - h) + 'px'; nivel.style.height = h + 'px';
		});
		const finBorde = e => { if (br && e.pointerId === br.id) { if (br.activo) esconder = setTimeout(() => { barra.style.transition = 'opacity .8s ease-out'; barra.style.opacity = 0; }, 700); br = null; } };
		p.addEventListener('pointerup', finBorde); p.addEventListener('pointercancel', finBorde);
		return { capas: [zona, zonaLuz, ...opciones, barra], ponerTodo };
	}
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
		empezar() { pintarOscuro(0); actual = armar(); for (const el of [luz, botonPlay, puntosD, compl, cuenta, ...dial.capas]) p.appendChild(el); dial.ponerTodo(); ponerHora(); pintarLuz(); pintarIcono(); pintarPuntosDiseno(); arrancar(); pintarCompl(); setTimeout(pintarCompl, 4000); },
		/* 1.48: al volver de acostado queda siempre el reloj negro */
		ponerNegro() { if (diseno !== 3) siguiente(3); },
		/* dónde está el reloj (en la pantalla, en pixeles) y qué radio tiene: para la transición desde acostado */
		lugarReloj() { const r = app.getBoundingClientRect(); return { x: r.left + c.x * S.esc, y: r.top + c.y * S.esc, r: 142 * S.esc }; },
	};
})();
