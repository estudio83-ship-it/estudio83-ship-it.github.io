/* 1.44: el reloj negro (esfera negra, números grandes, agujas blancas con el caño finito al centro y el segundero
   naranja que barre) y la vista horizontal de la página 3: el reloj a la izquierda y el mes a la derecha. */
'use strict';
const NARANJA = '#f29d38';
const LETRA = '"Helvetica Neue",Helvetica,Roboto,Arial,sans-serif';

function relojNegro(ctx, cx, cy, R, d, timer) {
	ctx.save();
	ctx.translate(cx, cy);
	ctx.fillStyle = '#000';
	ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
	/* 1.48: el temporizador (una vuelta = 60 minutos, como el minutero): un sector rojo desde las 12, debajo de las
	   rayitas, los números y las agujas */
	if (timer && timer.min > 0) {
		const a = Math.min(60, timer.min) / 60 * 2 * Math.PI;
		ctx.fillStyle = timer.cargando ? 'rgba(255,59,48,.92)' : 'rgba(255,59,48,.78)';
		ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R * 0.93, -Math.PI / 2, -Math.PI / 2 + a); ctx.closePath(); ctx.fill();
	}
	/* las rayitas: 60, más largas y claras en las horas */
	for (let i = 0; i < 60; i++) {
		const hora = i % 5 === 0, a = i * Math.PI / 30, l = hora ? R * 0.075 : R * 0.045;
		ctx.strokeStyle = hora ? '#d6d6da' : '#6c6c70';
		ctx.lineWidth = hora ? R * 0.016 : R * 0.009;
		ctx.lineCap = 'butt';
		ctx.beginPath();
		ctx.moveTo(Math.sin(a) * (R * 0.97 - l), -Math.cos(a) * (R * 0.97 - l));
		ctx.lineTo(Math.sin(a) * R * 0.97, -Math.cos(a) * R * 0.97);
		ctx.stroke();
	}
	/* los números grandes */
	ctx.fillStyle = '#fff';
	ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
	ctx.font = `500 ${Math.round(R * 0.25)}px ${LETRA}`;
	for (let h = 1; h <= 12; h++) {
		const a = h * Math.PI / 6, r = R * 0.71;
		ctx.fillText(String(h), Math.sin(a) * r, -Math.cos(a) * r + R * 0.012);
	}
	const s = d.getSeconds() + d.getMilliseconds() / 1000, m = d.getMinutes() + s / 60, hh = (d.getHours() % 12) + m / 60;
	/* las agujas: un caño finito desde el centro y después la barra redondeada */
	function aguja(ang, largo, ancho) {
		ctx.save();
		ctx.rotate(ang);
		ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = R * 0.03;
		ctx.strokeStyle = '#fff'; ctx.lineCap = 'round';
		ctx.lineWidth = R * 0.022;
		ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -R * 0.12); ctx.stroke();
		ctx.lineWidth = ancho;
		ctx.beginPath(); ctx.moveTo(0, -R * 0.12); ctx.lineTo(0, -largo); ctx.stroke();
		ctx.restore();
	}
	aguja(hh / 12 * 2 * Math.PI, R * 0.52, R * 0.062);
	aguja(m / 60 * 2 * Math.PI, R * 0.86, R * 0.052);
	ctx.fillStyle = '#fff';
	ctx.beginPath(); ctx.arc(0, 0, R * 0.04, 0, 7); ctx.fill();
	/* el segundero naranja, con su colita, y el centro: anillo naranja y punto negro */
	ctx.save();
	ctx.rotate(s / 60 * 2 * Math.PI);
	ctx.strokeStyle = NARANJA; ctx.lineWidth = R * 0.011; ctx.lineCap = 'butt';
	ctx.beginPath(); ctx.moveTo(0, R * 0.18); ctx.lineTo(0, -R * 0.95); ctx.stroke();
	ctx.restore();
	ctx.fillStyle = NARANJA;
	ctx.beginPath(); ctx.arc(0, 0, R * 0.027, 0, 7); ctx.fill();
	ctx.fillStyle = '#000';
	ctx.beginPath(); ctx.arc(0, 0, R * 0.011, 0, 7); ctx.fill();
	ctx.restore();
}

