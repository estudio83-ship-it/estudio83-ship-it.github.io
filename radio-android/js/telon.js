/* 2.68: el oscurecido de la app del iPhone (1.90): desenchufado, después de 3 minutos sin tocar la pantalla ni el
   control, un telón negro baja de a poco durante 3 minutos (continuo, sin escalones). Recién cuando ya está negro,
   en la app instalada, la luz de la pantalla va al mínimo. Tocar la pantalla lo devuelve todo; si ya se notaba
   (desde el 40 %), ese primer toque solo despierta. Enchufado no se oscurece. */
'use strict';
const telon = (() => {
	const ESPERA = 3 * 60000, OSCURECER = 3 * 60000, YA_SE_NOTA = 0.4;
	const nativo = window.RadioBO || null;
	const t = div(app, 0, 0, 320, S.H, 'background:#000;opacity:0;z-index:90;pointer-events:none');
	let desde = 0, espera = 0, fin = 0, oscuro = false, brilloAntes = -1, bateria = null;
	function enchufado() {
		if (nativo && nativo.enchufado) { try { return !!nativo.enchufado(); } catch (e) {} }
		return bateria ? bateria.charging : false;
	}
	function cuanto() { return desde ? Math.min(1, (Date.now() - desde) / OSCURECER) : 0; }
	function armar() {
		clearTimeout(espera);
		if (enchufado()) return;
		espera = setTimeout(empezar, ESPERA);
	}
	function empezar() {
		if (document.hidden || enchufado()) return;
		desde = Date.now();
		t.style.transition = 'none'; t.style.opacity = 0;
		t.getBoundingClientRect();
		t.style.transition = `opacity ${OSCURECER / 1000}s linear`; t.style.opacity = 1;
		t.style.pointerEvents = 'auto';
		fin = setTimeout(terminar, OSCURECER + 500);
	}
	function terminar() {   /* ya está negra: la luz al mínimo (no se ve) */
		if (!desde) return;
		oscuro = true;
		if (nativo && nativo.brillo) { try { brilloAntes = +nativo.brillo(); nativo.ponerBrillo(0.01); } catch (e) {} }
	}
	function devolver() {
		clearTimeout(espera); clearTimeout(fin);
		if (oscuro && brilloAntes >= 0 && nativo) { try { nativo.ponerBrillo(brilloAntes); } catch (e) {} }
		oscuro = false; brilloAntes = -1; desde = 0;
		t.style.transition = 'none'; t.style.opacity = 0; t.style.pointerEvents = 'none';
	}
	/* cualquier toque: despierta; si ya se notaba lo oscuro, ese toque no hace nada más (se lo traga entero) */
	let tragar = false, soltarTrago = 0;
	addEventListener('pointerdown', e => {
		const seNotaba = cuanto() >= YA_SE_NOTA;
		devolver(); armar();
		if (seNotaba) { tragar = true; clearTimeout(soltarTrago); e.stopPropagation(); e.preventDefault(); }
	}, true);
	for (const tipo of ['pointermove', 'pointerup', 'pointercancel', 'click']) addEventListener(tipo, e => {
		if (!tragar) return;
		e.stopPropagation(); e.preventDefault();
		if (tipo !== 'pointermove') { clearTimeout(soltarTrago); soltarTrago = setTimeout(() => { tragar = false; }, 350); }
	}, true);
	document.addEventListener('visibilitychange', () => { devolver(); if (!document.hidden) armar(); });
	if (navigator.getBattery) navigator.getBattery().then(b => { bateria = b; b.addEventListener('chargingchange', () => { if (enchufado()) devolver(); else armar(); }); }).catch(() => {});
	setInterval(() => { if (desde && enchufado()) devolver(); }, 5000);
	armar();
	return { despertar() { devolver(); armar(); } };
})();
