/* 2.68: lo que la app del iPhone sumó en la página 1 entre la 2.61 y la 2.68, pasado a Android:
   - abajo, dos filas: la de siempre (radio.js) y el tema que suena (quieto; si no entra, cada tanto corre una vuelta)
   - deslizando la fila para arriba sube el cajón de los negocios: el VIX y el UVIX del día (verde si suben, rojo si
     bajan), una fila con el parlantito de los soniditos y el estado del US30, el Nasdaq y el Japón 225
   - los soniditos de reloj de cuarzo: un pip a un minuto de que abra una bolsa, uno por segundo en los últimos 5,
     un pi-pi al abrir y otro al cerrar (el parlantito los prende o apaga)
   - la barrita del brillo: deslizar arriba o abajo por el borde derecho, fuera del disco (solo en la app instalada)
   - al abrir la app: la página de la radio, en AM, al 10 % y sonando */
'use strict';
const cajon = (() => {
	const caja = pagina1.cajon, AF = pagina1.ALTO_FILA, PF = pagina1.PF, FILAS = 5, ABRE = 4;
	const nativo = window.RadioBO || null;   /* el puente de la app de Android (no existe en el navegador) */
	const ENIE = [0x7E, 0x09, 0x11, 0x22, 0x7D];
	const PARLANTITO = [[0x1C, 0x1C, 0x1C, 0x3E, 0x7F], [0x22, 0x1C, 0x41, 0x3E, 0x00], [0x22, 0x14, 0x08, 0x14, 0x22]];
	const TINTA = { v: [90, 235, 110], r: [255, 80, 70], a: [255, 200, 70], g: [115, 115, 115], b: [246, 246, 240] };
	const VEL = [20, 16, 24, 18, 22];   /* cada fila a su velocidad, así no se mueve todo el bloque junto */

	function limpio(t) {
		if (!t) return '';
		t = t.toUpperCase().replace(/Ñ/g, '\x80').replace(/°/g, '\x7f').replace(/[“”]/g, '"').replace(/[‘’]/g, "'")
			.replace(/[—–]/g, '-').replace(/…/g, '...').replace(/[¿¡]/g, '');
		return t.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\x20-\x83]/g, ' ');
	}
	/* dibuja las columnas [desde, desde+cols) de un texto que empieza en la columna x0, con un color por letra */
	function dibujar(ctx, t, tintas, x0, desde, cols, paso) {
		const punto = paso * 0.75, h = punto / 1.5, ox = (paso - punto) / 2, oy = Math.round((AF - 7 * paso) / 2);
		ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cols * paso, AF);
		for (let capa = 0; capa < 3; capa++) {   /* los apagados, el halo y los prendidos */
			for (let c = 0; c < cols; c++) {
				const d = desde + c - x0;
				let ch = 32, k = 5, tk = 'b';
				if (d >= 0 && Math.floor(d / 6) < t.length) { ch = t.charCodeAt(Math.floor(d / 6)); k = d % 6; tk = (tintas && tintas[Math.floor(d / 6)]) || 'b'; }
				const g = ch === 0x80 ? ENIE : ch >= 0x81 && ch <= 0x83 ? PARLANTITO[ch - 0x81] : ch >= 0x20 && ch <= 0x7f ? PIX[ch - 0x20] : PIX[0];
				const [r, gg, b] = TINTA[tk] || TINTA.b;
				ctx.fillStyle = capa === 0 ? 'rgba(255,255,255,.06)' : `rgba(${r},${gg},${b},${capa === 1 ? .16 : 1})`;
				for (let y = 0; y < 7; y++) {
					const on = k < 5 && (g[k] >> y & 1);
					if (capa === 0 ? on : !on) continue;
					const px = ox + c * paso, py = oy + y * paso;
					if (capa === 1) { ctx.beginPath(); ctx.arc(px + punto / 2, py + punto / 2, 1.65 * h, 0, 2 * Math.PI); ctx.fill(); }
					else ctx.fillRect(px, py, punto, punto);
				}
			}
		}
	}

	/* las 5 filas de abajo de la fila de siempre: cada una, una ventana con su cinta adentro */
	const filas = [];
	for (let i = 0; i < FILAS; i++) {
		const v = div(caja, 0, AF * (i + 1), 320, AF, 'overflow:hidden;background:#000;pointer-events:none');
		filas.push({ v, cinta: null, clave: '', anim: null });
	}
	const manija = div(caja, 0, -14, 320, 14, 'background:#000;opacity:0;pointer-events:none');
	div(manija, 142, 6, 36, 4, 'background:rgba(255,255,255,.25);border-radius:2px');

	/* una fila: quieta y centrada si entra; si no, quieta un rato y una vuelta corriendo (o, fija, con los puntos más juntos) */
	function fila(i, t, tintas, fija) {
		const f = filas[i], W = 320;
		const clave = t + '|' + (tintas || '') + '|' + !!fija;
		if (clave === f.clave) return;
		f.clave = clave;
		if (f.anim) { f.anim.cancel(); f.anim = null; }
		if (f.cinta) { f.cinta.remove(); f.cinta = null; }
		const cols = Math.ceil(W / PF) + 1, vis = Math.floor((W - 1.5) / PF) + 1, largo = t.length * 6 - 1;
		if (fija && t.length && largo > vis - 4) {   /* más juntos, quieta y centrada */
			const P = Math.max(1.1, (W - 8) / largo), cp = Math.ceil(W / P) + 1, vp = Math.floor((W - 1.5) / P) + 1;
			f.cinta = lienzo(W, AF, f.v, 0, 0);
			dibujar(f.cinta.ctx, t, tintas, Math.floor((vp - largo) / 2), 0, cp, P);
			return;
		}
		if (!t.length || largo <= vis - 4) {
			f.cinta = lienzo(W, AF, f.v, 0, 0);
			dibujar(f.cinta.ctx, t, tintas, t.length ? Math.floor((vis - largo) / 2) : 0, 0, cols, PF);
			return;
		}
		/* no entra: el texto y 8 espacios, repetido hasta pasar el ancho; corre una vuelta y empieza igual, sin costura */
		const vuelta = t + ' '.repeat(8), kv = (tintas || '').padEnd(vuelta.length, 'b').slice(0, vuelta.length);
		const uc = vuelta.length * 6, veces = Math.floor(cols / uc) + 2, total = uc * veces;
		f.cinta = lienzo(total * PF, AF, f.v, 0, 0);
		dibujar(f.cinta.ctx, vuelta.repeat(veces), kv.repeat(veces), 0, 0, total, PF);
		const d = uc * PF, mov = d / VEL[i], quieto = Math.max(10, mov * 1.5), T = quieto + mov;
		f.anim = f.cinta.animate([{ transform: 'translateX(0)', offset: 0 }, { transform: 'translateX(0)', offset: quieto / T },
			{ transform: `translateX(${-d}px)`, offset: 1 }], { duration: T * 1000, iterations: Infinity, easing: 'linear' });
	}

	/* ---------- las bolsas (con el reloj, sin feriados) ---------- */
	const US = [9 * 60 + 30, 16 * 60], JP = [9 * 60, 11 * 60 + 30, 12 * 60 + 30, 15 * 60 + 30];
	const formatos = {};
	function enZona(zona) {   /* segundos desde la medianoche y día de la semana (0 domingo) en esa zona */
		const f = formatos[zona] || (formatos[zona] = new Intl.DateTimeFormat('en-US', { timeZone: zona, hour12: false, weekday: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' }));
		const p = {};
		f.formatToParts(new Date()).forEach(x => { p[x.type] = x.value; });
		const h = (+p.hour) % 24;
		return { seg: h * 3600 + (+p.minute) * 60 + (+p.second) + (Date.now() % 1000) / 1000, wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday) };
	}
	function estadoBolsa(nombre, zona, ses, pre, post) {
		const z = enZona(zona);
		let abre = 0, cierra = 0, estado = 0;   /* 0 cerrado, 1 abierto, 2 pre, 3 post */
		for (let k = 0; k < 8 && !abre; k++) {
			const wd = (z.wd + k) % 7;
			if (wd === 0 || wd === 6) continue;
			const t0 = k * 86400 - z.seg;   /* segundos desde ahora hasta la medianoche de ese día */
			for (let i = 0; i < ses.length / 2; i++) {
				const a = t0 + ses[2 * i] * 60, c = t0 + ses[2 * i + 1] * 60;
				if (a <= 0 && c > 0 && k === 0) { estado = 1; cierra = c; }
				if (a > 0 && !abre) abre = a;
			}
			if (k === 0 && estado === 0) {
				if (pre && t0 + pre * 60 <= 0 && t0 + ses[0] * 60 > 0) estado = 2;
				if (post && t0 + ses[ses.length - 1] * 60 <= 0 && t0 + post * 60 > 0) estado = 3;
			}
			if (estado === 1) break;
		}
		const s = estado === 1 ? cierra : abre, m = Math.round(Math.ceil(s / 60)), h = Math.floor(m / 60), sg = Math.round(Math.ceil(s));
		const dos = n => String(n).padStart(2, '0');
		let cuenta = h >= 24 ? Math.floor(h / 24) + 'D ' + (h % 24) + 'H' : h + ':' + dos(m % 60);
		if (estado !== 1 && sg <= 15 * 60) cuenta = Math.floor(sg / 3600) + ':' + dos(Math.floor(sg / 60) % 60) + ':' + dos(sg % 60);
		const est = ['CLOSED', 'OPEN', 'PRE-MK', 'POST-MK'][estado];
		return { texto: nombre.padEnd(6) + ' ' + est.padEnd(7) + ' ' + (estado === 1 ? 'CLOSES IN' : 'OPENS IN') + ' ' + cuenta,
			tinta: estado === 1 ? 'v' : estado === 0 ? 'r' : 'a', titila: estado !== 1 && sg <= 60, estado, sg };
	}
	const bolsa = j => j === 2 ? estadoBolsa('JP225', 'Asia/Tokyo', JP, 0, 0) : estadoBolsa(j ? 'NASDAQ' : 'US30', 'America/New_York', US, 4 * 60, 20 * 60);

	/* ---------- el VIX y el UVIX, cada 5 minutos y solo con el cajón abierto ---------- */
	let mercado = {}, mercadoPedido = 0;
	function cotizacion(sim) {
		if (!nativo) return Promise.resolve(null);   /* en el navegador Yahoo no deja: solo en la app instalada */
		const u = 'https://query1.finance.yahoo.com/v8/finance/chart/' + sim + '?range=1d&interval=1d';
		/* Yahoo no deja que una página lo lea directo: la app instalada lo pide por su cuenta (https://radiobo.app/proxy) */
		return fetch(nativo ? 'https://radiobo.app/proxy?u=' + encodeURIComponent(u) : u).then(r => r.json()).then(j => {
			const meta = j && j.chart && j.chart.result && j.chart.result[0] && j.chart.result[0].meta;
			if (!meta || typeof meta.regularMarketPrice !== 'number') return null;
			let c = meta.regularMarketChangePercent;
			const antes = meta.chartPreviousClose || meta.previousClose;
			if (typeof c !== 'number' && antes > 0) c = (meta.regularMarketPrice / antes - 1) * 100;
			return { p: meta.regularMarketPrice, c: c || 0 };
		}).catch(() => null);
	}
	function pedirInfo() {
		if (abierto <= 0 || Date.now() - mercadoPedido < 5 * 60000) return;
		mercadoPedido = Date.now();
		Promise.all([cotizacion('%5EVIX'), cotizacion('UVIX')]).then(([v, u]) => {
			const m = {};
			if (v) m.VIX = v;
			if (u) m.UVIX = u;
			if (Object.keys(m).length) mercado = m; else mercadoPedido = Date.now() - 4 * 60000;   /* si falló, reintenta al minuto */
			pintar(false);
		});
	}

	/* ---------- lo que muestran las filas ---------- */
	const sinPips = () => guardado.leer('sinPips', false);
	function pintar(aunqueCerrado) {
		if (!(aunqueCerrado || abierto > 0)) {   /* en reposo: el tema (o la radio, si no dice qué pasa) */
			const tema = window.temaRadio ? window.temaRadio() : null;
			fila(0, limpio(tema || radio.actual()[0]), null, false);
			for (let i = 1; i < FILAS; i++) fila(i, '', null, true);
			return;
		}
		/* desplegado: el VIX (valor y %) y el UVIX (solo el %), la fila del parlantito y las bolsas, quietas */
		let t = '', k = '';
		for (const sim of ['VIX', 'UVIX']) {
			const q = mercado[sim];
			if (!q) continue;
			const sg = q.c >= 0 ? '+' : '';
			const p = sim === 'VIX' ? sim + ' ' + q.p.toFixed(2) + ' ' + sg + q.c.toFixed(1) + '%' : sim + ' ' + sg + q.c.toFixed(1) + '%';
			if (t) { t += '   '; k += 'bbb'; }
			t += p; k += (q.c >= 0 ? 'v' : 'r').repeat(p.length);
		}
		fila(0, t, k, true);
		const mudo = sinPips(), n = Math.max(3, Math.floor(320 / PF / 6) - 1);
		fila(1, ' '.repeat(n - 2) + '\x81' + (mudo ? '\x83' : '\x82'), 'b'.repeat(n - 2) + (mudo ? 'gr' : 'bb'), true);
		const apagado = Date.now() % 1000 >= 500;   /* el medio segundo en que no se ve */
		for (let j = 0; j < 3; j++) {
			const b = bolsa(j), tx = b.titila && apagado ? '' : b.texto;
			fila(2 + j, tx, b.tinta.repeat(tx.length), true);
		}
	}

	/* ---------- abrir y cerrar ---------- */
	let abierto = 0, desde = 0, arr = null, relojInfo = 0;
	const base = S.H - 2 * AF;
	function acomodar(anim) {
		caja.style.transition = anim ? 'top .25s ease-out' : 'none';
		caja.style.top = Math.round(base - AF * abierto) + 'px';
		manija.style.opacity = Math.min(1, abierto / ABRE);
	}
	function abrir(n) {
		abierto = n;
		acomodar(true);
		if (n > 0) {
			pedirInfo(); pintar(true);
			if (!relojInfo) relojInfo = setInterval(() => { pedirInfo(); pintar(false); }, 500);
		} else { clearInterval(relojInfo); relojInfo = 0; setTimeout(() => pintar(false), 260); }
	}
	caja.addEventListener('pointerdown', e => {
		if (pag.actual !== 0 || arr) return;
		const q = enEscenario(e);
		arr = { id: e.pointerId, x: q.x, y: q.y, t: performance.now(), mueve: false, ultY: q.y, ultT: performance.now(), vel: 0 };
		desde = abierto;
		try { caja.setPointerCapture(e.pointerId); } catch (_) {}   /* el dedo sale de la fila al subir: que la siga igual */
	});
	caja.addEventListener('pointermove', e => {
		if (!arr || e.pointerId !== arr.id) return;
		const q = enEscenario(e), dx = q.x - arr.x, dy = q.y - arr.y;
		if (!arr.mueve) {
			if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) { arr.mueve = true; pintar(true); }
			else return;
		}
		const ahora = performance.now();
		arr.vel = (q.y - arr.ultY) / Math.max(1, ahora - arr.ultT) * 1000; arr.ultY = q.y; arr.ultT = ahora;
		abierto = Math.min(ABRE, Math.max(0, desde - dy / AF));
		acomodar(false);
	});
	const soltar = e => {
		if (!arr || e.pointerId !== arr.id) return;
		const q = enEscenario(e), a = arr; arr = null;
		if (a.mueve) { abrir((a.vel < -150 ? true : a.vel > 150 ? false : abierto > ABRE / 2) ? ABRE : 0); return; }
		/* un toque en la punta derecha de la fila del parlantito prende o apaga los soniditos */
		const r = caja.getBoundingClientRect(), y = (e.clientY - r.top) / S.esc;
		if (abierto >= ABRE && Math.abs(q.x - a.x) < 10 && q.x >= 240 && y >= AF * 2 - 10 && y <= AF * 3 + 10) {
			guardado.poner('sinPips', !sinPips());
			pintar(false);
			if (!sinPips()) pip('pip-aviso');
		}
	};
	caja.addEventListener('pointerup', soltar);
	caja.addEventListener('pointercancel', e => { if (arr && e.pointerId === arr.id) { const m = arr.mueve; arr = null; if (m) abrir(abierto > ABRE / 2 ? ABRE : 0); } });

	/* ---------- los soniditos de reloj de cuarzo ---------- */
	const sonidos = {};
	let pipHasta = 0;
	function pip(nombre) {
		if (sinPips() || document.hidden || Date.now() < pipHasta) return;
		const a = sonidos[nombre] || (sonidos[nombre] = new Audio('snd/' + nombre + '.wav'));
		a.currentTime = 0; a.volume = 0.8;
		/* mientras suena el pip, la radio se calla y después vuelve como estaba */
		const callar = radio.on && actx && salida;
		if (callar) salida.gain.setTargetAtTime(0, actx.currentTime, .02);
		if (plano) plano.volume = 0;
		/* en la app instalada, como en el iPhone: el aparato a un volumen fijo (80 %) mientras suena, y después vuelve */
		const antesVol = radio.vol, fijo = volAparato;
		if (fijo) { try { RadioBO.ponerVolumen(0.8); } catch (_) {} a.volume = 1; }
		const listo = () => { if (fijo) { try { RadioBO.ponerVolumen(antesVol); } catch (_) {} } if (callar && salida) salida.gain.setTargetAtTime(ganancia(), actx.currentTime, .05); if (plano) plano.volume = ganancia(); };
		a.play().then(() => { pipHasta = Date.now() + (a.duration || 1) * 1000; setTimeout(listo, ((a.duration || 1) + 0.15) * 1000); }).catch(listo);
	}
	const antes = [-1, -1, -1], antesSeg = [0, 0, 0];
	/* 2.73 (iPhone 2.69): a 15 minutos de abrir o de cerrar una bolsa, el cajón sube solo con un sonido que se acerca
	   y a los 8 s baja, si nadie lo tocó */
	let solo = false;
	caja.addEventListener('pointerdown', () => { solo = false; }, true);
	function avisoMercados() {
		pip('pip-acerca');
		if (abierto > 0) return;
		solo = true;
		abrir(ABRE);
		setTimeout(() => { if (solo) { solo = false; abrir(0); } }, 8000);
	}
	setInterval(() => {   /* cada medio segundo (el US30 y el Nasdaq abren juntos: suena una sola vez) */
		let avisar = false;
		for (let j = 0; j < 3; j++) {
			const b = bolsa(j);
			if (antes[j] >= 0) {
				if (b.estado === 1 && antes[j] !== 1) pip('pip-abre');
				else if (b.estado !== 1 && antes[j] === 1) pip('pip-cierra');
				else if (b.estado !== 1 && b.sg !== antesSeg[j] && (b.sg === 60 || (b.sg >= 1 && b.sg <= 5))) pip('pip-aviso');
			}
			if (antes[j] >= 0 && antesSeg[j] > 15 * 60 && b.sg <= 15 * 60 && b.sg > 14 * 60) avisar = true;
			antes[j] = b.estado; antesSeg[j] = b.sg;
		}
		if (avisar) avisoMercados();
	}, 500);

	/* ---------- la barrita del brillo (borde derecho, fuera del disco) ---------- */
	if (nativo && nativo.brillo) {
		const p = pag.elementos[0], ALTO = 150, MIN = 0.06, RECORRIDO = 300;
		const cy = arribaDisco() + 26 + 130.5, cx = 160;
		const barra = div(p, 320 - 12, Math.round(cy - ALTO / 2), 3, ALTO, 'border-radius:1.5px;opacity:0;pointer-events:none;z-index:6');
		const nivel = div(barra, 0, ALTO, 3, 0, 'border-radius:1.5px');
		let br = null, esconder = 0;
		const pintarBarra = b => { const h = Math.round(ALTO * Math.min(1, Math.max(0, b))); nivel.style.top = (ALTO - h) + 'px'; nivel.style.height = h + 'px'; };
		pag.reserva.push((pg, x, y) => pg === 0 && x >= 320 - 56 && Math.hypot(x - cx, y - cy) > 150 && y < S.H - 2 * AF - AF * abierto);
		p.addEventListener('pointerdown', e => {
			const q = enEscenario(e);
			if (br || q.x < 320 - 56 || Math.hypot(q.x - cx, q.y - cy) <= 150 || q.y >= S.H - 2 * AF - AF * abierto) return;
			let b0 = 0.5;
			try { b0 = +nativo.brillo(); } catch (_) {}
			br = { id: e.pointerId, y: q.y, b0, activo: false };
		});
		p.addEventListener('pointermove', e => {
			if (!br || e.pointerId !== br.id) return;
			const q = enEscenario(e), dy = q.y - br.y;
			if (!br.activo) {
				if (Math.abs(dy) < 8) return;
				br.activo = true;
				const claro = noche.n < 0.5;
				barra.style.background = claro ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.14)';
				nivel.style.background = claro ? '#555' : '#f2f2ee';
				nivel.style.boxShadow = claro ? 'none' : '0 0 3px rgba(255,255,255,.6)';
				clearTimeout(esconder); barra.style.transition = 'opacity .2s'; barra.style.opacity = 1;
			}
			const b = Math.min(1, Math.max(MIN, br.b0 - dy / RECORRIDO));
			try { nativo.ponerBrillo(b); } catch (_) {}
			pintarBarra(b);
		});
		const fin = e => { if (br && e.pointerId === br.id) { if (br.activo) esconder = setTimeout(() => { barra.style.transition = 'opacity .8s ease-out'; barra.style.opacity = 0; }, 700); br = null; } };
		p.addEventListener('pointerup', fin); p.addEventListener('pointercancel', fin);
	}

	radio.alCambiar.push(() => { if (abierto <= 0) pintar(false); });
	setInterval(() => { if (abierto <= 0) pintar(false); }, 2000);
	pintar(false);
	return { pintar, abrir };
})();