/* el mes, como una hoja: el nombre en rojo, los días de la semana y hoy en un círculo rojo; sábado y domingo en gris */
const MESES_LARGOS = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
function calendarioNegro(ctx, x, y, w, h, d) {
	const col = w / 7, fila = h / 8, rojo = '#ff453a', gris = '#8e8e93';
	ctx.save();
	ctx.textBaseline = 'middle';
	ctx.textAlign = 'left';
	ctx.fillStyle = rojo; ctx.font = `600 ${Math.round(fila * 0.62)}px ${LETRA}`;
	ctx.fillText(MESES_LARGOS[d.getMonth()], x + col * 0.08, y + fila * 0.5);
	ctx.textAlign = 'center';
	ctx.font = `600 ${Math.round(fila * 0.5)}px ${LETRA}`;
	'LMMJVSD'.split('').forEach((l, i) => { ctx.fillStyle = i >= 5 ? gris : '#fff'; ctx.fillText(l, x + col * (i + 0.5), y + fila * 1.5); });
	const a = d.getFullYear(), m = d.getMonth(), hoy = d.getDate();
	const primero = (new Date(a, m, 1).getDay() + 6) % 7, dias = new Date(a, m + 1, 0).getDate();
	ctx.font = `500 ${Math.round(fila * 0.5)}px ${LETRA}`;
	for (let n = 1; n <= dias; n++) {
		const k = primero + n - 1, cx = x + col * (k % 7 + 0.5), cy = y + fila * (2.5 + Math.floor(k / 7));
		if (n === hoy) { ctx.fillStyle = rojo; ctx.beginPath(); ctx.arc(cx, cy, fila * 0.42, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; }
		else ctx.fillStyle = k % 7 >= 5 ? gris : '#fff';
		ctx.fillText(String(n), cx, cy + fila * 0.02);
	}
	ctx.restore();
}

/* 1.47: el clima, con el mismo estilo que el mes: la ciudad arriba, el ícono y la temperatura grande, el cielo, la
   máxima y la mínima, y abajo las próximas horas */
function iconoClima(ctx, codigo, x, y, r, hora, mono) {
	const noche = hora !== undefined && (hora >= 20 || hora < 7);
	const tipo = codigo <= 1 ? 0 : codigo === 2 ? 1 : codigo === 3 ? 2 : codigo <= 48 ? 3 : codigo <= 67 || (codigo >= 80 && codigo <= 82) ? 4 : codigo <= 86 ? 5 : 6;
	const nube = (cx, cy, k, col) => {
		ctx.fillStyle = col; ctx.beginPath();
		ctx.arc(cx - k * 0.45, cy + k * 0.1, k * 0.42, 0, 7); ctx.arc(cx + k * 0.05, cy - k * 0.2, k * 0.55, 0, 7); ctx.arc(cx + k * 0.55, cy + k * 0.12, k * 0.38, 0, 7);
		ctx.rect(cx - k * 0.45, cy + k * 0.1, k, k * 0.4); ctx.fill();
	};
	const sol = (cx, cy, k) => {
		ctx.fillStyle = ctx.strokeStyle = '#ffd60a';   /* 1.59: el sol, siempre amarillo */ ctx.lineWidth = k * 0.13; ctx.lineCap = 'round';
		ctx.beginPath(); ctx.arc(cx, cy, k * 0.45, 0, 7); ctx.fill();
		for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * k * 0.68, cy + Math.sin(a) * k * 0.68); ctx.lineTo(cx + Math.cos(a) * k * 0.88, cy + Math.sin(a) * k * 0.88); ctx.stroke(); }
	};
	/* 1.50: la nube delante del sol o la luna va en otro tono (gris) con un filito negro que la separa */
	const nubeDelante = (cx, cy, k) => {
		ctx.save(); ctx.strokeStyle = '#000'; ctx.lineWidth = k * 0.18; ctx.lineJoin = 'round';
		ctx.beginPath();
		ctx.arc(cx - k * 0.45, cy + k * 0.1, k * 0.42, 0, 7); ctx.moveTo(cx + k * 0.6, cy - k * 0.2); ctx.arc(cx + k * 0.05, cy - k * 0.2, k * 0.55, 0, 7);
		ctx.moveTo(cx + k * 0.93, cy + k * 0.12); ctx.arc(cx + k * 0.55, cy + k * 0.12, k * 0.38, 0, 7); ctx.rect(cx - k * 0.45, cy + k * 0.1, k, k * 0.4);
		ctx.stroke(); ctx.restore();
		nube(cx, cy, k, '#98989e');
	};
	const luna = (cx, cy, k) => {   /* de noche: una luna en cuarto */
		ctx.save();
		ctx.beginPath(); ctx.arc(cx, cy, k * 0.6, 0, 7); ctx.clip();
		ctx.fillStyle = '#f2f2f7'; ctx.beginPath(); ctx.rect(cx - k, cy - k, 2 * k, 2 * k); ctx.arc(cx + k * 0.32, cy - k * 0.22, k * 0.5, 0, 7); ctx.fill('evenodd');
		ctx.restore();
	};
	ctx.save();
	if (tipo === 0) (noche ? luna : sol)(x, y, r);
	else if (tipo === 1 && noche) { luna(x - r * 0.25, y - r * 0.25, r * 0.8); nubeDelante(x + r * 0.1, y + r * 0.2, r * 0.7); }
	else if (tipo === 1) { sol(x - r * 0.25, y - r * 0.25, r * 0.8); nubeDelante(x + r * 0.1, y + r * 0.2, r * 0.7); }
	else if (tipo === 2) nube(x, y, r * 0.85, mono ? '#fff' : '#d1d1d6');
	else if (tipo === 3) { ctx.strokeStyle = mono ? '#fff' : '#d1d1d6'; ctx.lineWidth = r * 0.14; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - r * 0.75, y - r * 0.4 + i * r * 0.4); ctx.lineTo(x + r * 0.75, y - r * 0.4 + i * r * 0.4); ctx.stroke(); } }
	else {
		nube(x, y - r * 0.2, r * 0.8, mono ? '#fff' : '#d1d1d6');
		/* 1.59: las gotas siempre azules y el rayo siempre amarillo; la nieve, blanca */
		const gota = (gx, gy, k) => {
			ctx.fillStyle = '#5abeff'; ctx.beginPath(); ctx.moveTo(gx, gy - k);
			ctx.bezierCurveTo(gx + k * 0.15, gy - k * 0.45, gx + k * 0.6, gy - k * 0.1, gx + k * 0.6, gy + k * 0.25);
			ctx.arc(gx, gy + k * 0.25, k * 0.6, 0, Math.PI);
			ctx.bezierCurveTo(gx - k * 0.6, gy - k * 0.1, gx - k * 0.15, gy - k * 0.45, gx, gy - k); ctx.fill();
		};
		if (tipo === 6) {
			gota(x - r * 0.5, y + r * 0.62, r * 0.17); gota(x + r * 0.45, y + r * 0.7, r * 0.17);
			ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.moveTo(x, y + r * 0.25); ctx.lineTo(x - r * 0.25, y + r * 0.65); ctx.lineTo(x, y + r * 0.6); ctx.lineTo(x - r * 0.1, y + r * 0.95); ctx.lineTo(x + r * 0.25, y + r * 0.5); ctx.lineTo(x, y + r * 0.55); ctx.closePath(); ctx.fill();
		} else if (tipo === 4) for (let i = -1; i <= 1; i++) gota(x + i * r * 0.4, y + r * (i === 0 ? 0.72 : 0.6), r * 0.17);
		else {
			ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.12; ctx.lineCap = 'round';
			for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x + i * r * 0.4, y + r * 0.42); ctx.lineTo(x + i * r * 0.4 - r * 0.12, y + r * 0.75); ctx.stroke(); }
		}
	}
	ctx.restore();
}
function climaNegro(ctx, x, y, w, h, k) {
	const fila = h / 8, gris = '#8e8e93';
	ctx.save();
	ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
	ctx.fillStyle = '#fff'; ctx.font = `600 ${Math.round(fila * 0.62)}px ${LETRA}`;
	ctx.fillText('BUENOS AIRES', x, y + fila * 0.5);
	if (!k) {
		ctx.fillStyle = gris; ctx.font = `500 ${Math.round(fila * 0.5)}px ${LETRA}`;
		ctx.fillText('Buscando el clima...', x, y + fila * 2);
		ctx.restore(); return;
	}
	iconoClima(ctx, k.codigo, x + fila * 0.95, y + fila * 2.35, fila * 0.9, new Date().getHours());
	ctx.fillStyle = '#fff'; ctx.font = `300 ${Math.round(fila * 1.75)}px ${LETRA}`;
	ctx.fillText(k.temp + '\u00b0', x + fila * 2.2, y + fila * 2.45);
	const may = s => s ? s[0].toUpperCase() + s.slice(1) : '';
	ctx.font = `600 ${Math.round(fila * 0.5)}px ${LETRA}`;
	ctx.fillText(may(k.cieloLargo || ''), x, y + fila * 4.1);
	ctx.fillStyle = gris; ctx.font = `500 ${Math.round(fila * 0.5)}px ${LETRA}`;
	ctx.fillText('Máx ' + k.max + '\u00b0  Mín ' + k.min + '\u00b0', x, y + fila * 4.9);
	const hs = (k.horas || []).slice(0, 4), col = w / 4;
	ctx.textAlign = 'center';
	hs.forEach((o, i) => {
		const cx = x + col * (i + 0.5);
		ctx.fillStyle = gris; ctx.font = `600 ${Math.round(fila * 0.42)}px ${LETRA}`;
		ctx.fillText(String(o.h).padStart(2, '0'), cx, y + fila * 6);
		iconoClima(ctx, o.c, cx, y + fila * 6.75, fila * 0.32, o.h);
		ctx.fillStyle = '#fff'; ctx.font = `500 ${Math.round(fila * 0.46)}px ${LETRA}`;
		ctx.fillText(o.t + '\u00b0', cx + fila * 0.05, y + fila * 7.6);
	});
	ctx.restore();
}

