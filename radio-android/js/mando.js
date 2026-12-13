/* El control: cualquier gamepad que Android reconozca (USB o Bluetooth; el de PS3/PS4/Xbox sirven).
   1.57-1.60, igual que en el iPod: en toda la app L1/R1 cambian de página y L2/R2 el volumen (con la rayita a la
   izquierda); PS (apretarlo corto) va a la consola y vuelve. En la consola y en los cartuchos el control juega; en las
   páginas de la radio X o START prende/apaga, derecha/abajo la radio siguiente e izquierda/arriba la anterior. */
'use strict';
const mando = (() => {
	const M = { L1: 256, R1: 512, PS: 1024, L2: 2048, R2: 4096, X: 8192, TRI: 16384 };
	let ahora = 0, nombre = '', andando = false, psDesde = 0;
	function leer() {
		const lista = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
		const g = lista[0];
		if (!g) { nombre = ''; return 0; }
		nombre = g.id.replace(/\(.*?\)/g, '').trim() || 'CONTROL';
		const b = i => g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > 0.5);
		let n = 0;
		if (b(12)) n |= B.arriba; if (b(13)) n |= B.abajo; if (b(14)) n |= B.izq; if (b(15)) n |= B.der;
		if (b(0) || b(3)) n |= B.A;        /* X / triángulo (A / Y) */
		if (b(1) || b(2)) n |= B.B;        /* círculo / cuadrado (B / X) */
		if (b(0)) n |= M.X;
		if (b(3)) n |= M.TRI;   /* 1.93: el triángulo, aparte (la estrellita de favoritos) */
		if (b(8)) n |= B.elegir; if (b(9)) n |= B.inicio;
		if (b(4)) n |= M.L1; if (b(5)) n |= M.R1; if (b(6)) n |= M.L2; if (b(7)) n |= M.R2; if (b(16)) n |= M.PS;
		const lx = g.axes[0] || 0, ly = g.axes[1] || 0;
		if (lx < -0.5) n |= B.izq; else if (lx > 0.5) n |= B.der;
		if (ly < -0.5) n |= B.arriba; else if (ly > 0.5) n |= B.abajo;
		return n;
	}

	/* 1.60: la rayita del volumen, finita, a la izquierda */
	const raya = div(app, 320 - 12, 0, 3, 150, 'z-index:30;border-radius:1.5px;background:rgba(128,128,128,.35);opacity:0;transition:opacity .25s;pointer-events:none;overflow:hidden');
	const lleno = div(raya, 0, 0, 3, 150, 'background:rgba(242,242,238,.95)');
	let escondeRaya = 0;
	function mostrarRaya(v) {
		raya.style.top = Math.round(arribaDisco() + 26 + 130.5 - 75) + 'px';
		const h = Math.round(150 * Math.max(0, Math.min(1, v)));
		lleno.style.top = (150 - h) + 'px'; lleno.style.height = h + 'px';
		raya.style.opacity = 1;
		clearTimeout(escondeRaya); escondeRaya = setTimeout(() => { raya.style.opacity = 0; }, 1200);
	}

	/* 2.68: como en el iPhone: PS apretado + L1 o R1 cambia de página (una por vez, cada 0,6 s como mínimo); R2 sube y
	   L2 baja el volumen en cualquier página; en la radio START prende y apaga, arriba cambia la banda, izquierda y
	   derecha las emisoras; en la Atari el control juega */
	let ultimoCambio = 0;
	function apreto(n) {
		if (n & (M.L2 | M.R2)) {
			ponerVolumen(radio.vol + (n & M.R2 ? 1 : -1) / 16);
			mostrarRaya(radio.vol);
		}
		if ((n & (M.L1 | M.R1)) && (ahora & M.PS)) {
			const t = performance.now();
			if (t - ultimoCambio < 600) return;
			ultimoCambio = t;
			irAPagina(paginaEn(lugarDe(pag.actual) + (n & M.L1 ? -1 : 1)));
			return;
		}
		if (pag.actual >= 3) return;   /* en los cartuchos el control juega (lo lee la página en cada cuadro) */
		if (pag.actual === 0) {
			if (n & B.inicio) playPausa();
			if (n & B.arriba) cambiarBanda();
			if (n & B.der) paso(1);
			if (n & B.izq) paso(-1);
			return;
		}
		if (n & (M.X | B.inicio)) playPausa();
		if (n & (B.der | B.abajo)) paso(1);
		else if (n & (B.izq | B.arriba)) paso(-1);
	}
	function vuelta() {
		const n = leer(), nuevos = n & ~ahora, soltados = ahora & ~n;
		ahora = n;
		if (nuevos & M.PS) psDesde = performance.now();
		/* 1.68: PS ya no cambia de página (las páginas van con L1 y R1) */
		if (nuevos && typeof telon !== 'undefined') telon.despertar();   /* un botón del control también es movimiento */
		if (nuevos & ~M.PS) apreto(nuevos & ~M.PS);
		if (nombre) requestAnimationFrame(vuelta); else andando = false;
	}
	const arrancar = () => { if (!andando) { andando = true; requestAnimationFrame(vuelta); } };
	/* 1.99: un cartel arriba al conectar (verde) o desconectar (rojo) cada control: PS1, PS2 */
	function cartelPS(texto, verde) {
		const d = document.createElement('div');
		d.textContent = texto;
		d.style.cssText = 'position:fixed;top:30px;left:50%;transform:translateX(-50%);z-index:99;padding:8px 18px;border-radius:9px;' +
			'font:bold 16px sans-serif;color:#fff;transition:opacity .5s;background:' + (verde ? 'rgba(26,158,46,.94)' : 'rgba(191,20,15,.92)');
		document.body.appendChild(d);
		setTimeout(() => { d.style.opacity = '0'; setTimeout(() => d.remove(), 600); }, 2500);
	}
	addEventListener('gamepadconnected', e => { arrancar(); cartelPS('PS' + (e.gamepad.index + 1) + ' CONECTADO', true); });
	addEventListener('gamepaddisconnected', e => { ahora = 0; cartelPS('PS' + (e.gamepad.index + 1) + ' DESCONECTADO', false); });
	/* 1.62: el segundo control (jugador 2) para los juegos de a dos: direcciones y FUEGO de los cartuchos */
	function segundo() {
		const lista = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
		const g = lista[1];
		if (!g) return null;
		const b = i => g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > 0.5);
		let n = 0;
		if (b(12)) n |= 1; if (b(13)) n |= 2; if (b(14)) n |= 4; if (b(15)) n |= 8;
		if (b(0) || b(1) || b(2) || b(3)) n |= 16;
		const lx = g.axes[0] || 0, ly = g.axes[1] || 0;
		if (lx < -0.5) n |= 4; else if (lx > 0.5) n |= 8;
		if (ly < -0.5) n |= 1; else if (ly > 0.5) n |= 2;
		return n;
	}
	return {
		jugador2: segundo,
		botones8: () => (andando ? ahora & 0xFF : 0),
		triangulo: () => (andando && (ahora & M.TRI) ? 1 : 0),
		estado: () => nombre,
		arrancar,
	};
})();
