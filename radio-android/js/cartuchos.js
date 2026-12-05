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
	const pantalla = document.createElement('canvas'); pantalla.width = 160; pantalla.height = 120;   /* 1.65: de vuelta a los pixeles de siempre (sin redondear) */
	pantalla.className = 'abs pix'; pantalla.style.cssText += `left:0;top:0;width:${PANT.w}px;height:${PANT.h}px;background:#000`;
	p.appendChild(pantalla);
	const pctx = pantalla.getContext('2d'), img = pctx.createImageData(160, 120);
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
	const y0 = Math.round((H - PANT.h) * 0.42);
	p.style.background = '#000';
	pantalla.style.top = tubo.style.top = y0 + 'px';
	const ayuda = div(p, 0, y0 + PANT.h + 14, W, 12, `color:rgba(255,255,255,.22);font:600 7px ${LETRA};text-align:center;letter-spacing:1px;pointer-events:none`);
	ayuda.textContent = 'MANTENÉ LA PANTALLA: MENÚ · DESLIZÁ: PÁGINAS';
	const cuantos = () => (at && at.atCuantos ? at.atCuantos() : 4);
	function pintarCartucho() {}
	let botonesJoy = 0, pendientes = 0;   /* lo apretado aunque se suelte antes del cuadro siguiente */
	const dedos = new Map(), leerDedos = () => 0;

	/* acostado: la pantalla ocupa todo el teléfono */
	const grande = document.createElement('canvas'); grande.width = 160; grande.height = 120;
	grande.className = 'pix'; grande.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:60;background:#000;display:none;touch-action:none';
	const lineas = document.createElement('div');
	lineas.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:61;display:none;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.08) 0 1px,transparent 1px 3px),radial-gradient(ellipse at center,rgba(0,0,0,0) 55%,rgba(0,0,0,.16))';
	document.body.append(grande, lineas);
	const gctx = grande.getContext('2d');
	let acostado = false;
	function revisarAcostado() {
		acostado = activo && innerWidth > innerHeight;
		grande.style.display = lineas.style.display = acostado ? 'block' : 'none';
		if (acostado && at) gctx.putImageData(img, 0, 0);
	}
	addEventListener('resize', revisarAcostado);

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
			const j2 = mando.jugador2();
			if (at.atJugador2) at.atJugador2(j2 === null ? 0 : 1, j2 || 0);   /* 1.62: el segundo control */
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
		const src = new Uint8Array(mem.buffer, at.atPixelesChicos(), 160 * 120), pal = new Uint8Array(mem.buffer, at.atPaleta(), 18 * 3), d = img.data;
		for (let i = 0, j = 0; i < src.length; i++, j += 4) { const c = src[i] * 3; d[j] = pal[c]; d[j + 1] = pal[c + 1]; d[j + 2] = pal[c + 2]; d[j + 3] = 255; }
		pctx.putImageData(img, 0, 0);
		if (acostado) gctx.putImageData(img, 0, 0);
	}
	function ponerActivo(si) {
		if (si === activo || !at) return;
		activo = si;
		if (si) { ultimo = 0; sobra = 0; requestAnimationFrame(cuadro); }
		else { dedos.clear(); botonesJoy = 0; leerDedos(); sonido(); }
		revisarAcostado();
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