/* ---------- 1.47: las tarjetas (como los widgets de escritorio): bordes redondeados, filo gris, fondo negro ---------- */
function tarjeta(ctx, x, y, w, h, fondo) {
	const r = Math.min(22, Math.min(w, h) * 0.16);
	ctx.beginPath();
	if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
	ctx.fillStyle = fondo || '#000'; ctx.fill();   /* 1.48: sin filo: las tarjetas no se delimitan */
}
const esNoche = () => { const h = new Date().getHours(); return h >= 20 || h < 7; };
/* el clima en tarjeta, como el de la foto: a la izquierda el ícono grande y la temperatura de ahora; al lado las
   próximas horas (la hora, el ícono y la temperatura). Todo en blanco sobre negro */
function climaTarjeta(ctx, x, y, w, h, k, horas) {
	tarjeta(ctx, x, y, w, h, '#000');
	ctx.save();
	ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
	if (!k) { ctx.fillStyle = '#8e8e93'; ctx.font = `500 ${Math.round(Math.min(h * 0.09, w * 0.055))}px ${LETRA}`; ctx.fillText('Buscando el clima...', x + w / 2, y + h / 2); ctx.restore(); return; }
	const hs = (k.horas || []).slice(0, horas), n = hs.length;
	if (h > w * 0.6) {   /* alta (media pantalla): lo de ahora arriba y grande; las horas en una fila abajo */
		const U = Math.min(w / 6, h / 7.5), cx0 = x + w / 2;
		iconoClima(ctx, k.codigo, cx0 - U * 1.25, y + h * 0.27, U * 1.05, new Date().getHours(), true);
		ctx.fillStyle = '#fff'; ctx.font = `300 ${Math.round(U * 1.6)}px ${LETRA}`; ctx.textAlign = 'left';
		ctx.fillText(k.temp + '\u00b0', cx0 - U * 0.1, y + h * 0.28);
		ctx.textAlign = 'center'; ctx.fillStyle = '#8e8e93'; ctx.font = `500 ${Math.round(U * 0.42)}px ${LETRA}`;
		const may = t => t ? t[0].toUpperCase() + t.slice(1) : '';
		ctx.fillText(may(k.cieloLargo || '') + '   M\u00e1x ' + k.max + '\u00b0  M\u00edn ' + k.min + '\u00b0', cx0, y + h * 0.48);
		const col = (w - U * 0.6) / Math.max(1, n);
		hs.forEach((o, i) => {
			const cx = x + U * 0.3 + col * (i + 0.5);
			ctx.fillStyle = '#8e8e93'; ctx.font = `500 ${Math.round(U * 0.38)}px ${LETRA}`;
			ctx.fillText(String(o.h).padStart(2, '0') + ' h', cx, y + h * 0.64);
			iconoClima(ctx, o.c, cx, y + h * 0.75, U * 0.4, o.h, true);
			ctx.fillStyle = '#e5e5ea'; ctx.font = `500 ${Math.round(U * 0.45)}px ${LETRA}`;
			ctx.fillText(o.t + '\u00b0', cx + U * 0.04, y + h * 0.87);
		});
		ctx.restore(); return;
	}
	const u = Math.min(h / 4.4, w / (1.6 + n * 1.05)), anchoAhora = u * 1.75, ancho = (w - u * 0.6 - anchoAhora) / Math.max(1, n);
	const cxA = x + u * 0.3 + anchoAhora / 2, cy = y + h / 2;
	iconoClima(ctx, k.codigo, cxA, cy - u * 0.55, u * 0.78, new Date().getHours(), true);
	ctx.fillStyle = '#fff'; ctx.font = `500 ${Math.round(u * 0.72)}px ${LETRA}`;
	ctx.fillText(k.temp + '\u00b0', cxA + u * 0.08, cy + u * 1.05);
	hs.forEach((o, i) => {
		const cx = x + u * 0.3 + anchoAhora + ancho * (i + 0.5);
		ctx.fillStyle = '#8e8e93'; ctx.font = `500 ${Math.round(u * 0.42)}px ${LETRA}`;
		ctx.fillText(String(o.h).padStart(2, '0') + ' h', cx, cy - u * 1.15);
		iconoClima(ctx, o.c, cx, cy - u * 0.15, u * 0.44, o.h, true);
		ctx.fillStyle = '#e5e5ea'; ctx.font = `500 ${Math.round(u * 0.48)}px ${LETRA}`;
		ctx.fillText(o.t + '\u00b0', cx + u * 0.05, cy + u * 0.85);
	});
	ctx.restore();
}

