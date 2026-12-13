/* 1.47: página 5, la consola de cartuchos. Arriba la pantalla (160 x 120 pixeles gordos, con las líneas del tubo);
   abajo la consola: el frente negro acanalado con el cartucho puesto, la franja de madera con SELECT y RESET, el
   joystick y el botón rojo. Los juegos son los mismos del iPod (Cartucho.c pasado a WebAssembly). */
'use strict';
const cartuchos = (() => {
	const p = pag.elementos[4];
	const W = 320, H = S.H, PANT = { w: 320, h: 240 };
	const B = { arriba: 1, abajo: 2, izq: 4, der: 8, fuego: 16, select: 32, reset: 64 };
	let at = null, mem = null, activo = false, botonesToque = 0;
	/* 1.83: los cartuchos propios (el emulador, Vcs.c) y lo privado: viven solo en este teléfono, nunca en la página */
	let vcs = false, vcsReset = 0, roms = [], vibEspera = 0;
	const B2 = 128;   /* el segundo botón (el círculo del control) */
	p.style.background = '#0d0c0b';

	/* ---------- la pantalla ---------- */
	const pantalla = document.createElement('canvas'); pantalla.width = 160; pantalla.height = 120;   /* 1.65: de vuelta a los pixeles de siempre (sin redondear) */
	pantalla.className = 'abs pix'; pantalla.style.cssText += `left:0;top:0;width:${PANT.w}px;height:${PANT.h}px;background:#000`;
	p.appendChild(pantalla);
	const pctx = pantalla.getContext('2d');
	let img = pctx.createImageData(160, 120);
	/* 1.93: la portada de verdad (foto), dentro de un cartucho dibujado, encima de la pantalla */
	const FX = 98, FY = 24, FW = 62, FH = 95, FU = 6;
	const foto = document.createElement('canvas'); foto.width = FW * FU; foto.height = FH * FU;
	foto.style.cssText = `position:absolute;left:${PANT.w * FX / 160}px;top:0;width:${PANT.w * FW / 160}px;height:${PANT.h * FH / 120}px;pointer-events:none;display:none;z-index:2`;
	p.appendChild(foto);
	const tubo = lienzo(PANT.w, PANT.h, p, 0, 0);
	tubo.style.pointerEvents = 'none';   /* los toques pasan a la pantalla (para elegir cartucho) */
	(ctx => {   /* las líneas del tubo y la luz de los bordes */
		ctx.fillStyle = 'rgba(0,0,0,.08)';   /* 1.58: más definición: las líneas y la viñeta apenas se notan */
		for (let y = 1; y < PANT.h; y += 2) ctx.fillRect(0, y, PANT.w, 0.6);
		const v = ctx.createRadialGradient(PANT.w / 2, PANT.h / 2, PANT.h * 0.35, PANT.w / 2, PANT.h / 2, PANT.w * 0.75);
		v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.16)');
		ctx.fillStyle = v; ctx.fillRect(0, 0, PANT.w, PANT.h);
		ctx.fillStyle = 'rgba(255,255,255,.04)'; ctx.fillRect(0, 0, PANT.w, PANT.h * 0.45);
	})(tubo.ctx);

	/* 1.58: solo la pantalla sobre negro; se juega con el control. Sin control: tocar la pantalla elige en el menú,
	   mantenerla apretada vuelve al menú y deslizando se cambia de página. */
	const y0 = Math.round(Math.max(6, (H - PANT.h - 200) * 0.3));   /* 1.82: más arriba, abajo van los controles */
	p.style.background = '#000';
	pantalla.style.top = tubo.style.top = y0 + 'px';
	foto.style.top = (y0 + PANT.h * FY / 120) + 'px';
	const ayuda = div(p, 0, H - 16, W - 70, 12, `color:rgba(255,255,255,.22);font:600 7px ${LETRA};text-align:center;letter-spacing:1px;pointer-events:none`);
	ayuda.textContent = 'TOCÁ: ELEGIR · MANTENÉ: MENÚ · DESLIZÁ: PÁGINAS';
	/* 1.83: MIS ARCHIVOS: cartuchos propios (.a26 / .bin de 2K a 16K) o un paquete .json; quedan guardados en el teléfono */
	const elegirArch = document.createElement('input');
	elegirArch.type = 'file'; elegirArch.multiple = true; elegirArch.style.display = 'none';
	document.body.appendChild(elegirArch);
	const misArch = div(p, W - 74, H - 20, 66, 16, `border-radius:99px;border:1px solid rgba(255,255,255,.2);color:rgba(255,255,255,.5);font:700 7px ${LETRA};letter-spacing:1px;display:flex;align-items:center;justify-content:center`);
	misArch.textContent = 'MIS ARCHIVOS';
	misArch.addEventListener('click', () => { if (!fuePagina()) elegirArch.click(); });
	const aBase64 = b => { let s = ''; for (let i = 0; i < b.length; i += 4096) s += String.fromCharCode.apply(null, b.subarray(i, i + 4096)); return btoa(s); };
	const deBase64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
	/* 1.91: lo privado va en IndexedDB (entran cientos de cartuchos; localStorage se llenaba). Lo de antes se pasa solo. */
	const bdPriv = () => new Promise((ok, mal) => { const r = indexedDB.open('rbo-privado', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
	const leerPrivado = async () => {
		try { const db = await bdPriv(); const v = await new Promise(ok => { const q = db.transaction('k').objectStore('k').get('privado'); q.onsuccess = () => ok(q.result); q.onerror = () => ok(undefined); }); if (v) return v; } catch (_) {}
		return guardado.leer('privado', {});
	};
	const ponerPrivado = async v => { const db = await bdPriv(); await new Promise((ok, mal) => { const tr = db.transaction('k', 'readwrite'); tr.objectStore('k').put(v, 'privado'); tr.oncomplete = ok; tr.onerror = () => mal(tr.error); }); guardado.sacar('privado'); };
	elegirArch.addEventListener('change', async () => {
		const pr = await leerPrivado(); pr.c = pr.c || {};
		let algo = 0;
		for (const f of elegirArch.files) {
			const n = f.name, bajo = n.toLowerCase();
			try {
				if (bajo.endsWith('.json')) {
					const j = JSON.parse(await f.text());
					if (j.n) pr.n = j.n; if (j.l) pr.l = j.l; Object.assign(pr.c, j.c || {}); pr.p = Object.assign(pr.p || {}, j.p || {}); pr.f = Object.assign(pr.f || {}, j.f || {}); algo++;
				} else if (bajo.endsWith('.txt')) {
					const s = await f.text();
					if (/^[\s.X]+$/.test(s)) pr.l = s; else pr.n = s;
					algo++;
				} else {
					const b = new Uint8Array(await f.arrayBuffer());
					if ([2048, 4096, 8192, 16384].includes(b.length)) { pr.c[n] = aBase64(b); algo++; }
				}
			} catch (_) {}
		}
		elegirArch.value = '';
		if (algo) { try { await ponerPrivado(pr); } catch (_) { guardado.poner('privado', pr); } location.reload(); }
	});
	const cuantos = () => (at && at.atCuantos ? at.atCuantos() : 4);
	function pintarCartucho() {}
	let botonesJoy = 0, pendientes = 0;   /* lo apretado aunque se suelte antes del cuadro siguiente */
	/* 1.82: controles táctiles, para jugar sin control: la palanca a la izquierda, el botón rojo a la derecha y
	   SELECT / RESET en el medio. Parado van debajo de la pantalla; acostado, transparentes encima del juego. */
	const dedos = new Map(), controles = [];
	function leerDedos() { let b = 0; for (const v of dedos.values()) b |= v; botonesToque = b; controles.forEach(c => c.pintar(b)); }
	function tocable(el, calc, alSoltar) {
		el.style.touchAction = 'none'; el.style.pointerEvents = 'auto';
		const mover = e => {
			const r = el.getBoundingClientRect(), f = el.offsetWidth / (r.width || 1);
			dedos.set(e.pointerId, calc((e.clientX - r.left - r.width / 2) * f, (e.clientY - r.top - r.height / 2) * f, el.offsetWidth)); leerDedos();
		};
		el.addEventListener('pointerdown', e => {
			e.stopPropagation(); despertarSonido();
			try { el.setPointerCapture(e.pointerId); } catch (_) {}
			mover(e); pendientes |= dedos.get(e.pointerId);   /* un toque cortito también cuenta */
		});
		el.addEventListener('pointermove', e => { if (dedos.has(e.pointerId)) mover(e); });
		const fin = e => { if (dedos.delete(e.pointerId)) { if (alSoltar) alSoltar(); leerDedos(); } };
		el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin);
	}
	function palanca(padre, css) {
		const base = document.createElement('div'), bola = document.createElement('div');
		base.style.cssText = 'position:absolute;border-radius:50%;background:radial-gradient(circle at 50% 40%,#2c2c2c,#0a0a0a 70%);box-shadow:inset 0 3px 8px rgba(0,0,0,.9),0 0 0 2px #1d1d1d,0 0 0 3px rgba(255,255,255,.06);' + css;
		for (let k = 0; k < 4; k++) {   /* las cuatro flechitas */
			const r = document.createElement('div'), f = document.createElement('div');
			r.style.cssText = `position:absolute;inset:0;transform:rotate(${k * 90}deg);pointer-events:none`;
			f.style.cssText = 'position:absolute;left:50%;top:7%;width:0;height:0;margin-left:-5px;border:5px solid transparent;border-bottom:7px solid rgba(255,255,255,.22);border-top:0';
			r.appendChild(f); base.appendChild(r);
		}
		bola.style.cssText = 'position:absolute;left:30%;top:30%;width:40%;height:40%;border-radius:50%;background:radial-gradient(circle at 38% 32%,#6a6a6a,#262626 55%,#0c0c0c);box-shadow:0 4px 8px rgba(0,0,0,.7);pointer-events:none;transition:transform .05s';
		base.appendChild(bola); padre.appendChild(base);
		const centrar = () => { bola.style.transform = ''; };
		tocable(base, (dx, dy, w) => {
			const d = Math.hypot(dx, dy), m = w * 0.3, k = d > m ? m / d : 1;
			bola.style.transform = `translate(${dx * k}px,${dy * k}px)`;
			if (d < w * 0.1) return 0;
			const s = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) & 7;
			return [B.der, B.der | B.abajo, B.abajo, B.abajo | B.izq, B.izq, B.izq | B.arriba, B.arriba, B.arriba | B.der][s];
		}, centrar);
		return { el: base, pintar() {} };
	}
	function botonRojo(padre, css, bits = B.fuego) {
		const b = document.createElement('div');
		b.style.cssText = 'position:absolute;border-radius:50%;background:radial-gradient(circle at 38% 32%,#ff7a68,#d4190f 45%,#7a0703 85%);box-shadow:0 0 0 4px #161616,0 0 0 5px rgba(255,255,255,.07),0 5px 10px rgba(0,0,0,.6);transition:transform .05s,filter .05s;' + css;
		padre.appendChild(b);
		tocable(b, () => bits);
		return { el: b, pintar(n) { const s = (n & bits) === bits; b.style.transform = s ? 'scale(.93)' : ''; b.style.filter = s ? 'brightness(.8)' : ''; } };
	}
	function pastilla(padre, texto, bit, css) {
		const b = document.createElement('div');
		b.textContent = texto;
		b.style.cssText = `position:absolute;border-radius:999px;background:linear-gradient(#3a3a3a,#1e1e1e);color:rgba(255,255,255,.7);font:700 8px ${LETRA};letter-spacing:1px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 4px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.1);` + css;
		padre.appendChild(b);
		tocable(b, () => bit);
		return { el: b, pintar(n) { b.style.filter = n & bit ? 'brightness(1.6)' : ''; } };
	}
	/* parado: debajo de la pantalla */
	const zt = y0 + PANT.h + 8, cy = Math.round((zt + H - 22) / 2), ZP = { x: 80, r: 56 }, ZF = { x: 258, y: cy - 14, r: 34 }, Z2 = { x: 204, y: cy + 30, r: 16 };
	controles.push(
		palanca(p, `left:${ZP.x - ZP.r}px;top:${cy - ZP.r}px;width:${ZP.r * 2}px;height:${ZP.r * 2}px`),
		botonRojo(p, `left:${ZF.x - ZF.r}px;top:${ZF.y - ZF.r}px;width:${ZF.r * 2}px;height:${ZF.r * 2}px`),
		botonRojo(p, `left:${Z2.x - Z2.r}px;top:${Z2.y - Z2.r}px;width:${Z2.r * 2}px;height:${Z2.r * 2}px`, B.fuego | B2),   /* 1.83: el segundo botón (salto largo) */
		pastilla(p, 'SELECT', B.select, `left:138px;top:${cy - 24}px;width:44px;height:18px`),
		pastilla(p, 'RESET', B.reset, `left:138px;top:${cy + 6}px;width:44px;height:18px`));
	pag.reserva.push((pg, x, y) => pg === 4 && (Math.hypot(x - ZP.x, y - cy) < ZP.r + 8 || Math.hypot(x - ZF.x, y - ZF.y) < ZF.r + 8 || Math.hypot(x - Z2.x, y - Z2.y) < Z2.r + 8 || (x > 132 && x < 188 && Math.abs(y - cy + 6) < 26)));
	/* acostado: encima del juego, medio transparentes */
	const encima = document.createElement('div');
	encima.style.cssText = 'position:fixed;inset:0;z-index:62;display:none;pointer-events:none';
	document.body.appendChild(encima);
	controles.push(
		palanca(encima, 'left:5vh;bottom:6vh;width:40vh;height:40vh;opacity:.5'),
		botonRojo(encima, 'right:9vh;bottom:14vh;width:24vh;height:24vh;opacity:.55'),
		botonRojo(encima, 'right:36vh;bottom:5vh;width:12vh;height:12vh;opacity:.55', B.fuego | B2),
		pastilla(encima, 'SELECT', B.select, 'left:4vh;top:4vh;width:18vh;height:7vh;opacity:.5'),
		pastilla(encima, 'RESET', B.reset, 'right:4vh;top:4vh;width:18vh;height:7vh;opacity:.5'));

	/* acostado: la pantalla ocupa todo el teléfono */
	const grande = document.createElement('canvas'); grande.width = 160; grande.height = 120;
	grande.className = 'pix'; grande.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:60;background:#000;display:none;touch-action:none';
	const lineas = document.createElement('div');
	lineas.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:61;display:none;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.08) 0 1px,transparent 1px 3px),radial-gradient(ellipse at center,rgba(0,0,0,0) 55%,rgba(0,0,0,.16))';
	const fotoG = document.createElement('canvas'); fotoG.width = foto.width; fotoG.height = foto.height;
	fotoG.style.cssText = `position:fixed;left:${FX / 1.6}vw;top:${FY / 1.2}vh;width:${FW / 1.6}vw;height:${FH / 1.2}vh;z-index:62;display:none;pointer-events:none`;
	document.body.append(grande, lineas, fotoG);
	const gctx = grande.getContext('2d');
	let acostado = false;
	function revisarAcostado() {
		acostado = activo && innerWidth > innerHeight;
		grande.style.display = lineas.style.display = acostado ? 'block' : 'none';
		encima.style.display = acostado && !(navigator.getGamepads && [...navigator.getGamepads()].some(Boolean)) ? 'block' : 'none';   /* con control, sin botones encima */
		if (acostado && at) gctx.putImageData(img, 0, 0);
	}
	addEventListener('resize', revisarAcostado);
	addEventListener('gamepadconnected', revisarAcostado); addEventListener('gamepaddisconnected', revisarAcostado);

	/* los toques en la pantalla (la chica o la grande): tocar = elegir, mantener 0,7 s = el menú */
	function enganchar(el, aPixel) {
		let reloj = 0, mantuvo = false;
		el.addEventListener('pointerdown', e => {
			despertarSonido(); mantuvo = false; clearTimeout(reloj);
			reloj = setTimeout(() => { if (!gesto.paginando) { mantuvo = true; pendientes |= B.select; } }, 700);
		});
		el.addEventListener('pointerup', e => {
			clearTimeout(reloj);
			if (mantuvo || !at || fuePagina()) return;
			if (vcs) { vcsReset = 8; return; }   /* 1.83: en un cartucho propio, tocar arranca la partida */
			const q = aPixel(e);
			at.atTocar(Math.floor(q.x), Math.floor(q.y));
			pintar();
		});
		el.addEventListener('pointercancel', () => clearTimeout(reloj));
	}
	enganchar(pantalla, e => { const q = enEscenario(e); return { x: q.x / 2, y: (q.y - y0) / 2 }; });
	enganchar(grande, e => ({ x: e.clientX / innerWidth * 160, y: e.clientY / innerHeight * 120 }));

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
		/* 1.83: el sonido del emulador (los dos canales del TIA, hechos por Vcs.c) */
		const sp = ac.createScriptProcessor(1024, 0, 1);
		sp.onaudioprocess = e => {
			const o = e.outputBuffer.getChannelData(0);
			if (!vcs || !at || !activo) { o.fill(0); return; }
			at.vcsAudio(at.wSonido(), o.length, ac.sampleRate);
			const s = new Int16Array(mem.buffer, at.wSonido(), o.length);
			for (let i = 0; i < o.length; i++) o[i] = s[i] / 32768 * 0.7;
		};
		sp.connect(ac.destination);
	}
	function sonido() {
		if (!ac || !at) return;
		const t = ac.currentTime;
		for (let v = 0; v < 2; v++) {
			const tipo = activo && !vcs ? at.atVozTipo(v) : 0, fr = at.atVozFrec(v), vol = at.atVozVol(v) / 15 * 0.12, k = voces[v];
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
			const bm = (m & 31) | (m & 32 ? B.fuego | B2 : 0) | (m & 128 ? B.select : 0) | (m & 64 ? B.reset : 0) | (mando.triangulo && mando.triangulo() ? 256 : 0);
			const j2 = mando.jugador2();
			if (at.atJugador2) at.atJugador2(j2 === null ? 0 : 1, j2 || 0);   /* 1.62: el segundo control */
			const todo = botonesJoy | botonesToque | bm | pendientes;
			pendientes = 0;
			if (vcs) {   /* 1.83: anda un cartucho propio: SELECT (o mantener la pantalla) vuelve al menú, RESET arranca */
				if (t - partidaT > 20000) guardarPartida();   /* 1.95: cada 20 segundos, por si se cierra */
				if (todo & B.select) salirVcs();
				else { let b = todo & (15 | B.fuego | B.reset); if (vcsReset > 0) { vcsReset--; b |= B.reset; } at.vcsCuadro(b); }
			} else {
				at.atPaso(todo);
				const ex = at.atExtra();
				if (ex >= 0) {
					const r = roms[ex];
					if (r) new Uint8Array(mem.buffer, at.wRom(), r.datos.length).set(r.datos);
					if (r && at.vcsCargar(at.wRom(), r.datos.length)) {
						at.vcsVolante(r.nombre.includes('INDY') ? 1 : 0);
						at.vcsCuadro(0);
						vcsCual = ex; partidaT = t;   /* 1.95: si eligió seguir, la partida guardada */
						const e = at.atSeguir() ? guardado.leer('partida:' + r.archivo, null) : null;
						if (e) { try { const b = deBase64(e); new Uint8Array(mem.buffer, at.wRom(), b.length).set(b); at.vcsRecuperar(at.wRom(), b.length); } catch (_) {} }
						vcs = true; vcsReset = 0; tamPantalla(200);
					} else at.atSalirExtra();
				}
				const v = at.atVibrar ? at.atVibrar() : 0;   /* 1.79 en el iPod; 1.83 acá: vibra el teléfono (o el control) */
				if (vibEspera > 0) vibEspera--;
				else if (v) { vibrar(v); vibEspera = 30; }
			}
		}
		if (!n) return;
		pintar();
		sonido();
		const j = at.atJuego() >= 0 ? at.atJuego() : at.atElegido();   /* 1.48: en el menú, el marcado */
		if (j !== antesJuego) {
			antesJuego = j; pintarCartucho(j);
			const r = at.atJuego() < 0 ? roms[j - cuantos()] : null;   /* 1.92: la portada del marcado en la carpeta */
			if (r && r.portada) { new Uint8Array(mem.buffer, at.wRom(), 16384).set(r.portada.subarray(0, 16384)); at.atPonerPortada(at.wRom(), r.portada.length); }
			else at.atPonerPortada(0, 0);
		}
		ponerFoto();
		if (at.atFavVersion() !== favVer) { favVer = at.atFavVersion(); guardado.poner('favoritosAtari', roms.filter((r, k) => at.atFavorito(k)).map(r => r.archivo)); }
		if (t - guardadoT > 2000) { guardadoT = t; guardado.poner('recordsCartuchos', Array.from({ length: cuantos() }, (_, k) => at.atRecord(k))); }
	}
	/* 1.93: el cartucho con la foto */
	let fotoDe = -1, fotoFav = -1, fotoVer = 0, favVer = 0;
	function estrellaFoto(c, x, y, r) {
		c.beginPath();
		for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
		c.closePath();
	}
	function redondo(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
	function armarCartucho(im, fav) {
		const c = foto.getContext('2d'), w = foto.width, h = foto.height;
		c.clearRect(0, 0, w, h);
		c.save(); redondo(c, 3, 3, w - 6, h - 6, 22); c.clip();
		const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#333336'); g.addColorStop(1, '#121214');
		c.fillStyle = g; c.fillRect(0, 0, w, h);
		c.fillStyle = 'rgba(255,255,255,.10)'; c.fillRect(0, 0, w, 14);
		for (let y = h - 92; y < h - 16; y += 13) { c.fillStyle = '#050505'; c.fillRect(26, y, w - 52, 6); c.fillStyle = '#525252'; c.fillRect(26, y + 6, w - 52, 2); }
		c.restore();
		redondo(c, 3, 3, w - 6, h - 6, 22); c.lineWidth = 3; c.strokeStyle = '#5c5c5c'; c.stroke();
		const ex = 22, ey = 26, ew = w - 44, eh = h - 26 - 108;
		redondo(c, ex, ey, ew, eh, 8); c.fillStyle = '#c7c7cc'; c.fill();
		const fx = ex + 7, fy = ey + 7, fw = ew - 14, fh = eh - 14, e = Math.max(fw / im.width, fh / im.height);
		c.save(); redondo(c, fx, fy, fw, fh, 4); c.clip();
		c.imageSmoothingQuality = 'high';
		c.drawImage(im, fx + fw / 2 - im.width * e / 2, fy + fh / 2 - im.height * e / 2, im.width * e, im.height * e);
		c.restore();
		if (fav) { estrellaFoto(c, w - 44, 44, 36); c.lineWidth = 10; c.strokeStyle = 'rgba(0,0,0,.8)'; c.stroke(); c.fillStyle = '#ffd61a'; c.fill(); }
		fotoG.getContext('2d').clearRect(0, 0, w, h); fotoG.getContext('2d').drawImage(foto, 0, 0);
	}
	function ponerFoto() {
		let ver = !vcs && at.atPortadaVisible() !== 0;
		const k = ver ? at.atElegido() - cuantos() : -1, r = roms[k], fav = k >= 0 ? at.atFavorito(k) : 0;
		if (!r || !r.foto) ver = false;
		if (ver && (k !== fotoDe || fav !== fotoFav)) {
			fotoDe = k; fotoFav = fav;
			const yo = ++fotoVer;
			ver = !!r.imagen;
			if (r.imagen) armarCartucho(r.imagen, fav);
			else { const im = new Image(); im.onload = () => { r.imagen = im; if (yo === fotoVer) { armarCartucho(im, fav); foto.style.display = 'block'; fotoG.style.display = acostado ? 'block' : 'none'; } }; im.src = 'data:image/jpeg;base64,' + r.foto; }
		}
		if (ver && k === fotoDe && !r.imagen) ver = false;
		foto.style.display = ver ? 'block' : 'none';
		fotoG.style.display = ver && acostado ? 'block' : 'none';
	}
	function vibrar(v) {
		const ms = v === 1 ? 15 : 40;
		const g = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null;
		if (g && g.vibrationActuator) g.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: v === 1 ? 0.3 : 0.6, weakMagnitude: 0.5 }).catch(() => {});
		else if (navigator.vibrate) navigator.vibrate(ms);
	}
	let altoAhora = 120;
	function tamPantalla(h) {   /* el emulador dibuja 160 x 200; los juegos propios 160 x 120 */
		if (h === altoAhora) return;
		altoAhora = h; pantalla.height = grande.height = h; img = pctx.createImageData(160, h);
	}
	/* 1.95: la partida del que anda (todo el estado de la consola), para seguirla después */
	let vcsCual = -1, partidaT = 0;
	function guardarPartida() {
		if (!vcs || !at || vcsCual < 0 || !roms[vcsCual]) return;
		partidaT = performance.now();
		const n = at.vcsGuardar(at.wRom(), 4096);
		if (!n) return;
		guardado.poner('partida:' + roms[vcsCual].archivo, aBase64(new Uint8Array(mem.buffer, at.wRom(), n).slice()));
		at.atPonerGuardada(vcsCual, 1);
	}
	function salirVcs() { guardarPartida(); vcs = false; at.vcsCallar(); at.atSalirExtra(); tamPantalla(120); }
	function pintar() {
		if (vcs) {
			const src = new Uint8Array(mem.buffer, at.vcsPixeles(), 160 * 200), pal = new Uint8Array(mem.buffer, at.vcsPaleta(), 128 * 3), d = img.data;
			for (let i = 0, j = 0; i < src.length; i++, j += 4) { const c = src[i] * 3; d[j] = pal[c]; d[j + 1] = pal[c + 1]; d[j + 2] = pal[c + 2]; d[j + 3] = 255; }
			pctx.putImageData(img, 0, 0);
			if (acostado) gctx.putImageData(img, 0, 0);
			return;
		}
		const src = new Uint8Array(mem.buffer, at.atPixelesChicos(), 160 * 120), pal = new Uint8Array(mem.buffer, at.atPaleta(), 256 * 3), d = img.data;
		for (let i = 0, j = 0; i < src.length; i++, j += 4) { const c = src[i] * 3; d[j] = pal[c]; d[j + 1] = pal[c + 1]; d[j + 2] = pal[c + 2]; d[j + 3] = 255; }
		pctx.putImageData(img, 0, 0);
		if (acostado) gctx.putImageData(img, 0, 0);
	}
	function ponerActivo(si) {
		if (si === activo || !at) return;
		activo = si;
		if (si) { ultimo = 0; sobra = 0; requestAnimationFrame(cuadro); }
		else { guardarPartida(); dedos.clear(); botonesJoy = 0; leerDedos(); sonido(); }
		revisarAcostado();
	}
	pag.alCambiar.push(pg => ponerActivo(pg === 4 && !document.hidden));
	document.addEventListener('visibilitychange', () => ponerActivo(pag.actual === 4 && !document.hidden));
	return {
		empezar() {
			fetch('wasm/cartucho.wasm').then(r => r.arrayBuffer()).then(b => WebAssembly.instantiate(b)).then(async ({ instance }) => {
				at = instance.exports; mem = at.memory;
				at.atIniciar((Math.random() * 4294967295) >>> 0 || 1);
				const pr = await leerPrivado();
				const texto = s => { const b = new TextEncoder().encode(String(s).slice(0, 2000)), q = new Uint8Array(mem.buffer, at.wTexto(), 2048); q.set(b); q[b.length] = 0; return at.wTexto(); };
				if (pr.n && at.atPonerLatte) at.atPonerLatte(texto(pr.n));
				guardado.leer('recordsCartuchos', []).forEach((v, k) => at.atPonerRecord(k, v | 0));
				Object.keys(pr.c || {}).sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' })).forEach(n => {
					if (roms.length >= 400) return;   /* 1.91: hasta 400 juegos de Atari */
					let t = n.replace(/\.[^.]*$/, '').toUpperCase(); const par = t.indexOf('('); if (par >= 0) t = t.slice(0, par);
					let nombre = ''; for (const c of t) if (nombre.length < 12 && (/[A-Z0-9]/.test(c) || (c === ' ' && nombre))) nombre += c;
					nombre = nombre.trimEnd();
					if (!nombre) return;
					try { const base = n.replace(/\.[^.]*$/, ''), tapa = (pr.p || {})[base + '.por']; roms.push({ nombre, archivo: n, datos: deBase64(pr.c[n]), portada: tapa ? deBase64(tapa) : null, foto: (pr.f || {})[base + '.jpg'] || null }); at.atPonerExtra(texto(nombre)); } catch (_) {}   /* 1.92: con su portada; 1.93: y su foto */
				});
				const fv = guardado.leer('favoritosAtari', []);   /* 1.93: las estrellitas */
				roms.forEach((r, k) => { if (fv.includes(r.archivo)) at.atPonerFavorito(k, 1); if (guardado.leer('partida:' + r.archivo, null)) at.atPonerGuardada(k, 1); });
				favVer = at.atFavVersion();
				if (pr.l) at.atPonerLogo(texto(pr.l));
				at.atPaso(0);
				ponerActivo(pag.actual === 4 && !document.hidden);
				pintar();   /* que se vea el menú aunque todavía no esté en la página */
			}).catch(() => {});
		},
	};
})();
