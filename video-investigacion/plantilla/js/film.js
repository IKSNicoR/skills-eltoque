// <TÍTULO> — elTOQUE. Escenas de ESTE video sobre kit.js (ver references/escenas.md y ejemplos/89-marcas/film.js).
// Estructura: <una línea>. Tintes: crema = <qué> · azul = <qué> · amarillo = <qué> · rojo = <qué>.
'use strict';

// tiempos: cada gesto atado a una palabra del off — wt(línea, palabra), lineStart(i), lineEnd(i)
function buildT(){
  T = {
    tit0: .5, tit1: 1.2,                 // el titular se corta al arrancar
    end0: lineEnd(TL.lines.length - 1) + .25,
  };
}

function scene(t, dn){
  wText(txtImg('TITULAR', JOSTB, 132, CREAM, { hatch: true }), 70, 300, 1, K(t, T.tit0, T.tit1, E.in), dn, { tipR: 46 });
  firma('eltoque.com', T.end0, t, dn);
}

function buildEV(){
  const ev = [];
  ev.push({ t: T.tit0, type: 'cut', dur: T.tit1 - T.tit0, v: .8, pan0: -.3, pan1: .3 });
  ev.push({ t: T.end0, type: 'cut', dur: .6, v: .5, pan0: -.6, pan1: 0 });
  return ev;
}
