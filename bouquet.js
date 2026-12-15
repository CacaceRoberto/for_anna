// Coordinate locali: il fiore guarda lungo +Z, il nodo del nastro è a Y=-2.35.
export function bouquet(T, scene, reduced = false) {
    const pi = Math.PI, {sin,cos} = Math;
    const vector = (x,y,z) => new T.Vector3(x,y,z);
    const root = new T.Group();
    scene.add(root, new T.HemisphereLight(0xffedfc,0xb98aa6,1.05));
    function light(color, power, x,y,z) {
        const lamp = new T.DirectionalLight(color,power);
        lamp.position.set(x,y,z);
        scene.add(lamp);
        return lamp;
    }
    // Una sola mappa piccola per le ombre proiettate dai petali.
    const key = light(0xffdfbe,2.5,4,6,5);
    key.castShadow = true;
    key.shadow.mapSize.set(512,512);
    Object.assign(key.shadow.camera, {left:-4,right:4,bottom:-4,top:4,near:.5,far:16});
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias = .018;
    key.shadow.bias = -.0007;
    key.shadow.radius = 3;
    key.shadow.intensity = .55;
    light(0xffb07a,3.2,3,4,-4);
    light(0xd3d9ff,1.35,-5,2,2);
    const smooth = x => {
        x = Math.min(1,Math.max(0,x));
        return x*x*(3-2*x);
    };
    const material = (color, shine=18) => new T.MeshPhongMaterial({
        color, shininess:shine, specular:0x20151a, side:T.DoubleSide
    });
    function mesh(geometry, surface, parent=root) {
        const object = new T.Mesh(geometry,surface);
        parent.add(object);
        return object;
    }
    // Superfici parametriche con sfumatura incorporata nei vertici, senza texture.
    function grid(cols,rows,sample) {
        const points=[], colors=[], indices=[];
        for (let j=0; j<=rows; j++) for (let i=0; i<=cols; i++) {
            const [x,y,z,color] = sample(2*i/cols-1,j/rows);
            points.push(x,y,z);
            colors.push(color.r,color.g,color.b);
            const k = j*(cols+1)+i;
            if (i && j) indices.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1);
        }
        const geo = new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
        geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
        geo.setIndex(indices);
        geo.computeVertexNormals();
        return geo;
    }
    const tinted = material(0xffffff);
    tinted.vertexColors = true;
    const petal = grid(14,10,(u,v) => {
        // Coppa concava, margine ripiegato e leggermente ondulato.
        const edge = v**5;
        const a = u*(.96+.16*sin(pi*v));
        const r = .09+.74*sin(v*1.52)+edge*(.19+.04*cos(7*u))+.115*u*v;
        const z = .96*v + .25*sin(pi*v) - (.26*u*u+.035*cos(6*u))*v*v;
        const tint = new T.Color(0x32031c).lerp(new T.Color(0xed1645),v**2.5)
            .lerp(new T.Color(0xff8281),edge**4*.57)
            .multiplyScalar(1-.24*u*u+.035*sin(11*u+v));
        return [r*cos(a), r*sin(a), z, tint];
    });
    const leaf = grid(6,10,(u,v) => {
        const w = sin(pi*v)**.84;
        return [u*w*.31,v,w*(.14-.11*Math.abs(u))-.16*v*v,
            new T.Color(u===0 ? 0x699248 : 0x317155).multiplyScalar(.3+.68*v)];
    });
    const green = material(0x326444);
    const stems=[], leaves=[], buds=[], roses=[];
    function stem(coords, width, delay) {
        const curve = new T.CatmullRomCurve3(coords);
        const geo = new T.TubeGeometry(curve,24,width,6,false);
        mesh(geo,green);
        stems.push({geo,delay});
    }
    const knot = vector(0,-2.35,0);
    // Una rosa centrale più otto disposte a corona, con inclinazioni diverse.
    for (let i=0; i<9; i++) {
        const a = (i-1)*pi/4+.13;
        const x = i ? 1.75*cos(a) : 0, y = i ? 1.56*sin(a) : 0;
        const pos = vector(x,.94+y,i ? .14-.26*y+.18*sin(5*i) : 1.22);
        const delay = i ? .12*i : 0;
        stem([vector(-x*.31+.06*sin(i),-4.1+.2*cos(i),-.24),knot,
            vector(x*.53,-.85+y*.48,-.11),pos],.047,delay);
        const rose = new T.Object3D();
        rose.position.copy(pos);
        rose.rotation.set(-.35-y*.16,x*.24,i*2.4);
        rose.scale.setScalar(i ? .89+.055*sin(i*7) : 1.17);
        rose.updateMatrix();
        roses.push({matrix:rose.matrix,delay:1.04+delay});
    }
    // 27 petali per rosa in una sola chiamata di disegno.
    const petals = new T.InstancedMesh(petal,tinted,roses.length*27);
    petals.frustumCulled = false;
    petals.castShadow = true;
    root.add(petals);
    // Sfumature per istanza, mantenendo una sola geometria per tutti i petali.
    const reds = [0xffe3ce,0xffc7ba,0xf3cbff,0xffeeee,0xe7d2ef,0xffccad,0xffdadf,0xebc2ce,0xffedda];
    reds.forEach((color,i) => {
        for (let j=0;j<27;j++) {
            const shade = new T.Color(color).multiplyScalar(.93+.07*sin(j*4+i));
            petals.setColorAt(i*27+j,shade);
        }
    });
    const part = new T.Object3D();
    function bloom(t) {
        let index=0;
        for (const rose of roses) for (let j=0; j<27; j++) {
            const f = j/26;
            const open = smooth((t-rose.delay-.052*j)/1.42);
            const radius = (.075+.92*f**1.25)*(.4+.6*open);
            part.rotation.set(0,.15*f*open-.19*(1-open),j*2.4+.22*sin(j),'ZXY');
            part.position.z = .45*(1-f);
            part.scale.set(radius,radius*(1.04+.09*sin(j)),1-.19*f);
            part.scale.multiplyScalar(.0001+smooth((t-rose.delay)/.75));
            part.updateMatrix();
            petals.setMatrixAt(index++,part.matrix.premultiply(rose.matrix));
        }
        petals.instanceMatrix.needsUpdate = true;
    }
    // Foglie e rametti di gypsophila, dietro e fra i fiori.
    const twig = new T.CylinderGeometry(.008,.015,1,4);
    const bead = new T.IcosahedronGeometry(1,0);
    const ivory = material(0xffefd6), lilac = material(0xcf8ad9), gold = material(0xffc267);
    for (let i=0; i<33; i++) {
        const a = i*2*pi/33;
        const base = vector(1.87*cos(a),.9+1.56*sin(a),-.4);
        const blade = mesh(leaf,tinted);
        blade.position.copy(base);
        blade.rotation.set(.45*sin(i),.6*cos(i),a-pi/2+.24*sin(4*i));
        leaves.push({blade,size:1.32+.23*cos(i*7),delay:1.26+.055*i});
        if (i%3===0) continue;
        const b = a+.18;
        const tip = vector((2.77+.11*sin(i))*cos(b),.87+2.43*sin(b),.69+.38*cos(i));
        const delay = 1.75+i*.041;
        stem([knot,base.clone().multiplyScalar(.74),tip],.016,delay);
        const cluster = new T.Group();
        root.add(cluster);
        cluster.position.copy(tip);
        buds.push({cluster,delay:delay+.83});
        if (i%3===1) {
            for (let k=0;k<6;k++) {
                const angle=k*pi/3;
                const floret = mesh(bead,lilac,cluster);
                floret.position.set(.13*cos(angle),.13*sin(angle),.03);
                floret.scale.set(.155,.084,.057);
                floret.rotation.z = angle;
            }
            mesh(bead,gold,cluster).scale.setScalar(.079);
        } else {
            for (let k=0;k<11;k++) {
                const angle=k*2.4+i, d=.13*Math.sqrt(k);
                const dot = mesh(bead,ivory,cluster);
                dot.position.set(d*cos(angle),d*sin(angle),.1*sin(k));
                const branch = mesh(twig,green,cluster);
                branch.position.copy(dot.position).multiplyScalar(.5);
                branch.scale.y = dot.position.length();
                branch.quaternion.setFromUnitVectors(vector(0,1,0),dot.position.clone().normalize());
                dot.scale.setScalar(.065+.025*sin(i+k));
            }
        }
    }
    // Raggruppa le parti ripetute in quattro disegni per fotogramma.
    const batches = new Map();
    for (const {cluster,delay} of buds) {
        for (const child of cluster.children) {
            if (!batches.has(child.material)) batches.set(child.material,[]);
            child.updateMatrix();
            batches.get(child.material).push({child,delay,position:cluster.position});
        }
        root.remove(cluster);
    }
    const flowers = [];
    for (const [surface, pieces] of batches) {
        const batch = new T.InstancedMesh(pieces[0].child.geometry,surface,pieces.length);
        batch.frustumCulled = false;
        root.add(batch);
        flowers.push({batch,pieces});
    }
    // Nastro di raso: due asole e due code, con bordi luminosi.
    const bow = new T.Group();
    root.add(bow);
    bow.position.set(0,-2.16,.65);
    for (const sign of [-1,1]) for (const loop of [true,false]) {
        const ribbon = grid(8,36,(u,v) => {
            const tint = new T.Color(Math.abs(u)===1 ? 0xffcb87 : 0xc01846)
                .multiplyScalar(.7+.24*cos(12*v)+.14*cos(5*u));
            const a = pi*v;
            return loop
                ? [sign*1.82*sin(a), .31*sin(2*a)+.13*sin(a)+u*(.14+.16*sin(a)), .48*sin(2*a)+.1*u*u,tint]
                : [sign*(1.65*sin(1.47*v)+.19*sin(6*v)+u*.22),-v*(1.92+.19*sign)+.22*v**6*(1-Math.abs(u)),.29*sin(8*v)+.08*u,tint];
        });
        mesh(ribbon,tinted,bow);
    }
    const center = mesh(new T.SphereGeometry(.31,20,14),material(0xcc2545,32),bow);
    center.position.z = .18;
    center.scale.set(1.16,.89,.92);
    const wrap = mesh(new T.CylinderGeometry(.28,.28,.36,20),material(0xa21737,36),bow);
    wrap.rotation.z = pi/2;
    wrap.position.z = .24;

    // Petali liberi: condividono la geometria dei fiori e oscillano durante la caduta.
    const falling = reduced ? [] : Array.from({length:3}, () => mesh(petal,tinted,scene));
    root.traverse(object => {
        if (object.isMesh) object.receiveShadow = true;
    });
    let complete = false;
    return t => {
        root.rotation.y = reduced ? 0 : .29*sin(.45*t);
        falling.forEach((piece,i) => {
            const age = (t + 12 - i*4 - 3.2) % 12;
            piece.visible = age < 6.5;
            if (!piece.visible) return;
            const side = i===1 ? -1 : 1;
            piece.position.set(side*(2.25+.5*sin(age*1.9+i)+age*.1),1.6-.99*age,1.2+cos(age));
            piece.rotation.set(age*2,age*1.45+i,sin(age)*1.3);
            piece.scale.setScalar(.23*smooth(age*2)*smooth(6.5-age));
        });
        if (complete) return;
        bloom(t);
        for (const {geo,delay} of stems) geo.setDrawRange(0,36*Math.floor(24*smooth((t-delay)/1.06)));
        for (const {blade,size,delay} of leaves) blade.scale.setScalar(size*smooth((t-delay)/.86));
        for (const {batch,pieces} of flowers) {
            pieces.forEach(({child,position,delay},i) => {
                const s = smooth((t-delay)/.68);
                part.matrix.makeScale(s,s,s).setPosition(position).multiply(child.matrix);
                batch.setMatrixAt(i,part.matrix);
            });
            batch.instanceMatrix.needsUpdate = true;
        }
        bow.scale.setScalar(smooth((t-3.68)/.97));
        complete = t>4.95;
    };
}
