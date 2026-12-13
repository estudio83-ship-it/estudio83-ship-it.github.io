/* 2.68: los controles en la app de Android. El WebView no ve los gamepads, así que la app los lee (el de PS3 por USB
   o Bluetooth, hasta dos) y acá se arman como los del navegador: todo lo demás (radio, Atari, Super, Game Boy, G&W)
   los usa igual que siempre. En el navegador no cambia nada. */
'use strict';
(() => {
	const R = window.RadioBO;
	if (!R || !R.mando) return;
	let cache = null, cuando = 0;
	const boton = v => ({ pressed: !!v, touched: !!v, value: v ? 1 : 0 });
	function armar() {
		const c = R.conectados(), pads = [];
		for (let i = 0; i < 2; i++) {
			if (!(c >> i & 1)) continue;
			const m = R.mando(i);
			let ej = [0, 0, 0, 0];
			try { ej = JSON.parse(R.ejes(i)); } catch (e) {}
			pads.push({ id: 'PS' + (i + 1), index: i, connected: true, mapping: 'standard', timestamp: performance.now(),
				buttons: Array.from({ length: 17 }, (_, k) => boton(m >> k & 1)), axes: ej });
		}
		return pads;
	}
	navigator.getGamepads = () => {
		const t = performance.now();
		if (!cache || t - cuando > 8) { cache = armar(); cuando = t; }
		return cache;
	};
	window.padsConectados = () => R.conectados();
	/* avisar cuando se conecta o se desconecta cada uno (los carteles PS1 / PS2 CONECTADO) */
	let antes = 0;
	setInterval(() => {
		const c = R.conectados();
		for (let i = 0; i < 2; i++) if ((c ^ antes) >> i & 1) {
			const e = new Event(c >> i & 1 ? 'gamepadconnected' : 'gamepaddisconnected');
			Object.defineProperty(e, 'gamepad', { value: { index: i, id: 'PS' + (i + 1) } });
			cache = null;
			dispatchEvent(e);
		}
		antes = c;
	}, 500);
})();
