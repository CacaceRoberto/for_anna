// src/parigi.js
import * as T5 from "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.min.js";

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
    for (const [da, a, n2, colonne] of tratti) for (let k = 0; k < n2; k++) {
      const q2 = (j) => da + (a - da) * (1 - (1 - j / n2) ** 1.18);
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
    const n2 = 34, t0 = 0.1, passo = (PI - 2 * t0) / n2;
    for (let i = 0; i < n2; i++) {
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
  const n2 = lista.length, geo = new T.BufferGeometry();
  const pos = new Float32Array(n2 * 3), col = new Float32Array(n2 * 3), dati = new Float32Array(n2 * 3);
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
  for (const [w, y, n2] of [[3.88, 5.95, 13], [2.24, 11.7, 8], [0.75, 28.15, 3]]) for (let f = 0; f < 4; f++) for (let i = 0; i < n2; i++) {
    const x = (i / n2 * 2 - 1) * w, r = f * PI / 2;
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
  for (const [raggio, n2, alto] of [[27.5, 40, 1], [36, 46, 1.35], [47, 52, 1.6], [60, 58, 2.1]]) for (let i = 0; i < n2; i++) {
    const a = i / n2 * 2 * PI + raggio * 0.013;
    if (raggio < 30 && abs(sin(2 * a)) < 0.14) continue;
    case_.push({ a, r: raggio + caso(1.2), w: raggio * 2 * PI / n2 * caso(0.98, 0.84), h: caso(2.5, 1.8) * alto, tipo: i % 3 });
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
  const attr = (nome, n2, o) => geo.setAttribute(nome, new T2.InterleavedBufferAttribute(buf, n2, o));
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
  function stella2(p, vel, c, nasce, dura, misura, freno, peso, scia, crepita, spegni) {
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
    stella2(da, vel, c, ora, volo + 0.1, 0.62, freno, 3, 9, 0, 0.5);
    return ora + volo;
  }
  function scoppio(tipo, p, c, quando, grande = 1) {
    const c2 = pesca(TINTE), scia = grande > 0.8 ? 6 : 4;
    lampi.push([quando, c, tipo === "salice" ? 0.5 : 0.75 * grande]);
    metti(p, v2(0, 0, 0), COLORI.avorio, quando, 0.28, 7 * grande, 1, 0, 0, 1);
    const n2 = { sfera: 120, doppia: 140, salice: 90, anello: 72, palma: 18 }[tipo];
    for (let i = 0; i < n2; i++) {
      const y = 1 - 2 * (i + 0.5) / n2, a = i * 2.39996, k = sqrt(1 - y * y);
      let d = v2(k * cos2(a), y, k * sin2(a));
      if (tipo === "anello") {
        const [r, u] = assi();
        d = r.multiplyScalar(cos2(i / n2 * 2 * PI2)).add(u.multiplyScalar(sin2(i / n2 * 2 * PI2) * 0.82));
      }
      if (tipo === "palma") d.set(cos2(i * 2.4), caso(1, 0.35), sin2(i * 2.4)).normalize();
      const dentro = tipo === "doppia" && i % 5 < 2;
      const forza = grande * { sfera: 17, doppia: 18.5, salice: 12, anello: 17.5, palma: 14 }[tipo] * (dentro ? 0.5 : 1) * caso(1.06, 0.94);
      if (tipo === "salice") stella2(p, d.multiplyScalar(forza), COLORI.oro, quando, caso(4.4, 3.2), 0.72, 1.25, 3.4, 11, 0.7, 0.9);
      else if (tipo === "palma") stella2(p, d.multiplyScalar(forza), c, quando, 2.8, 1.15, 1.3, 4, 13, 0, 1);
      else stella2(p, d.multiplyScalar(forza), dentro ? c2 : c, quando, caso(3, 2.2), 0.95 * (0.7 + 0.3 * grande), 1.9, 2.1, scia, i % 3 ? 0 : 1, 1.05);
    }
  }
  function cuore(p, quando, grande = 1, c = COLORI.rosso) {
    const [r, u] = assi(), n2 = 88, freno = 2.5;
    lampi.push([quando, c, 1]);
    metti(p, v2(0, 0, 0), COLORI.avorio, quando, 0.3, 8 * grande, 1, 0, 0, 1);
    for (const [k, tinta, m] of [[1, c, 0.92], [0.7, COLORI.rosa, 0.7], [0.4, COLORI.avorio, 0.55]]) {
      const quanti = Math.round(n2 * k);
      for (let i = 0; i < quanti; i++) {
        const [x, y] = curva(i / quanti * 2 * PI2), f = 4.6 * grande * k * freno;
        const vel = r.clone().multiplyScalar(x * f).add(u.clone().multiplyScalar(y * f));
        stella2(p, vel, tinta, quando, caso(4.1, 3.7), m, freno, 0.32, 4, 0, 0.75);
      }
    }
  }
  function dallaTorre(y, c) {
    const [r] = assi();
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const vel = r.clone().multiplyScalar(s * (7 + i * 2.4)).add(v2(0, 13 - i * 1.7, 0));
      stella2(v2(0, y, 0), vel, c, ora + i * 0.07, 1.9, 0.7, 1, 8, 11, 0, 1);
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
    const n2 = punti.length, copie = 3, D = 46, h = Math.tan(camera.fov * PI2 / 360) * D;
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
                void main(){ float t=uT-dat.x; if(t<0.){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; vA=0.; vC=colore; return; } float e=1.-exp(-3.4*t);
                    vec3 p=mix(orig,position,e); p.y-=.05*sin(uT*1.4+dat.y*30.); p.x+=.05*cos(uT*1.1+dat.y*50.);
                    vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
                    float brilla=.5+.3*sin(uT*(2.+3.*dat.y)+dat.y*60.); brilla+=1.3*pow(max(0.,sin(uT*1.3+dat.y*90.)),24.);
                    vA=uForza*mix(1.2,brilla,smoothstep(.3,1.6,t)); vC=colore;
                    gl_PointSize=dat.z*uScala/-mv.z; }`,
      fragmentShader: PUNTO.replace("cuore*.32", "cuore*.26")
    }));
    scritta.frustumCulled = false;
    scritta.renderOrder = 9;
    scritta.position.z = -D;
    scritta.userData = { n: n2, partita: false };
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
      const [da, n2] = sporco;
      if (n2 >= N) buf.addUpdateRange(0, N * PASSO);
      else if (da + n2 <= N) buf.addUpdateRange(da * PASSO, n2 * PASSO);
      else {
        buf.addUpdateRange(da * PASSO, (N - da) * PASSO);
        buf.addUpdateRange(0, (da + n2 - N) * PASSO);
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
  const dono = new T3.Group();
  dono.position.set(0.62, 0.4, 0.62);
  dono.rotation.set(0.12, -0.45, -0.06);
  porge.add(dono);
  metti(dono, new T3.BoxGeometry(0.74, 0.58, 0.74), mat(10687535));
  metti(dono, new T3.BoxGeometry(0.76, 0.595, 0.11), M.oro);
  metti(dono, new T3.BoxGeometry(0.11, 0.595, 0.76), M.oro);
  for (const k of [-1, 1]) {
    const o = metti(dono, new T3.TorusGeometry(0.13, 0.035, 8, 18), M.oro, k * 0.14, 0.38, 0.02, [1.2, 0.75, 1]);
    o.rotation.z = k * 0.35;
  }
  metti(dono, palla, M.oro, 0, 0.34, 0.02, [0.07, 0.06, 0.07]);
  let conDono = true;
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
    conDono = true;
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
    dono.scale.setScalar(conDono ? 1e-3 + giroFine * (1 + 0.03 * sin3(ora * 4)) : 1e-3);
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
  function cedi(camera) {
    const p = dono.getWorldPosition(v3()), d = p.clone().applyMatrix4(camera.matrixWorldInverse).z * -1;
    p.project(camera);
    conDono = false;
    return { x: p.x, y: p.y, scala: 0.92 * 0.74 / 2.16 / d * Math.tan(15 * PI3 / 180) / Math.tan(camera.fov * PI3 / 360) };
  }
  function scalda(fai) {
    if (fase !== "via") return;
    tutto.visible = true;
    try {
      fai();
    } finally {
      tutto.visible = false;
    }
  }
  return { vieni, vai, aggiorna, cedi, scalda, get fase() {
    return fase;
  } };
}

// src/pacco.js
import * as T4 from "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.min.js";
var { sin: sin4, cos: cos4, PI: PI4, min: min4, max: max4, abs: abs2, exp: exp3, floor, hypot } = Math;
var v4 = (x, y, z) => new T4.Vector3(x, y, z);
var morbido2 = (x) => {
  x = min4(1, max4(0, x));
  return x * x * (3 - 2 * x);
};
var molla = (x) => {
  x = min4(1, max4(0, x));
  return 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
};
var tratto = (t, da, dura) => min4(1, max4(0, (t - da) / dura));
function striscia(col, righe) {
  const g = new T4.BufferGeometry(), pos = new Float32Array((col + 1) * (righe + 1) * 3), idx = [];
  for (let j = 1; j <= righe; j++) for (let i = 1; i <= col; i++) {
    const k = j * (col + 1) + i;
    idx.push(k - col - 2, k - col - 1, k, k - col - 2, k, k - 1);
  }
  g.setAttribute("position", new T4.BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.userData.posa = (punto2) => {
    let n2 = 0;
    for (let j = 0; j <= righe; j++) for (let i = 0; i <= col; i++) {
      const p = punto2(2 * i / col - 1, j / righe);
      pos[n2++] = p[0];
      pos[n2++] = p[1];
      pos[n2++] = p[2];
    }
    g.attributes.position.needsUpdate = true;
    g.computeVertexNormals();
  };
  return g;
}
function stampa(fondo, oro, lato, disegna) {
  const fai = (base, segno) => disegno(lato, lato, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, lato, lato);
    g.fillStyle = g.strokeStyle = segno;
    disegna(g, lato);
  });
  const colore = fai(fondo, oro), metallo = fai("#000", "#fff");
  metallo.colorSpace = T4.NoColorSpace;
  for (const t of [colore, metallo]) {
    t.wrapS = t.wrapT = T4.RepeatWrapping;
    t.anisotropy = 8;
  }
  return [colore, metallo];
}
var falce = (g, x, y, r, giro = -0.5) => {
  g.save();
  g.translate(x, y);
  g.rotate(giro);
  g.beginPath();
  g.arc(0, 0, r, 0.62, 2 * PI4 - 0.62);
  g.arc(r * 0.44, 0, r * 0.69, 2 * PI4 - 0.99, 0.99, true);
  g.closePath();
  g.fill();
  g.restore();
};
var stella = (g, x, y, r) => {
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = i * PI4 / 4, k = i % 2 ? r * 0.3 : r;
    g.lineTo(x + sin4(a) * k, y - cos4(a) * k);
  }
  g.fill();
};
var RUMORE = `
    float rnd(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(rnd(i),rnd(i+vec2(1.,0.)),f.x),mix(rnd(i+vec2(0.,1.)),rnd(i+1.),f.x),f.y); }
    vec2 storto(vec2 p){ return p + .2*(vec2(vn(p*3.+7.),vn(p*3.+31.))-.5) + .06*(vec2(vn(p*13.),vn(p*13.+9.))-.5) + .022*(vec2(vn(p*46.),vn(p*46.+5.))-.5); }`;
function creaPacco(renderer, calmo) {
  const scena = new T4.Scene(), camera = new T4.PerspectiveCamera(30, 1, 0.5, 60);
  renderer.shadowMap.enabled = true;
  const studio = new T4.Scene();
  studio.add(new T4.Mesh(new T4.SphereGeometry(20, 24, 16), new T4.ShaderMaterial({
    side: T4.BackSide,
    vertexShader: "varying float y; void main(){ y=normalize(position).y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "varying float y; void main(){ gl_FragColor=vec4(mix(vec3(.16,.07,.09),vec3(.05,.06,.16),smoothstep(-.4,.7,y)),1.); }"
  })));
  const lampada = (c, f, x, y, z, w2, h) => {
    const o = new T4.Mesh(new T4.PlaneGeometry(w2, h), new T4.MeshBasicMaterial({ color: new T4.Color(c).multiplyScalar(f), side: T4.DoubleSide }));
    o.position.set(x, y, z);
    o.lookAt(0, 0, 0);
    studio.add(o);
  };
  lampada(16769981, 9, 7, 8, 7, 5, 7);
  lampada(13621503, 5, -9, 4, 4, 3, 8);
  lampada(16757367, 7, 4, 3, -9, 8, 3);
  lampada(16777215, 6, -2, 11, 2, 6, 2.4);
  lampada(16768948, 1.25, 1, 0, 14, 15, 11);
  lampada(16768948, 1.6, 0, 11, -8, 14, 6);
  lampada(16773852, 5, 4.5, 6, 11, 2.2, 4);
  for (let i = 0; i < 16; i++) lampada(i % 3 ? 16761466 : 16771536, 16, 10 * cos4(i * 2.4), caso(5, -4), 10 * sin4(i * 2.4), 0.6, 0.6);
  const pmrem = new T4.PMREMGenerator(renderer);
  scena.environment = pmrem.fromScene(studio, 0.015).texture;
  scena.environmentIntensity = 0.8;
  pmrem.dispose();
  scena.add(new T4.HemisphereLight(16772604, 7161200, 0.75));
  const sole = new T4.DirectionalLight(16768958, 2.5);
  sole.position.set(3.4, 7, 5.5);
  sole.castShadow = true;
  sole.shadow.mapSize.set(1024, 1024);
  Object.assign(sole.shadow.camera, { left: -3.2, right: 3.2, bottom: -2.4, top: 4.4, near: 1, far: 16 });
  sole.shadow.normalBias = 0.02;
  sole.shadow.bias = -6e-4;
  sole.shadow.radius = 4;
  sole.shadow.intensity = 0.7;
  const controluce = new T4.DirectionalLight(16756858, 2.1);
  controluce.position.set(3, 4, -5);
  const lunare = new T4.DirectionalLight(12174591, 1.1);
  lunare.position.set(-5, 3, 3);
  const interno = new T4.PointLight(16763271, 0, 6, 1.6);
  interno.position.set(0, 0.5, 0);
  scena.add(sole, controluce, lunare, interno);
  let foto = null, sfoca = 0, sfocaMeta = 0, giri = 0;
  const fondo = new T4.Mesh(new T4.PlaneGeometry(2, 2), new T4.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: { uFoto: { value: null }, uS: { value: 0 }, uAspetto: { value: 1 } },
    vertexShader: "varying vec2 p; void main(){ p=uv; gl_Position=vec4(position.xy,1.,1.); }",
    fragmentShader: `uniform sampler2D uFoto; uniform float uS,uAspetto; varying vec2 p;
            void main(){ vec3 c=vec3(0.); float n=0., r=.030*uS;
                for(int i=0;i<22;i++){ float a=float(i)*2.39996, d=sqrt((float(i)+.5)/22.);
                    vec3 q=textureLod(uFoto,p+r*d*vec2(cos(a)/uAspetto,sin(a)),uS*3.2).rgb; float w=1.+3.*dot(q,vec3(.4)); c+=q*w; n+=w; }
                c/=n; float vig=smoothstep(1.15,.25,length((p-.5)*vec2(1.5,1.25)));
                gl_FragColor=vec4(c*mix(1.,.34+.4*vig,uS),1.); }`
  }));
  fondo.frustumCulled = false;
  fondo.renderOrder = -100;
  scena.add(fondo);
  const pacco = new T4.Group(), dentro = new T4.Group();
  scena.add(pacco);
  pacco.add(dentro);
  const mesh = (padre, g, m, x = 0, y = 0, z = 0, ombra = true) => {
    const o = new T4.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = ombra;
    padre.add(o);
    return o;
  };
  const [notte, notteOro] = stampa("#1b2059", "#ffcf82", 512, (g, L) => {
    falce(g, L * 0.5, L * 0.5, L * 0.2);
    stella(g, L * 0.6, L * 0.44, L * 0.05);
    for (let i = 0; i < 34; i++) {
      const a = i * 2.4, r = L * (0.27 + 0.021 * i ** 0.95);
      stella(g, L / 2 + cos4(a) * r, L / 2 + sin4(a) * r, L * (8e-3 + 0.014 * (i * 7 % 5) / 5));
    }
    g.lineWidth = L * 0.012;
    g.strokeRect(L * 0.045, L * 0.045, L * 0.91, L * 0.91);
  });
  const velluto = new T4.MeshPhysicalMaterial({ map: notte, metalnessMap: notteOro, metalness: 1, roughness: 0.62, sheen: 0.7, sheenColor: new T4.Color(6976767), sheenRoughness: 0.5 });
  const blu = new T4.MeshPhysicalMaterial({ color: 1777753, roughness: 0.7, sheen: 0.7, sheenColor: new T4.Color(6976767), sheenRoughness: 0.5 });
  const raso = new T4.MeshPhysicalMaterial({ color: 16179145, roughness: 0.5, sheen: 0.5, sheenColor: new T4.Color(16771288), side: T4.DoubleSide });
  const oro = new T4.MeshStandardMaterial({ color: 16762214, metalness: 1, roughness: 0.2, envMapIntensity: 1.35 });
  const scatola = new T4.Group();
  pacco.add(scatola);
  const S = 1, H = 1.24, B = -0.8;
  mesh(scatola, new T4.BoxGeometry(1.88, 0.06, 1.88), raso, 0, B + 0.03, 0);
  for (let f = 0; f < 4; f++) {
    const g = new T4.Group();
    g.rotation.y = f * PI4 / 2;
    scatola.add(g);
    mesh(g, new T4.BoxGeometry(2 * S, H, 0.05), [blu, blu, blu, blu, velluto, raso], 0, B + H / 2, S - 0.025);
  }
  const coperchio = new T4.Group();
  pacco.add(coperchio);
  mesh(coperchio, new T4.BoxGeometry(2.1, 0.34, 2.1), [blu, blu, velluto, raso, blu, blu], 0, 0, 0);
  for (const y of [-0.155, 0.155]) for (let f = 0; f < 4; f++) {
    const o = mesh(coperchio, new T4.BoxGeometry(2.13, 0.025, 0.025), oro, sin4(f * PI4 / 2) * 1.052, y, cos4(f * PI4 / 2) * 1.052);
    o.rotation.y = f * PI4 / 2;
  }
  const COPERCHIO = B + H + 0.15;
  const [rosso, rossoOro] = stampa("#a3142f", "#ffd083", 512, (g, L) => {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const x = (i + j % 2 * 0.5 + 0.25) % 4 * L / 4, y = (j + 0.5) * L / 4;
      for (const dx of [-L, 0, L]) (i + j) % 2 ? falce(g, x + dx, y, L * 0.043) : stella(g, x + dx, y, L * 0.05);
      for (const dx of [-L, 0, L]) {
        g.beginPath();
        g.arc(x + L / 8 + dx, y + L / 8, L * 6e-3, 0, 7);
        g.fill();
      }
    }
  });
  const facce = [];
  const PW = 2.16, PH = 1.62, PY = B - 0.01 + PH / 2;
  function faccia(w2, h, posa, semi) {
    const gruppo = new T4.Group();
    posa(gruppo);
    pacco.add(gruppo);
    const tolti = { value: semi.map(() => 0) }, uSemi = { value: semi.map((s) => new T4.Vector2(...s)) };
    const pezzi = semi.map((s, i) => {
      const uni = { uStrappo: { value: 0 }, uDir: { value: new T4.Vector2(0, 1) }, uCentro: { value: new T4.Vector2(...s) }, uMio: { value: i }, uSemi, uTolti: tolti, uVia: { value: 1 } };
      const m = new T4.MeshStandardMaterial({ map: rosso, metalnessMap: rossoOro, metalness: 1, roughness: 0.4, envMapIntensity: 0.75, side: T4.DoubleSide });
      m.onBeforeCompile = (p) => {
        Object.assign(p.uniforms, uni);
        p.vertexShader = p.vertexShader.replace("#include <common>", `#include <common>
                    uniform float uStrappo; uniform vec2 uDir,uCentro; varying vec2 vF;`).replace("#include <beginnormal_vertex>", `vF=position.xy;
                    float sL=dot(position.xy-uCentro,uDir), fr=1.0*(1.-2.1*uStrappo), sA=max(0.,sL-fr), an=sA/.27;
                    vec3 objectNormal = sA>0. ? vec3(-uDir*sin(an),cos(an)) : vec3(normal);`).replace("#include <begin_vertex>", `vec3 transformed=position;
                    if(sA>0.){ float rr=.27+.012*an; transformed.xy+=uDir*(fr+rr*sin(an)-sL); transformed.z+=rr*(1.-cos(an)); }`);
        p.fragmentShader = p.fragmentShader.replace("#include <common>", `#include <common>
                    #define NS ${semi.length}
                    uniform vec2 uSemi[NS]; uniform float uTolti[NS]; uniform int uMio; uniform float uVia; varying vec2 vF; ${RUMORE}`).replace("#include <map_fragment>", `
                    vec2 q=storto(vF); float mio=distance(q,uSemi[uMio]), altro=99., via=0.;
                    for(int i=0;i<NS;i++){ if(i==uMio) continue; float d=distance(q,uSemi[i]); if(d<altro){ altro=d; via=uTolti[i]; } }
                    if(altro<mio || uVia<.01) discard;
                    #include <map_fragment>
                    float orlo = max(via,uTolti[uMio])*(1.-smoothstep(.018,.045,altro-mio+.016*vn(vF*60.)));
                    float carta = gl_FrontFacing ? orlo : 1.;
                    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.90,.80,.72), carta);`).replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor*=1.-carta;").replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.85,carta);");
      };
      m.customProgramCacheKey = () => "carta" + semi.length;
      const g = new T4.PlaneGeometry(w2, h, 26, 22), uv = g.attributes.uv;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * w2 / 1.7, uv.getY(k) * h / 1.7);
      const o = mesh(gruppo, g, m);
      o.castShadow = false;
      return { o, uni, i, stato: "su", t: 0, vel: v4(), giro: v4() };
    });
    facce.push({ gruppo, pezzi, tolti, semi, w: w2, h });
  }
  const lato = (a) => (g) => {
    g.rotation.y = a;
    g.position.set(sin4(a) * PW / 2, PY, cos4(a) * PW / 2);
  };
  faccia(PW, PH, lato(0), [[-0.72, 0.42], [0.02, 0.52], [0.74, 0.3], [-0.5, -0.4], [0.4, -0.45]]);
  faccia(PW, PH, lato(PI4 / 2), [[-0.6, 0.4], [0.35, 0.42], [-0.45, -0.42], [0.55, -0.35]]);
  faccia(PW, PH, lato(PI4), [[-0.55, 0], [0.55, 0]]);
  faccia(PW, PH, lato(-PI4 / 2), [[-0.6, 0.35], [0.4, 0.4], [0, -0.45]]);
  faccia(PW, PW, (g) => {
    g.rotation.x = -PI4 / 2;
    g.position.y = PY + PH / 2;
  }, [[-0.55, 0.55], [0.55, 0.5], [-0.5, -0.5], [0.55, -0.55]]);
  const tuttiPezzi = facce.flatMap((f) => f.pezzi.map((p) => (p.faccia = f, p)));
  const CIMA = PY + PH / 2;
  function strappa(p, forza = [0, 1]) {
    if (p.stato !== "su") return false;
    p.stato = "arriccia";
    p.t = 0;
    p.faccia.tolti.value[p.i] = 1;
    const l = hypot(...forza) || 1;
    p.uni.uDir.value.set(-forza[0] / l, -forza[1] / l);
    p.tira = forza.map((x) => x / l);
    const q = v4(p.faccia.semi[p.i][0], p.faccia.semi[p.i][1], 0.1);
    p.faccia.gruppo.localToWorld(q);
    for (let i = 0; i < 7; i++) scintilla(q, v4(caso(1.4, -1.4), caso(1.8, -0.2), caso(1.5, 0.3)), i % 2 ? 16766604 : 16777215, caso(0.9, 0.5), caso(0.07, 0.03), 2.2);
    return true;
  }
  const setaMat = new T4.MeshPhysicalMaterial({ color: 15908203, metalness: 0.5, roughness: 0.27, sheen: 0.3, sheenColor: new T4.Color(16773320), side: T4.DoubleSide });
  const fasce = [0, 1, 2, 3].map((f) => {
    const g = striscia(4, 44), a = f * PI4 / 2, d = [sin4(a), cos4(a)], o = mesh(pacco, g, setaMat);
    return { g, d, o, ampia: 0.14, fase: f * 1.7 };
  });
  const fiocco = new T4.Group();
  fiocco.position.set(0, CIMA + 0.2, 0.05);
  fiocco.rotation.x = -0.32;
  fiocco.scale.setScalar(0.6);
  pacco.add(fiocco);
  const asole = [[1, 1, 0], [-1, 1, 0], [1, 0.74, 1], [-1, 0.74, 1]].map(([s, k, su]) => ({ g: striscia(8, 36), s, k, su }));
  asole.forEach((a) => mesh(fiocco, a.g, setaMat));
  const code = [-1, 1].map((s) => ({ g: striscia(4, 40), s, o: null }));
  code.forEach((c) => {
    c.o = mesh(pacco, c.g, setaMat);
  });
  const nodo = mesh(fiocco, new T4.SphereGeometry(0.24, 20, 14), setaMat, 0, 0, 0.16);
  nodo.scale.set(1.1, 0.9, 0.8);
  function posaNastro(k) {
    const legato = 1 - morbido2(k / 0.3);
    asole.forEach(({ g, s, k: m, su }) => g.userData.posa((u, w2) => {
      const a = PI4 * w2, l = (0.12 + 0.88 * legato) * m;
      return [s * 1.62 * sin4(a) * l, (0.36 * sin4(2 * a) + 0.16 * sin4(a)) * l + u * (0.12 + 0.17 * sin4(a)) * (0.4 + 0.6 * legato) + su * 0.3 * sin4(a) * l, 0.5 * sin4(2 * a) * l + 0.1 * u * u - su * 0.16];
    }));
    const cade = morbido2((k - 0.22) / 0.78), giu2 = -5.4 * max4(0, k - 0.3) ** 1.7;
    fiocco.scale.setScalar(0.6 * (1 - 0.75 * morbido2((k - 0.15) / 0.3)));
    fiocco.visible = k < 0.45;
    code.forEach(({ g, s }) => g.userData.posa((u, w2) => {
      const l = w2 * (1.75 + 1.1 * morbido2(k / 0.3)), piega = max4(0, l - 1.02), z = min4(l, 1.02) * 1.06;
      const x = s * (0.1 + 0.3 * l + 0.07 * sin4(l * 5)), y = CIMA + 0.05 + 0.07 * sin4(l * 4.2) * (piega ? 0.3 : 1) - piega * 0.95;
      const taglio = w2 > 0.97 ? 0.07 * (1 - abs2(u)) : 0;
      const fx = s * (0.4 + l * 0.8 + cade * 1.2), fy = CIMA + 0.5 * sin4(l * 2.6 + k * 7) + giu2, fz = 0.8 + l * 0.5 + cade * 1.4;
      const m = morbido2(k * 2.2 - 0.2);
      return [x + (fx - x) * m + u * 0.115, y + (fy - y) * m + taglio, z + 0.035 * (piega > 0) + (fz - z) * m];
    }));
    fasce.forEach(({ g, d, ampia, fase: fase2 }) => g.userData.posa((u, w2) => {
      const l = w2 * (1.09 + PH), r = min4(l, 1.105), giuLato = max4(0, l - 1.105);
      const gonfia = 0.02 + 0.012 * sin4(l * 3 + fase2);
      const hx = d[0] * (r + (giuLato > 0 ? gonfia : 0)), hz = d[1] * (r + (giuLato > 0 ? gonfia : 0)), hy = CIMA + 0.025 - giuLato;
      const m = morbido2(k * 2 - (1 - w2) * 0.7);
      const onda = 0.28 * sin4(l * 2.7 + k * 9 + fase2);
      const fx = d[0] * (0.5 + l * 0.75 + cade * 2) + d[1] * onda, fz = d[1] * (0.5 + l * 0.75 + cade * 1.6) + d[0] * onda + cade, fy = CIMA + 0.35 * sin4(l * 2.2 + fase2) + 0.3 + giu2;
      return [hx + (fx - hx) * m + d[1] * u * ampia, hy + (fy - hy) * m, hz + (fz - hz) * m - d[0] * u * ampia];
    }));
    const c = k < 1;
    code.forEach((x) => {
      x.o.visible = c;
    });
    fasce.forEach((x) => {
      x.o.visible = c;
    });
  }
  function griglia(col, righe, campione) {
    const pos = [], tinte = [], idx = [];
    for (let j = 0; j <= righe; j++) for (let i = 0; i <= col; i++) {
      const [x, y, z, c] = campione(2 * i / col - 1, j / righe), k = j * (col + 1) + i;
      pos.push(x, y, z);
      tinte.push(c.r, c.g, c.b);
      if (i && j) idx.push(k - col - 2, k - col - 1, k, k - col - 2, k, k - 1);
    }
    const g = new T4.BufferGeometry();
    g.setAttribute("position", new T4.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new T4.Float32BufferAttribute(tinte, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }
  const vivo = new T4.MeshPhongMaterial({ color: 16777215, vertexColors: true, shininess: 18, specular: 2102554, side: T4.DoubleSide });
  const petalo = griglia(12, 9, (u, w2) => {
    const bordo2 = w2 ** 5, a = u * (0.96 + 0.16 * sin4(PI4 * w2)), r = 0.09 + 0.74 * sin4(w2 * 1.52) + bordo2 * (0.19 + 0.04 * cos4(7 * u)) + 0.115 * u * w2;
    const c = new T4.Color(3277596).lerp(new T4.Color(15537733), w2 ** 2.5).lerp(new T4.Color(16745089), bordo2 ** 4 * 0.57).multiplyScalar(1 - 0.24 * u * u + 0.035 * sin4(11 * u + w2));
    return [r * cos4(a), r * sin4(a), 0.96 * w2 + 0.25 * sin4(PI4 * w2) - (0.26 * u * u + 0.035 * cos4(6 * u)) * w2 * w2, c];
  });
  const foglia = griglia(6, 10, (u, w2) => {
    const l = sin4(PI4 * w2) ** 0.84;
    return [u * l * 0.31, w2, l * (0.14 - 0.11 * abs2(u)) - 0.16 * w2 * w2, new T4.Color(u === 0 ? 6918728 : 3240277).multiplyScalar(0.3 + 0.68 * w2)];
  });
  const curvaCuore = (a) => v4(1.5 * sin4(a) ** 3, 2.06 + 1.5 / 16 * (13 * cos4(a) - 5 * cos4(2 * a) - 2 * cos4(3 * a) - cos4(4 * a)), -0.42 - 0.1 * cos4(a));
  const ROSE = [];
  {
    const passi = 600, lung = [0];
    for (let k = 1; k <= passi; k++) lung.push(lung[k - 1] + curvaCuore(PI4 + k / passi * 2 * PI4).distanceTo(curvaCuore(PI4 + (k - 1) / passi * 2 * PI4)));
    const NR = 18;
    for (let n2 = 0, k = 0; n2 < NR; n2++) {
      const meta = (n2 + 0.5) / NR * lung[passi];
      while (lung[k] < meta) k++;
      const a = PI4 + k / passi * 2 * PI4;
      ROSE.push([a, a < 2 * PI4 ? PI4 : 3 * PI4, 0.345 + 0.03 * sin4(n2 * 5)]);
    }
  }
  const PET = 27;
  const petali = new T4.InstancedMesh(petalo, vivo, ROSE.length * PET);
  petali.castShadow = petali.receiveShadow = true;
  petali.frustumCulled = false;
  dentro.add(petali);
  const o3 = new T4.Object3D();
  const rose = ROSE.map(([a, da, s], i) => {
    const fine = curvaCuore(a), su = v4(fine.x * 0.3 + 0.1 * sin4(i * 3), (fine.y - 1.9) * 0.16 + 0.1 * cos4(i * 5), 1).normalize();
    const q = new T4.Quaternion().setFromUnitVectors(v4(0, 0, 1), su).multiply(new T4.Quaternion().setFromAxisAngle(v4(0, 0, 1), i * 2.4));
    for (let j = 0; j < PET; j++) petali.setColorAt(i * PET + j, new T4.Color([16769998, 16762810, 15977471, 16772846, 15192815, 16764077][i % 6]).multiplyScalar(0.93 + 0.07 * sin4(j * 4 + i)));
    const fuori = Math.atan2(fine.y - 1.95, fine.x);
    const foglie = [0.5, -0.55, PI4 + 0.4].map((g, k) => {
      const f = mesh(dentro, foglia, vivo);
      f.position.copy(fine).add(v4(0, 0, -0.1));
      f.rotation.set(caso(0.35, -0.2), caso(0.4, -0.4), fuori - PI4 / 2 + g);
      return [f, k < 2 ? caso(0.78, 0.62) : caso(0.56, 0.46)];
    });
    return { a, da, q, s, i, foglie, ritardo: 0.2 + (1 - abs2(a - da) / PI4) * 0.9 + 0.05 * (i % 2) };
  });
  const NEB = 170, nebbia = new T4.InstancedMesh(new T4.IcosahedronGeometry(1, 1), new T4.MeshPhongMaterial({ color: 16773597 }), NEB), rametti = [];
  nebbia.frustumCulled = false;
  dentro.add(nebbia);
  for (let i = 0; i < NEB; i++) {
    const g = floor(i / 10), a = PI4 + (g + 0.5) / 17 * 2 * PI4, p = curvaCuore(a), fuori = v4(p.x, p.y - 1.95, 0).normalize(), k = i % 10 * 2.4, d = 0.062 * Math.sqrt(i % 10);
    p.addScaledVector(fuori, g % 3 === 1 ? -0.3 : 0.36);
    rametti.push([p.add(v4(d * cos4(k), d * sin4(k), 0.06 + 0.07 * sin4(k * 2))), 0.026 + 0.011 * sin4(i * 3), 1.2 + abs2(sin4(g * 4)) * 0.6]);
  }
  function sboccia(t2) {
    let n2 = 0;
    const m = new T4.Matrix4();
    for (const { a, da, q, s, foglie, ritardo } of rose) {
      const sale = morbido2(tratto(t2, ritardo, 1.5)), pos = curvaCuore(da + (a - da) * sale), g = s * morbido2(tratto(t2, ritardo, 0.8));
      pos.y -= 0.7 * (1 - morbido2(tratto(t2, ritardo, 0.7)));
      m.compose(pos, q, v4(1, 1, 1).multiplyScalar(max4(1e-4, g)));
      for (let j = 0; j < PET; j++) {
        const f = j / (PET - 1), apre = morbido2((t2 - ritardo - 0.7 - 0.04 * j) / 1.3), r = (0.075 + 0.92 * f ** 1.25) * (0.42 + 0.58 * apre);
        o3.rotation.set(0, 0.15 * f * apre - 0.19 * (1 - apre), j * 2.4 + 0.22 * sin4(j), "ZXY");
        o3.position.set(0, 0, 0.45 * (1 - f));
        o3.scale.set(r, r * (1.04 + 0.09 * sin4(j)), 1 - 0.19 * f);
        o3.updateMatrix();
        petali.setMatrixAt(n2++, o3.matrix.premultiply(m));
      }
      for (const [f, k] of foglie) f.scale.setScalar(max4(1e-4, k * morbido2(tratto(t2, ritardo + 1.3, 0.8))));
    }
    petali.instanceMatrix.needsUpdate = true;
    rametti.forEach(([p, r, da], i) => nebbia.setMatrixAt(i, (m.makeScale(1, 1, 1), o3.position.copy(p), o3.rotation.set(0, 0, 0), o3.scale.setScalar(max4(1e-4, r * morbido2(tratto(t2, da + 0.7, 0.7)))), o3.updateMatrix(), o3.matrix)));
    nebbia.instanceMatrix.needsUpdate = true;
  }
  const busta = new T4.Group();
  dentro.add(busta);
  const carta = new T4.MeshStandardMaterial({ color: 16777215, roughness: 0.75, map: disegno(512, 352, (g, w2, h) => {
    g.fillStyle = "#f8e4bf";
    g.fillRect(0, 0, w2, h);
    g.fillStyle = "#efd2a0";
    g.beginPath();
    g.moveTo(0, h);
    g.lineTo(w2 / 2, h * 0.46);
    g.lineTo(w2, h);
    g.fill();
    g.fillStyle = "#fff6e2";
    g.strokeStyle = "#c0935c";
    g.lineWidth = 5;
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(w2 / 2, h * 0.6);
    g.lineTo(w2, 0);
    g.fill();
    g.stroke();
    g.strokeRect(4, 4, w2 - 8, h - 8);
  }) });
  const bordoCarta = new T4.MeshStandardMaterial({ color: 15323044, roughness: 0.8 });
  mesh(busta, new T4.BoxGeometry(1.06, 0.73, 0.03), [bordoCarta, bordoCarta, bordoCarta, bordoCarta, carta, bordoCarta]);
  const sagomaCuore = new T4.Shape();
  for (let i = 0; i <= 60; i++) {
    const a = i / 60 * 2 * PI4;
    sagomaCuore[i ? "lineTo" : "moveTo"](0.105 * sin4(a) ** 3, 0.105 / 16 * (13 * cos4(a) - 5 * cos4(2 * a) - 2 * cos4(3 * a) - cos4(4 * a)));
  }
  const sigillo = mesh(busta, new T4.ExtrudeGeometry(sagomaCuore, { depth: 0.02, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 4 }), new T4.MeshPhysicalMaterial({ color: 11539503, roughness: 0.3, clearcoat: 0.6 }), 0, -0.055, 0.02);
  sigillo.castShadow = false;
  const cof = new T4.Group(), coperchietto = new T4.Group();
  dentro.add(cof);
  const bordeaux = new T4.MeshPhysicalMaterial({ color: 5638690, roughness: 0.8, envMapIntensity: 0.45, sheen: 0.7, sheenColor: new T4.Color(12728920), sheenRoughness: 0.35 });
  const tondo = (w2, h, r) => {
    const s = new T4.Shape(), x = w2 / 2 - r, y = h / 2 - r;
    s.absarc(x, y, r, 0, PI4 / 2);
    s.absarc(-x, y, r, PI4 / 2, PI4);
    s.absarc(-x, -y, r, PI4, 1.5 * PI4);
    s.absarc(x, -y, r, 1.5 * PI4, 2 * PI4);
    return s;
  };
  const guscio = (w2, d, h) => new T4.ExtrudeGeometry(tondo(w2, d, 0.14), { depth: h, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 4, curveSegments: 10 }).rotateX(-PI4 / 2);
  const CW = 1.16, CD = 0.94;
  mesh(cof, guscio(CW, CD, 0.24), bordeaux, 0, -0.2, 0);
  mesh(cof, guscio(CW - 0.1, CD - 0.1, 0.015), oro, 0, 0.045, 0);
  const cuscino = mesh(cof, new T4.SphereGeometry(1, 40, 20), raso, 0, 0.055, 0);
  cuscino.scale.set(0.5, 0.075, 0.39);
  cof.add(coperchietto);
  coperchietto.position.set(0, 0.07, -CD / 2);
  mesh(coperchietto, guscio(CW, CD, 0.17), bordeaux, 0, 0.035, CD / 2);
  const fodera = mesh(coperchietto, new T4.ShapeGeometry(tondo(CW - 0.06, CD - 0.06, 0.12), 10).rotateX(PI4 / 2), raso, 0, -3e-3, CD / 2);
  fodera.castShadow = false;
  const gancio = mesh(coperchietto, new T4.SphereGeometry(0.045, 16, 12), oro, 0, 0.03, CD + 0.035);
  gancio.scale.set(1.5, 1, 0.7);
  const mezzaluna = (r, spessore, smusso) => {
    const s = new T4.Shape();
    s.absarc(0, 0, r, 0.7, 2 * PI4 - 0.7, false);
    const cx = r * 0.5, r2 = hypot(r * cos4(0.7) - cx, r * sin4(0.7)), a = Math.atan2(r * sin4(0.7), r * cos4(0.7) - cx);
    s.absarc(cx, 0, r2, -a, a, true);
    const g = new T4.ExtrudeGeometry(s, { depth: spessore, bevelEnabled: true, bevelSize: smusso, bevelThickness: smusso, bevelSegments: 5, curveSegments: 48 });
    g.translate(0, 0, -spessore / 2);
    return g;
  };
  const incisa = mesh(coperchietto, mezzaluna(0.15, 8e-3, 8e-3).rotateX(-PI4 / 2).rotateY(-0.5), oro, 0, 0.245, CD / 2);
  incisa.castShadow = false;
  const bracciale = new T4.Group(), ciondolo = new T4.Group();
  dentro.add(bracciale);
  bracciale.add(ciondolo);
  ciondolo.scale.setScalar(1.12);
  const lucido = new T4.MeshPhysicalMaterial({ color: 16762981, metalness: 1, roughness: 0.13, envMapIntensity: 1.9, clearcoat: 0.4 });
  const RL = 0.235, dentroLuna = (k) => 0.72 + k * (2 * PI4 - 1.44), grosso = (k) => 0.088 * sin4(k * PI4) ** 0.8;
  const luna = mesh(ciondolo, tubo(Array.from({ length: 33 }, (_, i) => [RL * cos4(dentroLuna(i / 32)), RL * sin4(dentroLuna(i / 32)), 0]), Array.from({ length: 33 }, (_, i) => max4(4e-3, grosso(i / 32))), 90, 22).scale(1, 1, 0.62), lucido, 0, -0.38, 0);
  luna.rotation.z = 0.55;
  const brillante = (r) => {
    const g = new T4.CylinderGeometry(r * 0.58, r, r * 0.32, 10, 1).translate(0, r * 0.16, 0).toNonIndexed(), b = new T4.ConeGeometry(r, r * 0.85, 10, 1).rotateX(PI4).translate(0, -r * 0.425, 0).toNonIndexed();
    const u = new T4.BufferGeometry();
    u.setAttribute("position", new T4.Float32BufferAttribute([...g.attributes.position.array, ...b.attributes.position.array], 3));
    u.computeVertexNormals();
    return u.rotateX(PI4 / 2);
  };
  const diamante = new T4.MeshPhysicalMaterial({ color: 16054271, metalness: 0.25, roughness: 0.02, envMapIntensity: 3.4, flatShading: true, iridescence: 0.9, iridescenceIOR: 1.8, clearcoat: 1 });
  const PIETRE = 13, giroLuna = new T4.Group();
  giroLuna.position.copy(luna.position);
  giroLuna.rotation.copy(luna.rotation);
  ciondolo.add(giroLuna);
  for (let i = 0; i < PIETRE; i++) {
    const k = 0.14 + 0.72 * i / (PIETRE - 1), a = dentroLuna(k);
    const p = mesh(giroLuna, brillante(0.3 * grosso(k)), diamante, cos4(a) * RL, sin4(a) * RL, 0.62 * grosso(k) + 2e-3);
    p.castShadow = false;
  }
  const goccia = new T4.Group();
  goccia.position.set(0.069, -0.163, 0);
  ciondolo.add(goccia);
  mesh(goccia, new T4.CylinderGeometry(5e-3, 5e-3, 0.12, 6), lucido, 0, -0.06, 0);
  mesh(goccia, new T4.TorusGeometry(0.055, 9e-3, 8, 24), lucido, 0, -0.17, 0);
  mesh(goccia, brillante(0.055), diamante, 0, -0.17, 0.012);
  mesh(ciondolo, new T4.TorusGeometry(0.035, 0.011, 8, 20).rotateY(PI4 / 2), lucido, 0, -0.035, 0);
  mesh(ciondolo, new T4.TorusGeometry(0.028, 9e-3, 8, 20), lucido, 0, -0.085, 0);
  const ANELLI = 96, R = 0.56, PENDE = 0.62, anelli = new T4.InstancedMesh(new T4.TorusGeometry(0.0225, 68e-4, 7, 14).scale(1.38, 1, 1), lucido, ANELLI);
  anelli.frustumCulled = false;
  anelli.castShadow = true;
  bracciale.add(anelli);
  const giroPolso = (f) => v4(R * sin4(f), (1 - cos4(f)) * R * sin4(PENDE) - 0.05 * (1 - abs2(sin4(f / 2))) + 0.05, -(1 - cos4(f)) * R * cos4(PENDE));
  {
    const m = new T4.Matrix4(), q = new T4.Quaternion(), q2 = new T4.Quaternion(), X = v4(1, 0, 0);
    for (let i = 0; i < ANELLI; i++) {
      const a = giroPolso(i / ANELLI * 2 * PI4), d = giroPolso((i + 1) / ANELLI * 2 * PI4).sub(a).normalize();
      q.setFromUnitVectors(X, d).multiply(q2.setFromAxisAngle(X, i % 2 ? PI4 / 2 : 0));
      anelli.setMatrixAt(i, m.compose(a, q, v4(1, 1, 1)));
    }
    for (const s of [-1, 1]) for (const k of [0.52, 0.98, 1.5]) {
      const c = new T4.Group();
      c.position.copy(giroPolso(s * k));
      c.rotation.set(-0.25, s * k * 0.8, 0);
      bracciale.add(c);
      mesh(c, new T4.TorusGeometry(0.044, 9e-3, 8, 22), lucido);
      mesh(c, brillante(0.042), diamante, 0, 0, 0.01);
    }
    const chiusura = mesh(bracciale, new T4.TorusGeometry(0.05, 0.012, 8, 22), lucido);
    chiusura.position.copy(giroPolso(PI4));
  }
  const raggio = disegno(128, 128, (g) => {
    const s = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    s.addColorStop(0, "rgba(255,255,255,1)");
    s.addColorStop(0.12, "rgba(255,240,205,.55)");
    s.addColorStop(0.4, "rgba(255,210,140,.1)");
    s.addColorStop(1, "rgba(255,200,120,0)");
    g.fillStyle = s;
    g.fillRect(0, 0, 128, 128);
    g.globalCompositeOperation = "lighter";
    g.fillStyle = "rgba(255,248,228,.95)";
    for (const r of [0, PI4 / 2]) {
      g.save();
      g.translate(64, 64);
      g.rotate(r);
      g.beginPath();
      g.moveTo(-62, 0);
      g.quadraticCurveTo(0, -2.2, 62, 0);
      g.quadraticCurveTo(0, 2.2, -62, 0);
      g.fill();
      g.restore();
    }
  });
  const lampi = Array.from({ length: 5 }, () => {
    const s = new T4.Sprite(new T4.SpriteMaterial({ map: raggio, blending: T4.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, toneMapped: false }));
    s.renderOrder = 8;
    ciondolo.add(s);
    return s;
  });
  const chiarore = new T4.Sprite(new T4.SpriteMaterial({ map: raggio.clone(), blending: T4.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, color: 16758629, toneMapped: false }));
  chiarore.material.map = disegno(128, 128, (g) => {
    const s = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    s.addColorStop(0, "rgba(255,225,170,1)");
    s.addColorStop(0.4, "rgba(255,190,110,.32)");
    s.addColorStop(1, "rgba(255,170,90,0)");
    g.fillStyle = s;
    g.fillRect(0, 0, 128, 128);
  });
  dentro.add(chiarore);
  const NS = 420, sp = { pos: new Float32Array(NS * 3), col: new Float32Array(NS * 3), dim: new Float32Array(NS), vel: Array.from({ length: NS }, () => v4()), vita: new Float32Array(NS), dura: new Float32Array(NS).fill(1), peso: new Float32Array(NS), m: new Float32Array(NS) };
  const gS = new T4.BufferGeometry();
  gS.setAttribute("position", new T4.BufferAttribute(sp.pos, 3));
  gS.setAttribute("colore", new T4.BufferAttribute(sp.col, 3));
  gS.setAttribute("dim", new T4.BufferAttribute(sp.dim, 1));
  const scint = new T4.Points(gS, new T4.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T4.AdditiveBlending,
    toneMapped: false,
    uniforms: { uScala: { value: 1 } },
    vertexShader: "attribute vec3 colore; attribute float dim; uniform float uScala; varying vec3 c; void main(){ c=colore; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=dim*uScala/-m.z; }",
    fragmentShader: "varying vec3 c; void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard; gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.4,0.,r)*.6),(exp(-r*r*5.)*.7+smoothstep(.35,0.,r))*(1.-r)); }"
  }));
  scint.frustumCulled = false;
  scint.renderOrder = 6;
  scena.add(scint);
  let testaS = 0;
  const cS = new T4.Color();
  function scintilla(p, vel, colore, dura, dim, peso = 1) {
    const i = testaS = (testaS + 1) % NS;
    p.toArray(sp.pos, i * 3);
    sp.vel[i].copy(vel);
    cS.set(colore).convertLinearToSRGB().toArray(sp.col, i * 3);
    sp.vita[i] = sp.dura[i] = dura;
    sp.m[i] = dim;
    sp.peso[i] = peso;
  }
  const liberi = Array.from({ length: calmo ? 0 : 9 }, () => {
    const o = mesh(scena, petalo, vivo);
    o.visible = false;
    o.castShadow = false;
    return { o, t: caso(8), x: caso(1.8, -1.8), z: caso(1.6, -0.8), f: caso(6) };
  });
  let fase = "via", t = 0, ora = 0, nastroK = 0, apertura = 0, gioiello = 0, gioielloMeta = 0, prontoDa = 0;
  let giro = -0.52, giroMeta = -0.52, inclina = 0, trema = 0, avvisa = () => {
  }, aspetto = 1, arrivoDa = null, uscita = 0;
  const cam = { d: 12, y: 0.15, alto: 1.1 }, camMeta = { ...cam };
  const inquadra = (largo) => {
    const h = Math.tan(15 * PI4 / 180), d = max4(largo.w / 2 / (h * aspetto), largo.h / 2 / h);
    Object.assign(camMeta, { d, y: largo.y, alto: largo.alto });
  };
  const CHIUSO = { w: 3.5, h: 4.3, y: 0.02, alto: 3.1 }, APERTO = { w: 4.2, h: 6.3, y: 0.95, alto: 1.5 };
  const vai = (f) => {
    fase = f;
    t = 0;
    avvisa(f);
  };
  function azzera(aperto) {
    for (const p of tuttiPezzi) {
      p.faccia.gruppo.add(p.o);
      p.o.position.set(0, 0, 0);
      p.o.rotation.set(0, 0, 0);
      p.o.scale.setScalar(1);
      p.o.visible = !aperto;
      p.uni.uStrappo.value = 0;
      p.faccia.tolti.value[p.i] = 0;
      p.stato = aperto ? "via" : "su";
    }
    nastroK = aperto ? 1 : 0;
    posaNastro(nastroK);
    coperchio.visible = !aperto;
    coperchio.position.set(0, COPERCHIO, 0);
    coperchio.rotation.set(0, 0, 0);
    dentro.visible = aperto;
    apertura = aperto ? 9 : 0;
    gioiello = gioielloMeta = aperto ? 1 : 0;
    interno.intensity = 0;
    uscita = 0;
    trema = 0;
    giro = giroMeta = aperto ? -0.12 : -0.52;
    sp.vita.fill(0);
    liberi.forEach((l) => {
      l.o.visible = false;
    });
  }
  function comincia({ da = null, aperto = false, segnala }) {
    avvisa = segnala || (() => {
    });
    azzera(aperto);
    arrivoDa = da;
    sfoca = 0;
    sfocaMeta = 1;
    giri = 0;
    inquadra(aperto ? APERTO : CHIUSO);
    Object.assign(cam, camMeta);
    if (aperto) {
      sboccia(9);
      vai("bracciale");
    } else vai("arriva");
  }
  function chiudi() {
    if (fase === "via" || fase === "esce") return;
    vai("esce");
    sfocaMeta = 0;
  }
  function avanti() {
    if (fase === "fiocco") return sciogli();
    if (fase === "carta") {
      const su = tuttiPezzi.filter((p) => p.stato === "su" && [0, 1, 4].includes(facce.indexOf(p.faccia)));
      for (const p of su.slice(0, 3)) strappa(p, [caso(1, -1), caso(1, -0.2)]);
      return controlla();
    }
    if (fase === "coperchio") return scoperchia();
    if (fase === "aperto") return apriCofanetto();
  }
  const sciogli = () => {
    if (fase === "fiocco") vai("scioglie");
  };
  function controlla() {
    const visti = tuttiPezzi.filter((p) => [0, 1, 4].includes(facce.indexOf(p.faccia)));
    if (fase === "carta" && visti.filter((p) => p.stato !== "su").length >= visti.length - 3) {
      vai("libera");
      tuttiPezzi.filter((p) => p.stato === "su").forEach((p, i) => {
        p.fra = i * 0.07;
      });
    }
  }
  function scoperchia() {
    if (fase !== "coperchio") return;
    dentro.visible = true;
    apertura = 1e-3;
    sboccia(0);
    inquadra(APERTO);
    giroMeta = -0.12;
    vai("apre");
    for (let i = 0; i < 130; i++) {
      const a = caso(2 * PI4), r = caso(0.8);
      scintilla(v4(cos4(a) * r, 0.35, sin4(a) * r), v4(cos4(a) * caso(1.5), caso(4.6, 1.6), sin4(a) * caso(1.5)), [16766604, 16774364, 16752564][i % 3], caso(2.4, 1), caso(0.13, 0.04), 0.9);
    }
  }
  function apriCofanetto() {
    if (fase !== "aperto") return;
    gioielloMeta = 1;
    vai("scopre");
  }
  const raggioV = new T4.Raycaster(), ndc = new T4.Vector2(), sagoma = new T4.Mesh(new T4.BoxGeometry(PW + 0.1, PH + 0.1, PW + 0.1), new T4.MeshBasicMaterial());
  sagoma.position.y = PY;
  sagoma.visible = false;
  pacco.add(sagoma);
  let giu = false, ultimo = [0, 0], corsa = 0, dita = [0, 0];
  const tocca = { fiocco: false };
  function puntaCarta(x, y, dir) {
    ndc.set(x, y);
    raggioV.setFromCamera(ndc, camera);
    const c = raggioV.intersectObject(sagoma)[0];
    if (!c) return false;
    const n2 = c.face.normal, f = facce[n2.z > 0.5 ? 0 : n2.x > 0.5 ? 1 : n2.z < -0.5 ? 2 : n2.x < -0.5 ? 3 : 4];
    const q = f.gruppo.worldToLocal(c.point.clone());
    let chi = 0, m = 99;
    f.semi.forEach((s, i) => {
      const d = hypot(s[0] - q.x, s[1] - q.y);
      if (d < m) {
        m = d;
        chi = i;
      }
    });
    const ok = strappa(f.pezzi[chi], dir);
    if (ok) {
      trema = 0.5;
      controlla();
    }
    return ok;
  }
  const vicinoA = (o, x, y, r) => {
    const p = o.getWorldPosition(v4()).project(camera);
    return hypot((p.x - x) * aspetto, p.y - y) < r;
  };
  function dito(tipo, x, y) {
    if (tipo === "giu") {
      giu = true;
      ultimo = [x, y];
      dita = [x, y];
      corsa = 0;
      tocca.fiocco = fase === "fiocco";
      return;
    }
    if (!giu) return;
    const dx = (x - ultimo[0]) * aspetto, dy = y - ultimo[1];
    if (tipo === "muove") {
      corsa += hypot(dx, dy);
      if (fase === "fiocco" && corsa > 0.16) sciogli();
      else if (fase === "carta" && hypot(dx, dy) > 0.012) {
        for (const k of [0.5, 1]) puntaCarta(ultimo[0] + (x - ultimo[0]) * k, ultimo[1] + dy * k, [dx, dy]);
      } else if (fase === "coperchio" && y - dita[1] > 0.12) scoperchia();
      else if (["aperto", "bracciale"].includes(fase)) giroMeta = max4(-0.95, min4(0.95, giroMeta + dx * 1.1));
      ultimo = [x, y];
      return;
    }
    giu = false;
    if (corsa > 0.04) return;
    if (fase === "fiocco") sciogli();
    else if (fase === "carta") puntaCarta(x, y, [caso(1, -1), caso(1, 0.2)]);
    else if (fase === "coperchio") scoperchia();
    else if (["aperto", "bracciale"].includes(fase)) {
      if (vicinoA(busta, x, y, 0.13)) return "lettera";
      if (fase === "aperto" && vicinoA(cof, x, y, 0.24)) apriCofanetto();
      else if (fase === "bracciale" && vicinoA(ciondolo, x, y, 0.25)) {
        spinta = 5;
      }
    }
  }
  let spinta = 0, giroCiondolo = 0;
  const w = v4(), qz = new T4.Quaternion();
  function aggiorna(dt) {
    if (fase === "via") return;
    t += dt;
    ora += dt;
    const f = calmo ? 3 : 1;
    sfoca += (sfocaMeta - sfoca) * (1 - exp3(-dt * 3.2));
    const kc = 1 - exp3(-dt * 2.4);
    for (const n2 in cam) cam[n2] += (camMeta[n2] - cam[n2]) * kc;
    camera.position.set(0, cam.y + cam.alto, cam.d);
    camera.lookAt(0, cam.y, 0);
    camera.updateMatrixWorld();
    if (fase !== "fiocco" && fase !== "carta") trema *= exp3(-dt * 5);
    else trema *= exp3(-dt * 7);
    giro += (giroMeta - giro) * (1 - exp3(-dt * 5));
    let su = calmo ? 0 : 0.05 * sin4(ora * 1.3), scala = 1;
    pacco.position.set(0, su, 0);
    if (fase === "arriva") {
      const k = morbido2(tratto(t, 0, 1.7 / f));
      if (arrivoDa) {
        w.set(arrivoDa.x, arrivoDa.y, 0.5).unproject(camera).sub(camera.position).normalize();
        w.multiplyScalar(cam.d / -w.clone().transformDirection(camera.matrixWorldInverse).z).add(camera.position);
        pacco.position.lerp(w, 1 - k);
        pacco.position.y += 0.9 * sin4(k * PI4);
        scala = arrivoDa.scala * cam.d + (1 - arrivoDa.scala * cam.d) * k;
      } else scala = max4(1e-3, molla(k));
      pacco.rotation.set(0, giro + (1 - k) * -3.4, 0);
      if (t > 1.75 / f) vai("fiocco");
    } else pacco.rotation.set(0, giro + 0.03 * sin4(ora * 0.8) + trema * 0.09 * sin4(ora * 38), trema * 0.05 * sin4(ora * 31));
    if (fase === "esce") {
      const k = morbido2(tratto(t, 0, 0.8));
      scala = 1 - k;
      pacco.position.y += 1.6 * k;
      if (t > 0.85) {
        fase = "via";
        avvisa("via");
        return;
      }
    }
    pacco.scale.setScalar(max4(1e-3, scala));
    if (fase === "fiocco") {
      fiocco.rotation.z = 0.06 * sin4(ora * 3.2);
    }
    if (fase === "scioglie") {
      nastroK = tratto(t, 0, 1.7 / f);
      posaNastro(nastroK);
      if (nastroK === 1) vai("carta");
    }
    let mancano = 0;
    for (const p of tuttiPezzi) {
      if (p.stato === "su") {
        mancano++;
        if (fase === "libera" && t > p.fra) strappa(p, [caso(1, -1), caso(1, -0.4)]);
        continue;
      }
      if (p.stato === "via") continue;
      p.t += dt * f;
      if (p.stato === "arriccia") {
        p.uni.uStrappo.value = 0.72 * morbido2(p.t / 0.38);
        if (p.t > 0.3) {
          p.stato = "vola";
          scena.attach(p.o);
          p.faccia.gruppo.getWorldQuaternion(qz);
          p.vel.set(p.tira[0] * 2, p.tira[1] * 2, 1.7).applyQuaternion(qz).add(v4(caso(0.6, -0.6), 1.1, 0.8));
          p.giro.set(caso(5, -5), caso(4, -4), caso(4, -4));
        }
      } else {
        p.uni.uStrappo.value = min4(0.95, p.uni.uStrappo.value + dt * 0.5);
        p.vel.y -= 5.6 * dt * f;
        p.vel.multiplyScalar(exp3(-dt * 0.9));
        p.o.position.addScaledVector(p.vel, dt * f);
        p.o.rotation.x += p.giro.x * dt;
        p.o.rotation.y += p.giro.y * dt;
        p.o.rotation.z += p.giro.z * dt;
        if (p.t > 2.1) {
          p.stato = "via";
          p.o.visible = false;
        }
      }
    }
    if (fase === "libera" && !mancano && t > 1) vai("coperchio");
    if (fase === "coperchio") {
      coperchio.position.y = COPERCHIO + 0.035 * max4(0, sin4(ora * 3.4));
      interno.intensity = 5 + 3 * sin4(ora * 3.4);
    }
    if (apertura) {
      apertura += dt * (calmo ? 4 : 1);
      const k = tratto(apertura, 0, 1.5);
      if (coperchio.visible) {
        coperchio.position.set(-2.6 * k ** 1.6, COPERCHIO + 3.4 * k - 0.4 * k * k, -2.2 * k);
        coperchio.rotation.set(-1.3 * k, 0.4 * k, 1.7 * k);
        if (k === 1) coperchio.visible = false;
      }
      interno.intensity = 26 * exp3(-max4(0, apertura - 0.5) * 0.9) * morbido2(apertura / 0.3) + 1.6;
      chiarore.position.set(0, 0.7 + 0.5 * morbido2(apertura / 2), 0.2);
      chiarore.scale.setScalar(4.4);
      chiarore.material.opacity = 0.85 * exp3(-max4(0, apertura - 0.4) * 0.85) * morbido2(apertura / 0.3) + 0.1;
      if (apertura < 4.6) sboccia(apertura - 0.35);
      const b = molla(tratto(apertura, 1.5, 1.5));
      busta.position.set(0.2 + 0.98 * b, -0.3 + 1.14 * b + 0.025 * sin4(ora * 1.4), 0.3 + 0.72 * b);
      busta.rotation.set(-0.1, -0.2 + 0.05 * sin4(ora), -0.2 + 0.03 * sin4(ora * 1.2) + (1 - b) * 1.4);
      busta.scale.setScalar(max4(1e-3, 0.3 + 0.56 * b));
      const c = molla(tratto(apertura, 0.9, 1.6));
      cof.position.set(-0.12 * c, -0.3 + 1.02 * c + 0.02 * sin4(ora * 1.1), 0.45 * c + 0.12);
      cof.rotation.set(0.3, (1 - c) * 2.6, 0);
      cof.scale.setScalar(max4(1e-3, 0.35 + 0.67 * c));
      if (fase === "apre" && apertura > 3.4) vai("aperto");
    }
    if (dentro.visible) {
      gioiello += (gioielloMeta - gioiello) * min4(1, dt * 60) * (calmo ? 1 : 0) + (gioielloMeta && !calmo ? min4(gioielloMeta - gioiello, dt / 3.1) : 0);
      const apri = morbido2(gioiello / 0.32), sale = morbido2((gioiello - 0.24) / 0.7);
      coperchietto.rotation.x = -1.95 * apri;
      incisa.visible = true;
      bracciale.visible = gioiello > 0.06;
      w.set(0, 0.1, 0.02).applyMatrix4(cof.matrix.compose(cof.position, cof.quaternion.setFromEuler(cof.rotation), cof.scale));
      const s = 0.5 + 0.72 * sale;
      bracciale.position.set(w.x * (1 - sale), w.y + 0.035 * (1 - sale) + 1.12 * sale, w.z + 0.1 + 0.3 * sale);
      bracciale.scale.setScalar(s);
      bracciale.rotation.set(-PENDE * (1 - sale), 0.3 * sin4(ora * 0.5) * sale, 0.03 * sin4(ora * 1.2) * sale);
      spinta *= exp3(-dt * 1.1);
      giroCiondolo += dt * spinta;
      ciondolo.rotation.set(-(PI4 / 2 - PENDE) * (1 - sale), sale * (0.4 * sin4(ora * 0.75) + giroCiondolo), 0);
      goccia.rotation.z = 0.16 * sin4(ora * 2.1) * sale;
      lampi.forEach((l, i) => {
        const q = (ora * 0.42 + i * 0.618) % 1, n2 = floor(ora * 0.42 + i * 0.618), a = 1.35 + (n2 * 0.37 + i * 0.29) % 1 * (2 * PI4 - 2.7);
        if (i === 0) l.position.set(goccia.position.x, goccia.position.y - 0.17, 0.06);
        else {
          l.position.set(cos4(a) * RL, sin4(a) * RL, 0.08).applyAxisAngle(v4(0, 0, 1), luna.rotation.z).add(luna.position);
        }
        const forza = max4(0, sin4(q * PI4)) ** 6 * morbido2((gioiello - 0.1) / 0.3);
        l.scale.setScalar(1e-3 + forza * (i ? 0.3 : 0.46));
        l.material.opacity = forza;
      });
      if (gioiello > 0.3) {
        chiarore.position.lerp(bracciale.position.clone().add(v4(0, -0.3, -0.3)), morbido2((gioiello - 0.3) * 2));
        chiarore.scale.setScalar(4.4 - 1.6 * sale);
        chiarore.material.opacity = max4(chiarore.material.opacity, 0.34 * sale);
      }
      if (fase === "scopre" && gioiello >= 1) vai("bracciale");
      if (fase === "scopre" && caso() < dt * 34) scintilla(bracciale.position.clone().add(v4(caso(0.4, -0.4), caso(0.3, -0.8), 0.1)), v4(caso(0.3, -0.3), caso(0.9, 0.1), caso(0.3)), caso() < 0.7 ? 16766604 : 16777215, caso(1.4, 0.6), caso(0.09, 0.03), 0.25);
    }
    if (apertura > 2) for (const l of liberi) {
      l.t += dt;
      const e = l.t % 8;
      l.o.visible = fase !== "esce";
      l.o.position.set(l.x + 0.35 * sin4(e * 1.6 + l.f), 3.9 - e * 0.72, l.z + 0.3 * cos4(e * 1.2 + l.f));
      l.o.rotation.set(e * 1.7 + l.f, e * 1.3, sin4(e + l.f));
      l.o.scale.setScalar(0.15 * morbido2(e) * morbido2((8 - e) * 1.2));
    }
    for (let i = 0; i < NS; i++) {
      if (sp.vita[i] <= 0) {
        sp.dim[i] = 0;
        continue;
      }
      sp.vita[i] -= dt;
      const u = sp.vel[i];
      u.y -= sp.peso[i] * 2.2 * dt;
      u.multiplyScalar(exp3(-dt * 1.4));
      sp.pos[i * 3] += u.x * dt;
      sp.pos[i * 3 + 1] += u.y * dt;
      sp.pos[i * 3 + 2] += u.z * dt;
      const k = max4(0, sp.vita[i] / sp.dura[i]);
      sp.dim[i] = sp.m[i] * 2 * k ** 0.7 * (0.7 + 0.3 * sin4(ora * 30 + i));
    }
    for (const n2 of ["position", "colore", "dim"]) gS.attributes[n2].needsUpdate = true;
  }
  function disegna(torre) {
    const [L, A] = [renderer.domElement.width, renderer.domElement.height];
    if (!foto || foto.image.width !== L || foto.image.height !== A) {
      foto?.dispose();
      foto = new T4.FramebufferTexture(L, A);
      foto.minFilter = T4.LinearMipmapLinearFilter;
      foto.magFilter = T4.LinearFilter;
      foto.generateMipmaps = true;
      fondo.material.uniforms.uFoto.value = foto;
      giri = 0;
    }
    if (sfoca < 0.985 || giri++ % 4 === 0) {
      torre();
      renderer.copyFramebufferToTexture(foto);
      const gl = renderer.getContext();
      renderer.state.bindTexture(gl.TEXTURE_2D, renderer.properties.get(foto).__webglTexture);
      gl.generateMipmap(gl.TEXTURE_2D);
      renderer.state.unbindTexture();
    }
    fondo.material.uniforms.uS.value = sfoca;
    renderer.autoClear = false;
    renderer.clear();
    renderer.toneMapping = T4.NeutralToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.render(scena, camera);
    renderer.toneMapping = T4.NoToneMapping;
    renderer.autoClear = true;
  }
  azzera(false);
  return {
    comincia,
    chiudi,
    avanti,
    dito,
    aggiorna,
    disegna,
    misura(a, px) {
      aspetto = a;
      camera.aspect = a;
      camera.updateProjectionMatrix();
      scint.material.uniforms.uScala.value = px / (2 * Math.tan(15 * PI4 / 180));
      fondo.material.uniforms.uAspetto.value = a;
      inquadra(apertura ? APERTO : CHIUSO);
      Object.assign(cam, camMeta);
    },
    prepara: () => {
      dentro.visible = true;
      renderer.toneMapping = T4.NeutralToneMapping;
      const p = renderer.compileAsync(scena, camera);
      renderer.toneMapping = T4.NoToneMapping;
      dentro.visible = false;
      return p;
    },
    // Un disegno a tela nascosta: carica texture, ombre e geometrie prima che servano.
    scalda(torre) {
      if (fase !== "via") return;
      camera.position.set(0, cam.y + cam.alto, cam.d);
      camera.lookAt(0, cam.y, 0);
      camera.updateMatrixWorld();
      dentro.visible = true;
      try {
        disegna(torre);
      } finally {
        dentro.visible = false;
      }
    },
    get attivo() {
      return fase !== "via";
    },
    get fase() {
      return fase;
    },
    get visto() {
      return gioielloMeta === 1;
    },
    // Dopo una lettura si riparte da dove si era.
    prova: { facce, tuttiPezzi, strappa, controlla }
  };
}

// src/veste.js
var { sin: sin5, cos: cos5, PI: PI5, round, abs: abs3 } = Math;
var n = (x) => round(x * 10) / 10;
var dadi = (seme) => () => {
  seme = seme * 16807 % 2147483647;
  return seme / 2147483647;
};
var punto = (x, y, r, c, o = 1) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}" opacity="${n(o)}"/>`;
function immagine(svg, w, h, alt = "") {
  const e = new Image(w, h);
  e.alt = alt;
  e.src = "data:image/svg+xml," + encodeURIComponent(svg.replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `));
  return e;
}
function fuoco(x, y, R, c1, c2, ritardo, raggi = 22) {
  let s = "";
  for (const [k, col, w] of [[1, c1, 2.1], [0.58, c2, 1.7]]) {
    const m = k === 1 ? raggi : round(raggi * 0.6);
    for (let i = 0; i < m; i++) {
      const a = i / m * 2 * PI5 + k, l = R * k * (0.9 + 0.1 * sin5(i * 5)), giu = 0.1 * R * k;
      const px = x + cos5(a) * l, py = y + sin5(a) * l + giu;
      s += `<path d="M${n(x + cos5(a) * l * 0.16)} ${n(y + sin5(a) * l * 0.16)}Q${n(x + cos5(a) * l * 0.75)} ${n(y + sin5(a) * l * 0.72)} ${n(px)} ${n(py)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none" opacity=".85"/>${punto(px, py, w * 1.15, "#fff6dc")}`;
    }
  }
  // Ogni fuoco è un'immagine a sé: così si anima senza ridisegnare il panorama.
  const B = Math.ceil(R * 1.25) + 4;
  const e = immagine(`<svg viewBox="${x - B} ${y - B} ${2 * B} ${2 * B}"><defs><radialGradient id="nl-alone"><stop offset="0" stop-color="#ffdca0" stop-opacity=".75"/><stop offset=".45" stop-color="#ff9a8a" stop-opacity=".22"/><stop offset="1" stop-color="#ff8aa8" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${R * 1.25}" fill="url(#nl-alone)" opacity=".42"/>${s}<circle cx="${x}" cy="${y}" r="${n(R * 0.07)}" fill="#fff6dc"/></svg>`, 2 * B, 2 * B);
  e.className = "scoppio";
  e.style.cssText = `left:${(x - B) / 6.4}%;top:${(y - B) / 3.06}%;width:${2 * B / 6.4}%;animation-delay:${ritardo}s`;
  return e;
}
function pino(x, y, h, c) {
  const w = h * 0.62;
  return `<path d="M${x} ${y}C${x + h * 0.05} ${y - h * 0.4} ${x - h * 0.03} ${y - h * 0.6} ${x + h * 0.02} ${y - h * 0.8}" stroke="${c}" stroke-width="${h * 0.045}" fill="none"/>
        <path d="M${x} ${y - h * 0.55}L${x - w * 0.5} ${y - h * 0.8}M${x} ${y - h * 0.55}L${x + w * 0.5} ${y - h * 0.8}" stroke="${c}" stroke-width="${h * 0.025}"/>
        <path d="M${x - w} ${y - h * 0.76}C${x - w * 1.12} ${y - h * 0.93} ${x - w * 0.6} ${y - h * 0.99} ${x - w * 0.42} ${y - h * 0.98}C${x - w * 0.2} ${y - h * 1.1} ${x + w * 0.25} ${y - h * 1.09} ${x + w * 0.42} ${y - h * 0.98}C${x + w * 0.75} ${y - h} ${x + w * 1.1} ${y - h * 0.9} ${x + w} ${y - h * 0.76}C${x + w * 0.6} ${y - h * 0.7} ${x - w * 0.6} ${y - h * 0.7} ${x - w} ${y - h * 0.76}Z" fill="${c}"/>`;
}
function napoli() {
  const d = dadi(77), mare = 232;
  let stelle = "", luci = "", riflessi = "", palazzi = "";
  for (let i = 0; i < 46; i++) stelle += punto(d() * 640, d() * 150, 0.7 + d() * 0.8, "#fff4db", 0.35 + d() * 0.6);
  for (let i = 0; i < 210; i++) {
    const x = 214 + d() * 426, k = d() ** 2.1;
    const alto = 34 * Math.exp(-(((x - 470) / 150) ** 2)) + 7;
    luci += punto(x, mare - 3 - k * alto, 0.8 + d() * 0.8, d() < 0.75 ? "#ffd48a" : "#ffb27a", 0.5 + d() * 0.5);
  }
  for (let r = 0; r < 5; r++) for (let x = -10; x < 268 - r * 34; x += 0) {
    const w = 15 + d() * 15, h = 24 + d() * 17, base = mare + 2 - r * 15 - (r ? 5 * sin5(x / 60) : 0);
    const tinta = ["#2b2358", "#33285f", "#3b2c66", "#443069", "#4c346c"][r];
    palazzi = `<rect x="${n(x)}" y="${n(base - h)}" width="${n(w)}" height="${n(h + 16)}" fill="${tinta}"/>` + [...Array(6)].map((_, i) => d() < 0.62 ? `<rect x="${n(x + 3 + i % 3 * (w - 5) / 3)}" y="${n(base - h + 5 + (i > 2 ? 10 : 0))}" width="2.4" height="4" fill="${d() < 0.7 ? "#ffd48a" : "#ffbd78"}"/>` : "").join("") + palazzi;
    x += w + 1;
  }
  for (let i = 0; i < 64; i++) {
    const y = mare + 6 + d() * 62, x = d() * 640, w = 8 + d() * 30;
    riflessi += `<path d="M${n(x)} ${n(y)}h${n(w)}" stroke="${["#ffcf82", "#ff9db4", "#ffe9c4", "#c9a6ff"][i % 4]}" stroke-width="1.5" stroke-linecap="round" opacity="${n(0.2 + d() * 0.45)}"/>`;
  }
  const ovo = `<path d="M282 236V214h9v-8h20v-10h34v7h22v-6h26v11h13v28z" fill="#5b3a58"/><path d="M282 214h9v-8h20v-10h34v7h22v-6h26v11h13" stroke="#ffcb86" stroke-width="1.2" fill="none" opacity=".8"/>` + [298, 318, 330, 352, 374, 388].map((x, i) => `<rect x="${x}" y="${[219, 210, 221, 213, 208, 220][i]}" width="3" height="5" rx="1.500" fill="#ffdc9a"/>`).join("").replace(/1\.500/g, "1.5");
  const fuochi = [fuoco(330, 78, 62, "#ffcf72", "#ff7f9f", 0, 26), fuoco(500, 62, 44, "#ff8fab", "#ffe3ad", 0.9, 20), fuoco(196, 60, 40, "#cfaaff", "#ffd98f", 1.7, 18), fuoco(590, 122, 28, "#ffd98f", "#ff9d72", 2.5, 16), fuoco(414, 134, 24, "#ffeccb", "#ff86a4", 3.1, 14)];
  return [immagine(`<svg viewBox="0 0 640 306">
        <defs><linearGradient id="nl-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0f33"/><stop offset=".5" stop-color="#2b2060"/><stop offset=".82" stop-color="#7d3a6c"/><stop offset="1" stop-color="#d9786a"/></linearGradient>
        <linearGradient id="nl-mare" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3163"/><stop offset="1" stop-color="#141440"/></linearGradient>
        <linearGradient id="nl-monte" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d2460"/><stop offset="1" stop-color="#4d2d63"/></linearGradient>
        </defs>
        <rect width="640" height="${mare}" fill="url(#nl-cielo)"/>${stelle}
        <path d="M196 ${mare}C300 226 352 196 392 170C404 162 414 160 424 164C434 168 440 166 447 158C458 145 468 137 478 136L496 137C508 142 520 160 540 176C574 202 606 214 640 220V${mare}Z" fill="url(#nl-monte)"/>
        <path d="M392 170C404 162 414 160 424 164C434 168 440 166 447 158C458 145 468 137 478 136L496 137C508 142 520 160 540 176" stroke="#e08a86" stroke-width="1.4" fill="none" opacity=".6"/>
        ${luci}<rect y="${mare}" width="640" height="80" fill="url(#nl-mare)"/>${riflessi}${palazzi}${ovo}
        <path d="M-5 310V252C50 240 120 262 176 278C214 288 236 300 250 310Z" fill="#0d0c2c"/>${pino(62, 262, 150, "#0d0c2c")}${pino(128, 272, 84, "#0d0c2c")}
    </svg>`.replace(/2\.500/g, "2.5"), 640, 306, "Napoli di notte, con il Vesuvio e i fuochi d'artificio sul golfo"), ...fuochi];
}
function roma() {
  const d = dadi(41), fiume = 188;
  let stelle = "", archi = "", case_ = "", riflessi = "";
  for (let i = 0; i < 34; i++) stelle += punto(d() * 640, d() * 90, 0.7 + d() * 0.7, "#fff4db", 0.3 + d() * 0.6);
  for (const [y, tinta, m] of [[150, "#4a3268", 26], [164, "#36285c", 24]]) for (let i = 0; i < m; i++) {
    const w = 640 / m, x = i * w, h = 20 + d() * 26;
    case_ += `<path d="M${n(x)} ${fiume}V${n(y - h * 0.4)}h${n(w + 1)}V${fiume}Z" fill="${tinta}"/>`;
    for (let k = 0; k < 5; k++) if (d() < 0.7) case_ += `<rect x="${n(x + 3 + k % 3 * 7)}" y="${n(y - h * 0.4 + 6 + (k > 2 ? 11 : 0))}" width="2.6" height="4.4" fill="${d() < 0.75 ? "#ffd48a" : "#ffb877"}"/>`;
  }
  const cx = 492, L = 104, base = 176;
  const cima = (x) => {
    const t = (x - cx) / L;
    return t < 0.1 ? 86 : t < 0.28 ? 92 + 24 * (t - 0.1) / 0.18 : t < 0.45 ? 116 : 116 + 12 * (t - 0.45);
  };
  let profilo2 = `M${cx - L} ${base}`;
  for (let i = 0; i <= 40; i++) {
    const x = cx - L + i / 40 * 2 * L;
    profilo2 += `L${n(x)} ${n(cima(x) + 7 * ((x - cx) / L) ** 2)}`;
  }
  profilo2 += `L${cx + L} ${base}Q${cx} ${base + 11} ${cx - L} ${base}Z`;
  for (let r = 0; r < 4; r++) for (let i = 0; i < 19; i++) {
    const a = (i + 0.5) / 19 * PI5, x = cx - cos5(a) * (L - 4), largo = 7.6 * sin5(a) + 1.2, y = 160 - r * 21 + 7 * sin5(a) - 1, alto = r === 3 ? 6 : 12.5;
    if (y - alto < cima(x) + 5) continue;
    archi += r === 3 ? `<rect x="${n(x - largo * 0.22)}" y="${n(y - 6)}" width="${n(largo * 0.44)}" height="6" fill="#ffd992"/>` : `<path d="M${n(x - largo / 2)} ${n(y)}v${n(-alto + largo / 2)}a${n(largo / 2)} ${n(largo / 2)} 0 0 1 ${n(largo)} 0v${n(alto - largo / 2)}z" fill="${["#fff0c0", "#ffdf98", "#ffcf7e"][r]}"/>`;
  }
  const cornici = [0, 1, 2].map((r) => `<path d="M${cx - L + 3} ${n(164 - r * 21)}Q${cx} ${n(178 - r * 21)} ${r === 2 ? cx + L * 0.4 : cx + L - 3} ${n(r === 2 ? 133 : 164 - r * 21)}" stroke="#ffd18a" stroke-width="1.3" fill="none" opacity=".55"/>`).join("");
  const sx = 178;
  let costole = "", colonne = "";
  for (let i = -3; i <= 3; i++) costole += `<path d="M${sx + i * 13.5} 104Q${sx + i * 12.5} 62 ${sx + i * 1.8} 52" stroke="#ffdf9f" stroke-width="1.2" fill="none" opacity=".75"/>`;
  for (let i = 0; i < 9; i++) colonne += `<rect x="${n(sx - 42 + i * 9.8)}" y="107" width="4.6" height="17" rx="2" fill="#ffe2a2"/>`;
  const piccola = (x) => `<path d="M${x - 13} 131C${x - 13} 112 ${x + 13} 112 ${x + 13} 131Z" fill="#a8785e"/><rect x="${x - 14}" y="131" width="28" height="10" fill="#8a5f5c"/><rect x="${x - 1.2}" y="109" width="2.4" height="8" fill="#ffdf9f"/>` + [-8, 0, 8].map((k) => `<rect x="${x + k - 1.4}" y="133" width="2.8" height="6" fill="#ffe2a2"/>`).join("");
  let facciata = "";
  for (let i = 0; i < 13; i++) facciata += `<rect x="${n(sx - 72 + i * 11.4)}" y="150" width="5.6" height="${i % 3 === 1 ? 24 : 15}" rx="1.500" fill="#ffd98f"/>`.replace("1.500", "1.5");
  const pietro = `<path d="M${sx - 45} 104C${sx - 45} 66 ${sx - 20} 52 ${sx} 51C${sx + 20} 52 ${sx + 45} 66 ${sx + 45} 104Z" fill="#b28063"/>${costole}
        <rect x="${sx - 6}" y="37" width="12" height="15" fill="#c9946b"/><path d="M${sx - 7} 37Q${sx} 25 ${sx + 7} 37Z" fill="#c9946b"/><path d="M${sx} 29V17M${sx - 4} 21.500h8" stroke="#ffe9ba" stroke-width="1.8"/><rect x="${sx - 2.5}" y="40" width="5" height="9" fill="#fff0c0"/>
        <rect x="${sx - 47}" y="103" width="94" height="24" fill="#8d6260"/><rect x="${sx - 49}" y="101" width="98" height="4" fill="#ffd18a"/>${colonne}${piccola(sx - 66)}${piccola(sx + 66)}
        <rect x="${sx - 82}" y="140" width="164" height="40" fill="#94675f"/><rect x="${sx - 85}" y="137" width="170" height="5" fill="#ffd18a"/><path d="M${sx - 26} 142L${sx} 131L${sx + 26} 142Z" fill="#b28063" stroke="#ffd18a" stroke-width="1.2"/>${facciata}`.replace(/21\.500/g, "21.5");
  let ponte = "", lampioni = "";
  const y0 = 184, y1 = 214;
  ponte = `<path d="M-4 ${y0}H644V${y1}H-4Z" fill="#6d4660"/><path d="M-4 ${y0}H644" stroke="#ffd18a" stroke-width="2.4"/>`;
  for (let i = 0; i < 6; i++) {
    const x = 54 + i * 106;
    ponte += `<path d="M${x - 40} ${y1 + 1}A40 24 0 0 1 ${x + 40} ${y1 + 1}Z" fill="#1c1746"/><path d="M${x - 40} ${y1}A40 24 0 0 1 ${x + 40} ${y1}" stroke="#ffc67c" stroke-width="1.6" fill="none"/>`;
  }
  for (let i = 0; i < 13; i++) {
    const x = 1 + i * 53;
    lampioni += `<path d="M${x} ${y0}v-13" stroke="#3a2650" stroke-width="1.8"/><circle cx="${x}" cy="${y0 - 15}" r="9" fill="url(#rm-lume)"/>${punto(x, y0 - 15, 2.2, "#fff3cf")}`;
  }
  for (let i = 0; i < 13; i++) for (let k = 0; k < 7; k++) riflessi += `<path d="M${n(1 + i * 53 - 5 + 5 * sin5(k * 2 + i))} ${n(y1 + 7 + k * 5)}h${n(10 - k * 0.7)}" stroke="#ffcf82" stroke-width="1.8" stroke-linecap="round" opacity="${n(0.75 - k * 0.09)}"/>`;
  return [immagine(`<svg viewBox="0 0 640 250">
        <defs><linearGradient id="rm-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10123c"/><stop offset=".6" stop-color="#43286a"/><stop offset="1" stop-color="#c26a68"/></linearGradient>
        <linearGradient id="rm-pietra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a5735f"/><stop offset="1" stop-color="#c98c62"/></linearGradient>
        <radialGradient id="rm-lume"><stop offset="0" stop-color="#ffe0a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffb870" stop-opacity="0"/></radialGradient>
        <radialGradient id="rm-aura"><stop offset="0" stop-color="#ffc27a" stop-opacity=".5"/><stop offset="1" stop-color="#ff9a7a" stop-opacity="0"/></radialGradient></defs>
        <rect width="640" height="200" fill="url(#rm-cielo)"/>${stelle}
        <path d="M338 58a17 17 0 1 0 12 26a14 14 0 0 1-12-26z" fill="#fff0c8"/>
        <ellipse cx="${sx}" cy="120" rx="150" ry="100" fill="url(#rm-aura)"/><ellipse cx="${cx}" cy="140" rx="165" ry="95" fill="url(#rm-aura)"/>
        ${case_}${pietro}<path d="${profilo2}" fill="url(#rm-pietra)"/>${cornici}${archi}
        ${pino(336, 186, 58, "#1d1743")}${pino(372, 186, 44, "#1d1743")}${pino(50, 186, 52, "#1d1743")}${pino(618, 186, 48, "#1d1743")}
        ${ponte}${lampioni}<rect y="${y1}" width="640" height="40" fill="#1c1746"/>${riflessi}
    </svg>`.replace(/2\.500/g, "2.5"), 640, 250, "Roma di notte, con San Pietro e il Colosseo illuminati")];
}
var divisorio = `<svg viewBox="0 0 220 26" width="220" height="26" aria-hidden="true"><path d="M4 13H78M142 13H216" stroke="#c9924f" stroke-width="1.2"/><path d="M114 3.500a10 10 0 1 0 5 15.500a8.2 8.2 0 0 1-5-15.500z" fill="#c9924f"/><path d="M90 8l1.500 3.500 3.500 1.500-3.500 1.500L90 18l-1.500-3.500L85 13l3.500-1.500zM131 8l1.500 3.500 3.500 1.500-3.500 1.500L131 18l-1.500-3.500L126 13l3.500-1.500z" fill="#c9924f"/></svg>`.replace(/(\d)\.500/g, "$1.5").replace(/8\.200/g, "8.2");

// src/parigi.js
var NATALE = Date.parse("2026-12-25T00:00:00+01:00");
var CAPODANNO = Date.parse("2027-01-01T00:00:00+01:00");
var DURATA = 60;
var CHIAVE = "per-anna:parigi-v1";
var { min: min5, max: max5, PI: PI6 } = Math;
var morbido3 = (x) => {
  x = min5(1, max5(0, x));
  return x * x * (3 - 2 * x);
};
var due = (n2) => String(n2).padStart(2, "0");
function avvia(root, messaggi, { prova = "", memoria = true, rileggi, cuoriFinti = false } = {}) {
  const $ = (s) => root.querySelector(s);
  const fine = new AbortController(), ascolta = { signal: fine.signal };
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = $("canvas");
  const inizio = { natale: NATALE, fuochi: CAPODANNO }[prova];
  const scarto = inizio ? inizio - 6e3 - Date.now() : 0;
  const adesso = () => Date.now() + scarto;
  if (prova) memoria = false;
  let salvato = { trovate: [], natale: false, fuochi: false, cuori: [], inAttesa: [], risposte: [] };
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
    const n2 = salvato.trovate.length;
    $(".trovate b").textContent = `${n2} di ${lettere.length}`;
    $(".trovate").setAttribute("aria-label", `Letterine trovate: ${n2} di ${lettere.length}. Apri per rileggerle`);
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
  const bozze = {};
  let scrive = false;
  const esito = (testo) => {
    $(".esito").textContent = testo;
    if (testo) $(".esito").scrollIntoView({ block: "nearest" });
  };
  function mostraScritti() {
    const mie = salvato.risposte.filter((r) => r.lettera === cuoreOra);
    $(".scritti").replaceChildren(...mie.map((r) => {
      const p2 = document.createElement("p");
      p2.textContent = r.testo;
      return p2;
    }));
    mostra(".scritti", Boolean(mie.length) && !scrive);
  }
  function scrivi(si) {
    scrive = si;
    $(".lettura").classList.toggle("scrive", si);
    mostra(".risposta", si);
    $(".foglio h2").textContent = si ? "Rispondi" : "Per Anna";
    mostraScritti();
    $(".foglio").scrollTop = 0;
    if (si) {
      esito("");
      $(".risposta textarea").value = bozze[cuoreOra] || "";
      $(".risposta textarea").focus({ preventScroll: true });
    } else $(".rispondi").focus({ preventScroll: true });
  }
  async function mandaRisposta(r) {
    const risposta = await fetch(`${archivio}/risposte/${r.id}.json`, {
      method: "PUT",
      keepalive: true,
      body: JSON.stringify({ lettera: testoCuore(r.lettera).slice(0, 190), testo: r.testo, quando: r.quando })
    });
    if (!risposta.ok) throw new Error(`risposta ${risposta.status}`);
    r.partita = true;
    salva();
  }
  const smaltisciRisposte = () => {
    if (archivio && !prova) salvato.risposte.filter((r) => !r.partita).forEach((r) => mandaRisposta(r).catch(() => {
    }));
  };
  window.addEventListener("online", smaltisciRisposte, ascolta);
  smaltisciRisposte();
  $(".rispondi").addEventListener("click", () => scrivi(true), ascolta);
  $(".annulla").addEventListener("click", () => scrivi(false), ascolta);
  $(".risposta textarea").addEventListener("input", (e) => {
    bozze[cuoreOra] = e.target.value;
    esito("");
  }, ascolta);
  $(".risposta").addEventListener("submit", async (e) => {
    e.preventDefault();
    const testo = $(".risposta textarea").value.trim(), lettera = cuoreOra;
    if (!testo) {
      esito("Scrivi almeno una parola");
      return $(".risposta textarea").focus();
    }
    const quando = (/* @__PURE__ */ new Date()).toLocaleString("it-IT", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
    const r = { id: `${lettera}-${Date.now().toString(36)}`, lettera, testo, quando, partita: false };
    salvato.risposte.push(r);
    salva();
    delete bozze[lettera];
    scrivi(false);
    if (cuoriFinti || prova) return esito("Prova: qui il messaggio non viene inviato");
    esito("Sta partendo…");
    let parole = "Inviato 💌";
    try {
      await mandaRisposta(r);
    } catch (errore) {
      console.warn("Risposta non ancora arrivata:", errore.message);
      parole = "Non è ancora partito: riprovo quando riapri il sito";
    }
    if (cuoreOra === lettera) esito(parole);
  }, ascolta);
  let leggendo = false, dopo = null, fuocoPrima = null;
  function vesti(festa) {
    $(".lettura").classList.toggle("festa", festa);
    for (const [dove, disegno2] of [[".testata", napoli], [".fregio", () => divisorio], [".veduta", roma]]) {
      const e = mostra(dove, festa);
      if (festa && !e.firstChild) riempi(e, disegno2());
    }
  }
  const riempi = (e, disegno2) => typeof disegno2 === "string" ? e.innerHTML = disegno2 : e.replaceChildren(...disegno2);
  // La busta e la lettera si disegnano una volta, quasi trasparenti, mentre la torre si prepara:
  // altrimenti caratteri, ombre e disegni si caricano tutti nell'istante in cui compaiono.
  async function scaldaFogli() {
    for (const [dove, disegno2] of [[".testata", napoli], [".veduta", roma]]) if (!$(dove).firstChild) riempi($(dove), disegno2());
    const copie = [".ultima", ".lettura"].map((s) => {
      const c = $(s).cloneNode(true);
      c.querySelector("form")?.remove();
      c.querySelectorAll("[hidden]").forEach((e) => e.hidden = false);
      c.classList.add("scalda");
      c.inert = true;
      c.setAttribute("aria-hidden", "true");
      return c;
    });
    copie[1].classList.add("festa", "lunga");
    copie[1].querySelector(".testo").innerHTML = "<p>Buon anno 💫💕</p><p>àèìòù, <q>«così»</q> 😂</p><p>Buon anno 🙈💕</p>";
    root.append(...copie);
    copie.forEach((c) => c.hidden = false);
    try {
      await Promise.race([attesa(2500), Promise.all([...copie[1].querySelectorAll("img")].map((e) => e.decode()).concat(document.fonts.ready))]);
      for (let i = 0; i < 6; i++) await Promise.race([attesa(100), new Promise(requestAnimationFrame)]);
      await attesa(350);
    } catch {
    } finally {
      copie.forEach((c) => c.remove());
    }
  }
  function leggi({ titolo, testo, piede = "", lunga = false, cuore = null, festa = false }, allaFine) {
    vesti(festa);
    cuoreOra = conCuori ? cuore : null;
    mostra(".cuore", Boolean(cuoreOra));
    mostra(".nota", Boolean(cuoreOra));
    dipingiCuore();
    scrive = false;
    $(".lettura").classList.remove("scrive");
    mostra(".risposta", false);
    esito("");
    mostra(".rispondi", Boolean(cuoreOra) && Boolean(messaggi.risposte));
    mostraScritti();
    leggendo = true;
    dopo = allaFine || null;
    fuocoPrima = root.ownerDocument.activeElement;
    const l = $(".lettura");
    l.classList.toggle("lunga", lunga);
    $(".foglio h2").textContent = titolo;
    $(".foglio .testo").replaceChildren(...testo.trim().split(/\n\s*\n/).map((b) => {
      const p2 = document.createElement("p");
      for (const pezzo of b.trim().split(/(«[^»]+»)/)) {
        if (!pezzo.startsWith("«")) {
          p2.append(pezzo);
          continue;
        }
        const q = document.createElement("q");
        q.textContent = pezzo;
        p2.append(q);
      }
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
    if (e.target === e.currentTarget && !scrive && $(".lettura").classList.contains("aperta")) chiudi();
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
    const n2 = lettere.length - salvato.trovate.length;
    if (n2) riga(n2 === 1 ? "Una è ancora nascosta sulla torre" : `${n2} sono ancora nascoste sulla torre`);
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
    if (scrive) scrivi(false);
    else if (leggendo) chiudi();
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
  let renderer, parigi, fuochi, babbo, pacco, scena, camera, frame = 0, vivo = true;
  const vista = { az: 0.42, el: -0.1, d: 64, y: 15.3 }, meta = { ...vista };
  let velAz = 0, fermoDa = 0, blocco = false, prima = null, scintillaFino = 0;
  let ora = 0, spettacolo = null, ultimo = 0, largo = 1, alto = 1;
  const brilla = (s) => {
    scintillaFino = max5(scintillaFino, ora + s);
  };
  const D0 = 64, DMIN = 10;
  const limiti = () => {
    meta.d = min5(70, max5(DMIN, meta.d));
    const k = min5(1, (meta.d - DMIN) / (D0 - DMIN));
    meta.y = min5(29.5 + (15.3 - 29.5) * k, max5(1.6 + (15.3 - 1.6) * k, meta.y));
    meta.el = min5(0.62, max5(-0.15, meta.el));
  };
  function vaiA(i) {
    if (leggendo) return;
    if (!parigi) return letterina(i);
    const { oggetto: o, giro } = parigi.lettere[i];
    prima = { ...meta };
    let g = giro + 0.22;
    g += Math.round((vista.az - g) / (2 * PI6)) * 2 * PI6;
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
    for (const [evento, tipo] of [["pointerdown", "giu"], ["pointermove", "muove"], ["pointerup", "su"], ["pointercancel", "su"]]) canvas.addEventListener(evento, (e) => {
      if (!pacco?.attivo) return;
      e.stopImmediatePropagation();
      if (!e.isPrimary && e.isTrusted) return;
      if (tipo === "giu") try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
      }
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * 2 - 1, y = 1 - (e.clientY - r.top) / r.height * 2;
      if (pacco.dito(tipo, x, y) === "lettera") leggiDalPacco();
    }, ascolta);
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
        velAz = -dx * 5.2 / max5(420, largo);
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
      if (e.type === "pointerup" && mosso < 8 && (!blocco || babbo.fase === "fermo")) {
        velAz = 0;
        tocco(e);
      }
    };
    canvas.addEventListener("pointerup", su, ascolta);
    canvas.addEventListener("pointercancel", su, ascolta);
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      if (!blocco) {
        avvicina(Math.exp(max5(-60, min5(60, e.deltaY)) * 28e-4), e.clientY);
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
    const r = canvas.getBoundingClientRect(), ny = 1 - 2 * (y - r.top) / r.height, h = Math.tan(camera.fov * PI6 / 360);
    const d = min5(70, max5(DMIN, meta.d * f));
    meta.y += ny * h * (meta.d - d);
    meta.d = d;
    limiti();
  }
  const p = new T5.Vector3();
  function vicina(e) {
    if (spettacolo || blocco) return -1;
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let chi = -1, meglio = max5(26, 15 * D0 / vista.d);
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
    setTimeout(() => {
      preparaPacco();
      babbo.vieni(camera, consegna);
    }, 900);
  }
  $(".annuncio button").addEventListener("click", () => {
    if (leggendo) return;
    mostra(".annuncio", false);
    if (!pacco) return letteraBabbo(() => {
      babbo?.vai();
      blocco = false;
      fermoDa = ora;
      modo("torre");
    });
    const da = babbo.cedi(camera);
    babbo.vai();
    apriPacco({ da });
  }, ascolta);
  function preparaPacco() {
    if (pacco || !renderer) return;
    try {
      pacco = creaPacco(renderer, calmo);
      misuraPacco();
      pacco.prepara().catch(() => {
      });
    } catch (errore) {
      console.warn("Pacco 3D:", errore);
      pacco = null;
    }
  }
  const misuraPacco = () => pacco?.misura(largo / alto, renderer.domElement.height);
  const PASSI = {
    fiocco: ["Tira il fiocco", "Sciogli il fiocco"],
    carta: ["Strappa la carta con il dito", "Strappa"],
    coperchio: ["Che cosa ci sarà dentro?", "Solleva il coperchio"],
    aperto: ["C'è anche un cofanetto", "Apri il cofanetto"],
    bracciale: ["Per la mia lunetta", ""]
  };
  function scritte(fase) {
    const p2 = PASSI[fase];
    if (fase === "via") {
      mostra(".scarto", false);
      blocco = false;
      fermoDa = ora;
      return modo("torre");
    }
    if (!p2) return mostra(".scarto", false);
    const box = $(".scarto");
    mostra(box, false);
    void box.offsetWidth;
    mostra(box);
    box.querySelector("p").textContent = p2[0];
    const b = $(".scarto .passo");
    b.textContent = p2[1];
    mostra(b, Boolean(p2[1]));
    b.classList.toggle("piano", fase === "carta");
    const dentro = fase === "aperto" || fase === "bracciale";
    mostra(".leggila", dentro);
    mostra(".posa", dentro && salvato.natale && fase === "bracciale");
    $(".leggila").classList.toggle("piano", fase === "aperto" || salvato.natale);
    if (salvato.natale) $(".leggila").textContent = "Rileggi la lettera";
  }
  function apriPacco({ da = null, aperto = false } = {}) {
    blocco = true;
    velAz = 0;
    modo("pacco");
    pacco.comincia({ da, aperto, segnala: scritte });
  }
  const leggiDalPacco = () => {
    if (!leggendo) letteraBabbo(() => scritte(pacco.fase));
  };
  $(".scarto .passo").addEventListener("click", () => pacco?.avanti(), ascolta);
  $(".leggila").addEventListener("click", leggiDalPacco, ascolta);
  $(".posa").addEventListener("click", () => {
    mostra(".scarto", false);
    pacco.chiudi();
  }, ascolta);
  $("[data-tempo=natale] .rivedi").addEventListener("click", () => {
    if (leggendo || blocco) return;
    preparaPacco();
    if (pacco) apriPacco({ aperto: salvato.natale });
    else letteraBabbo();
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
    Object.assign(ritmo, { tempi: [], somma: 0, salta: 500, prima: 0, basta: false });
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
    leggi({ titolo: "Per Anna", testo: (testo || "").trim() || "Buon anno, Anna 💕", cuore: "capodanno", lunga: true, festa: true, piede: "La letterina del 31" }, allaFine);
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
  let apertaDa = performance.now(), pronto = false;
  function orologio() {
    const n2 = conto("natale", NATALE), c = conto("capodanno", CAPODANNO);
    const libera = pronto && !leggendo && !blocco && performance.now() - apertaDa > 2200;
    if (c && !salvato.fuochi && !spettacolo && libera) partonoFuochi();
    else if (n2 && CAPODANNO - adesso() > 9e4 && !natalePartito && !salvato.natale && libera) arrivaBabbo();
  }
  function spettacoloAvanza(dt) {
    const s = spettacolo;
    s.t += dt;
    const manca = max5(0, Math.ceil(DURATA - s.t));
    cifre($(".fine .cifre"), `${Math.floor(manca / 60)}:${due(manca % 60)}`);
    $(".fine .barra").style.transform = `scaleX(${max5(0, 1 - s.t / DURATA)})`;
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
  // Se il telefono non sta dietro all'animazione si abbassa la risoluzione della torre;
  // se abbassarla non serve (per esempio nel risparmio energetico) si torna com'era.
  let qualita = 1, ridisegna = false;
  const ritmo = { tempi: [], somma: 0, salta: 500, prima: 0, basta: false };
  function risoluzione() {
    const pieno = min5(devicePixelRatio || 1, 2, Math.sqrt(26e5 / (largo * alto)));
    const dpr = max5(min5(pieno, 0.75), pieno * qualita);
    renderer.setPixelRatio(dpr);
    const s = alto * dpr / (2 * Math.tan(camera.fov * PI6 / 360));
    parigi.scala(s);
    fuochi.scala(s);
    misuraPacco();
    ridisegna = true;
  }
  function sorveglia(ms) {
    const r = ritmo;
    if (r.basta || ms > 1e3) return;
    if (r.salta > 0) return void (r.salta -= ms);
    r.tempi.push(ms);
    r.somma += ms;
    if (r.somma < 900 || r.tempi.length < 4) return;
    // Quasi la mediana: un singolo scatto non deve bastare per abbassare la qualità.
    const media = r.tempi.sort((a, b) => a - b)[Math.floor(r.tempi.length * 0.6)];
    Object.assign(r, { tempi: [], somma: 0 });
    if (r.prima && media > r.prima * 0.9) {
      qualita = min5(1, qualita / 0.7);
      r.basta = true;
      return risoluzione();
    }
    r.prima = 0;
    if (media < 21 || qualita < 0.5) return;
    r.prima = media;
    r.salta = 250;
    qualita *= 0.7;
    risoluzione();
  }
  function misura() {
    largo = root.clientWidth;
    alto = root.clientHeight;
    if (!largo || !alto || !renderer) return;
    renderer.setSize(largo, alto, false);
    camera.aspect = largo / alto;
    camera.updateProjectionMatrix();
    risoluzione();
    if (spettacolo) fuochi.preparaScritta(messaggi.scritta || "Sei bella");
  }
  function passo(dt) {
    ora += dt;
    if (!blocco) {
      if (Math.abs(velAz) > 4e-4 && ora - fermoDa > 0.03) {
        meta.az += velAz;
        velAz *= Math.exp(-dt * 4);
      }
      if (!calmo && !leggendo && !spettacolo && ora - fermoDa > 5) meta.az += dt * 0.055 * min5(1, (ora - fermoDa - 5) / 2);
      if (spettacolo && !calmo && ora - fermoDa > 5 && spettacolo.t < DURATA) meta.az += dt * 0.018;
    }
    const k = calmo ? 1 : 1 - Math.exp(-dt * (blocco ? 4.2 : 9));
    for (const n2 of ["az", "el", "d", "y"]) vista[n2] += (meta[n2] - vista[n2]) * k;
    const r = vista.d * Math.cos(vista.el);
    const suolo = 0.8 + 5.2 * morbido3((r - 20) / 6);
    camera.position.set(Math.sin(vista.az) * r, max5(suolo, vista.y + vista.d * Math.sin(vista.el)), Math.cos(vista.az) * r);
    camera.lookAt(0, vista.y, 0);
    camera.updateMatrixWorld();
    const s = parigi.stato, verso = (nome, a, v5) => {
      s[nome] += (a - s[nome]) * (1 - Math.exp(-dt * v5));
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
  const fotogramma = () => renderer.render(scena, camera);
  function mostraTutto(dt) {
    if (!pacco?.attivo) return fotogramma();
    try {
      pacco.aggiorna(dt);
      if (pacco.attivo) pacco.disegna(fotogramma);
      else fotogramma();
    } catch (errore) {
      console.warn("Pacco 3D:", errore);
      pacco = null;
      renderer.toneMapping = T5.NoToneMapping;
      renderer.autoClear = true;
      mostra(".scarto", false);
      blocco = false;
      modo("torre");
      if (!leggendo) letteraBabbo();
      fotogramma();
    }
  }
  function disegna(t) {
    if (!vivo) return;
    frame = requestAnimationFrame(disegna);
    const ms = t - ultimo;
    ultimo = t;
    // Sotto la lettera la torre è sfocata: resta ferma, così il foglio scorre liscio.
    if ((leggendo || !$(".raccolta").hidden) && !ridisegna) {
      ritmo.salta = max5(ritmo.salta, 100);
      return;
    }
    const dt = min5(0.12, max5(0, ms / 1e3));
    sorveglia(ms);
    ridisegna = false;
    passo(dt);
    mostraTutto(dt);
  }
  const attesa = (ms) => new Promise((r) => setTimeout(r, ms));
  async function scalda() {
    const basta = () => pronto || !vivo;
    await attesa(30);
    if (basta()) return;
    passo(0);
    renderer.compile(scena, camera);
    babbo.scalda(() => renderer.compile(scena, camera));
    await attesa(0);
    if (basta()) return;
    preparaPacco();
    while (!renderer.info.programs.every((q) => q.isReady())) {
      await attesa(16);
      if (basta()) return;
    }
    for (const fai of [() => babbo.scalda(fotogramma), () => pacco?.scalda(fotogramma), fotogramma]) {
      fai();
      await attesa(0);
      if (basta()) return;
    }
  }
  function parti() {
    if (pronto || !vivo) return;
    pronto = true;
    renderer.toneMapping = T5.NoToneMapping;
    renderer.autoClear = true;
    apertaDa = ultimo = performance.now();
    canvas.style.transition = "opacity .7s";
    canvas.style.opacity = "";
    frame = requestAnimationFrame(disegna);
  }
  let osserva;
  const battito = setInterval(orologio, 200);
  try {
    const contesto = canvas.getContext("webgl2", { antialias: true, powerPreference: "high-performance" });
    if (!contesto) throw new Error("WebGL non disponibile");
    renderer = new T5.WebGLRenderer({ canvas, context: contesto, antialias: true });
    renderer.setClearColor(592156);
    scena = new T5.Scene();
    camera = new T5.PerspectiveCamera(40, 1, 0.5, 420);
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
    canvas.style.opacity = "0";
    document.addEventListener("visibilitychange", () => ridisegna = true, ascolta);
    Promise.all([scalda(), scaldaFogli()]).catch((errore) => console.warn("Preparazione:", errore)).then(parti);
    setTimeout(parti, 8e3);
  } catch (errore) {
    console.warn("Torre 3D:", errore);
    pronto = true;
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
      passo(dt, n2 = 1) {
        for (let i = 0; i < n2; i++) {
          passo(dt);
          if (pacco?.attivo && i < n2 - 1) pacco.aggiorna(dt);
        }
        mostraTutto(dt);
      },
      get pacco() {
        return pacco;
      },
      preparaPacco,
      apriPacco,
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
