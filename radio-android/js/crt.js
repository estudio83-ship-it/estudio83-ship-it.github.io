/* 2.68 Android: el televisor de tubo del iPhone (Crt.m, 2.49) y los testigos de los controles.
   Arranca sin señal: en la Atari, estática con su soplido; en la Super, las barras de colores. Con el primer toque o
   botón sintoniza: la estática titila y se va, la imagen tiembla un poco de costado y aparece lo que había. Encima de
   todo, el efecto de tele analógica: las líneas del barrido, la viñeta, un brillo y una franja suave que va bajando. */
'use strict';
function Crt(pantalla, ancho, alto, barras) {
	const capa = (z, css) => { const d = document.createElement('div'); d.style.cssText = `position:absolute;left:0;top:0;width:${ancho}px;height:${alto}px;pointer-events:none;z-index:${z};${css}`; pantalla.appendChild(d); return d; };
	const px = 1 / (window.devicePixelRatio || 2);
	/* el barrido, la viñeta y el brillo */
	capa(20, `background:repeating-linear-gradient(rgba(0,0,0,.24) 0px, rgba(0,0,0,.24) ${px}px, transparent ${px}px, transparent ${3 * px}px)`);
	capa(20, `background:radial-gradient(ellipse ${ancho * 0.74}px ${alto * 0.74}px at 50% 50%, transparent ${(0.3 / 0.74) * 100}%, rgba(0,0,0,.5) 100%)`);
	capa(20, `background:radial-gradient(circle ${ancho * 0.45}px at 40% 35%, rgba(255,255,255,.07), transparent)`);
	/* la franja que baja despacio */
	const fh = Math.round(alto * 0.4);
	const franja = capa(21, `height:${fh}px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.09),rgba(0,0,0,0))`);
	franja.animate([{ transform: `translateY(${-fh}px)` }, { transform: `translateY(${alto}px)` }], { duration: 7500, iterations: Infinity });
	const negro = capa(14, 'background:#000;opacity:0');
	const ruido = document.createElement('canvas');
	ruido.width = Math.ceil(ancho); ruido.height = Math.ceil(alto);
	ruido.style.cssText = `position:absolute;left:0;top:0;width:${ancho}px;height:${alto}px;z-index:15;opacity:0;pointer-events:none;image-rendering:pixelated`;
	pantalla.appendChild(ruido);
	let rayas = null;
	if (barras) {
		rayas = document.createElement('canvas');
		rayas.width = Math.ceil(ancho * 2); rayas.height = Math.ceil(alto * 2);
		rayas.style.cssText = `position:absolute;left:0;top:0;width:${ancho}px;height:${alto}px;z-index:16;opacity:0;pointer-events:none`;
		const c = rayas.getContext('2d'); c.scale(2, 2);
		const arriba = [[192, 192, 192], [192, 192, 0], [0, 192, 192], [0, 192, 0], [192, 0, 192], [192, 0, 0], [0, 0, 192]];
		const medio = [[0, 0, 192], [19, 19, 19], [192, 0, 192], [19, 19, 19], [0, 192, 192], [19, 19, 19], [192, 192, 192]];
		const W = ancho, H = alto, bw = W / 7, h1 = Math.round(H * 0.67), h2 = Math.round(H * 0.075);
		const col = a => `rgb(${a[0]},${a[1]},${a[2]})`;
		for (let i = 0; i < 7; i++) {
			c.fillStyle = col(arriba[i]); c.fillRect(Math.floor(i * bw), 0, Math.ceil(bw) + 1, h1);
			c.fillStyle = col(medio[i]); c.fillRect(Math.floor(i * bw), h1, Math.ceil(bw) + 1, h2);
		}
		const y = h1 + h2, hb = H - y, cw = W * 5 / 28, abajo = [[0, 33, 76], [235, 235, 235], [50, 0, 106], [19, 19, 19]];
		for (let i = 0; i < 4; i++) { c.fillStyle = col(abajo[i]); c.fillRect(Math.floor(i * cw), y, Math.ceil(cw) + 1, hb); }
		c.fillStyle = col([19, 19, 19]); c.fillRect(4 * cw, y, W - 4 * cw, hb);
		const pl = bw / 3, x0 = 5 * bw;
		c.fillStyle = col([9, 9, 9]); c.fillRect(x0, y, pl, hb);
		c.fillStyle = col([29, 29, 29]); c.fillRect(x0 + 2 * pl, y, pl, hb);
		pantalla.appendChild(rayas);
	}
	const brillo = capa(31, 'background:rgb(225,235,255);opacity:0');
	/* ocho cuadros de estática: puntos grises al azar, cada renglón con su brillo */
	let cuadros = null, nieve = 0, cuadro = 0;
	function hacerCuadros() {
		if (cuadros) return cuadros;
		const w = ruido.width, h = ruido.height, x = ruido.getContext('2d');
		cuadros = [];
		for (let k = 0; k < 8; k++) {
			const im = x.createImageData(w, h), d = im.data;
			for (let yy = 0; yy < h; yy++) {
				let base = 30 + Math.floor(Math.random() * 40); const rango = 150 + Math.floor(Math.random() * 70);
				if (Math.random() < 1 / 40) base += 60;
				for (let xx = 0; xx < w; xx++) { const v = Math.min(255, base + Math.floor(Math.random() * rango)), i = (yy * w + xx) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
			}
			cuadros.push(im);
		}
		return cuadros;
	}
	function nevar(veces) {
		clearInterval(nieve);
		const cs = hacerCuadros(), x = ruido.getContext('2d');
		let n = 0;
		nieve = setInterval(() => { x.putImageData(cs[cuadro++ % 8], 0, 0); if (veces && ++n >= veces * 8) clearInterval(nieve); }, 1000 / 24);
	}
	/* el soplido de la estática (ruido apenas filtrado, que se repite sin corte) */
	let soplido = null, gan = null, actx = null;
	function sonarSoplido(v) {
		try {
			if (!actx) {
				const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
				actx = new C();
				const tasa = 22050, n = tasa * 4, L = 2205, b = actx.createBuffer(1, n, tasa), m = b.getChannelData(0), s = new Float32Array(n + L);
				let a = 0, bb = 0;
				for (let i = 0; i < n + L; i++) { const r = Math.random() * 2 - 1; a = a * 0.55 + r * 0.45; bb = bb * 0.995 + r * 0.005; s[i] = (a * 0.85 + bb * 2.5) * 0.5; }
				for (let i = 0; i < L; i++) { const k = i / L; s[i] = s[i] * Math.sqrt(k) + s[n + i] * Math.sqrt(1 - k); }
				m.set(s.subarray(0, n));
				soplido = b;
			}
			if (actx.state === 'suspended') actx.resume();
			if (!gan) { gan = actx.createGain(); gan.connect(actx.destination); const f = actx.createBufferSource(); f.buffer = soplido; f.loop = true; f.connect(gan); f.start(); gan.fuente = f; }
			gan.gain.value = v;
		} catch (e) {}
	}
	function callar() { if (gan) { try { gan.fuente.stop(); } catch (e) {} gan.disconnect(); gan = null; } }
	const t = { prendida: true, vez: 0 };
	t.apagar = () => {
		t.prendida = false; t.vez++;
		negro.style.opacity = 1;
		if (barras) {
			rayas.style.opacity = 1; ruido.style.opacity = 0;
			rayas.animate([{ transform: 'scale(.02,.008)', offset: 0 }, { transform: 'scale(1,.008)', offset: 0.3 }, { transform: 'scale(1,.015)', offset: 0.42 }, { transform: 'scale(1,1)', offset: 1 }], { duration: 750 });
			brillo.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.42 }, { opacity: 0.3, offset: 0.6 }, { opacity: 0, offset: 1 }], { duration: 1100 });
		} else { ruido.style.opacity = 1; nevar(0); sonarSoplido(0.16 * 0.5); }
	};
	t.prender = () => {
		if (t.prendida) return;
		t.prendida = true;
		const vez = ++t.vez;
		negro.style.opacity = 0; ruido.style.opacity = 0; if (rayas) rayas.style.opacity = 0;
		negro.animate([{ opacity: 1 }, { opacity: 0.6 }, { opacity: 0 }], { duration: 250 });
		if (barras) { rayas.animate([{ opacity: 1, offset: 0 }, { opacity: 0.5, offset: 0.4 }, { opacity: 0, offset: 1 }], { duration: 200 }); nevar(4); }
		const ks = [0, 0.1, 0.22, 0.32, 0.45, 0.55, 0.68, 0.8, 1], vs = [1, 0.85, 0.3, 0.7, 0.18, 0.45, 0.08, 0.2, 0];
		ruido.animate(ks.map((k, i) => ({ opacity: vs[i], offset: k })), { duration: 950 });
		pantalla.animate([0, -3.5, 3, -2.5, 2, -1.2, 0.8, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 700 });
		brillo.animate([{ opacity: 0, offset: 0 }, { opacity: 0.22, offset: 0.15 }, { opacity: 0, offset: 1 }], { duration: 500 });
		if (gan) { gan.gain.value = 0.05; setTimeout(() => { if (vez === t.vez && gan) gan.gain.value = 0.025; }, 350); setTimeout(() => { if (vez === t.vez) callar(); }, 800); }
		setTimeout(() => { if (vez === t.vez) clearInterval(nieve); }, 1200);
	};
	t.callar = callar;
	t.sonar = () => { if (!t.prendida && !barras) sonarSoplido(0.16 * 0.5); };
	return t;
}

