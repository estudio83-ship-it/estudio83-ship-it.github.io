/* 2.68 Android: las páginas 6, 7 y 8 del iPhone: la Super, el Game Boy y el Game & Watch. Los motores son los mismos
   (snes9x2005 y Peanut-GB, pasados a WebAssembly con wasm/hacer-emus.sh). Los juegos, las portadas y las fotos de las
   consolas NO viajan con la app ni con la página: la app los lee de la carpeta privada del teléfono
   (Android/data/com.estudio83.radiobo/files/RadioBO, la misma que /var/mobile/Library/RadioBO del iPhone). */
'use strict';
const consolas = (() => {
	const SB = { B: 1, Y: 2, SEL: 4, STA: 8, ARR: 16, ABA: 32, IZQ: 64, DER: 128, A: 256, X: 512, L: 1024, R: 2048 };
	const PRIV = '/privado/';
	const LT = '"Helvetica Neue",Helvetica,Roboto,Arial,sans-serif';
	const cargarImg = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
	const listar = d => fetch('/privado-lista?d=' + encodeURIComponent(d)).then(r => r.ok ? r.json() : []).catch(() => []);
	const leerTexto = p => fetch(PRIV + p.split('/').map(encodeURIComponent).join('/')).then(r => r.ok ? r.text() : '').catch(() => '');
	const ruta = p => PRIV + p.split('/').map(encodeURIComponent).join('/');

	/* las partidas y la memoria de los cartuchos: en la base del teléfono (quedan aunque se actualice la app) */
	const base = new Promise(ok => {
		try {
			const r = indexedDB.open('radiobo-consolas', 1);
			r.onupgradeneeded = () => r.result.createObjectStore('d');
			r.onsuccess = () => ok(r.result); r.onerror = () => ok(null);
		} catch (e) { ok(null); }
	});
	const idb = (modo, f) => base.then(db => db ? new Promise(ok => {
		const t = db.transaction('d', modo), q = f(t.objectStore('d'));
		q.onsuccess = () => ok(q.result); q.onerror = () => ok(null);
	}) : null);
	const guardar = (k, v) => idb('readwrite', s => s.put(v, k));
	const leer = k => idb('readonly', s => s.get(k));
	const claves = () => idb('readonly', s => s.getAllKeys ? s.getAllKeys() : s.count()).then(r => Array.isArray(r) ? r : []);

	/* el sonido: uno para las tres (suena la que se ve) */
	let actx = null, anillo = new Float32Array(2 * 16384), esc = 0, lee = 0, frac = 0, tasa = 32040, vol = null;
	const N = 16384, hay = () => (esc - lee + N) % N;
	function prenderSonido() {
		if (actx) { if (actx.state === 'suspended') actx.resume(); return; }
		const C = window.AudioContext || window.webkitAudioContext;
		if (!C) return;
		actx = new C();
		const proc = actx.createScriptProcessor(2048, 0, 2);
		vol = actx.createGain(); vol.gain.value = 0.9;
		let ul = 0, ur = 0;
		proc.onaudioprocess = e => {
			const L = e.outputBuffer.getChannelData(0), R = e.outputBuffer.getChannelData(1), paso = tasa / actx.sampleRate;
			for (let i = 0; i < L.length; i++) {
				if (hay() < 2) { ul *= 0.995; ur *= 0.995; L[i] = ul; R[i] = ur; continue; }   /* si falta, se apaga suave */
				const a = lee * 2, b = ((lee + 1) % N) * 2;
				ul = L[i] = anillo[a] + (anillo[b] - anillo[a]) * frac;
				ur = R[i] = anillo[a + 1] + (anillo[b + 1] - anillo[a + 1]) * frac;
				frac += paso;
				while (frac >= 1) { frac -= 1; lee = (lee + 1) % N; }
			}
		};
		proc.connect(vol); vol.connect(actx.destination);
	}
	function meterSonido(e) {
		const n = e.emuMuestras(); if (!n || !actx || actx.state !== 'running') return;
		const s = new Int16Array(e.memory.buffer, e.emuSonido(), n * 2);
		for (let i = 0; i < n; i++) {
			if (hay() >= N - 2) break;
			anillo[esc * 2] = s[i * 2] / 32768; anillo[esc * 2 + 1] = s[i * 2 + 1] / 32768;
			esc = (esc + 1) % N;
		}
	}
	const vaciarSonido = () => { esc = lee = 0; frac = 0; };

	/* 2.25: el sonidito al marcar un favorito: un arpegio que sube, de onda cuadrada, con eco; al sacarlo, dos notas que bajan */
	function sonidoFavorito(marca) {
		prenderSonido(); if (!actx) return;
		const sr = 22050, notas = marca ? [784, 1047, 1319, 1568] : [784, 523], nn = notas.length, dur = marca ? 0.055 : 0.08, eco = 0.12;
		const largo = Math.floor(sr * (nn * dur + 2 * eco + 0.15)), b = actx.createBuffer(1, largo, sr), m = b.getChannelData(0);
		for (let k = 0; k < nn; k++) {
			const ini = Math.floor(k * dur * sr), cuantos = Math.floor((k === nn - 1 ? dur * 3 : dur) * sr);
			for (let i = 0; i < cuantos && ini + i < largo; i++) {
				const t = i / sr, fase = (t * notas[k]) % 1, v = (fase < 0.25 ? 1 : -1) * Math.exp(-t * (k === nn - 1 ? 9 : 14)) * 0.3;
				for (let e = 0; e < 3; e++) { const j = ini + i + Math.floor(e * eco * sr); if (j < largo) m[j] += v * Math.pow(0.38, e); }
			}
		}
		for (let i = 0; i < largo; i++) m[i] = Math.max(-1, Math.min(1, m[i]));
		const f = actx.createBufferSource(); f.buffer = b; f.connect(actx.destination); f.start();
	}

	/* el control: X = B, círculo = A, triángulo = X, cuadrado = Y, L1 = L, R1 = R (con PS apretado cambian de página) */
	function delMando() {
		const g = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean)[0] : null;
		if (!g) return 0;
		const b = i => g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > 0.5);
		if (b(16)) return 0;
		let n = 0;
		if (b(12)) n |= SB.ARR; if (b(13)) n |= SB.ABA; if (b(14)) n |= SB.IZQ; if (b(15)) n |= SB.DER;
		if (b(0)) n |= SB.B; if (b(1)) n |= SB.A; if (b(3)) n |= SB.X; if (b(2)) n |= SB.Y;
		if (b(4)) n |= SB.L; if (b(5)) n |= SB.R; if (b(8)) n |= SB.SEL; if (b(9)) n |= SB.STA;
		const lx = g.axes[0] || 0, ly = g.axes[1] || 0;
		if (lx < -0.5) n |= SB.IZQ; else if (lx > 0.5) n |= SB.DER;
		if (ly < -0.5) n |= SB.ARR; else if (ly > 0.5) n |= SB.ABA;
		return n;
	}

	function consola(cfg) {
		const p = pag.elementos[cfg.pagina];
		p.style.background = '#000';
		const W = 320, H = S.H;
		const st = { motor: null, juegos: [], nombres: [], elegido: 0, primero: 0, jugando: -1, aviso: '', partidas: new Set(),
			favs: new Set(JSON.parse(localStorage.getItem('favs-' + cfg.tipo) || '[]')), activo: false, listo: false };
		let pf = { x: 0, y: 30, w: W, h: Math.round(W * 3 / 4) }, man = null;
		const fondo = div(p, 0, 0, W, H, 'background-size:100% auto;background-repeat:no-repeat');
		const marco = div(p, 0, 0, 0, 0, 'display:none;background-size:100% 100%');
		const caja = div(p, 0, 0, 1, 1, 'background:#000;overflow:hidden');
		const juego = document.createElement('canvas');
		juego.width = 256; juego.height = 224;
		juego.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:none';
		caja.appendChild(juego);
		const jctx = juego.getContext('2d');
		let menu = null, fila = null, crt = null, testigos = null, apagadaDesde = 0, sordo = false, repite = 0, selHecho = false;
		const marcas = {};

		function ponerCaja() {
			Object.assign(caja.style, { left: pf.x + 'px', top: pf.y + 'px', width: pf.w + 'px', height: pf.h + 'px', borderRadius: (pf.radio || 2.5) + 'px' });
			if (menu) menu.remove();
			menu = lienzo(pf.w, pf.h, caja);
			/* 2.48 del iPhone: el menú es la fila de cajitas con las portadas (la lista queda para cuando no hay juegos) */
			if (cfg.tipo !== 'gw') {
				fila = Fila(caja, pf.w, pf.h, cfg.tipo === 'gb' ? 0.9 : 1.37, cfg.tipo === 'gb' ? 0.18 : 0.23);
				fila.fuente = k => st.juegos[k] ? ruta(cfg.carpeta + '/portadas/' + st.juegos[k].replace(/\.[^.]+$/, '') + '.jpg') : null;
				fila.nombre = k => st.nombres[k] || '';
				fila.favorito = k => st.favs.has(st.juegos[k]);
				fila.ocultar(true);
			}
			/* 2.49: la Super con su fondo: la tele de tubo que se prende con las barras de colores */
			if (cfg.tipo === 'super' && !man.dibujado) crt = Crt(caja, pf.w, pf.h, true);
		}
		/* el lugar de cada botón (en puntos de la pantalla de 320) */
		async function armar() {
			const k = W / 640;
			if (cfg.tipo === 'super') {
				let f = await cargarImg(ruta('super-fondo.png')), dy = 0;
				if (f && f.naturalHeight * k > H + 1) { const c = await cargarImg(ruta('super-fondo-corto.png')); if (c) { f = c; dy = -116; } }
				if (f) {
					fondo.style.backgroundImage = `url("${f.src}")`;
					pf = { x: 41 * k, y: 95 * k, w: 569 * k, h: 415 * k };
				}
				const y = v => (v + dy) * k;
				man = { cruz: [137 * k, y(888), 82 * k], bot: [[504 * k, y(940), SB.B], [442 * k, y(890), SB.Y], [566 * k, y(885), SB.A], [504 * k, y(840), SB.X]], rb: 32 * k,
					sel: [275 * k, y(920)], sta: [335 * k, y(920)], pil: [54 * k, 21 * k, -0.62],
					L: [0, y(720), 200 * k, 80 * k], R: [W - 200 * k, y(720), 200 * k, 80 * k], dibujado: !f };
			} else if (cfg.tipo === 'gb') {
				let f = await cargarImg(ruta('gameboy-fondo.png')), corto = false;
				if (f && f.naturalHeight * k > H + 1) { const c = await cargarImg(ruta('gameboy-fondo-corto.png')); if (c) { f = c; corto = true; } }
				if (f) {
					fondo.style.backgroundImage = `url("${f.src}")`;
					pf = corto ? { x: 51 * k, y: 83 * k, w: 538 * k, h: 406 * k } : { x: 131 * k, y: 177 * k, w: 374 * k, h: 337 * k };
				} else pf = { x: 0, y: 30, w: W, h: Math.round(W * 0.86) };
				const d = corto ? 90 : 0, r = 83 * k;
				man = { cruz: [116.5 * k, (776 - d) * k, r], bot: [[438 * k, (792 - d) * k, SB.B], [547 * k, (741 - d) * k, SB.A]], rb: 39 * k,
					sel: corto ? [248 * k, 843 * k] : [218 * k, 933 * k], sta: corto ? [360 * k, 843 * k] : [330 * k, 933 * k], pil: [r * 0.92, r * 0.32, -0.42], dibujado: !f };
			} else {   /* el Game & Watch: la foto de marcos/ (o marcos/derecho/) con la pantallita y sus botones */
				const lista = (await listar('marcos')).filter(n => /\.(jpg|png)$/i.test(n) && !/-original\./i.test(n));
				let foto = null, txt = '';
				for (const n of lista) {
					const b = n.replace(/\.[^.]+$/, '');
					const tv = await leerTexto('marcos/derecho/' + b + '.txt'), iv = tv ? await cargarImg(ruta('marcos/derecho/' + b + '.png')) : null;
					if (iv) { foto = iv; txt = tv; } else { txt = await leerTexto('marcos/' + b + '.txt'); foto = txt ? await cargarImg(ruta('marcos/' + n)) : null; }
					if (foto) { cfg.unico = b; break; }
				}
				const lineas = txt.split(/\r?\n/).map(l => l.trim().split(/\s+/));
				const mw = foto ? foto.naturalWidth : 1500, mh = foto ? foto.naturalHeight : 898;
				let h = Math.round(W * mh / mw), e = W / mw;
				if (h > H - 30) { h = H - 30; e = h / mh; }
				const fy = Math.round(30 + (H - 30 - h) / 2), ox = Math.round((W - mw * e) / 2);
				const bot = {};
				lineas.slice(1).forEach(w => { if (w.length >= 4) bot[w[0].toLowerCase()] = [ox + +w[1] * e, fy + +w[2] * e, +w[3] * e]; });
				const P = n => bot[n] || [-9999, -9999, 0];
				if (foto && lineas[0].length >= 4) {
					const [x, y, w, hh] = lineas[0].map(Number);
					Object.assign(marco.style, { display: 'block', left: ox + 'px', top: fy + 'px', width: mw * e + 'px', height: mh * e + 'px', backgroundImage: `url("${foto.src}")` });
					pf = { x: ox + x * e, y: fy + y * e, w: w * e, h: hh * e, radio: 1 };
				} else pf = { x: 0, y: fy, w: W, h };
				man = { cruz: [P('cruz')[0], P('cruz')[1], P('cruz')[2]], bot: [[P('a')[0], P('a')[1], SB.B], [P('b')[0], P('b')[1], SB.Y]], rb: Math.max(P('a')[2], P('b')[2]),
					sel: P('game'), sta: P('pausa'), rs: Math.max(P('game')[2], P('pausa')[2]), dibujado: !foto };
			}
			ponerCaja();
			testigos = Testigos(p, W, cfg.tipo === 'gb' && !man.dibujado ? 25 : 30, cfg.tipo === 'super' && !man.dibujado);
			armarMarcas();
			await buscarJuegos();
			st.listo = true;
			pintarMenu();
			if (crt && st.activo) crt.apagar();
		}
		/* lo que se oscurece al apretar */
		function armarMarcas() {
			const m = (x, y, w, h, r, ang) => div(p, x, y, w, h, `border-radius:${r}px;background:rgba(0,0,0,.28);opacity:0;pointer-events:none;transition:opacity .05s${ang ? `;transform:rotate(${ang}rad)` : ''}`);
			const [cx, cy, r] = man.cruz, aw = r * 0.62, al = r * 0.95;
			marcas[SB.ARR] = m(cx - aw / 2, cy - al, aw, al - aw / 2, 3);
			marcas[SB.ABA] = m(cx - aw / 2, cy + aw / 2, aw, al - aw / 2, 3);
			marcas[SB.IZQ] = m(cx - al, cy - aw / 2, al - aw / 2, aw, 3);
			marcas[SB.DER] = m(cx + aw / 2, cy - aw / 2, al - aw / 2, aw, 3);
			man.bot.forEach(([x, y, b]) => { marcas[b] = m(x - man.rb, y - man.rb, 2 * man.rb, 2 * man.rb, man.rb); });
			const pil = man.pil || [man.rs * 2, man.rs * 2, 0];
			[[man.sel, SB.SEL], [man.sta, SB.STA]].forEach(([q, b]) => { marcas[b] = m(q[0] - pil[0] / 2, q[1] - pil[1] / 2, pil[0], pil[1], pil[1] / 2, pil[2]); });
			if (man.dibujado) {   /* sin la foto privada (en la página web): los botones dibujados, simples */
				const borde = 'border:1.5px solid rgba(255,255,255,.35)';
				div(p, cx - r, cy - r, 2 * r, 2 * r, `border-radius:50%;${borde};pointer-events:none`);
				man.bot.forEach(([x, y]) => div(p, x - man.rb, y - man.rb, 2 * man.rb, 2 * man.rb, `border-radius:50%;${borde};pointer-events:none`));
				[man.sel, man.sta].forEach(q => div(p, q[0] - pil[0] / 2, q[1] - pil[1] / 2, pil[0], pil[1], `border-radius:${pil[1] / 2}px;${borde};pointer-events:none;transform:rotate(${pil[2]}rad)`));
			}
		}
		const marcar = b => { for (const k in marcas) marcas[k].style.opacity = b & k ? 1 : 0; };

		let todos = null;
		async function buscarJuegos(mismos) {
			if (!mismos || !todos) todos = await listar(cfg.carpeta);
			st.juegos = todos.filter(n => cfg.ext.test(n));
			if (cfg.unico) st.juegos = st.juegos.filter(n => n.replace(/\.[^.]+$/, '') === cfg.unico);
			/* el nombre sin lo que va entre paréntesis o corchetes ni ", The"; en orden por ese nombre, los favoritos primero */
			const limpio = n => n.replace(/\.[^.]+$/, '').replace(/\([^)]*\)?|\[[^\]]*\]?/g, '').replace(/, The/g, '').trim() || n;
			const orden = st.juegos.map(j => [limpio(j), j]);
			orden.sort((a, b) => (st.favs.has(b[1]) - st.favs.has(a[1])) || a[0].localeCompare(b[0], undefined, { numeric: true, sensitivity: 'base' }));
			st.juegos = orden.map(o => o[1]); st.nombres = orden.map(o => o[0]);
			const ks = await claves();
			st.partidas = new Set(ks.filter(k => k.startsWith(cfg.tipo + '/') && k.endsWith('.estado')).map(k => k.slice(cfg.tipo.length + 1, -7)));
			/* las partidas que vinieron del iPhone (carpeta partidas, el mismo motor) también cuentan */
			if (!mismos || !st.delIphone) st.delIphone = new Set((await listar(cfg.carpeta + '/partidas')).filter(n => n.endsWith('.estado')).map(n => n.slice(0, -7)));
			for (const j of st.juegos) if (st.delIphone.has(j.replace(/\.[^.]+$/, ''))) st.partidas.add(j);
			if (!mismos) st.elegido = Math.min(st.juegos.length - 1, Math.max(0, +(localStorage.getItem('elegido-' + cfg.tipo) || 0)));
			filaVieja = true;
		}

		/* el menú: la lista a la izquierda y la portada a la derecha, sobre negro (como en el iPhone) */
		const FA = 24, FI = 17, PIE = 16;
		const tapas = {};
		let filaVieja = true;
		function tapa(j) {
			const b = st.juegos[j].replace(/\.[^.]+$/, '');
			if (!(b in tapas)) { tapas[b] = null; cargarImg(ruta(cfg.carpeta + '/portadas/' + b + '.jpg')).then(i => { tapas[b] = i || false; if (st.elegido === j) pintarMenu(); }); }
			return tapas[b];
		}
		function estrella(c, x, y, r) {
			c.beginPath();
			for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); }
			c.closePath(); c.fillStyle = '#F5C518'; c.fill();
		}
		function pintarMenu() {
			if (!menu || st.jugando >= 0) return;
			if (cfg.tipo === 'gw') {   /* el Game & Watch no tiene lista: si falta la foto o el juego, lo dice */
				const c = menu.ctx; c.clearRect(0, 0, pf.w, pf.h);
				if (st.juegos.length && !st.aviso) return;
				c.fillStyle = '#000'; c.fillRect(0, 0, pf.w, pf.h);
				c.fillStyle = 'rgb(235,235,235)'; c.font = `bold 18px ${LT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
				c.fillText(st.aviso || (cfg.unico ? 'FALTA EL JUEGO' : 'FALTA LA FOTO'), pf.w / 2, pf.h / 2);
				return;
			}
			if (fila && st.juegos.length) {
				if (filaVieja) { filaVieja = false; fila.lista(st.juegos.length, st.elegido); }
				else if (fila.elegido !== st.elegido) fila.ir(st.elegido);
				fila.ocultar(false); menu.style.display = 'none';
				return;
			}
			if (fila) fila.ocultar(true);
			menu.style.display = 'block';
			const c = menu.ctx, w = pf.w, h = pf.h, n = st.juegos.length, vis = Math.max(1, Math.floor((h - FA - PIE) / FI)), L = Math.round(w * 0.55);
			if (st.elegido < st.primero) st.primero = st.elegido;
			if (st.elegido >= st.primero + vis) st.primero = st.elegido - vis + 1;
			c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
			c.textBaseline = 'top';
			c.fillStyle = '#B8B0E0'; c.font = `bold 12px ${LT}`; c.textAlign = 'left'; c.fillText(cfg.titulo, 10, 6);
			if (n) { c.fillStyle = '#8078A8'; c.font = `bold 10px ${LT}`; c.textAlign = 'right'; c.fillText(`${st.elegido + 1}/${n}`, w - 10, 8); }
			c.textAlign = 'left';
			if (!n) {
				c.textAlign = 'center';
				c.fillStyle = '#E8E6F0'; c.font = `bold 16px ${LT}`; c.fillText('NO HAY JUEGOS', w / 2, h / 2 - 20);
				c.fillStyle = '#9088B8'; c.font = `bold 11px ${LT}`; c.fillText('van en RadioBO/' + cfg.carpeta, w / 2, h / 2 + 4);
			}
			for (let j = st.primero; j < n && j < st.primero + vis; j++) {
				const y = FA + (j - st.primero) * FI, el = j === st.elegido;
				if (el) { c.fillStyle = '#DEDAEE'; redondo(c, 4, y, L - 6, FI - 2, 5); c.fill(); }
				if (st.partidas.has(st.juegos[j])) { c.fillStyle = '#3A8EF0'; c.beginPath(); c.arc(L - 8.75, y + 8, 1.75, 0, 7); c.fill(); }
				let tx = 9;
				if (st.favs.has(st.juegos[j])) { estrella(c, 14, y + (FI - 2) / 2, 3.6); tx = 21; }
				c.fillStyle = el ? '#2A2248' : '#E8E6F0'; c.font = `bold 11px ${LT}`;
				c.fillText(cortar(c, st.nombres[j], L - 15 - tx), tx, y + 2.5);
			}
			if (n) {
				const R = { x: L + 6, y: FA, w: w - L - 12, h: vis * FI - 2 }, t = tapa(st.elegido);
				if (t) {
					const e = Math.min(R.w / t.naturalWidth, R.h / t.naturalHeight), tw = t.naturalWidth * e, th = t.naturalHeight * e;
					c.save(); redondo(c, R.x + (R.w - tw) / 2, R.y + (R.h - th) / 2, tw, th, 5); c.clip();
					c.drawImage(t, R.x + (R.w - tw) / 2, R.y + (R.h - th) / 2, tw, th); c.restore();
				} else if (t === false) {
					c.fillStyle = '#E8E6F0'; c.font = `bold 10px ${LT}`; c.textAlign = 'center';
					c.fillText(cortar(c, st.nombres[st.elegido], R.w), R.x + R.w / 2, R.y + R.h / 2 - 6);
				}
			}
			c.textAlign = 'center'; c.font = `bold 9px ${LT}`;
			c.fillStyle = st.aviso ? '#FF7060' : '#9088B8';
			c.fillText(st.aviso || (n ? 'X: JUGAR  ·  SELECT 1 SEG: FAVORITO' : ''), w / 2, h - PIE + 3);
		}
		function redondo(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
		function cortar(c, t, max) { if (c.measureText(t).width <= max) return t; while (t.length > 1 && c.measureText(t + '…').width > max) t = t.slice(0, -1); return t + '…'; }
		function mover(d) { const n = st.juegos.length; if (!n) return; st.elegido = Math.max(0, Math.min(n - 1, st.elegido + d)); st.aviso = ''; localStorage.setItem('elegido-' + cfg.tipo, st.elegido); pintarMenu(); }
		function saltarLetra(d) {
			const n = st.juegos.length; if (!n) return;
			const letra = j => (st.nombres[j][0] || '').toUpperCase();
			let j = st.elegido; const l0 = letra(j);
			if (d > 0) { while (j < n - 1 && letra(j) === l0) j++; }
			else { while (j > 0 && letra(j - 1) === l0) j--; if (j === st.elegido && j > 0) { j--; const l1 = letra(j); while (j > 0 && letra(j - 1) === l1) j--; } }
			mover(j - st.elegido);
		}
		function favorito() {
			const k = st.juegos[st.elegido]; if (!k) return;
			if (st.favs.has(k)) st.favs.delete(k); else st.favs.add(k);
			localStorage.setItem('favs-' + cfg.tipo, JSON.stringify([...st.favs]));
			sonidoFavorito(st.favs.has(k));
			/* el juego sube con los favoritos (o vuelve a su lugar); el cursor queda en el vecino */
			const vecino = st.juegos[st.elegido + 1] || st.juegos[st.elegido - 1] || k;
			buscarJuegos(true).then(() => { st.elegido = Math.max(0, st.juegos.indexOf(vecino)); filaVieja = true; pintarMenu(); });
		}

		/* el motor (uno por página; se arma la primera vez que se juega) */
		async function motor() {
			if (st.motor) return st.motor;
			const r = await fetch(cfg.wasm);
			const { instance } = await WebAssembly.instantiate(await r.arrayBuffer(), {});
			st.motor = instance.exports;
			return st.motor;
		}
		async function jugar(j, desdeCero) {
			const nombre = st.juegos[j]; if (!nombre) return;
			st.aviso = 'CARGANDO…'; pintarMenu();
			try {
				const e = await motor();
				const datos = new Uint8Array(await (await fetch(ruta(cfg.carpeta + '/' + nombre))).arrayBuffer());
				e.libcPonerHora(Date.now() / 1000 - new Date().getTimezoneOffset() * 60);
				const lugar = e.emuLugar(datos.length);
				new Uint8Array(e.memory.buffer).set(datos, lugar);
				if (!e.emuCargar(datos.length)) { st.aviso = 'ESE JUEGO NO ANDA'; pintarMenu(); return; }
				const base = nombre.replace(/\.[^.]+$/, '');
				const delArchivo = ext => fetch(ruta(cfg.carpeta + '/partidas/' + base + '.' + ext)).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null);
				const sram = (await leer(cfg.tipo + '/' + nombre + '.srm')) || await delArchivo('srm'), n = e.emuSramTam();
				if (sram && n && sram.byteLength === n) new Uint8Array(e.memory.buffer, e.emuSram(), n).set(new Uint8Array(sram));
				const est = desdeCero ? null : (await leer(cfg.tipo + '/' + nombre + '.estado')) || await delArchivo('estado');
				if (est && !desdeCero) { new Uint8Array(e.memory.buffer, e.emuLugarEstado(est.byteLength), est.byteLength).set(new Uint8Array(est)); e.emuSeguir(est.byteLength); }
				st.jugando = j; st.aviso = '';
				tasa = e.emuTasa(); vaciarSonido(); prenderSonido();
				juego.style.display = 'block'; menu.style.display = 'none'; if (fila) fila.ocultar(true);
				ultimo = performance.now(); resto = 0;
			} catch (err) { st.aviso = 'ESE JUEGO NO ANDA'; pintarMenu(); }
		}
		async function guardarPartida() {
			const e = st.motor; if (!e || st.jugando < 0) return;
			const nombre = st.juegos[st.jugando], n = e.emuSramTam();
			if (n) guardar(cfg.tipo + '/' + nombre + '.srm', new Uint8Array(e.memory.buffer, e.emuSram(), n).slice().buffer);
			const t = e.emuEstadoTam(), q = t && e.emuEstado();
			if (q) { await guardar(cfg.tipo + '/' + nombre + '.estado', new Uint8Array(e.memory.buffer, q, t).slice().buffer); st.partidas.add(nombre); }
		}
		async function alMenu() {
			if (st.jugando < 0) return;
			await guardarPartida();
			st.jugando = -1; botones = 0; marcar(0);
			if (st.motor) st.motor.emuSacar();
			juego.style.display = 'none';
			vaciarSonido(); pintarMenu();
		}

		/* los dedos: cada uno aprieta lo que tiene abajo (en la cruz, deslizar cambia de dirección) */
		const dedos = new Map();
		let cortos = 0, cortosHasta = 0, parpadeo = 0;
		let botones = 0, previo = 0, selDesde = 0, ultimo = 0, resto = 0, repetir = 0;
		function botonEn(x, y) {
			const [cx, cy, r] = man.cruz, dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
			if (d < r * 1.25) {
				if (d < r * 0.2) return 0;
				const a = Math.atan2(dy, dx), s = Math.round(a / (Math.PI / 4));
				return [SB.DER, SB.DER | SB.ABA, SB.ABA, SB.ABA | SB.IZQ, SB.IZQ, SB.IZQ | SB.ARR, SB.ARR, SB.ARR | SB.DER][((s % 8) + 8) % 8];
			}
			for (const [bx, by, b] of man.bot) if (Math.hypot(x - bx, y - by) < man.rb * 1.3) return b;
			const rs = man.pil ? man.pil[0] * 0.6 : man.rs * 1.4;
			if (Math.hypot(x - man.sel[0], y - man.sel[1]) < rs) return SB.SEL;
			if (Math.hypot(x - man.sta[0], y - man.sta[1]) < rs) return SB.STA;
			const en = q => q && x >= q[0] && x < q[0] + q[2] && y >= q[1] && y < q[1] + q[3];
			if (en(man.L)) return SB.L;
			if (en(man.R)) return SB.R;
			return 0;
		}
		const enPantalla = (x, y) => x >= pf.x && x < pf.x + pf.w && y >= pf.y && y < pf.y + pf.h;
		let toqueMenu = null;
		p.addEventListener('pointerdown', e => {
			if (!st.listo || gesto.paginando) return;
			prenderSonido();
			const q = enEscenario(e);
			if (crt && !crt.prendida) { crt.prender(); sordo = true; e.stopPropagation(); return; }   /* 2.60: el toque solo saca las barras */
			if (st.jugando < 0 && fila && !fila.oculta && enPantalla(q.x, q.y)) {   /* la fila: deslizar pasa, tocar la del medio la juega */
				filaDedo = e.pointerId; fila.empezarDedo({ x: q.x - pf.x, y: q.y - pf.y });
				p.setPointerCapture(e.pointerId); e.stopPropagation();
				return;
			}
			if (st.jugando < 0 && cfg.tipo !== 'gw' && enPantalla(q.x, q.y)) {   /* el menú: tocar elige, tocar el elegido juega, mantener marca favorito */
				const j = st.primero + Math.floor((q.y - pf.y - FA) / FI);
				toqueMenu = { id: e.pointerId, y0: q.y, j, primero: st.primero, movio: false, t: setTimeout(() => { if (toqueMenu && !toqueMenu.movio && j === st.elegido) { favorito(); toqueMenu = null; } }, 700) };
				p.setPointerCapture(e.pointerId);
				return;
			}
			const b = botonEn(q.x, q.y);
			if (!b) return;
			dedos.set(e.pointerId, b);
			cortos |= b; cortosHasta = performance.now() + 90;   /* un toque cortito también llega al juego */
			p.setPointerCapture(e.pointerId);
			e.stopPropagation();
		});
		p.addEventListener('pointermove', e => {
			const q = enEscenario(e);
			if (e.pointerId === filaDedo) { fila.moverDedo({ x: q.x - pf.x, y: q.y - pf.y }); return; }
			if (toqueMenu && e.pointerId === toqueMenu.id) {
				const d = Math.round((toqueMenu.y0 - q.y) / FI);
				if (Math.abs(q.y - toqueMenu.y0) > 8) toqueMenu.movio = true;
				if (toqueMenu.movio) { st.primero = Math.max(0, Math.min(Math.max(0, st.juegos.length - 1), toqueMenu.primero + d)); const vis = Math.max(1, Math.floor((pf.h - FA - PIE) / FI)); st.elegido = Math.min(Math.max(st.elegido, st.primero), st.primero + vis - 1, st.juegos.length - 1); pintarMenu(); }
				return;
			}
			if (!dedos.has(e.pointerId)) return;
			const viejo = dedos.get(e.pointerId), b = botonEn(q.x, q.y);
			const cruz = SB.ARR | SB.ABA | SB.IZQ | SB.DER;
			dedos.set(e.pointerId, (viejo & cruz) ? (b & cruz) || 0 : (b || viejo));
		});
		let filaDedo = null;
		const soltar = e => {
			if (e.pointerId === filaDedo) {
				filaDedo = null;
				const q = enEscenario(e), r = fila.soltarDedo({ x: q.x - pf.x, y: q.y - pf.y });
				if (r && e.type === 'pointerup') { st.elegido = r.k; if (r.jugar) jugar(r.k); }
				return;
			}
			if (toqueMenu && e.pointerId === toqueMenu.id) {
				clearTimeout(toqueMenu.t);
				if (!toqueMenu.movio && e.type === 'pointerup') {
					const j = toqueMenu.j;
					if (j >= 0 && j < st.juegos.length && j >= st.primero) { if (j === st.elegido) jugar(j); else mover(j - st.elegido); }
				}
				toqueMenu = null;
				return;
			}
			dedos.delete(e.pointerId);
		};
		p.addEventListener('pointerup', soltar); p.addEventListener('pointercancel', soltar);

		/* cada cuadro: los botones, el motor y la imagen */
		function cuadro(t) {
			if (!st.activo) return;
			requestAnimationFrame(cuadro);
			if (!st.listo) return;
			let b = delMando();
			for (const v of dedos.values()) b |= v;
			if (cortos) { if (t < cortosHasta) b |= cortos; else cortos = 0; }
			let nuevos = b & ~previo;
			previo = b;
			/* 2.60: las barras de colores duran un segundo y se van solas (o antes, si se toca algo); lo que se apretó
			   para sacarlas no cuenta hasta que se suelta */
			if (crt && !crt.prendida) {
				if (!apagadaDesde) apagadaDesde = t;
				if (nuevos || t - apagadaDesde > 1000) { crt.prender(); if (nuevos) sordo = true; }
				b = nuevos = 0;
			} else apagadaDesde = 0;
			if (sordo) { if (b) b = nuevos = 0; else sordo = false; }
			marcar(b);
			if (++parpadeo % 10 === 0 && testigos) testigos.pintar();
			if (st.jugando < 0) {
				if (cfg.tipo === 'gw') { if (st.juegos.length && !cargandoGW) { cargandoGW = true; jugar(0); } return; }
				if (fila && !fila.oculta && fila.paso()) { st.elegido = fila.elegido; st.aviso = ''; localStorage.setItem('elegido-' + cfg.tipo, st.elegido); }
				/* 2.49: mantener una dirección apretada sigue moviendo */
				const dir = b & (SB.ARR | SB.ABA | SB.IZQ | SB.DER);
				if (nuevos & dir) repite = t + 350;
				else if (dir && t >= repite) { nuevos |= dir; repite = t + 120; }
				const n = st.juegos.length, conFila = fila && !fila.oculta;
				let mueve = 0;
				if (nuevos & (SB.ARR | SB.ABA)) mueve = nuevos & SB.ARR ? -1 : 1;
				else if (conFila && (nuevos & (SB.IZQ | SB.DER))) mueve = nuevos & SB.IZQ ? -1 : 1;   /* 2.48: la fila va de costado */
				if (mueve && n) mover(mueve);
				else if (n && (nuevos & (SB.IZQ | SB.DER))) saltarLetra(nuevos & SB.DER ? 1 : -1);
				/* SELECT apretado 1 segundo pone o saca la estrellita */
				if (!(b & SB.SEL)) { selDesde = 0; selHecho = false; }
				else if (nuevos & SB.SEL) selDesde = t;
				if (n && selDesde && !selHecho && t - selDesde >= 1000) { selHecho = true; favorito(); }
				else if (nuevos & (SB.A | SB.B | SB.Y | SB.STA)) jugar(st.elegido);   /* cruz, círculo o START: sigue donde quedó */
				else if (nuevos & SB.X) jugar(st.elegido, true);                       /* cuadrado: de cero */
				return;
			}
			/* jugando: SELECT del control (o mantener el de la pantalla 1 segundo) vuelve a la lista; en el G&W no hay lista */
			const delControl = delMando() & SB.SEL;
			if (cfg.tipo !== 'gw') {
				if (delControl && (nuevos & SB.SEL)) { alMenu(); return; }
				if (nuevos & SB.SEL) selDesde = t;
				if ((b & SB.SEL) && selDesde && t - selDesde > 1000) { selDesde = 0; alMenu(); return; }
				if (!(b & SB.SEL)) selDesde = 0;
			}
			const e = st.motor;
			e.emuBotones(0, cfg.tipo !== 'gw' && delControl ? b & ~SB.SEL : b);
			/* al ritmo del sonido: si hay poco guardado corre uno más, si sobra salta uno */
			resto += Math.min(100, t - ultimo) * 60 / 1000; ultimo = t;
			let n = Math.floor(resto); resto -= n;
			const guardado = actx && actx.state === 'running' ? hay() / tasa : 0.08;   /* sin sonido, al ritmo de la pantalla */
			if (guardado < 0.04) n++;
			if (guardado > 0.15 && n > 0) n--;
			for (let i = 0; i < Math.min(n, 3); i++) { e.emuCuadro(); meterSonido(e); }
			const w = e.emuAncho(), h = e.emuAlto();
			if (!w || !h) return;
			if (juego.width !== w || juego.height !== h) { juego.width = w; juego.height = h; }
			jctx.putImageData(new ImageData(new Uint8ClampedArray(e.memory.buffer, e.emuImagen(), w * h * 4).slice(), w, h), 0, 0);
		}
		let cargandoGW = false;
		function activo(si) {
			if (si === st.activo) return;
			st.activo = si;
			if (si) { if (!st.empezado) { st.empezado = true; armar(); } if (crt) crt.apagar(); apagadaDesde = 0; ultimo = performance.now(); requestAnimationFrame(cuadro); }
			else { dedos.clear(); marcar(0); guardarPartida(); vaciarSonido(); if (crt) crt.callar(); }
		}
		pag.alCambiar.push(pg => activo(pg === cfg.pagina && !document.hidden));
		document.addEventListener('visibilitychange', () => activo(pag.actual === cfg.pagina && !document.hidden));
		return { activo, estado: st };
	}

	return {
		super: consola({ pagina: 5, tipo: 'super', titulo: 'SUPER NINTENDO', carpeta: 'snes', ext: /\.(sfc|smc)$/i, wasm: 'wasm/super.wasm' }),
		gb: consola({ pagina: 6, tipo: 'gb', titulo: 'GAME BOY', carpeta: 'gb', ext: /\.gbc?$/i, wasm: 'wasm/gb-motor.wasm' }),
		gw: consola({ pagina: 7, tipo: 'gw', titulo: 'GAME & WATCH', carpeta: 'snes', ext: /\.(sfc|smc)$/i, wasm: 'wasm/super.wasm' }),
	};
})();