/* la vista horizontal: tapa todo mientras el teléfono está acostado en la página 3. Tres tarjetas (el clima, el reloj
   y el mes): la elegida ocupa media pantalla y las otras dos se apilan en la otra mitad. Tocar una la elige */
const horizontal = (() => {
	const el = document.createElement('canvas');
	el.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;background:#000;z-index:100;display:none;touch-action:none';
	document.body.appendChild(el);
	const ctx = el.getContext('2d');
	let activa = false, w = 0, h = 0, elegida = guardado.leer('tarjetaElegida', 1), cajas = null, salida = null, entrada = null;
	function destinos(W, H) {
		const m = Math.max(8, Math.min(W, H) * 0.035), g = m * 0.8, mitad = (W - 2 * m - g) / 2, hT = H - 2 * m;
		const otras = [0, 1, 2].filter(i => i !== elegida), hA = Math.round((hT - g) * (otras[0] === 0 ? 0.42 : 0.5));
		const d = [];
		d[elegida] = [m, m, mitad, hT];
		d[otras[0]] = [m + mitad + g, m, mitad, hA];
		d[otras[1]] = [m + mitad + g, m + hA + g, mitad, hT - hA - g];
		return d;
	}
	/* 1.48: al volver a vertical, el reloj viaja hasta su lugar de la página y las otras tarjetas se desvanecen */
	function dibujarSalida(W, H) {
		const k = Math.min(1, (performance.now() - salida.t0) / 750), e = k * k * (3 - 2 * k), d = new Date();
		const sx = W / salida.w, sy = H / salida.h, sm = Math.min(sx, sy);
		salida.cajas.forEach(([x, y, ww, hh], i) => {
			if (i === 1) return;
			ctx.globalAlpha = 1 - e;
			const X = x * sx, Y = y * sy, WW = ww * sm, HH = hh * sm;
			if (i === 0) climaTarjeta(ctx, X, Y, WW, HH, window.climaActual ? window.climaActual() : null, 4);
			else { tarjeta(ctx, X, Y, WW, HH); }
		});
		ctx.globalAlpha = 1;
		const c = salida.cajas[1], x0 = (c[0] + c[2] / 2) * sx, y0 = (c[1] + c[3] / 2) * sy, r0 = (Math.min(c[2], c[3]) / 2 - Math.min(c[2], c[3]) * 0.07) * sm;
		const meta = relojes.lugarReloj();
		ctx.globalAlpha = 1 - e;
		tarjeta(ctx, x0 - r0 * 1.08, y0 - r0 * 1.08, r0 * 2.16, r0 * 2.16);
		ctx.globalAlpha = 1;
		relojNegro(ctx, x0 + (meta.x - x0) * e, y0 + (meta.y - y0) * e, r0 + (meta.r - r0) * e, d);
		if (k >= 1) { salida = null; activa = false; el.style.display = 'none'; }
	}
	/* 1.48: al acostar el iPod, lo contrario: el reloj sale de su lugar de la página y viaja a su tarjeta mientras
	   aparecen las otras */
	function dibujarEntrada(W, H) {
		const k = Math.min(1, (performance.now() - entrada.t0) / 750), e = k * k * (3 - 2 * k), d = new Date(), meta = destinos(W, H);
		meta.forEach(([x, y, ww, hh], i) => {
			if (i === 1) return;
			ctx.globalAlpha = e;
			if (i === 0) climaTarjeta(ctx, x, y, ww, hh, window.climaActual ? window.climaActual() : null, 4);
			else { tarjeta(ctx, x, y, ww, hh); const pw = Math.min(ww * 0.86, hh * 1.1), ph = Math.min(hh * 0.8, pw * 1.05); calendarioNegro(ctx, x + (ww - pw) / 2, y + (hh - ph) / 2, pw, ph, d); }
		});
		ctx.globalAlpha = 1;
		const c = meta[1], x1 = c[0] + c[2] / 2, y1 = c[1] + c[3] / 2, r1 = Math.min(c[2], c[3]) / 2 - Math.min(c[2], c[3]) * 0.07;
		const de = entrada.desde;
		relojNegro(ctx, de.x + (x1 - de.x) * e, de.y + (y1 - de.y) * e, de.r + (r1 - de.r) * e, d);
		if (k >= 1) { entrada = null; cajas = meta.map(m => m.slice()); }
	}
	function cuadro() {
		if (!activa) return;
		requestAnimationFrame(cuadro);
		const r = devicePixelRatio || 1, W = innerWidth, H = innerHeight;
		if (W !== w || H !== h) { w = W; h = H; el.width = Math.round(W * r); el.height = Math.round(H * r); cajas = null; }
		ctx.setTransform(r, 0, 0, r, 0, 0);
		ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
		if (salida) { dibujarSalida(W, H); return; }
		if (entrada) { dibujarEntrada(W, H); return; }
		const d = new Date(), clima = window.climaActual ? window.climaActual() : null, meta = destinos(W, H);
		if (!cajas) cajas = meta.map(c => c.slice());
		/* cada tarjeta va hacia su lugar nuevo, suave */
		cajas.forEach((c, i) => { for (let k = 0; k < 4; k++) { c[k] += (meta[i][k] - c[k]) * 0.2; if (Math.abs(c[k] - meta[i][k]) < 0.3) c[k] = meta[i][k]; } });
		cajas.forEach(([x, y, ww, hh], i) => {
			if (i === 0) climaTarjeta(ctx, x, y, ww, hh, clima, 4);
			else if (i === 1) { tarjeta(ctx, x, y, ww, hh); relojNegro(ctx, x + ww / 2, y + hh / 2, Math.min(ww, hh) / 2 - Math.min(ww, hh) * 0.07, d); }
			else { tarjeta(ctx, x, y, ww, hh); const pw = Math.min(ww * 0.86, hh * 1.1), ph = Math.min(hh * 0.8, pw * 1.05); calendarioNegro(ctx, x + (ww - pw) / 2, y + (hh - ph) / 2, pw, ph, d); }
		});
	}
	el.addEventListener('pointerup', e => {
		if (!cajas) return;
		const i = cajas.findIndex(c => e.clientX >= c[0] && e.clientX <= c[0] + c[2] && e.clientY >= c[1] && e.clientY <= c[1] + c[3]);
		if (i >= 0 && i !== elegida) { elegida = i; guardado.poner('tarjetaElegida', i); }
	});
	function revisar() {
		const si = innerWidth > innerHeight && pag.actual === 2;
		if (si && salida) { salida = null; return; }
		if (si === activa) return;
		if (!si && activa && cajas && pag.actual === 2) {   /* volvió a vertical en el reloj: transición */
			salida = { t0: performance.now(), cajas: cajas.map(c => c.slice()), w, h };
			relojes.ponerNegro();
			return;
		}
		activa = si; salida = null;
		el.style.display = si ? 'block' : 'none';
		if (si) { const l = relojes.lugarReloj(); entrada = { t0: performance.now(), desde: l }; requestAnimationFrame(cuadro); }
	}
	addEventListener('resize', revisar);
	pag.alCambiar.push(revisar);
	return { revisar };
})();