/* los testigos de los controles: a la izquierda una luz y el simbolito (control 1), a la derecha el simbolito y una
   luz (control 2). Verde = conectado, gris = no. El simbolito es un archivo privado (testigo-ps.png). */
const testigoPS = new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = '/privado/testigo-ps.png'; });
function Testigos(padre, ancho, alto, claro) {
	const c = lienzo(ancho, alto, padre, 0, 0);
	c.style.zIndex = 12; c.style.pointerEvents = 'none';
	let logo = null, antes = -1;
	testigoPS.then(i => { logo = i; antes = -1; pintar(); });
	function luz(x, cx, cy, si) {
		const r = 3;
		if (si) for (let i = 3; i >= 1; i--) { x.fillStyle = `rgba(0,200,60,${claro ? 0.055 : 0.07})`; const q = r + i * 0.7; x.beginPath(); x.arc(cx, cy, q, 0, 7); x.fill(); }
		x.fillStyle = `rgba(8,8,9,${claro ? 0.43 : 1})`; x.beginPath(); x.arc(cx, cy, r + 0.75, 0, 7); x.fill();
		const g = x.createRadialGradient(cx - 0.4, cy - 0.6, 0, cx, cy, r);
		g.addColorStop(0, si ? 'rgb(70,220,90)' : claro ? 'rgb(120,120,124)' : 'rgb(78,78,82)');
		g.addColorStop(1, si ? 'rgb(0,120,30)' : claro ? 'rgb(72,72,76)' : 'rgb(38,38,41)');
		x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
		x.fillStyle = `rgba(255,255,255,${si ? 0.59 : 0.24})`; x.beginPath(); x.ellipse(cx - 0.3, cy - r + 1.3, 1, 0.6, 0, 0, 7); x.fill();
	}
	function pintar() {
		const b = window.padsConectados ? window.padsConectados() : (navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean).length : 0) && 1;
		if (b === antes) return;
		antes = b;
		const x = c.ctx;
		x.clearRect(0, 0, ancho, alto);
		/* 2.73 (iPhone 2.73): un solo simbolito en el medio con una luz a cada lado (izquierda = control 1) */
		const cy = alto / 2, la = 13, lw = logo ? la * logo.naturalWidth / logo.naturalHeight : 26;
		const x0 = Math.round(ancho / 2 - lw / 2);
		luz(x, x0 - 12, cy, b & 1);
		luz(x, x0 + lw + 12, cy, b >> 1 & 1);
		const tinta = claro ? 'rgb(40,40,46)' : 'rgb(232,232,236)';
		if (!logo) { x.fillStyle = tinta; x.font = `bold 11px ${LETRA}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('PS3', ancho / 2, cy); return; }
		const t = document.createElement('canvas'); t.width = Math.ceil(lw * 3); t.height = la * 3;
		const tx = t.getContext('2d'); tx.drawImage(logo, 0, 0, t.width, t.height); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = tinta; tx.fillRect(0, 0, t.width, t.height);
		x.drawImage(t, x0, cy - la / 2, lw, la);
	}
	pintar();
	return { pintar };
}