/* 2.68: abrir la radio = AM y sonando. 2.74: volumen al 15 % (en la app del Moto, el del teléfono); en Chrome la
   radio va entera y el volumen es el de los botones del costado */
function arrancarEnAM() {
	const am = BANDAS.findIndex(b => b[0] === 'AM');
	const posAntes = radio.pos[am], bAntes = radio.b;
	radio.b = am < 0 ? 0 : am;
	/* 2.73 (iPhone 2.69): arranca sonando Origen */
	const o = radio.emisoras().findIndex(e => e[0] === 'Origen');
	if (o >= 0) radio.pos[radio.b] = o;
	const cambia = bAntes !== radio.b || posAntes !== radio.pos[radio.b];
	if (radio.sleepAuto) { radio.sleepEnd = 0; radio.sleepAuto = false; }
	guardarRadio();
	pagina1.mostrar();
	ponerVolumen(volAparato ? 0.15 : 1);
	if (radio.on) { if (cambia) tocar(); }
	else setTimeout(() => encender(true), 800);
	mediaSesion(); radio.avisar();
}
/* la app instalada avisa cuando vuelve adelante: si no venía de la pantalla bloqueada, arranca en AM */
window.alVolver = bloqueado => { if (!bloqueado) { if (pag.actual !== 2) irAPagina(2); arrancarEnAM(); } };
