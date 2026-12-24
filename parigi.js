// src/parigi.js
import * as T4 from "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.min.js";

// src/torre.js
import * as T from "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.min.js";
var { sin, cos, PI, max, min, abs, exp } = Math;
var caso = (a = 1, b = 0) => b + Math.random() * (a - b);
var v = (x, y, z) => new T.Vector3(x, y, z);
function profilo(tabella) {
  return (y) => {
    let i = 0;
    while (i < tabella.length - 2 && y > tabella[i + 1][0]) i++;
    const [y0, a] = tabella[i], [y1, b] = tabella[i + 1];
    const pend = (j) => {
      const p = tabella[max(0, j - 1)], q = tabella[min(tabella.length - 1, j + 1)];
      return (q[1] - p[1]) / (q[0] - p[0]);
    };
    const h = y1 - y0, t = min(1, max(0, (y - y0) / h)), t2 = t * t, t3 = t2 * t;
    return a * (2 * t3 - 3 * t2 + 1) + h * pend(i) * (t3 - 2 * t2 + t) + b * (3 * t2 - 2 * t3) + h * pend(i + 1) * (t3 - t2);
  };
}
var bordo = profilo([
  [0, 6.25],
  [2.8, 4.86],
  [5.7, 3.55],
  [8.5, 2.65],
  [11.5, 1.95],
  [15, 1.42],
  [19, 1.02],
  [23, 0.74],
  [27.6, 0.5],
  [30, 0.4]
]);
var zampa = profilo([[0, 2.5], [5.7, 1.62], [11.5, 1.12], [15, 1.02], [18, 1.1]]);
function creaTorre() {
  const travi = [];
  const trave = (a, b, spessore, luce = 1) => travi.push([a, b, spessore, luce]);
  const tratti = [[0.35, 5.1, 7, 2], [6.1, 10.9, 7, 2], [12, 18, 9, 1]];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const spigoli = (y) => {
      const o = bordo(y), i = max(0, o - zampa(y));
      return [v(sx * o, y, sz * o), v(sx * i, y, sz * o), v(sx * i, y, sz * i), v(sx * o, y, sz * i)];
    };
    for (const [da, a, n, colonne] of tratti) for (let k = 0; k < n; k++) {
      const q2 = (j) => da + (a - da) * (1 - (1 - j / n) ** 1.18);
      const y0 = q2(k), y1 = q2(k + 1), giu = spigoli(y0), su2 = spigoli(y1);
      const s = 1 - y0 / 26;
      for (let f = 0; f < 4; f++) {
        const g = (f + 1) % 4, luce = f === 1 || f === 2 ? 1.22 : 0.92;
        trave(giu[f], su2[f], 0.17 * s + 0.015, 1.06);
        trave(su2[f], su2[g], 0.075 * s + 0.01, luce);
        for (let c2 = 0; c2 < colonne; c2++) {
          const m2 = c2 / colonne, n1 = (c2 + 1) / colonne;
          const a0 = giu[f].clone().lerp(giu[g], m2), a1 = giu[f].clone().lerp(giu[g], n1);
          const b0 = su2[f].clone().lerp(su2[g], m2), b1 = su2[f].clone().lerp(su2[g], n1);
          trave(a0, b1, 0.058 * s + 0.01, luce);
          trave(a1, b0, 0.058 * s + 0.01, luce);
          if (c2) trave(a0, b0, 0.05 * s + 0.01, luce);
        }
      }
    }
  }
  for (let k = 0; k < 25; k++) {
    const y0 = 18 + 9.5 * (1 - (1 - k / 25) ** 1.12), y1 = 18 + 9.5 * (1 - (1 - (k + 1) / 25) ** 1.12);
    const o0 = bordo(y0), o1 = bordo(y1);
    for (let f = 0; f < 4; f++) {
      const r = f * PI / 2, p = (x, y, z) => v(x * cos(r) + z * sin(r), y, z * cos(r) - x * sin(r));
      trave(p(-o0, y0, o0), p(-o1, y1, o1), 0.085, 1.1);
      trave(p(-o1, y1, o1), p(o1, y1, o1), 0.04);
      trave(p(0, y0, o0), p(0, y1, o1), 0.05);
      for (const x of [-1, 0]) {
        trave(p(x * o0, y0, o0), p((x + 1) * o1, y1, o1), 0.036);
        trave(p((x + 1) * o0, y0, o0), p(x * o1, y1, o1), 0.036);
      }
    }
  }
  for (let f = 0; f < 4; f++) {
    const r = f * PI / 2, p = (x, y, z) => v(x * cos(r) + z * sin(r), y, z * cos(r) - x * sin(r));
    const arco = (R, t) => {
      const y = 1.12 + R * sin(t);
      return p(R * cos(t), y, bordo(y) + 0.02);
    };
    const n = 34, t0 = 0.1, passo = (PI - 2 * t0) / n;
    for (let i = 0; i < n; i++) {
      const a = t0 + i * passo, b = a + passo;
      trave(arco(3.62, a), arco(3.62, b), 0.1, 1.25);
      trave(arco(3.22, a), arco(3.22, b), 0.1, 1.3);
      trave(arco(3.22, a), arco(3.62, a), 0.045, 1.2);
      trave(arco(i % 2 ? 3.22 : 3.62, a), arco(i % 2 ? 3.62 : 3.22, b), 0.04, 1.2);
    }
    for (let x = -3; x <= 3.01; x += 0.3) {
      const y = 1.12 + Math.sqrt(3.62 ** 2 - x * x);
      if (y < 4.75) trave(p(x, y, bordo(y)), p(x, 4.82, bordo(4.82)), 0.035, 1.1);
    }
    const travatura = (y0, y1, m2, s, luce) => {
      const a = bordo(y0), b = bordo(y1);
      trave(p(-a, y0, a), p(a, y0, a), s * 1.7, luce);
      trave(p(-b, y1, b), p(b, y1, b), s * 1.7, luce);
      for (let i = 0; i < m2; i++) {
        const q2 = i / m2 * 2 - 1, w = (i + 1) / m2 * 2 - 1;
        trave(p(q2 * a, y0, a), p(w * b, y1, b), s, luce);
        trave(p(w * a, y0, a), p(q2 * b, y1, b), s, luce);
      }
    };
    travatura(4.82, 5.4, 16, 0.05, 1.2);
    travatura(10.7, 11.25, 11, 0.042, 1.2);
    const balconata = (y, w, alto, m2) => {
      trave(p(-w, y + alto, w), p(w, y + alto, w), 0.05, 1.35);
      trave(p(-w, y + alto * 0.5, w), p(w, y + alto * 0.5, w), 0.025, 1.2);
      for (let i = 0; i <= m2; i++) trave(p((i / m2 * 2 - 1) * w, y, w), p((i / m2 * 2 - 1) * w, y + alto, w), 0.028, 1.2);
    };
    balconata(5.98, 3.86, 0.34, 34);
    balconata(11.72, 2.22, 0.3, 22);
    balconata(19.5, 1.16, 0.18, 10);
    balconata(28.18, 0.74, 0.2, 9);
    for (let i = 0; i <= 30; i++) {
      const x = (i / 30 * 2 - 1) * 3.7;
      trave(p(x, 5.4, 3.66), p(x, 5.72, 3.8), 0.04, 1.5);
    }
    for (let i = 0; i < 5; i++) {
      const c2 = (t) => p(-0.42 * cos(t * PI / 2), 28.9 + 0.72 * sin(t * PI / 2), 0.42 * cos(t * PI / 2));
      trave(c2(i / 5), c2((i + 1) / 5), 0.06, 1.3);
    }
  }
  const gruppo = new T.Group();
  const materia = new T.MeshLambertMaterial({ fog: false });
  const rete = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), materia, travi.length);
  const m = new T.Matrix4(), q = new T.Quaternion(), su = v(0, 1, 0), d = v(), c = new T.Color();
  const ambra = new T.Color(10704412), oro = new T.Color(16765564);
  travi.forEach(([a, b, s, luce], i) => {
    d.subVectors(b, a);
    const lungo = d.length();
    q.setFromUnitVectors(su, d.normalize());
    m.compose(a.clone().add(b).multiplyScalar(0.5), q, v(s, lungo + s * 0.5, s));
    rete.setMatrixAt(i, m);
    const y = (a.y + b.y) / 2, piano = y > 27.6 ? 27.6 : y > 11.5 ? 11.5 : y > 5.7 ? 5.7 : 0;
    const g = 0.36 + 0.5 * exp(-(y - piano) / (piano === 11.5 ? 7 : 3.4));
    c.copy(ambra).lerp(oro, min(1, g * luce)).multiplyScalar(luce * caso(1.08, 0.9));
    rete.setColorAt(i, c);
  });
  rete.frustumCulled = false;
  gruppo.add(rete);
  const pieno = new T.MeshLambertMaterial({ color: 11365427, fog: false });
  const vetro = new T.MeshBasicMaterial({ color: 16768148, fog: false });
  const pietra = new T.MeshLambertMaterial({ color: 10321784, fog: false });
  const cassa = (w, h, p, x, y, z, mat) => {
    const o = new T.Mesh(new T.BoxGeometry(w, h, p), mat);
    o.position.set(x, y, z);
    gruppo.add(o);
    return o;
  };
  const anello = (y, fuori, dentro, h, mat) => {
    const l = fuori - dentro, k = (fuori + dentro) / 2;
    cassa(2 * fuori, h, l, 0, y, k, mat);
    cassa(2 * fuori, h, l, 0, y, -k, mat);
    cassa(l, h, 2 * dentro, k, y, 0, mat);
    cassa(l, h, 2 * dentro, -k, y, 0, mat);
  };
  anello(5.86, 3.86, 1.9, 0.2, pieno);
  anello(11.6, 2.22, 0.7, 0.2, pieno);
  cassa(2.3, 0.1, 2.3, 0, 19.45, 0, pieno);
  for (const s of [-1, 1]) {
    cassa(3, 0.5, 0.5, 0, 6.25, s * 2.75, vetro);
    cassa(0.5, 0.5, 3, s * 2.75, 6.25, 0, vetro);
    cassa(3.2, 0.1, 0.7, 0, 6.55, s * 2.75, pieno);
    cassa(0.7, 0.1, 3.2, s * 2.75, 6.55, 0, pieno);
  }
  cassa(1.5, 0.42, 1.5, 0, 11.95, 0, vetro);
  cassa(1.7, 0.1, 1.7, 0, 12.2, 0, pieno);
  cassa(1.3, 0.16, 1.3, 0, 27.62, 0, pieno);
  cassa(1.2, 0.36, 1.2, 0, 27.88, 0, vetro);
  cassa(1.48, 0.1, 1.48, 0, 28.12, 0, pieno);
  cassa(0.8, 0.62, 0.8, 0, 28.5, 0, vetro);
  cassa(0.95, 0.08, 0.95, 0, 28.86, 0, pieno);
  const asta = (r0, r1, h, y) => {
    const o = new T.Mesh(new T.CylinderGeometry(r1, r0, h, 8), pieno);
    o.position.y = y + h / 2;
    gruppo.add(o);
  };
  asta(0.2, 0.17, 0.5, 29.55);
  asta(0.09, 0.07, 1.5, 30);
  asta(0.055, 0.02, 1.6, 31.45);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cassa(3, 0.4, 3, sx * 5, 0.2, sz * 5, pietra);
  return { gruppo, travi, tinta: [materia, pieno, pietra], vetro };
}
function disegno(w, h, fn) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  fn(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function lucine(lista, { additive = true, nebbia = 0 } = {}) {
  const n = lista.length, geo = new T.BufferGeometry();
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), dati = new Float32Array(n * 3);
  const c = new T.Color();
  lista.forEach(([p, colore, misura, fase = caso(), ritmo = 0], i) => {
    pos.set([p.x, p.y, p.z], i * 3);
    c.set(colore).convertLinearToSRGB();
    col.set([c.r, c.g, c.b], i * 3);
    dati.set([misura, fase, ritmo], i * 3);
  });
  geo.setAttribute("position", new T.BufferAttribute(pos, 3));
  geo.setAttribute("colore", new T.BufferAttribute(col, 3));
  geo.setAttribute("dati", new T.BufferAttribute(dati, 3));
  const mat = new T.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uScala: { value: 1 }, uForza: { value: 1 }, uNebbia: { value: nebbia } },
    vertexShader: `attribute vec3 colore, dati; uniform float uT, uScala, uForza, uNebbia;
            varying vec3 vC; varying float vA;
            void main(){
                vec4 mv = modelViewMatrix * vec4(position,1.);
                float b = 1.;
                // ritmo 1: respiro lento. ritmo 2: lampi secchi, come le lampadine vere della torre.
                if (dati.z > 2.5) { float k = fract(uT*.13+dati.y); b = smoothstep(.0,.04,k)*(1.-smoothstep(.05,.15,k)); }
                else if (dati.z > 1.5) { float k = fract(uT*(.55+.5*dati.y)+dati.y*17.); b = smoothstep(.0,.03,k)*(1.-smoothstep(.05,.16,k)); }
                else if (dati.z > .5) b = .55+.45*sin(uT*(.6+dati.y*1.7)+dati.y*40.);
                vA = b*uForza*exp(uNebbia*mv.z); vC = colore;
                gl_Position = projectionMatrix*mv;
                gl_PointSize = vA < .01 ? 0. : max(1.5, dati.x*uScala/-mv.z);
            }`,
    fragmentShader: `varying vec3 vC; varying float vA;
            void main(){ float r = length(gl_PointCoord-.5)*2.; if (r>1.) discard;
                float a = exp(-r*r*5.)*.65 + smoothstep(.34,.0,r);
                gl_FragColor = vec4(mix(vC,vec3(1.),smoothstep(.3,.0,r)*.6), a*vA*(1.-r)); }`,
    transparent: true,
    depthWrite: false,
    blending: additive ? T.AdditiveBlending : T.NormalBlending
  });
  const o = new T.Points(geo, mat);
  o.frustumCulled = false;
  return o;
}
var bustaTexture = (aperta) => disegno(256, 176, (g, w, h) => {
  g.fillStyle = aperta ? "#e9cfa4" : "#f8e4bf";
  g.fillRect(0, 0, w, h);
  g.fillStyle = aperta ? "#f7dfb7" : "#efd2a0";
  g.beginPath();
  g.moveTo(0, h);
  g.lineTo(w / 2, h * 0.48);
  g.lineTo(w, h);
  g.fill();
  g.fillStyle = aperta ? "#fff8e8" : "#fff3da";
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(w / 2, h * (aperta ? 0.3 : 0.6));
  g.lineTo(w, 0);
  g.fill();
  g.strokeStyle = "#b98a55";
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(w / 2, h * (aperta ? 0.3 : 0.6));
  g.lineTo(w, 0);
  g.stroke();
  g.strokeRect(3, 3, w - 6, h - 6);
  g.fillStyle = aperta ? "#e2607c" : "#b01c3e";
  const s = aperta ? 20 : 27;
  g.translate(w / 2, h * 0.58);
  g.beginPath();
  for (let t = 0; t <= 2 * PI; t += 0.1) {
    g.lineTo(s / 16 * 16 * sin(t) ** 3, -s / 16 * (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)));
  }
  g.fill();
});
var POSTI = [
  [0, 0, 4.12, -0.35],
  [1, 4.35, 1.75, 0.12],
  [2, -1.5, 6.5, 0.75],
  [3, -2, 8.3, 0.1],
  [0, -1.5, 12.25, 0.42],
  [2, 0.95, 14.7, 0.1],
  [1, 0, 18.7, 0.1],
  [3, 0.05, 23.2, 0.1],
  [2, 0.1, 28.45, 0.42],
  [2, 0, 0.62, -6.2],
  [1, -2.2, 6.5, 0.75],
  [3, 4.4, 2.7, 0.1],
  [2, 0, 21.2, 0.1],
  [0, 1.9, 9.6, 0.1]
];
function creaParigi(scena, quante) {
  const cornice = new T.Group();
  scena.add(cornice);
  const orizzonte = new T.Color(8339567);
  scena.fog = new T.Fog(orizzonte, 58, 165);
  const cielo = new T.Mesh(new T.SphereGeometry(200, 32, 24), new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { uLampo: { value: new T.Color(0) } },
    vertexShader: "varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `varying vec3 d; uniform vec3 uLampo;
            float r(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
            void main(){ float y = normalize(d).y;
                vec3 c = mix(vec3(.267,.145,.357), vec3(.071,.094,.243), smoothstep(.02,.3,y));
                c = mix(c, vec3(.016,.035,.122), smoothstep(.25,.8,y));
                c += vec3(.42,.19,.14)*exp(-abs(y)*13.)*.55;
                c += uLampo*exp(-abs(y-.18)*4.)*.16;
                gl_FragColor = vec4(c + (r(gl_FragCoord.xy)-.5)/200., 1.); }`
  }));
  cielo.renderOrder = -10;
  cornice.add(cielo);
  const stelle = lucine(Array.from({ length: 520 }, () => {
    const a = caso(2 * PI), y = caso(0.96, 0.06), k = Math.sqrt(1 - y * y);
    return [v(k * cos(a), y, k * sin(a)).multiplyScalar(185), caso() < 0.3 ? 13290239 : 16774363, caso(1.5, 0.5) ** 2 + 0.35, caso(), 1];
  }));
  stelle.renderOrder = -9;
  cornice.add(stelle);
  const luna = new T.Sprite(new T.SpriteMaterial({ depthWrite: false, fog: false, map: disegno(256, 256, (g, w) => {
    const s = g.createRadialGradient(98, 72, 20, 128, 128, 126);
    s.addColorStop(0, "#fffef1");
    s.addColorStop(0.6, "#e0e6ff");
    s.addColorStop(1, "#a7b0dc");
    g.fillStyle = s;
    g.beginPath();
    g.arc(128, 128, 124, 0, 7);
    g.fill();
    for (const [x, y, r, o] of [[78, 86, 22, 0.16], [106, 122, 11, 0.14], [166, 190, 30, 0.14], [202, 152, 15, 0.16], [150, 70, 17, 0.1]]) {
      g.fillStyle = `rgba(110,120,180,${o})`;
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    }
  }) }));
  const alone = new T.Sprite(new T.SpriteMaterial({
    depthWrite: false,
    fog: false,
    blending: T.AdditiveBlending,
    opacity: 0.55,
    map: disegno(256, 256, (g) => {
      const s = g.createRadialGradient(128, 128, 20, 128, 128, 128);
      s.addColorStop(0, "rgba(190,200,255,.75)");
      s.addColorStop(0.3, "rgba(120,125,235,.28)");
      s.addColorStop(1, "rgba(80,70,200,0)");
      g.fillStyle = s;
      g.fillRect(0, 0, 256, 256);
    })
  }));
  const dove = v(-sin(0.42 - 0.092), 0.235, -cos(0.42 - 0.092)).normalize().multiplyScalar(170);
  luna.position.copy(dove);
  luna.scale.setScalar(8.4);
  alone.position.copy(dove);
  alone.scale.setScalar(48);
  luna.renderOrder = -7;
  alone.renderOrder = -8;
  cornice.add(alone, luna);
  const fari = new T.HemisphereLight(8681668, 16769198, 2.9);
  const freddo = new T.DirectionalLight(12174079, 0.9);
  freddo.position.set(-5, 8, -3);
  const lampo = new T.AmbientLight(16777215, 0);
  scena.add(fari, freddo, lampo);
  const torre = creaTorre();
  scena.add(torre.gruppo);
  const riflesso = torre.gruppo.clone();
  riflesso.scale.y = -1;
  scena.add(riflesso);
  const ghiaccio = new T.Mesh(new T.CircleGeometry(15.2, 72), new T.MeshBasicMaterial({ color: 1316153, transparent: true, opacity: 0.66, depthWrite: false }));
  ghiaccio.rotation.x = -PI / 2;
  const neve = new T.Mesh(new T.RingGeometry(15, 190, 72, 1), new T.MeshLambertMaterial({ color: 5591180 }));
  neve.rotation.x = -PI / 2;
  const bagliore = new T.Mesh(new T.PlaneGeometry(52, 52), new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    fog: false,
    map: disegno(256, 256, (g) => {
      const s = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      s.addColorStop(0, "rgba(255,176,92,.62)");
      s.addColorStop(0.35, "rgba(255,140,80,.24)");
      s.addColorStop(1, "rgba(180,70,90,0)");
      g.fillStyle = s;
      g.fillRect(0, 0, 256, 256);
    })
  }));
  bagliore.rotation.x = -PI / 2;
  bagliore.position.y = 0.02;
  const aura = new T.Sprite(new T.SpriteMaterial({ depthWrite: false, fog: false, blending: T.AdditiveBlending, opacity: 0.34, map: bagliore.material.map }));
  aura.scale.set(34, 58, 1);
  aura.position.set(0, 12, 0);
  aura.renderOrder = -5;
  scena.add(ghiaccio, neve, bagliore, aura);
  const luci = [], abeti = [], pali = [];
  for (let i = 0; i < 64; i++) {
    const a = i / 64 * 2 * PI + caso(0.03, -0.03);
    if (abs(sin(2 * a)) < 0.16) continue;
    const r = caso(20.5, 16.8), s = caso(1.25, 0.8);
    abeti.push([cos(a) * r, sin(a) * r, s]);
    for (let k = 0; k < 9; k++) {
      const h = caso(1, 0.1), b = caso(2 * PI), w = (1 - h) * 0.62 * s + 0.05;
      luci.push([v(cos(a) * r + cos(b) * w, 0.3 + h * 2.1 * s, sin(a) * r + sin(b) * w), [16764794, 16748456, 16773584][k % 3], 0.42, caso(), 1]);
    }
  }
  const chioma = [];
  const cono = (r, h, y) => {
    const g = new T.ConeGeometry(r, h, 9, 1, true).toNonIndexed(), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const t = min(1, max(0, (p.getY(i) + h / 2) / h));
      const c = new T.Color(1456458).lerp(new T.Color(13227263), t ** 1.6);
      chioma.push([p.getX(i), p.getY(i) + y, p.getZ(i), c]);
    }
  };
  cono(0.72, 1.05, 0.8);
  cono(0.56, 0.95, 1.38);
  cono(0.38, 0.85, 1.95);
  const gAbete = new T.BufferGeometry();
  gAbete.setAttribute("position", new T.Float32BufferAttribute(chioma.flatMap((p) => p.slice(0, 3)), 3));
  gAbete.setAttribute("color", new T.Float32BufferAttribute(chioma.flatMap((p) => [p[3].r, p[3].g, p[3].b]), 3));
  const bosco = new T.InstancedMesh(gAbete, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), abeti.length);
  const m = new T.Matrix4(), q = new T.Quaternion(), Y = v(0, 1, 0);
  abeti.forEach(([x, z, s], i) => bosco.setMatrixAt(i, m.compose(v(x, 0, z), q.setFromAxisAngle(Y, i), v(s, s, s))));
  scena.add(bosco);
  for (let i = 0; i < 28; i++) {
    const a = (i + 0.5) / 28 * 2 * PI, p = v(cos(a) * 15.4, 0, sin(a) * 15.4);
    pali.push(p);
    luci.push([v(p.x, 1.25, p.z), 16761466, 1.9, 0, 0], [v(p.x, -1.1, p.z), 16751184, 1.1, 0, 0]);
  }
  const lampioni = new T.InstancedMesh(new T.CylinderGeometry(0.035, 0.06, 1.2, 6), new T.MeshBasicMaterial({ color: 2826568 }), pali.length);
  pali.forEach((p, i) => lampioni.setMatrixAt(i, m.makeTranslation(p.x, 0.6, p.z)));
  scena.add(lampioni);
  for (const [w, y, n] of [[3.88, 5.95, 13], [2.24, 11.7, 8], [0.75, 28.15, 3]]) for (let f = 0; f < 4; f++) for (let i = 0; i < n; i++) {
    const x = (i / n * 2 - 1) * w, r = f * PI / 2;
    luci.push([v(x * cos(r) + w * sin(r), y, w * cos(r) - x * sin(r)), 16769184, 0.55, 0, 0]);
  }
  const lumi = lucine(luci);
  scena.add(lumi);
  const facciate = [0, 1, 2].map((tipo) => disegno(256, 160, (g, w, h) => {
    const base2 = ["#54436c", "#4a3d6b", "#5d4668"][tipo];
    const s = g.createLinearGradient(0, 0, 0, h);
    s.addColorStop(0, base2);
    s.addColorStop(1, "#8a5a63");
    g.fillStyle = s;
    g.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
      const x = 14 + c * 34, y = 12 + r * 38, acceso = caso() < 0.5;
      g.fillStyle = acceso ? ["#ffd48a", "#ffbf73", "#ffe5b0"][c % 3] : "#2c2450";
      g.fillRect(x, y, 16, 24);
      g.fillStyle = "#2c2450";
      g.fillRect(x + 7, y, 2, 24);
      g.fillStyle = "#2f264f";
      g.fillRect(x - 3, y + 23, 22, 3);
    }
  }));
  const case_ = [];
  for (const [raggio, n, alto] of [[27.5, 40, 1], [36, 46, 1.35], [47, 52, 1.6], [60, 58, 2.1]]) for (let i = 0; i < n; i++) {
    const a = i / n * 2 * PI + raggio * 0.013;
    if (raggio < 30 && abs(sin(2 * a)) < 0.14) continue;
    case_.push({ a, r: raggio + caso(1.2), w: raggio * 2 * PI / n * caso(0.98, 0.84), h: caso(2.5, 1.8) * alto, tipo: i % 3 });
  }
  const tetti = new T.InstancedMesh(new T.CylinderGeometry(0.56, 0.7071, 1, 4, 1).rotateY(PI / 4), new T.MeshLambertMaterial({ color: 7173037, flatShading: true }), case_.length);
  const muri = facciate.map((map, t) => new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ map }), case_.filter((c) => c.tipo === t).length));
  const conta = [0, 0, 0];
  case_.forEach(({ a, r, w, h, tipo }, i) => {
    q.setFromAxisAngle(Y, -a + PI / 2);
    const x = cos(a) * r, z = sin(a) * r;
    muri[tipo].setMatrixAt(conta[tipo]++, m.compose(v(x, h / 2, z), q, v(w, h, 2.2)));
    tetti.setMatrixAt(i, m.compose(v(x, h + 0.38, z), q, v(w * 1.02, 0.76, 2.25)));
  });
  scena.add(tetti, ...muri);
  for (const o of [tetti, bosco, lampioni, ...muri]) o.frustumCulled = false;
  const colle = new T.Group();
  const chiaro = new T.MeshBasicMaterial({ color: 12166089, fog: false }), prato = new T.MeshBasicMaterial({ color: 3813219, fog: false });
  const monte = new T.Mesh(new T.SphereGeometry(1, 28, 14), prato);
  monte.scale.set(26, 9, 12);
  colle.add(monte);
  const cupola = (x, y, z, s) => {
    const pts = [[1, 0], [1, 1.3], [1.08, 1.34], [1.02, 1.7], [0.86, 2.4], [0.55, 3], [0.22, 3.35], [0.2, 3.8], [0, 4.2]].map((p) => new T.Vector2(p[0] * s, p[1] * s));
    const o = new T.Mesh(new T.LatheGeometry(pts, 18), chiaro);
    o.position.set(x, y, z);
    colle.add(o);
  };
  const nave = new T.Mesh(new T.BoxGeometry(8, 3.4, 5), chiaro);
  nave.position.y = 9.6;
  colle.add(nave);
  cupola(0, 11, 0, 1.75);
  cupola(-2.9, 11, 1.4, 0.8);
  cupola(2.9, 11, 1.4, 0.8);
  cupola(-2.9, 11, -1.4, 0.8);
  cupola(2.9, 11, -1.4, 0.8);
  colle.position.set(46, -2, -92);
  colle.lookAt(0, -2, 0);
  cornice.add(colle);
  const fascio = new T.Group();
  const gFascio = new T.ConeGeometry(2.6, 46, 20, 1, true).translate(0, -23, 0).rotateZ(PI / 2);
  const mFascio = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    uniforms: { uForza: { value: 1 } },
    vertexShader: "varying float k; void main(){ k=abs(position.x)/46.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "varying float k; uniform float uForza; void main(){ gl_FragColor=vec4(.78,.84,1., .13*uForza*pow(1.-k,2.2)); }"
  });
  for (const r of [0, PI]) {
    const o = new T.Mesh(gFascio, mFascio);
    o.rotation.y = r;
    fascio.add(o);
  }
  fascio.position.y = 28.6;
  scena.add(fascio);
  const lamp = [];
  for (let i = 0; i < 900; i++) {
    const [a, b] = torre.travi[Math.floor(caso(torre.travi.length))];
    const p = a.clone().lerp(b, caso());
    p.x *= 1.015;
    p.z *= 1.015;
    lamp.push([p, 16774102, caso(1.5, 0.8), caso(), 2]);
  }
  const scintille = lucine(lamp);
  scena.add(scintille);
  const N2 = 700, fiocchi = new Float32Array(N2 * 3);
  for (let i = 0; i < N2 * 3; i++) fiocchi[i] = caso();
  const gNeve = new T.BufferGeometry();
  gNeve.setAttribute("position", new T.BufferAttribute(fiocchi, 3));
  const nevica = new T.Points(gNeve, new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uT: { value: 0 }, uScala: { value: 1 }, uForza: { value: 0.8 } },
    vertexShader: `uniform float uT,uScala; void main(){ vec3 p=position; float s=.5+p.x*.6;
            p.y=fract(p.y-uT*.028*s); p=vec3((p.x-.5)*76.+sin(uT*.5+p.z*30.)*1.2, p.y*42., (p.z-.5)*76.+cos(uT*.4+p.x*30.));
            vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=min(14.,uScala*.17*s/-mv.z+1.); }`,
    fragmentShader: "uniform float uForza; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(.93,.94,1.,uForza*(1.-smoothstep(.2,1.,r))); }"
  }));
  nevica.frustumCulled = false;
  scena.add(nevica);
  const chiusa = new T.MeshBasicMaterial({ map: bustaTexture(false), fog: false }), aperta = new T.MeshBasicMaterial({ map: bustaTexture(true), color: 12167604, fog: false });
  const lato = new T.MeshBasicMaterial({ color: 13213032 });
  const gBusta = new T.BoxGeometry(1.12, 0.77, 0.07), filo = new T.MeshBasicMaterial({ color: 13642832 });
  const lettere = [], bagliori = [];
  for (let i = 0; i < quante; i++) {
    const [f, u, y, fuori] = POSTI[i % POSTI.length], giro = Math.floor(i / POSTI.length);
    const alza = y + giro * 0.95, r = f * PI / 2, z = bordo(y) + fuori;
    const o = new T.Mesh(gBusta, [lato, lato, lato, lato, chiusa, chiusa]);
    o.position.set(u * cos(r) + z * sin(r), alza, z * cos(r) - u * sin(r));
    o.rotation.set(0, r, 0);
    const nastro = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.42, 5), filo);
    nastro.position.y = 0.58;
    o.add(nastro);
    scena.add(o);
    lettere.push({ oggetto: o, giro: r, inclina: caso(0.16, -0.16), fase: caso(6) });
    const fronte = v(sin(r), 0, cos(r)).multiplyScalar(0.12);
    bagliori.push([o.position.clone().add(fronte).add(v(0, 0.2, 0)), 16771512, 2.6, i * 0.618 % 1, 3]);
  }
  const luccichio = lucine(bagliori);
  scena.add(luccichio);
  const segna = (i, letta) => {
    lettere[i].oggetto.material = [lato, lato, lato, lato, letta ? aperta : chiusa, letta ? aperta : chiusa];
    luccichio.geometry.attributes.dati.setX(i, letta ? 0 : 2.6);
    luccichio.geometry.attributes.dati.needsUpdate = true;
  };
  const conScala = [stelle, lumi, scintille, nevica, luccichio];
  const stato = { luce: 1, scintilla: 0, neve: 1, lampo: new T.Color(0) };
  const base = torre.tinta.map((x) => x.color.clone()), vetro0 = torre.vetro.color.clone(), aura0 = 0.34;
  function aggiorna(t, dt, camera) {
    for (const o of conScala) if (o.material.uniforms.uT) o.material.uniforms.uT.value = t;
    cornice.position.copy(camera.position).multiplyScalar(0.6).setY(0);
    const l = stato.luce;
    torre.tinta.forEach((x, i) => x.color.copy(base[i]).multiplyScalar(l));
    torre.vetro.color.copy(vetro0).multiplyScalar(0.15 + 0.85 * l);
    aura.material.opacity = aura0 * l;
    bagliore.material.opacity = 0.25 + 0.75 * l;
    mFascio.uniforms.uForza.value = l;
    fascio.rotation.y = t * 0.22;
    scintille.material.uniforms.uForza.value = stato.scintilla;
    luccichio.visible = lettere.length > 0 && lettere[0].oggetto.visible;
    scintille.visible = stato.scintilla > 0.01;
    nevica.material.uniforms.uForza.value = 0.8 * stato.neve;
    nevica.visible = stato.neve > 0.01;
    lampo.color.copy(stato.lampo);
    lampo.intensity = 2.2;
    cielo.material.uniforms.uLampo.value.copy(stato.lampo);
    stato.lampo.multiplyScalar(exp(-dt * 3.2));
    for (const { oggetto, giro, inclina, fase } of lettere) {
      oggetto.rotation.set(0, giro + 0.1 * sin(t * 0.8 + fase), inclina + 0.07 * sin(t * 1.3 + fase));
    }
  }
  const scala = (s) => conScala.forEach((o) => {
    o.material.uniforms.uScala.value = s;
  });
  return { stato, aggiorna, scala, lettere, segna };
}

// src/fuochi.js
import * as T2 from "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.min.js";
var N = 34e3;
var PASSO = 16;
var { sin: sin2, cos: cos2, PI: PI2, exp: exp2, sqrt, min: min2, max: max2 } = Math;
var v2 = (x, y, z) => new T2.Vector3(x, y, z);
var rgb = (h) => {
  const c = new T2.Color(h).convertLinearToSRGB();
  return [c.r, c.g, c.b];
};
var COLORI = { oro: rgb(16762460), rosa: rgb(16740252), rosso: rgb(16726876), avorio: rgb(16773327), lilla: rgb(13081599), cielo: rgb(8833279), corallo: rgb(16751211) };
var TINTE = Object.values(COLORI);
var pesca = (lista) => lista[Math.floor(caso(lista.length))];
var PUNTO = `varying vec3 vC; varying float vA;
    void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard;
        float cuore=smoothstep(.42,.0,r), alone=exp(-r*r*4.5)*.5;
        gl_FragColor=vec4(mix(vC,vec3(1.),cuore*.32),(cuore+alone)*vA*(1.-r*r)); }`;
var curva = (t) => [16 * sin2(t) ** 3 / 16, (13 * cos2(t) - 5 * cos2(2 * t) - 2 * cos2(3 * t) - cos2(4 * t) + 2.5) / 16];
function creaFuochi(scena, camera, parigi) {
  const dati = new Float32Array(N * PASSO);
  const buf = new T2.InterleavedBuffer(dati, PASSO);
  buf.setUsage(T2.DynamicDrawUsage);
  const geo = new T2.BufferGeometry();
  const attr = (nome, n, o) => geo.setAttribute(nome, new T2.InterleavedBufferAttribute(buf, n, o));
  attr("position", 3, 0);
  attr("vel", 3, 3);
  attr("colore", 3, 6);
  attr("vita", 4, 9);
  attr("modo", 3, 13);
  const uniforms = { uT: { value: 0 }, uScala: { value: 1 } };
  const vertexShader = `attribute vec3 vel,colore,modo; attribute vec4 vita; uniform float uT,uScala,uForza;
        varying vec3 vC; varying float vA;
        void main(){
            float t=uT-vita.x, k=t/vita.y;
            if(t<0.||k>1.||vita.y<=0.){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; vA=0.; vC=vec3(0.); return; }
            float d=vita.w, e=(1.-exp(-d*t))/d;
            vec3 p=position+vel*e; p.y-=modo.x*(t-e)/d;
            vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
            float luce=pow(1.-k,modo.z)*smoothstep(0.,.03,t);
            // Verso la fine le scintille crepitano.
            luce*=mix(1., step(.35,fract(sin(floor(uT*22.)+dot(position+vel,vec3(12.9,7.3,3.1)))*4375.5)), modo.y*smoothstep(.35,.7,k));
            vA=luce*uForza; vC=colore; gl_PointSize=vita.z*uScala/-mv.z*(.55+.45*(1.-k));
        }`;
  const fatto = (forza) => {
    const o = new T2.Points(geo, new T2.ShaderMaterial({
      uniforms: { ...uniforms, uForza: { value: forza } },
      vertexShader,
      fragmentShader: PUNTO,
      transparent: true,
      depthWrite: false,
      blending: T2.AdditiveBlending
    }));
    o.frustumCulled = false;
    scena.add(o);
    return o;
  };
  fatto(1).renderOrder = 5;
  const sotto = fatto(0.3);
  sotto.scale.y = -1;
  sotto.renderOrder = 4;
  let testa = 0, sporco = null;
  function metti(p, vel, c, nasce, dura, misura, freno, peso = 1, crepita = 0, spegni = 1.4) {
    const i = testa * PASSO;
    dati[i] = p.x;
    dati[i + 1] = p.y;
    dati[i + 2] = p.z;
    dati[i + 3] = vel.x;
    dati[i + 4] = vel.y;
    dati[i + 5] = vel.z;
    dati[i + 6] = c[0];
    dati[i + 7] = c[1];
    dati[i + 8] = c[2];
    dati[i + 9] = nasce;
    dati[i + 10] = dura;
    dati[i + 11] = misura;
    dati[i + 12] = freno;
    dati[i + 13] = peso;
    dati[i + 14] = crepita;
    dati[i + 15] = spegni;
    sporco = sporco || [testa, 0];
    sporco[1]++;
    testa = (testa + 1) % N;
  }
  function stella(p, vel, c, nasce, dura, misura, freno, peso, scia, crepita, spegni) {
    for (let s = 0; s < scia; s++) {
      const q = 1 - s / scia;
      metti(p, vel, [c[0] * q, c[1] * q, c[2] * q], nasce + s * 0.045, dura - s * 0.05, misura * (0.45 + 0.55 * q), freno, peso, crepita, spegni);
    }
  }
  let ora = 0;
  const lampi = [];
  function nelCielo(x, y, dist) {
    const h = Math.tan(camera.fov * PI2 / 360) * dist;
    return camera.localToWorld(v2(x * h * camera.aspect, y * h, -dist));
  }
  const assi = () => [v2(1, 0, 0).applyQuaternion(camera.quaternion), v2(0, 1, 0).applyQuaternion(camera.quaternion)];
  function razzo(meta, c, volo = 1.15) {
    const da = v2(meta.x * 0.82, 0.3, meta.z * 0.82), freno = 1.1, e = (1 - exp2(-freno * volo)) / freno;
    const vel = meta.clone().sub(da);
    vel.y += 3 * (volo - e) / freno;
    vel.divideScalar(e);
    stella(da, vel, c, ora, volo + 0.1, 0.62, freno, 3, 9, 0, 0.5);
    return ora + volo;
  }
  function scoppio(tipo, p, c, quando, grande = 1) {
    const c2 = pesca(TINTE), scia = grande > 0.8 ? 6 : 4;
    lampi.push([quando, c, tipo === "salice" ? 0.5 : 0.75 * grande]);
    metti(p, v2(0, 0, 0), COLORI.avorio, quando, 0.28, 7 * grande, 1, 0, 0, 1);
    const n = { sfera: 120, doppia: 140, salice: 90, anello: 72, palma: 18 }[tipo];
    for (let i = 0; i < n; i++) {
      const y = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, k = sqrt(1 - y * y);
      let d = v2(k * cos2(a), y, k * sin2(a));
      if (tipo === "anello") {
        const [r, u] = assi();
        d = r.multiplyScalar(cos2(i / n * 2 * PI2)).add(u.multiplyScalar(sin2(i / n * 2 * PI2) * 0.82));
      }
      if (tipo === "palma") d.set(cos2(i * 2.4), caso(1, 0.35), sin2(i * 2.4)).normalize();
      const dentro = tipo === "doppia" && i % 5 < 2;
      const forza = grande * { sfera: 17, doppia: 18.5, salice: 12, anello: 17.5, palma: 14 }[tipo] * (dentro ? 0.5 : 1) * caso(1.06, 0.94);
      if (tipo === "salice") stella(p, d.multiplyScalar(forza), COLORI.oro, quando, caso(4.4, 3.2), 0.72, 1.25, 3.4, 11, 0.7, 0.9);
      else if (tipo === "palma") stella(p, d.multiplyScalar(forza), c, quando, 2.8, 1.15, 1.3, 4, 13, 0, 1);
      else stella(p, d.multiplyScalar(forza), dentro ? c2 : c, quando, caso(3, 2.2), 0.95 * (0.7 + 0.3 * grande), 1.9, 2.1, scia, i % 3 ? 0 : 1, 1.05);
    }
  }
  function cuore(p, quando, grande = 1, c = COLORI.rosso) {
    const [r, u] = assi(), n = 88, freno = 2.5;
    lampi.push([quando, c, 1]);
    metti(p, v2(0, 0, 0), COLORI.avorio, quando, 0.3, 8 * grande, 1, 0, 0, 1);
    for (const [k, tinta, m] of [[1, c, 0.92], [0.7, COLORI.rosa, 0.7], [0.4, COLORI.avorio, 0.55]]) {
      const quanti = Math.round(n * k);
      for (let i = 0; i < quanti; i++) {
        const [x, y] = curva(i / quanti * 2 * PI2), f = 4.6 * grande * k * freno;
        const vel = r.clone().multiplyScalar(x * f).add(u.clone().multiplyScalar(y * f));
        stella(p, vel, tinta, quando, caso(4.1, 3.7), m, freno, 0.32, 4, 0, 0.75);
      }
    }
  }
  function dallaTorre(y, c) {
    const [r] = assi();
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const vel = r.clone().multiplyScalar(s * (7 + i * 2.4)).add(v2(0, 13 - i * 1.7, 0));
      stella(v2(0, y, 0), vel, c, ora + i * 0.07, 1.9, 0.7, 1, 8, 11, 0, 1);
    }
    lampi.push([ora, c, 0.35]);
  }
  const scintilla = (p, vel, c, dura = 1, misura = 0.4) => metti(p, vel, c, ora, dura, misura, 1.4, 1.2, 1, 1.2);
  let copione = [], fatti = 0;
  const largo = () => min2(1, camera.aspect);
  const lancia = (tipo, x, y, dist, c = pesca(TINTE), grande = 1) => {
    const p = nelCielo(x, y, dist);
    p.y = max2(p.y, 9);
    const g = grande * (0.62 + 0.38 * largo());
    const quando = razzo(p, c);
    if (tipo === "cuore") cuore(p, quando, g * 1.12, c);
    else scoppio(tipo, p, c, quando, g);
  };
  function scrivi(durata) {
    copione = [];
    fatti = 0;
    const a = (t2, fn) => copione.push([t2, fn]);
    const L = [-0.6, 0.55, -0.15, 0.7, -0.72, 0.25];
    const tipi = ["sfera", "doppia", "salice", "sfera", "anello", "palma", "doppia", "sfera", "salice"];
    a(1.4, () => lancia("salice", 0, 0.5, 72, COLORI.oro, 1.25));
    for (const x of [-0.55, 0.55]) a(4, () => lancia("doppia", x, 0.42, 70, COLORI.rosa));
    const cuori = [];
    for (let t2 = 9; t2 < durata - 14; t2 += 12) cuori.push(t2);
    cuori.forEach((t2, i2) => a(t2, () => lancia("cuore", [0, -0.34, 0.34][i2 % 3], [0.42, 0.5, 0.36][i2 % 3], 58, [COLORI.rosso, COLORI.rosa][i2 % 2], 1.1)));
    let t = 6, i = 0;
    while (t < durata - 13) {
      if (!cuori.some((c) => t > c - 0.4 && t < c + 2.2)) {
        const x = L[i % L.length] + caso(0.14, -0.14), y = caso(0.68, 0.16), d = caso(84, 62), tipo = tipi[i % tipi.length];
        a(t, () => lancia(tipo, x, y, d, void 0, caso(1.1, 0.75)));
        i++;
      }
      t += caso(1, 0.55) * (1.1 - 0.35 * t / durata);
    }
    for (const inizio of [durata * 0.27, durata * 0.64]) for (let k = 0; k < 6; k++) {
      a(inizio + k * 0.55, () => dallaTorre([6, 11.8, 19.5, 28.3, 19.5, 11.8][k], pesca([COLORI.oro, COLORI.avorio, COLORI.rosa])));
    }
    for (let f = durata - 12.5; f < durata - 3.4; f += 0.3) {
      const x = caso(0.85, -0.85), y = caso(0.75, 0.05);
      a(f, () => lancia(pesca(["sfera", "doppia", "salice", "palma", "anello"]), x, y, caso(84, 60), void 0, caso(1.15, 0.75)));
    }
    for (const x of [-0.42, 0.42, 0]) a(durata - 5 + (x ? 0 : 1.1), () => lancia("cuore", x, x ? 0.3 : 0.55, 58, x ? COLORI.rosa : COLORI.rosso, x ? 0.8 : 1.15));
    copione.sort((p, q) => p[0] - q[0]);
  }
  function suona(t) {
    while (fatti < copione.length && copione[fatti][0] <= t) copione[fatti++][1]();
  }
  let scritta = null;
  async function preparaScritta(testo) {
    if (scritta) {
      scritta.removeFromParent();
      scritta.geometry.dispose();
      scritta = null;
    }
    try {
      await document.fonts.load('200px "Great Vibes"', testo);
    } catch {
    }
    const stretto = camera.aspect < 1;
    const righe = stretto ? testo.split(" ") : [testo];
    const W = 1400, H = 420 * righe.length;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.font = '400 330px "Great Vibes", "Apple Chancery", cursive';
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineWidth = 9;
    g.strokeStyle = g.fillStyle = "#fff";
    g.lineJoin = "round";
    righe.forEach((r, i) => {
      g.fillText(r, W / 2, 210 + i * 390);
      g.strokeText(r, W / 2, 210 + i * 390);
    });
    const px = g.getImageData(0, 0, W, H).data, punti = [], passo = 9;
    let x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (let y = 0; y < H; y += passo) for (let x = 0; x < W; x += passo) {
      const X = Math.floor(min2(W - 1, max2(0, x + caso(3, -3)))), Yy = Math.floor(min2(H - 1, max2(0, y + caso(3, -3))));
      if (px[(Yy * W + X) * 4 + 3] > 120) {
        punti.push([X, Yy]);
        x0 = min2(x0, X);
        x1 = max2(x1, X);
        y0 = min2(y0, Yy);
        y1 = max2(y1, Yy);
      }
    }
    if (!punti.length) return;
    const n = punti.length, copie = 3, D = 46, h = Math.tan(camera.fov * PI2 / 360) * D;
    const scala = min2(2 * h * camera.aspect * 0.84 / (x1 - x0), 2 * h * (stretto ? 0.46 : 0.5) / (y1 - y0));
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, alto = h * (stretto ? 0.22 : 0.2);
    const pos = [], orig = [], col = [], dat = [];
    for (let s = 0; s < copie; s++) for (const [x, y] of punti) {
      const X = (x - cx) * scala, Y = (cy - y) * scala + alto;
      const fetta = Math.floor((x - x0) / (x1 - x0 + 1) * 5), riga = y > H / 2 && righe.length > 1 ? 1 : 0;
      const centro = (x0 + (fetta + 0.5) * (x1 - x0) / 5 - cx) * scala, cY = righe.length > 1 ? (0.5 - riga) * 390 * scala + alto : alto;
      pos.push(X, Y, 0);
      orig.push(centro, cY, 0);
      const t = pesca([COLORI.oro, COLORI.oro, COLORI.avorio, COLORI.rosa]), k = [1, 0.5, 0.25][s];
      col.push(t[0] * k, t[1] * k, t[2] * k);
      dat.push(riga * 1.3 + fetta * 0.3 + s * 0.06, caso(), [0.5, 0.42, 0.34][s] * scala / 0.021);
    }
    const geoS = new T2.BufferGeometry();
    geoS.setAttribute("position", new T2.Float32BufferAttribute(pos, 3));
    geoS.setAttribute("orig", new T2.Float32BufferAttribute(orig, 3));
    geoS.setAttribute("colore", new T2.Float32BufferAttribute(col, 3));
    geoS.setAttribute("dat", new T2.Float32BufferAttribute(dat, 3));
    scritta = new T2.Points(geoS, new T2.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: T2.AdditiveBlending,
      uniforms: { uT: { value: -1 }, uScala: uniforms.uScala, uForza: { value: 1 } },
      vertexShader: `attribute vec3 orig,colore,dat; uniform float uT,uScala,uForza; varying vec3 vC; varying float vA;
                void main(){ float t=uT-dat.x; float e=t<0.?0.:1.-exp(-3.4*t);
                    vec3 p=mix(orig,position,e); p.y-=.05*sin(uT*1.4+dat.y*30.); p.x+=.05*cos(uT*1.1+dat.y*50.);
                    vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
                    float brilla=.5+.3*sin(uT*(2.+3.*dat.y)+dat.y*60.); brilla+=1.3*pow(max(0.,sin(uT*1.3+dat.y*90.)),24.);
                    vA=t<0.?0.:uForza*mix(1.2,brilla,smoothstep(.3,1.6,t)); vC=colore;
                    gl_PointSize=dat.z*uScala/-mv.z; }`,
      fragmentShader: PUNTO.replace("cuore*.32", "cuore*.26")
    }));
    scritta.frustumCulled = false;
    scritta.renderOrder = 9;
    scritta.position.z = -D;
    scritta.userData = { n, partita: false };
    camera.add(scritta);
  }
  function mostraScritta(t) {
    if (!scritta) return;
    const u = scritta.userData;
    scritta.material.uniforms.uT.value = t;
    if (t > 0 && !u.partita) {
      u.partita = true;
      lampi.push([ora, COLORI.oro, 1], [ora + 0.6, COLORI.rosa, 0.8], [ora + 1.3, COLORI.oro, 0.9]);
    }
    if (t > 1.2) for (let i = 0; i < 3; i++) {
      const a = scritta.geometry.attributes.position, k = Math.floor(caso(u.n));
      const p = camera.localToWorld(v2(a.getX(k), a.getY(k), -46));
      metti(p, v2(caso(0.8, -0.8), caso(0.6, -0.4), caso(0.8, -0.8)), pesca([COLORI.oro, COLORI.avorio, COLORI.rosa]), ora, caso(2.4, 1.3), caso(0.4, 0.2), 1.2, 1.5, 1, 1);
    }
  }
  const togliScritta = () => {
    if (scritta) {
      scritta.material.uniforms.uT.value = -1;
      scritta.userData.partita = false;
    }
  };
  function aggiorna(t) {
    ora = t;
    uniforms.uT.value = t;
    for (let i = lampi.length - 1; i >= 0; i--) if (lampi[i][0] <= t) {
      const [, c, f] = lampi.splice(i, 1)[0], l = parigi.stato.lampo;
      l.r = min2(1, l.r + c[0] * f);
      l.g = min2(1, l.g + c[1] * f);
      l.b = min2(1, l.b + c[2] * f);
    }
    if (sporco) {
      const [da, n] = sporco;
      if (n >= N) buf.addUpdateRange(0, N * PASSO);
      else if (da + n <= N) buf.addUpdateRange(da * PASSO, n * PASSO);
      else {
        buf.addUpdateRange(da * PASSO, (N - da) * PASSO);
        buf.addUpdateRange(0, (da + n - N) * PASSO);
      }
      buf.needsUpdate = true;
      sporco = null;
    }
  }
  return {
    aggiorna,
    scrivi,
    suona,
    scintilla,
    preparaScritta,
    mostraScritta,
    togliScritta,
    lancia,
    svuota: () => {
      dati.fill(0);
      lampi.length = 0;
      sporco = [0, N];
      testa = 0;
    },
    scala: (s) => {
      uniforms.uScala.value = s;
    }
  };
}

// src/babbo.js
import * as T3 from "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.min.js";
var v3 = (x, y, z) => new T3.Vector3(x, y, z);
var { sin: sin3, cos: cos3, PI: PI3, min: min3, max: max3 } = Math;
var morbido = (x) => {
  x = min3(1, max3(0, x));
  return x * x * (3 - 2 * x);
};
function tubo(punti, raggi, giri = 14, lati = 10) {
  const curva2 = new T3.CatmullRomCurve3(punti.map((p) => v3(...p)));
  const f = curva2.computeFrenetFrames(giri, false), pos = [], idx = [];
  for (let i = 0; i <= giri; i++) {
    const t = i / giri, c = curva2.getPoint(t), k = t * (raggi.length - 1), j = min3(raggi.length - 2, Math.floor(k));
    const r = raggi[j] + (raggi[j + 1] - raggi[j]) * (k - j);
    for (let a = 0; a < lati; a++) {
      const b = a / lati * 2 * PI3, p = c.clone().addScaledVector(f.normals[i], cos3(b) * r).addScaledVector(f.binormals[i], sin3(b) * r);
      pos.push(p.x, p.y, p.z);
      if (i) {
        const q = i * lati + a, w = i * lati + (a + 1) % lati;
        idx.push(q - lati, w - lati, w, q - lati, w, q);
      }
    }
  }
  const g = new T3.BufferGeometry();
  g.setAttribute("position", new T3.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
function creaBabbo(scena, fuochi) {
  const mat = (color, extra) => new T3.MeshPhongMaterial({ color, shininess: 14, specular: 2234906, side: T3.DoubleSide, fog: false, ...extra });
  const M = {
    rosso: mat(13115452),
    scuro: mat(9179696),
    bianco: mat(16774894),
    pelle: mat(15971471),
    guancia: mat(15633016),
    nero: mat(2365988),
    oro: mat(15774796, { shininess: 70, specular: 16769696 }),
    pelo: mat(9855034),
    corno: mat(14267523),
    sacco: mat(10119742),
    verde: mat(3111523)
  };
  const metti = (padre, geo, m, x = 0, y = 0, z = 0, s) => {
    const o = new T3.Mesh(geo, m);
    o.position.set(x, y, z);
    if (s) o.scale.set(...s);
    padre.add(o);
    return o;
  };
  const palla = new T3.SphereGeometry(1, 24, 18);
  const tutto = new T3.Group(), slitta = new T3.Group();
  tutto.add(slitta);
  tutto.visible = false;
  scena.add(tutto);
  const sagoma = new T3.Shape();
  sagoma.moveTo(-1.15, 0);
  sagoma.bezierCurveTo(-1.45, 0.4, -1.3, 0.9, -1.55, 1.28);
  sagoma.bezierCurveTo(-1.1, 1.3, -1.05, 0.8, -0.75, 0.7);
  sagoma.lineTo(0.45, 0.62);
  sagoma.bezierCurveTo(0.95, 0.68, 0.9, 1.2, 1.42, 1.18);
  sagoma.bezierCurveTo(1.68, 1.14, 1.6, 0.82, 1.4, 0.86);
  sagoma.bezierCurveTo(1.5, 0.3, 1.1, 0.02, 0.8, 0);
  const corpo = new T3.ExtrudeGeometry(sagoma, { depth: 1.24, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 14 });
  metti(slitta, corpo, M.rosso, 0, 0, -0.62);
  const orlo = sagoma.getPoints(14).slice(12, 80).map((p) => [p.x, p.y]);
  for (const z of [-0.7, 0.7]) {
    metti(slitta, tubo(orlo.filter((_, i) => i % 3 === 0).map(([x, y]) => [x, y + 0.02, z]), [0.05, 0.05], 60, 7), M.oro);
    metti(slitta, tubo([[-1.6, -0.34, z], [-0.6, -0.42, z], [0.7, -0.42, z], [1.5, -0.3, z], [1.92, 0.12, z], [1.72, 0.42, z], [1.5, 0.28, z]], [0.05, 0.055, 0.055, 0.055, 0.05, 0.045, 0.03], 50, 8), M.oro);
    for (const x of [-0.85, 0.1, 0.9]) metti(slitta, tubo([[x, 0, z * 0.92], [x + 0.05, -0.2, z], [x, -0.42, z]], [0.04, 0.035], 6, 6), M.oro);
    for (let i = 0; i < 3; i++) metti(slitta, palla, M.oro, -0.65 + i * 0.6, 0.34, z * 0.97, [0.07, 0.07, 0.03]);
  }
  metti(slitta, palla, M.sacco, -1.02, 1.28, 0, [0.52, 0.62, 0.52]);
  metti(slitta, new T3.TorusGeometry(0.17, 0.05, 8, 18).rotateX(PI3 / 2), M.oro, -1.02, 1.82, 0);
  metti(slitta, new T3.ConeGeometry(0.26, 0.3, 14).rotateX(PI3), M.sacco, -1.02, 1.95, 0);
  const pacco = (x, y, z, s, a, b, r) => {
    const g = new T3.Group();
    g.position.set(x, y, z);
    g.rotation.set(0.1, r, 0.12);
    metti(g, new T3.BoxGeometry(s, s, s), a);
    metti(g, new T3.BoxGeometry(s * 1.03, s * 1.03, s * 0.2), b);
    metti(g, new T3.BoxGeometry(s * 0.2, s * 1.03, s * 1.03), b);
    for (const k of [-1, 1]) metti(g, new T3.TorusGeometry(s * 0.16, s * 0.05, 6, 12), b, k * s * 0.15, s * 0.64, 0);
    slitta.add(g);
  };
  pacco(-0.98, 1, 0.52, 0.38, M.verde, M.oro, 0.3);
  pacco(-1.28, 1.5, 0.34, 0.3, M.bianco, M.rosso, 0.8);
  pacco(0.72, 0.92, 0.3, 0.34, M.oro, M.scuro, -0.3);
  const babbo = new T3.Group();
  babbo.position.set(-0.12, 1.02, 0.08);
  babbo.scale.setScalar(0.92);
  slitta.add(babbo);
  metti(babbo, new T3.LatheGeometry([[0, -0.42], [0.5, -0.42], [0.62, -0.2], [0.66, 0.08], [0.58, 0.42], [0.4, 0.72], [0.24, 0.88], [0, 0.92]].map((p) => new T3.Vector2(...p)), 28), M.rosso);
  metti(babbo, new T3.TorusGeometry(0.655, 0.055, 8, 32).rotateX(PI3 / 2), M.nero, 0, 0.04, 0, [1, 1.5, 1]);
  metti(babbo, new T3.BoxGeometry(0.24, 0.2, 0.06), M.oro, 0, 0.04, 0.69);
  metti(babbo, new T3.BoxGeometry(0.13, 0.1, 0.07), M.nero, 0, 0.04, 0.7);
  metti(babbo, tubo([[0, -0.42, 0.6], [0, 0.1, 0.7], [0, 0.45, 0.6], [0, 0.78, 0.36]], [0.075, 0.075, 0.07, 0.06], 14, 8), M.bianco);
  const testa = new T3.Group();
  testa.position.set(0, 1.12, 0.06);
  babbo.add(testa);
  metti(testa, palla, M.pelle, 0, 0, 0, [0.36, 0.37, 0.35]);
  metti(testa, palla, M.pelle, 0, -0.02, 0.37, [0.075, 0.07, 0.075]);
  for (const s of [-1, 1]) {
    metti(testa, palla, M.guancia, s * 0.19, -0.05, 0.28, [0.085, 0.07, 0.05]);
    metti(testa, palla, M.nero, s * 0.125, 0.085, 0.325, [0.032, 0.042, 0.022]);
    metti(testa, palla, M.bianco, s * 0.125 + 0.01, 0.1, 0.345, [0.01, 0.012, 8e-3]);
    metti(testa, tubo([[s * 0.05, 0.165, 0.335], [s * 0.13, 0.2, 0.33], [s * 0.21, 0.16, 0.285]], [0.02, 0.035, 0.012], 8, 7), M.bianco);
    metti(testa, tubo([[0, -0.115, 0.39], [s * 0.12, -0.13, 0.4], [s * 0.25, -0.1, 0.33], [s * 0.33, -0.02, 0.25]], [0.055, 0.07, 0.05, 6e-3], 12, 9), M.bianco);
    metti(testa, palla, M.pelle, s * 0.36, 0, 0, [0.05, 0.08, 0.06]);
  }
  metti(testa, palla, M.bianco, 0, -0.33, 0.17, [0.31, 0.36, 0.22]);
  for (let i = 0; i < 26; i++) {
    const r = Math.floor(i / 7), a = (i % 7 - 3) / 3 * (1.35 - r * 0.22);
    metti(testa, palla, M.bianco, sin3(a) * (0.33 - r * 0.05), -0.14 - r * 0.15 - 0.06 * cos3(a), 0.06 + cos3(a) * (0.27 - r * 0.025), [0.105, 0.115, 0.1]);
  }
  metti(testa, new T3.TorusGeometry(0.335, 0.085, 10, 28).rotateX(PI3 / 2 - 0.12), M.bianco, 0, 0.2, -0.02);
  metti(testa, tubo([[0, 0.18, -0.02], [0, 0.42, -0.05], [-0.08, 0.66, -0.1], [-0.3, 0.72, -0.12], [-0.5, 0.5, -0.08]], [0.33, 0.27, 0.17, 0.1, 0.04], 20, 16), M.rosso);
  const ponpon = metti(testa, palla, M.bianco, -0.52, 0.44, -0.07, [0.105, 0.105, 0.105]);
  const braccio = (lato) => {
    const g = new T3.Group();
    g.position.set(lato * 0.46, 0.6, 0.1);
    metti(g, tubo([[0, 0, 0], [lato * 0.24, -0.14, 0.12], [lato * 0.42, 0.02, 0.28]], [0.19, 0.175, 0.14], 12, 12), M.rosso);
    metti(g, new T3.TorusGeometry(0.13, 0.05, 8, 18), M.bianco, lato * 0.43, 0.035, 0.29).lookAt(v3(lato * 6, 1.4, 6));
    metti(g, palla, M.nero, lato * 0.5, 0.1, 0.36, [0.12, 0.13, 0.12]);
    babbo.add(g);
    return g;
  };
  const saluta = braccio(-1), porge = braccio(1);
  const busta = metti(porge, new T3.BoxGeometry(0.62, 0.43, 0.035), new T3.MeshBasicMaterial({ fog: false, map: disegno(256, 176, (g, w, h) => {
    g.fillStyle = "#f8e4bf";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#fff6e2";
    g.strokeStyle = "#b98a55";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(w / 2, h * 0.6);
    g.lineTo(w, 0);
    g.fill();
    g.stroke();
    g.fillStyle = "#b01c3e";
    g.beginPath();
    g.arc(w / 2, h * 0.56, 24, 0, 7);
    g.fill();
  }) }), 0.62, 0.36, 0.5);
  busta.rotation.set(-0.1, -0.25, -0.12);
  const renne = [];
  const gLargo = tubo([[-0.68, 0.02, 0], [-0.6, 0.04, 0], [-0.3, 0, 0], [0.15, 0, 0], [0.5, 0.08, 0], [0.62, 0.14, 0]], [0.02, 0.2, 0.25, 0.23, 0.21, 0.03], 22, 14);
  const gCollo = tubo([[0.38, 0.08, 0], [0.62, 0.36, 0], [0.74, 0.66, 0]], [0.19, 0.13, 0.11], 10, 10);
  const gMuso = tubo([[0.62, 0.7, 0], [0.72, 0.73, 0], [0.9, 0.68, 0], [1.08, 0.6, 0], [1.14, 0.59, 0]], [0.02, 0.135, 0.11, 0.075, 0.01], 16, 12);
  const gZampa = tubo([[0, 0.04, 0], [0.02, -0.3, 0], [-0.05, -0.62, 0], [0.02, -0.72, 0]], [0.1, 0.065, 0.04, 0.045], 12, 8);
  const gCorno = (s) => [
    tubo([[0.7, 0.8, s * 0.06], [0.6, 1.08, s * 0.2], [0.68, 1.4, s * 0.3], [0.86, 1.58, s * 0.27]], [0.032, 0.03, 0.024, 8e-3], 14, 6),
    tubo([[0.61, 1.06, s * 0.19], [0.78, 1.2, s * 0.24], [0.9, 1.3, s * 0.22]], [0.024, 0.02, 7e-3], 8, 6),
    tubo([[0.66, 1.34, s * 0.29], [0.54, 1.5, s * 0.36], [0.52, 1.62, s * 0.36]], [0.022, 0.018, 6e-3], 8, 6)
  ];
  const corna = [...gCorno(1), ...gCorno(-1)];
  for (const [x, z] of [[3.1, 0.5], [3.1, -0.5], [5, 0.5], [5, -0.5]]) {
    const r = new T3.Group();
    r.position.set(x, 0.1, z);
    for (const g of [gLargo, gCollo, gMuso]) metti(r, g, M.pelo);
    for (const g of corna) metti(r, g, M.corno);
    metti(r, palla, M.nero, 1.13, 0.6, 0, [0.045, 0.045, 0.05]);
    metti(r, palla, M.bianco, -0.7, 0.1, 0, [0.1, 0.09, 0.07]);
    for (const s of [-1, 1]) {
      metti(r, palla, M.nero, 0.84, 0.745, s * 0.092, [0.024, 0.028, 0.016]);
      metti(r, tubo([[0.66, 0.77, s * 0.09], [0.58, 0.84, s * 0.2], [0.52, 0.84, s * 0.3]], [0.03, 0.05, 6e-3], 8, 7), M.pelo);
    }
    metti(r, new T3.TorusGeometry(0.17, 0.035, 8, 20).rotateY(PI3 / 2).rotateZ(-0.7), M.rosso, 0.56, 0.28, 0);
    metti(r, palla, M.oro, 0.66, 0.13, 0, [0.055, 0.06, 0.055]);
    const zampe = [[0.38, 0.15], [0.38, -0.15], [-0.45, 0.15], [-0.45, -0.15]].map(([a, b], i) => {
      const p = metti(r, gZampa, M.pelo, a, -0.08, b);
      return [p, i];
    });
    slitta.add(r);
    renne.push({ r, zampe, y: 0.1, fase: caso(6) });
  }
  for (const z of [-0.24, 0.24]) metti(slitta, tubo([[1.4, 0.75, z], [2.4, 0.32, z], [3.6, 0.22, z * 1.2], [5.4, 0.28, z * 1.2]], [0.018, 0.018], 30, 5), M.oro);
  const lanterna = new T3.PointLight(16768168, 0, 16, 1.2);
  lanterna.position.set(0.6, 2.2, 4);
  slitta.add(lanterna);
  let fase = "via", t = 0, percorso, arrivo = 1, camera0, quandoArriva, giroFine = 0;
  const pos = v3(), tang = v3(), guarda = new T3.Matrix4(), q = new T3.Quaternion(), qFine = new T3.Quaternion();
  function vieni(camera, fatto) {
    camera0 = camera;
    const R = v3(1, 0, 0).applyQuaternion(camera.quaternion).setY(0).normalize(), F = v3(0, 0, -1).applyQuaternion(camera.quaternion).setY(0).normalize();
    const C = camera.position.clone().setY(0), stretto = min3(1, camera.aspect);
    const p = (f, r, y) => C.clone().addScaledVector(F, f).addScaledVector(R, r).setY(y);
    const D = stretto < 1 ? 21 : 17, h = Math.tan(camera.fov * PI3 / 360) * D;
    const s = stretto < 1 ? 0.5 : 1;
    const fine = camera.localToWorld(v3(stretto < 1 ? -0.35 : -1.3, -h * (stretto < 1 ? 0.2 : 0.26), -D));
    percorso = new T3.CatmullRomCurve3([p(150, 50, 40), p(105, 20, 36), p(82, -6 * s, 31), p(66, -20 * s, 27), p(46, -20 * s, 23), p(31, -11 * s, fine.y + 2.5), fine]);
    guarda.lookAt(v3(0, 0, 0), R.clone().addScaledVector(F, 0).cross(v3(0, 1, 0)).negate(), v3(0, 1, 0));
    const avanti = R.clone().addScaledVector(F, -0.42).normalize();
    qFine.setFromRotationMatrix(new T3.Matrix4().makeBasis(avanti, v3(0, 1, 0), avanti.clone().cross(v3(0, 1, 0))));
    fase = "arriva";
    t = 0;
    arrivo = 9.5;
    quandoArriva = fatto;
    tutto.visible = true;
  }
  function vai() {
    if (fase !== "fermo") {
      tutto.visible = false;
      fase = "via";
      return;
    }
    const R = v3(1, 0, 0).applyQuaternion(camera0.quaternion), F = v3(0, 0, -1).applyQuaternion(camera0.quaternion).setY(0).normalize();
    const a = tutto.position.clone();
    percorso = new T3.CatmullRomCurve3([
      a,
      a.clone().addScaledVector(R, 5).addScaledVector(F, 3).add(v3(0, 1.2, 0)),
      a.clone().addScaledVector(R, 17).addScaledVector(F, 25).add(v3(0, 10, 0)),
      a.clone().addScaledVector(R, 14).addScaledVector(F, 110).add(v3(0, 44, 0))
    ]);
    fase = "parte";
    t = 0;
  }
  const versoVolo = (d) => {
    const o = d.clone().normalize();
    const lato = o.clone().cross(v3(0, 1, 0)).normalize();
    return q.setFromRotationMatrix(new T3.Matrix4().makeBasis(o, lato.clone().cross(o), lato));
  };
  function aggiorna(ora, dt) {
    if (!tutto.visible) return;
    t += dt;
    if (fase === "arriva") {
      const k = min3(1, t / arrivo), u = 1 - (1 - k) ** 1.9;
      percorso.getPointAt(u, pos);
      percorso.getTangentAt(min3(0.999, u), tang);
      tutto.position.copy(pos);
      versoVolo(tang);
      tutto.quaternion.copy(q).slerp(qFine, morbido((k - 0.62) / 0.38));
      giroFine = morbido((k - 0.6) / 0.4);
      if (k === 1) {
        fase = "fermo";
        quandoArriva?.();
      }
    } else if (fase === "fermo") {
      tutto.quaternion.slerp(qFine, 0.1);
    } else if (fase === "parte") {
      const k = min3(1, t / 6.5), u = k ** 1.7;
      percorso.getPointAt(u, pos);
      percorso.getTangentAt(max3(2e-3, u), tang);
      tutto.position.copy(pos);
      tutto.quaternion.slerp(versoVolo(tang), min3(1, dt * 2.5));
      giroFine = 1 - morbido(k * 2.4);
      if (k === 1) {
        tutto.visible = false;
        fase = "via";
      }
    }
    lanterna.intensity = 26;
    slitta.position.y = 0.13 * sin3(ora * 1.7);
    slitta.rotation.z = 0.025 * sin3(ora * 1.3);
    babbo.rotation.y = PI3 / 2 * (1 - giroFine) + 0.1 * giroFine;
    testa.rotation.set(0.05 * sin3(ora * 2), 0.12 * sin3(ora * 0.9), 0.07 * sin3(ora * 1.6));
    saluta.rotation.z = -0.75 * giroFine + 0.28 * sin3(ora * 7) * giroFine;
    porge.rotation.x = -0.12 * giroFine;
    porge.rotation.z = 0.1 * sin3(ora * 2) * giroFine;
    busta.scale.setScalar(1e-3 + giroFine * (1 + 0.05 * sin3(ora * 4)));
    ponpon.position.y = 0.44 + 0.015 * sin3(ora * 6);
    const corsa = fase === "fermo" ? 2.2 : 9;
    for (const { r, zampe, y, fase: f } of renne) {
      r.position.y = y + 0.09 * sin3(ora * corsa * 0.5 + f);
      for (const [z, i] of zampe) z.rotation.z = (i < 2 ? 0.55 : -0.5) + 0.5 * sin3(ora * corsa + f + i % 2 * 0.7 + (i < 2 ? 0 : PI3));
    }
    if (fase !== "fermo" || caso() < 0.25) for (let i = 0; i < (fase === "fermo" ? 1 : 4); i++) {
      const p = slitta.localToWorld(v3(caso(1.4, -1.6), -0.4, caso(0.7, -0.7)));
      fuochi.scintilla(p, v3(caso(1, -1), caso(0.4, -1.2), caso(1, -1)), caso() < 0.6 ? COLORI.oro : COLORI.avorio, caso(2.2, 0.9), caso(0.42, 0.16));
    }
  }
  return { vieni, vai, aggiorna, get fase() {
    return fase;
  } };
}

// src/parigi.js
var NATALE = Date.parse("2026-12-25T00:00:00+01:00");
var CAPODANNO = Date.parse("2027-01-01T00:00:00+01:00");
var DURATA = 60;
var CHIAVE = "per-anna:parigi-v1";
var { min: min4, max: max4, PI: PI4 } = Math;
var morbido2 = (x) => {
  x = min4(1, max4(0, x));
  return x * x * (3 - 2 * x);
};
var due = (n) => String(n).padStart(2, "0");
function avvia(root, messaggi, { prova = "", memoria = true, rileggi, cuoriFinti = false } = {}) {
  const $ = (s) => root.querySelector(s);
  const fine = new AbortController(), ascolta = { signal: fine.signal };
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = $("canvas");
  const inizio = { natale: NATALE, fuochi: CAPODANNO }[prova];
  const scarto = inizio ? inizio - 6e3 - Date.now() : 0;
  const adesso = () => Date.now() + scarto;
  if (prova) memoria = false;
  let salvato = { trovate: [], natale: false, fuochi: false, cuori: [], inAttesa: [] };
  if (memoria) try {
    salvato = { ...salvato, ...JSON.parse(localStorage.getItem(CHIAVE) || "{}") };
  } catch {
  }
  const salva = () => {
    if (memoria) try {
      localStorage.setItem(CHIAVE, JSON.stringify(salvato));
    } catch {
    }
  };
  if (prova === "fuochi") salvato.natale = true;
  const lettere = messaggi.letterine.map((s) => s.trim()).filter(Boolean);
  salvato.trovate = salvato.trovate.filter((i) => i < lettere.length);
  const mostra = (s, si = true) => {
    const e = typeof s === "string" ? $(s) : s;
    e.hidden = !si;
    return e;
  };
  const modo = (m) => {
    root.dataset.modo = m;
  };
  modo("torre");
  const cifre = (el, testo) => {
    if (el.dataset.ora === testo) return;
    el.dataset.ora = testo;
    el.replaceChildren(...[...testo].map((c) => {
      const s = document.createElement("i");
      s.textContent = c;
      if (!/\d/.test(c)) s.className = c === "g" ? "giorni" : "punti";
      return s;
    }));
  };
  function conto(nome, quando) {
    const el = $(`[data-tempo=${nome}]`), manca = Math.ceil((quando - adesso()) / 1e3);
    const passato = manca <= 0;
    el.classList.toggle("passato", passato);
    if (passato) return true;
    const g = Math.floor(manca / 86400), resto = manca % 86400;
    const testo = `${due(Math.floor(resto / 3600))}:${due(Math.floor(resto / 60) % 60)}:${due(resto % 60)}`;
    cifre(el.querySelector(".cifre"), (g ? g + "g" : "") + testo);
    el.classList.toggle("vicino", manca <= 60);
    return false;
  }
  function contatore() {
    const n = salvato.trovate.length;
    $(".trovate b").textContent = `${n} di ${lettere.length}`;
    $(".trovate").setAttribute("aria-label", `Letterine trovate: ${n} di ${lettere.length}. Apri per rileggerle`);
  }
  const archivio = (/^https:\/\/[\w.-]+\.(firebasedatabase\.app|firebaseio\.com)/.exec((messaggi.cuori || "").trim()) || [""])[0];
  if (messaggi.cuori?.trim() && !archivio) console.warn("Cuori: l'indirizzo in messaggi.js non sembra quello di un Realtime Database");
  const conCuori = Boolean(archivio) || cuoriFinti;
  let cuoreOra = null;
  const testoCuore = (id) => id === "natale" ? "La lettera di Babbo Natale" : id === "capodanno" ? "La letterina del 31" : lettere[Number(id.slice(-2)) - 1] || id;
  function dipingiCuore() {
    const si = cuoreOra && salvato.cuori.includes(cuoreOra);
    $(".cuore").setAttribute("aria-pressed", String(Boolean(si)));
  }
  async function mandaCuore(id) {
    const si = salvato.cuori.includes(id);
    try {
      const r = await fetch(`${archivio}/cuori/${id}.json`, si ? { method: "PUT", body: JSON.stringify(testoCuore(id).slice(0, 190)), keepalive: true } : { method: "DELETE", keepalive: true });
      if (!r.ok) throw new Error(`risposta ${r.status}`);
      if (salvato.cuori.includes(id) !== si) return mandaCuore(id);
      salvato.inAttesa = salvato.inAttesa.filter((x) => x !== id);
      salva();
    } catch (errore) {
      console.warn("Cuore non ancora arrivato, riprovo più tardi:", errore.message);
    }
  }
  const smaltisci = () => {
    if (archivio && !prova) [...salvato.inAttesa].forEach(mandaCuore);
  };
  $(".cuore").addEventListener("click", () => {
    const id = cuoreOra;
    if (!id) return;
    const si = !salvato.cuori.includes(id);
    salvato.cuori = si ? [...salvato.cuori, id] : salvato.cuori.filter((x) => x !== id);
    dipingiCuore();
    if (!archivio || prova) return salva();
    const giaInVolo = salvato.inAttesa.includes(id);
    if (!giaInVolo) salvato.inAttesa.push(id);
    salva();
    mandaCuore(id);
  }, ascolta);
  window.addEventListener("online", smaltisci, ascolta);
  smaltisci();
  let leggendo = false, dopo = null, fuocoPrima = null;
  function leggi({ titolo, testo, piede = "", lunga = false, cuore = null }, allaFine) {
    cuoreOra = conCuori ? cuore : null;
    mostra(".cuore", Boolean(cuoreOra));
    mostra(".nota", Boolean(cuoreOra));
    dipingiCuore();
    leggendo = true;
    dopo = allaFine || null;
    fuocoPrima = root.ownerDocument.activeElement;
    const l = $(".lettura");
    l.classList.toggle("lunga", lunga);
    $(".foglio h2").textContent = titolo;
    $(".foglio .testo").replaceChildren(...testo.trim().split(/\n\s*\n/).map((b) => {
      const p2 = document.createElement("p");
      p2.textContent = b.trim();
      return p2;
    }));
    $(".foglio small").textContent = piede;
    $(".foglio").scrollTop = 0;
    l.classList.remove("aperta", "chiude");
    mostra(l);
    void l.offsetWidth;
    l.classList.add("aperta");
    setTimeout(() => $(".chiudi").focus({ preventScroll: true }), calmo ? 0 : 1300);
  }
  function chiudi() {
    if (!leggendo) return;
    const l = $(".lettura");
    l.classList.add("chiude");
    setTimeout(() => {
      mostra(l, false);
      leggendo = false;
      const f = dopo;
      dopo = null;
      fuocoPrima?.focus?.({ preventScroll: true });
      f?.();
    }, calmo ? 0 : 380);
  }
  $(".chiudi").addEventListener("click", chiudi, ascolta);
  $(".lettura").addEventListener("click", (e) => {
    if (e.target === e.currentTarget && $(".lettura").classList.contains("aperta")) chiudi();
  }, ascolta);
  function letterina(i) {
    const nuova = !salvato.trovate.includes(i);
    if (nuova) {
      salvato.trovate.push(i);
      salva();
      contatore();
    }
    parigi?.segna(i, true);
    leggi({ cuore: `letterina-${due(i + 1)}`, titolo: "Per Anna", testo: lettere[i], piede: `Letterina ${salvato.trovate.indexOf(i) + 1} di ${lettere.length}` }, () => {
      torna();
      if (nuova) brilla(salvato.trovate.length === lettere.length ? 14 : 5);
      if (nuova && salvato.trovate.length === lettere.length) avviso("Le hai trovate tutte");
    });
  }
  async function letteraBabbo(allaFine) {
    let testo = messaggi.natale;
    if (rileggi) try {
      testo = (await rileggi()).natale ?? testo;
    } catch {
    }
    salvato.natale = true;
    salva();
    leggi({ titolo: "Per Anna", testo: testo.trim() || "Buon Natale, Anna 💕", cuore: "natale", lunga: true, piede: "Consegnata da Babbo Natale" }, allaFine);
  }
  function raccolta() {
    const lista = $(".raccolta ul");
    lista.replaceChildren();
    const riga = (testo, fn, id) => {
      const li = document.createElement("li");
      const b = document.createElement(fn ? "button" : "span");
      b.textContent = testo;
      if (conCuori && salvato.cuori.includes(id)) b.className = "amata";
      if (fn) b.onclick = () => {
        mostra(".raccolta", false);
        fn();
      };
      li.append(b);
      lista.append(li);
    };
    if (adesso() >= NATALE && salvato.natale) riga("La lettera di Babbo Natale", () => letteraBabbo(), "natale");
    if (adesso() >= CAPODANNO && salvato.fuochi) riga("La letterina del 31", () => letteraCapodanno(), "capodanno");
    salvato.trovate.forEach((i) => riga(lettere[i], () => letterina(i), `letterina-${due(i + 1)}`));
    const n = lettere.length - salvato.trovate.length;
    if (n) riga(n === 1 ? "Una è ancora nascosta sulla torre" : `${n} sono ancora nascoste sulla torre`);
    mostra(".raccolta");
    $(".raccolta .indietro").focus({ preventScroll: true });
  }
  $(".trovate").addEventListener("click", raccolta, ascolta);
  $(".raccolta .indietro").addEventListener("click", () => {
    mostra(".raccolta", false);
    $(".trovate").focus();
  }, ascolta);
  root.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (leggendo) chiudi();
    else mostra(".raccolta", false);
  }, ascolta);
  let spegniAvviso;
  function avviso(testo, durata = 5) {
    const a = $(".invito");
    a.textContent = testo;
    a.classList.remove("via");
    clearTimeout(spegniAvviso);
    if (durata) spegniAvviso = setTimeout(() => a.classList.add("via"), durata * 1e3);
  }
  avviso("Gira la torre e cerca le letterine nascoste", 0);
  contatore();
  lettere.forEach((_, i) => {
    const b = document.createElement("button");
    b.textContent = `Letterina nascosta ${i + 1}`;
    b.onclick = () => vaiA(i);
    $(".tastiera").append(b);
  });
  let renderer, parigi, fuochi, babbo, scena, camera, frame = 0, vivo = true;
  const vista = { az: 0.42, el: -0.1, d: 64, y: 15.3 }, meta = { ...vista };
  let velAz = 0, fermoDa = 0, blocco = false, prima = null, scintillaFino = 0;
  let ora = 0, spettacolo = null, ultimo = 0, largo = 1, alto = 1;
  const brilla = (s) => {
    scintillaFino = max4(scintillaFino, ora + s);
  };
  const D0 = 64, DMIN = 10;
  const limiti = () => {
    meta.d = min4(70, max4(DMIN, meta.d));
    const k = min4(1, (meta.d - DMIN) / (D0 - DMIN));
    meta.y = min4(29.5 + (15.3 - 29.5) * k, max4(1.6 + (15.3 - 1.6) * k, meta.y));
    meta.el = min4(0.62, max4(-0.15, meta.el));
  };
  function vaiA(i) {
    if (leggendo) return;
    if (!parigi) return letterina(i);
    const { oggetto: o, giro } = parigi.lettere[i];
    prima = { ...meta };
    let g = giro + 0.22;
    g += Math.round((vista.az - g) / (2 * PI4)) * 2 * PI4;
    Object.assign(meta, { az: g, el: 0.02, d: 17, y: o.position.y });
    blocco = true;
    velAz = 0;
    setTimeout(() => letterina(i), calmo ? 0 : 950);
  }
  function torna() {
    blocco = false;
    if (prima) {
      meta.d = prima.d;
      meta.y = prima.y;
      meta.el = prima.el;
      prima = null;
    }
    fermoDa = ora;
  }
  function comandi() {
    const dita = /* @__PURE__ */ new Map();
    let mosso = 0, pizzico = 0;
    canvas.addEventListener("pointerdown", (e) => {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
      }
      dita.set(e.pointerId, [e.clientX, e.clientY]);
      if (dita.size === 1) mosso = 0;
      else {
        mosso = 99;
        pizzico = 0;
      }
      velAz = 0;
    }, ascolta);
    canvas.addEventListener("pointermove", (e) => {
      const p2 = dita.get(e.pointerId);
      if (!p2) {
        canvas.style.cursor = vicina(e) >= 0 ? "pointer" : "";
        return;
      }
      const dx = e.clientX - p2[0], dy = e.clientY - p2[1];
      dita.set(e.pointerId, [e.clientX, e.clientY]);
      fermoDa = ora;
      if (blocco) return;
      if (dita.size === 1) {
        mosso += Math.hypot(dx, dy);
        if (mosso < 6) return;
        velAz = -dx * 5.2 / max4(420, largo);
        meta.az += velAz;
        meta.el += dy * 1.5 / alto;
        meta.y += dy * meta.d * 0.8 / alto;
        if (mosso > 90 && !leggendo && $(".invito").textContent.startsWith("Gira")) $(".invito").classList.add("via");
      } else {
        const [a, b] = [...dita.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pizzico) avvicina(pizzico / l, (a[1] + b[1]) / 2);
        pizzico = l;
      }
      limiti();
    }, ascolta);
    const su = (e) => {
      if (!dita.delete(e.pointerId)) return;
      pizzico = 0;
      if (e.type === "pointerup" && mosso < 8 && !blocco) {
        velAz = 0;
        tocco(e);
      }
    };
    canvas.addEventListener("pointerup", su, ascolta);
    canvas.addEventListener("pointercancel", su, ascolta);
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      if (!blocco) {
        avvicina(Math.exp(max4(-60, min4(60, e.deltaY)) * 28e-4), e.clientY);
        fermoDa = ora;
      }
    }, { passive: false, ...ascolta });
    canvas.addEventListener("keydown", (e) => {
      const k = { ArrowLeft: [-0.18, 0], ArrowRight: [0.18, 0], ArrowUp: [0, 1.6], ArrowDown: [0, -1.6] }[e.key];
      if (e.key === "+" || e.key === "-") meta.d *= e.key === "+" ? 0.85 : 1.18;
      else if (!k) return;
      else {
        meta.az += k[0];
        meta.y += k[1];
      }
      e.preventDefault();
      fermoDa = ora;
      limiti();
    }, ascolta);
  }
  function avvicina(f, y) {
    const r = canvas.getBoundingClientRect(), ny = 1 - 2 * (y - r.top) / r.height, h = Math.tan(camera.fov * PI4 / 360);
    const d = min4(70, max4(DMIN, meta.d * f));
    meta.y += ny * h * (meta.d - d);
    meta.d = d;
    limiti();
  }
  const p = new T4.Vector3();
  function vicina(e) {
    if (spettacolo || blocco) return -1;
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let chi = -1, meglio = max4(26, 15 * D0 / vista.d);
    parigi.lettere.forEach(({ oggetto }, i) => {
      p.copy(oggetto.position).project(camera);
      const d = Math.hypot((p.x + 1) / 2 * r.width - x, (1 - p.y) / 2 * r.height - y);
      if (d < meglio) {
        meglio = d;
        chi = i;
      }
    });
    return chi;
  }
  function tocco(e) {
    if (babbo.fase === "fermo") return $(".annuncio button").click();
    const i = vicina(e);
    if (i >= 0) vaiA(i);
  }
  let natalePartito = false;
  function arrivaBabbo() {
    natalePartito = true;
    mostra(".raccolta", false);
    const consegna = () => {
      modo("babbo");
      mostra(".annuncio").classList.add("su");
    };
    if (!parigi) return consegna();
    modo("volo");
    blocco = true;
    velAz = 0;
    Object.assign(meta, { el: -0.08, d: D0, y: 15.3 });
    brilla(26);
    setTimeout(() => babbo.vieni(camera, consegna), 900);
  }
  $(".annuncio button").addEventListener("click", () => {
    if (leggendo) return;
    mostra(".annuncio", false);
    letteraBabbo(() => {
      babbo?.vai();
      blocco = false;
      fermoDa = ora;
      modo("torre");
    });
  }, ascolta);
  $("[data-tempo=natale] .rivedi").addEventListener("click", () => {
    if (!leggendo && !blocco) letteraBabbo();
  }, ascolta);
  function partonoFuochi() {
    if (spettacolo) return;
    mostra(".raccolta", false);
    mostra(".saluti", false);
    mostra(".ultima", false);
    mostra(".senza", false);
    spettacolo = { t: 0, scritta: false };
    modo("fuochi");
    cifre($(".fine .cifre"), `${Math.floor(DURATA / 60)}:${due(DURATA % 60)}`);
    if (!parigi) return;
    Object.assign(meta, { el: -0.1, d: D0, y: 15.3 });
    fuochi.togliScritta();
    fuochi.scrivi(DURATA);
    fuochi.preparaScritta(messaggi.scritta || "Sei bella");
  }
  function fineFuochi() {
    if (salvato.fuochi) return mostra(".saluti");
    mostra(".ultima");
    $(".ultima").focus({ preventScroll: true });
  }
  async function letteraCapodanno(allaFine) {
    let testo = messaggi.capodanno;
    if (rileggi) try {
      testo = (await rileggi()).capodanno ?? testo;
    } catch {
    }
    salvato.fuochi = true;
    salva();
    leggi({ titolo: "Per Anna", testo: (testo || "").trim() || "Buon anno, Anna 💕", cuore: "capodanno", lunga: true, piede: "La letterina del 31" }, allaFine);
  }
  $(".ultima").addEventListener("click", () => {
    if (leggendo) return;
    mostra(".ultima", false);
    letteraCapodanno(() => mostra(".saluti"));
  }, ascolta);
  $(".ancora").addEventListener("click", () => {
    spettacolo = null;
    partonoFuochi();
  }, ascolta);
  $("[data-tempo=capodanno] .rivedi").addEventListener("click", () => {
    if (!leggendo && !blocco) partonoFuochi();
  }, ascolta);
  $(".basta").addEventListener("click", () => {
    spettacolo = null;
    fuochi?.togliScritta();
    mostra(".saluti", false);
    mostra(".senza", false);
    modo("torre");
    fermoDa = ora;
  }, ascolta);
  let apertaDa = performance.now();
  function orologio() {
    const n = conto("natale", NATALE), c = conto("capodanno", CAPODANNO);
    const libera = !leggendo && !blocco && performance.now() - apertaDa > 2200;
    if (c && !salvato.fuochi && !spettacolo && libera) partonoFuochi();
    else if (n && CAPODANNO - adesso() > 9e4 && !natalePartito && !salvato.natale && libera) arrivaBabbo();
  }
  function spettacoloAvanza(dt) {
    const s = spettacolo;
    s.t += dt;
    const manca = max4(0, Math.ceil(DURATA - s.t));
    cifre($(".fine .cifre"), `${Math.floor(manca / 60)}:${due(manca % 60)}`);
    $(".fine .barra").style.transform = `scaleX(${max4(0, 1 - s.t / DURATA)})`;
    if (s.t < DURATA) return fuochi?.suona(s.t);
    if (!s.scritta) {
      s.scritta = true;
      modo("scritta");
      if (!parigi) {
        mostra(".senza");
      }
    }
    fuochi?.mostraScritta(s.t - DURATA - 1.4);
    if (!s.finito && s.t > DURATA + 8) {
      s.finito = true;
      fineFuochi();
    }
  }
  function misura() {
    largo = root.clientWidth;
    alto = root.clientHeight;
    if (!largo || !alto || !renderer) return;
    const dpr = min4(devicePixelRatio || 1, 2, Math.sqrt(26e5 / (largo * alto)));
    renderer.setPixelRatio(dpr);
    renderer.setSize(largo, alto, false);
    camera.aspect = largo / alto;
    camera.updateProjectionMatrix();
    const s = alto * dpr / (2 * Math.tan(camera.fov * PI4 / 360));
    parigi.scala(s);
    fuochi.scala(s);
    if (spettacolo) fuochi.preparaScritta(messaggi.scritta || "Sei bella");
  }
  function passo(dt) {
    ora += dt;
    if (!blocco) {
      if (Math.abs(velAz) > 4e-4 && ora - fermoDa > 0.03) {
        meta.az += velAz;
        velAz *= Math.exp(-dt * 4);
      }
      if (!calmo && !leggendo && !spettacolo && ora - fermoDa > 5) meta.az += dt * 0.055 * min4(1, (ora - fermoDa - 5) / 2);
      if (spettacolo && !calmo && ora - fermoDa > 5 && spettacolo.t < DURATA) meta.az += dt * 0.018;
    }
    const k = calmo ? 1 : 1 - Math.exp(-dt * (blocco ? 4.2 : 9));
    for (const n of ["az", "el", "d", "y"]) vista[n] += (meta[n] - vista[n]) * k;
    const r = vista.d * Math.cos(vista.el);
    const suolo = 0.8 + 5.2 * morbido2((r - 20) / 6);
    camera.position.set(Math.sin(vista.az) * r, max4(suolo, vista.y + vista.d * Math.sin(vista.el)), Math.cos(vista.az) * r);
    camera.lookAt(0, vista.y, 0);
    camera.updateMatrixWorld();
    const s = parigi.stato, verso = (nome, a, v4) => {
      s[nome] += (a - s[nome]) * (1 - Math.exp(-dt * v4));
    };
    const inScena = spettacolo && spettacolo.t < DURATA;
    verso("luce", spettacolo ? inScena ? 0.5 : 0.16 : 1, 1.6);
    verso("neve", spettacolo ? 0 : 1, 1.5);
    verso("scintilla", !calmo && (ora < scintillaFino || inScena && spettacolo.t % 24 > 15) ? 1 : 0, 2.5);
    if (spettacolo) spettacoloAvanza(dt);
    for (const l of parigi.lettere) l.oggetto.visible = !spettacolo;
    babbo.aggiorna(ora, dt);
    fuochi.aggiorna(ora);
    parigi.aggiorna(ora, dt, camera);
  }
  function disegna(t) {
    if (!vivo) return;
    frame = requestAnimationFrame(disegna);
    const dt = min4(0.12, max4(0, (t - ultimo) / 1e3));
    ultimo = t;
    passo(dt);
    renderer.render(scena, camera);
  }
  let osserva;
  const battito = setInterval(orologio, 200);
  try {
    const contesto = canvas.getContext("webgl2", { antialias: true, powerPreference: "high-performance" });
    if (!contesto) throw new Error("WebGL non disponibile");
    renderer = new T4.WebGLRenderer({ canvas, context: contesto, antialias: true });
    renderer.setClearColor(592156);
    scena = new T4.Scene();
    camera = new T4.PerspectiveCamera(40, 1, 0.5, 420);
    scena.add(camera);
    parigi = creaParigi(scena, lettere.length);
    fuochi = creaFuochi(scena, camera, parigi);
    babbo = creaBabbo(scena, fuochi);
    salvato.trovate.forEach((i) => parigi.segna(i, true));
    comandi();
    misura();
    osserva = new ResizeObserver(misura);
    osserva.observe(root);
    brilla(calmo ? 0 : 7);
    ultimo = performance.now();
    frame = requestAnimationFrame(disegna);
  } catch (errore) {
    console.warn("Torre 3D:", errore);
    parigi = fuochi = babbo = null;
    root.classList.add("senza3d");
    avviso("Qui la torre in 3D non può comparire, ma le letterine sì", 0);
    let ieri = performance.now();
    const piano = setInterval(() => {
      const q = performance.now();
      if (spettacolo) spettacoloAvanza((q - ieri) / 1e3);
      ieri = q;
    }, 250);
    fine.signal.addEventListener("abort", () => clearInterval(piano));
  }
  orologio();
  root.classList.add("pronta");
  return {
    ferma() {
      vivo = false;
      cancelAnimationFrame(frame);
      clearInterval(battito);
      fine.abort();
      osserva?.disconnect();
      scena?.traverse((o) => {
        o.geometry?.dispose();
        [o.material].flat().forEach((m) => m?.dispose?.());
      });
      renderer?.dispose();
    },
    // Usati solo per i controlli.
    prova: {
      pausa() {
        vivo = false;
        cancelAnimationFrame(frame);
        clearInterval(battito);
      },
      passo(dt, n = 1) {
        for (let i = 0; i < n; i++) passo(dt);
        renderer.render(scena, camera);
      },
      vista: (o) => {
        Object.assign(meta, o);
        Object.assign(vista, o);
      },
      vaiA,
      tocca: (i) => letterina(i),
      fuochi: partonoFuochi,
      babbo: arrivaBabbo,
      stato: () => ({ ora, spettacolo, fase: babbo?.fase, info: renderer.info.render })
    }
  };
}
export {
  avvia
};
