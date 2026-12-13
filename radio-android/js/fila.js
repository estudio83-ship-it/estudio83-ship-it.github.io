/* 2.68 Android: la fila de cajitas del iPhone (Fila.m, 2.48): solo las portadas, sin nombres; la del medio derecha,
   grande y con toda la luz; las que vienen y las que se van asoman a los costados, giradas y más oscuras. Cada cajita
   tiene espesor (el lomo de arriba y los costados con los colores del borde de su tapa) y abajo el reflejo en el
   piso. Se pasa con el dedo (con inercia) o con el control; tocar la del medio la juega y una del costado la trae.
   Las mismas medidas del iPhone, en "altos de caja", hechas con 3D de CSS. */
'use strict';
function Fila(padre, ancho, alto, prop, esp) {
	const VER = 4, OJO = 3.0, ROT = 1.2, GIRO = 0.36, ATRAS = 0.45, REFLEJO = 0.12;
	const U = Math.floor(Math.min(ancho * 0.80 / prop, alto * 0.90 / (1 + REFLEJO)));
	const marco = document.createElement('div');
	marco.style.cssText = `position:absolute;left:0;top:0;width:${ancho}px;height:${alto}px;overflow:hidden;z-index:10;` +
		`background:linear-gradient(rgb(8,8,8),rgb(26,26,26));perspective:${OJO * U}px;perspective-origin:50% 50%`;
	padre.appendChild(marco);
	const capa = document.createElement('div');
	capa.style.cssText = `position:absolute;left:0;top:0;width:${ancho}px;height:${alto}px;transform-style:preserve-3d;transform:rotateX(-0.10rad)`;
	marco.appendChild(capa);
	const f = { fuente: null, nombre: null, favorito: null, oculta: false };
	let n = 0, pos = 0, meta = 0, dibujada = -999, version = 0;
	let dedo = false, movio = false, x0 = 0, xAntes = 0, tUlt = 0, vel = 0;
	const cajas = new Map(), tapas = new Map();

	/* de la portada: el frente, las tiras del borde (lomo y costados) y el reflejo que se apaga hacia abajo */
	function armarTapa(im) {
		const iw = im.naturalWidth, ih = im.naturalHeight;
		const h = Math.min(ih, Math.round(U * (S.R || 2))), w = Math.round(h * iw / ih);
		const c = document.createElement('canvas'); c.width = w; c.height = h;
		const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, w, h);
		const tira = (sx, sy, sw, sh) => { const t = document.createElement('canvas'); t.width = sw; t.height = sh; t.getContext('2d').drawImage(c, sx, sy, sw, sh, 0, 0, sw, sh); return t.toDataURL(); };
		const rw = Math.round(w / 2), rh = Math.max(1, Math.round(h / 2 * 0.35));
		const r = document.createElement('canvas'); r.width = rw; r.height = rh;
		const rx = r.getContext('2d');
		rx.translate(0, rh); rx.scale(1, -1); rx.drawImage(c, 0, h - h * 0.35, w, h * 0.35, 0, 0, rw, rh);
		rx.setTransform(1, 0, 0, 1, 0, 0);
		rx.globalCompositeOperation = 'destination-in';
		const g = rx.createLinearGradient(0, 0, 0, rh); g.addColorStop(0, 'rgba(0,0,0,.30)'); g.addColorStop(1, 'rgba(0,0,0,0)');
		rx.fillStyle = g; rx.fillRect(0, 0, rw, rh);
		return { frente: c.toDataURL('image/jpeg', 0.92), izq: tira(0, 0, 1, h), der: tira(w - 1, 0, 1, h), arriba: tira(0, 0, w, 1), reflejo: r.toDataURL(), prop: w / h };
	}
	function repuesto(nom) {
		const h = 400, w = Math.round(400 * prop), c = document.createElement('canvas'); c.width = w; c.height = h;
		const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, h);
		g.addColorStop(0, 'rgb(56,56,61)'); g.addColorStop(1, 'rgb(26,26,28)');
		x.fillStyle = g; x.fillRect(0, 0, w, h);
		x.fillStyle = 'rgb(235,235,235)'; x.font = 'bold 40px "Helvetica Neue",Helvetica,Roboto,Arial,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
		const palabras = (nom || '').split(' '), lineas = [];
		let l = '';
		for (const p of palabras) { if (x.measureText(l + ' ' + p).width > w - 40 && l) { lineas.push(l); l = p; } else l = l ? l + ' ' + p : p; }
		if (l) lineas.push(l);
		lineas.slice(0, 3).forEach((t, i, a) => x.fillText(t, w / 2, h / 2 + (i - (a.length - 1) / 2) * 46));
		const im = new Image(); im.src = c.toDataURL(); return im;
	}
	const cara = (el, css) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;backface-visibility:hidden;-webkit-backface-visibility:hidden;background-size:100% 100%;background-color:rgb(41,41,41);' + css; el.appendChild(d); const s = document.createElement('div'); s.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;background:#000;opacity:0'; d.appendChild(s); d.sombra = s; return d; };
	function cajaPara(k) {
		let c = cajas.get(k);
		if (c) return c;
		c = { k, prop, el: document.createElement('div') };
		c.el.style.cssText = 'position:absolute;left:0;top:0;transform-style:preserve-3d';
		c.izq = cara(c.el, ''); c.der = cara(c.el, ''); c.arriba = cara(c.el, '');
		c.reflejo = document.createElement('div'); c.reflejo.style.cssText = 'position:absolute;background-size:100% 100%'; c.el.appendChild(c.reflejo);
		c.frente = cara(c.el, '');
		c.estrella = document.createElement('div'); c.frente.appendChild(c.estrella);
		medir(c);
		capa.appendChild(c.el);
		cajas.set(k, c);
		cargar(c);
		return c;
	}
	function medir(c) {
		const h = U, w = Math.round(U * c.prop), d = Math.round(U * esp);
		c.w = w;
		Object.assign(c.el.style, { width: w + 'px', height: h + 'px', marginLeft: -w / 2 + 'px', marginTop: -h / 2 + 'px' });
		const pon = (el, ew, eh, t) => Object.assign(el.style, { width: ew + 'px', height: eh + 'px', left: (w - ew) / 2 + 'px', top: (h - eh) / 2 + 'px', transform: t });
		pon(c.frente, w, h, `translateZ(${d / 2}px)`);
		pon(c.izq, d, h, `translateX(${-w / 2}px) rotateY(-90deg)`);
		pon(c.der, d, h, `translateX(${w / 2}px) rotateY(90deg)`);
		pon(c.arriba, w, d, `translateY(${-h / 2}px) rotateX(90deg)`);
		const rh = Math.round(h * 0.35);
		Object.assign(c.reflejo.style, { width: w + 'px', height: rh + 'px', left: '0px', top: h + 1 + 'px', transform: `translateZ(${d / 2}px)` });
		const e = Math.round(h * 0.13);
		c.estrella.style.cssText = `position:absolute;width:${e}px;height:${e}px;left:${w - e - Math.round(h * 0.03)}px;top:${Math.round(h * 0.03)}px;display:none;background:url(${ESTRELLA}) center/100% 100%`;
	}
	function cargar(c) {
		const k = c.k, ver = version, clave = f.fuente ? f.fuente(k) : null;
		const poner = t => {
			if (ver !== version || cajas.get(k) !== c) return;
			if (Math.abs(t.prop - c.prop) > 0.01) { c.prop = t.prop; medir(c); }
			c.frente.style.backgroundImage = `url(${t.frente})`; c.izq.style.backgroundImage = `url(${t.izq})`;
			c.der.style.backgroundImage = `url(${t.der})`; c.arriba.style.backgroundImage = `url(${t.arriba})`;
			c.reflejo.style.backgroundImage = `url(${t.reflejo})`;
			dibujada = -999;
		};
		if (clave && tapas.has(clave)) { poner(tapas.get(clave)); return; }
		const im = new Image();
		im.onload = () => { const t = armarTapa(im); tapas.set(clave, t); if (tapas.size > 48) tapas.delete(tapas.keys().next().value); poner(t); };
		im.onerror = () => { const r = repuesto(f.nombre ? f.nombre(k) : ''); r.onload = () => poner(armarTapa(r)); };
		if (clave) im.src = clave; else im.onerror();
	}
	function dibujar() {
		if (!n || f.oculta) return;
		if (Math.abs(pos - dibujada) < 0.0005) return;
		dibujada = pos;
		const sepC = (prop * 0.5 + 0.22) * U, sep = (0.20 + esp * 0.9) * U, atras = ATRAS * U, d = U * esp;
		const piso = Math.round((alto - U * (1 + REFLEJO)) / 2 + U);
		const a = Math.max(0, Math.floor(pos) - VER), b = Math.min(n - 1, Math.ceil(pos) + VER);
		for (const [k, c] of cajas) if (k < a || k > b) { c.el.remove(); cajas.delete(k); }
		for (let k = a; k <= b; k++) {
			const c = cajaPara(k), o = k - pos, ao = Math.abs(o), sg = o < 0 ? -1 : 1;
			let x, z, th;
			if (ao <= 1) { x = o * sepC; z = -ao * atras; th = o * ROT - (1 - ao) * GIRO; }
			else { x = sg * (sepC + (ao - 1) * sep); z = -atras; th = sg * ROT; }
			c.el.style.left = ancho / 2 + 'px'; c.el.style.top = piso - U / 2 + 'px';
			c.el.style.transform = `translate3d(${x}px,0,${z - d / 2}px) rotateY(${-th}rad)`;
			c.el.style.zIndex = 100 - Math.round(ao * 10);
			const luz = ao < 1 ? 1 - 0.5 * ao : Math.max(0.25, 0.5 - 0.06 * (ao - 1));
			c.frente.sombra.style.opacity = 1 - luz;
			c.izq.sombra.style.opacity = c.der.sombra.style.opacity = 1 - Math.max(0.42, 0.85 * luz);
			c.arriba.sombra.style.opacity = 1 - 0.8 * luz;
			c.reflejo.style.opacity = luz;
			c.estrella.style.display = f.favorito && f.favorito(k) ? 'block' : 'none';
		}
	}
	const pasoDedo = () => Math.max(30, (prop * 0.5 + 0.22) * U * 0.8);
	Object.assign(f, {
		marco,
		get elegido() { return n ? Math.max(0, Math.min(n - 1, Math.round(pos))) : 0; },
		get quieta() { return !dedo && Math.abs(meta - pos) < 0.002; },
		ocultar(o) { f.oculta = o; marco.style.display = o ? 'none' : 'block'; if (!o) dibujada = -999; },
		lista(nn, k) { n = nn; version++; for (const c of cajas.values()) c.el.remove(); cajas.clear(); pos = meta = Math.max(0, Math.min(n - 1, k)); dibujada = -999; dibujar(); },
		ir(k) { if (n) meta = Math.max(0, Math.min(n - 1, k)); },
		refrescar() { dibujada = -999; dibujar(); },
		empezarDedo(p) { dedo = true; movio = false; x0 = xAntes = p.x; tUlt = performance.now(); vel = 0; meta = pos; },
		moverDedo(p) {
			if (!dedo || !n) return;
			if (Math.abs(p.x - x0) > 8) movio = true;
			if (!movio) return;
			const t = performance.now(), dx = p.x - xAntes, dt = Math.max(0.004, (t - tUlt) / 1000);
			vel = 0.6 * vel + 0.4 * (-dx / pasoDedo() / dt);
			pos -= dx / pasoDedo();
			if (pos < 0) pos = -0.35 * (1 - Math.exp(pos));
			if (pos > n - 1) pos = n - 1 + 0.35 * (1 - Math.exp(-(pos - n + 1)));
			meta = pos; xAntes = p.x; tUlt = t;
		},
		soltarDedo(p) {   /* { k, jugar } si fue un toque; null si arrastró */
			if (!dedo) return null;
			dedo = false;
			if (movio) {
				if (performance.now() - tUlt > 120) vel = 0;
				meta = Math.max(0, Math.min(n - 1, Math.round(pos + vel * 0.32)));
				return null;
			}
			const dx = p.x - ancho / 2, w = U * prop / 2, el = f.elegido;
			if (Math.abs(dx) <= w) return { k: el, jugar: true };
			const salto = 1 + Math.floor((Math.abs(dx) - w) / Math.max(10, (0.20 + esp * 0.9) * U * 0.55));
			meta = Math.max(0, Math.min(n - 1, el + (dx < 0 ? -salto : salto)));
			return { k: meta, jugar: false };
		},
		paso() {
			const antes = f.elegido;
			if (!dedo) {
				const d = meta - pos;
				if (Math.abs(d) < 0.002) pos = meta;
				else pos += d * 0.16 + (d > 0 ? 0.004 : -0.004) * Math.min(1, Math.abs(d) * 50);
				if ((d > 0 && pos > meta) || (d < 0 && pos < meta)) pos = meta;
			}
			dibujar();
			return f.elegido !== antes;
		},
	});
	return f;
}
/* la estrellita de los favoritos (amarilla, con borde marrón y sombra) */
const ESTRELLA = (() => {
	const r = 64, c = document.createElement('canvas'); c.width = c.height = 2 * r;
	const x = c.getContext('2d');
	x.beginPath();
	for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = (i % 2 ? 0.45 : 0.92) * r; x.lineTo(r + Math.cos(a) * rr, r + 4 + Math.sin(a) * rr); }
	x.closePath();
	x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowOffsetY = 3; x.shadowBlur = 8;
	x.fillStyle = 'rgb(242,200,30)'; x.fill();
	x.shadowColor = 'transparent'; x.lineWidth = 5; x.strokeStyle = 'rgb(115,77,0)'; x.stroke();
	return c.toDataURL();
})();
