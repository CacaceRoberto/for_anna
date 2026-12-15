(() => {
    // Imposta a true per mostrare l'intro solo alla prima visita su questo browser.
    const SOLO_PRIMA_VISITA = false;
    const CHIAVE = 'per-anna:intro-v1';
    const intro = document.querySelector('#intro');
    const find = selector => intro.querySelector(selector);
    const envelope = find('.envelope');
    const letter = find('article');
    const status = find('.intro-status');
    const canvas = find('canvas');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const events = new AbortController();
    const options = { signal: events.signal };
    let frame, timeout, renderer, scene, leaving = false, reading = false;

    function alreadySeen() {
        try { return SOLO_PRIMA_VISITA && localStorage.getItem(CHIAVE) === '1'; }
        catch { return false; }
    }

    function release() {
        cancelAnimationFrame(frame);
        clearTimeout(timeout);
        events.abort();
        const resources = new Set();
        scene?.traverse(object => {
            if (object.isInstancedMesh) resources.add(object);
            if (object.geometry) resources.add(object.geometry);
            if (object.material) resources.add(object.material);
        });
        resources.forEach(resource => resource.dispose());
        renderer?.dispose();
        renderer?.forceContextLoss();
        renderer = scene = null;
        canvas.remove();
    }

    function enter() {
        if (leaving) return;
        leaving = true;
        clearTimeout(timeout);
        if (SOLO_PRIMA_VISITA) {
            try { localStorage.setItem(CHIAVE, '1'); } catch { /* Archivio non disponibile. */ }
        }
        intro.classList.add('leaving');
        setTimeout(() => {
            release();
            intro.close();
            intro.remove();
            document.querySelector('.game-card')?.focus({preventScroll:true});
        }, reduced ? 0 : 780);
    }

    function fallback() {
        if (leaving || events.signal.aborted) return;
        release();
        if (reading) return;
        envelope.hidden = true;
        status.hidden = false;
        find('.intro-status span').textContent = 'Qui le rose in 3D non possono sbocciare. I giochi ti aspettano 💫';
        find('.intro-status button').hidden = false;
    }

    function openLetter() {
        if (reading || leaving) return;
        reading = true;
        intro.classList.add('reading');
        envelope.disabled = true;
        letter.hidden = false;
        letter.focus({preventScroll:true});
        if (reduced) return;
        // Dissolvenza parola per parola, senza bloccare il ritorno a capo.
        let delay = 1850;
        for (const paragraph of letter.querySelectorAll('p')) {
            const duration = paragraph.textContent.length * 17;
            const words = paragraph.textContent.split(' ');
            paragraph.replaceChildren();
            words.forEach((word, i) => {
                const span = document.createElement('span');
                span.textContent = word;
                if (i) paragraph.append(' ');
                paragraph.append(span);
                span.animate([{opacity:0}, {opacity:1}],
                    {duration:420, delay:delay + i*duration/words.length, fill:'backwards'});
            });
            delay += duration + 180;
        }
        const button = find('article button');
        button.hidden = true;
        setTimeout(() => { button.hidden = false; }, delay);
        setTimeout(() => cancelAnimationFrame(frame), 1900);
    }

    async function start() {
        intro.showModal();
        // I gesti di lettura non devono entrare nella sequenza Konami.
        for (const type of ['keydown','touchstart']) {
            intro.addEventListener(type, event => event.stopPropagation());
        }
        intro.oncancel = event => { event.preventDefault(); enter(); };
        intro.querySelectorAll('.enter,.skip').forEach(button => button.onclick = enter);
        envelope.onclick = openLetter;
        const sky = find('.sky');
        for (let i=1; i<=240; i++) {
            const star = document.createElement('i');
            star.style.cssText = `left:${Math.random()*100}%; top:${Math.random()*104}%;
                --size:${i%12 ? 0.6+Math.random()*1.7 : 5+Math.random()*7}px;
                --speed:${5+Math.random()*7}s; --delay:-${Math.random()*12}s`;
            sky.append(star);
        }
        const context = canvas.getContext('webgl2', {alpha:true, antialias:true});
        if (!context) return fallback();
        canvas.addEventListener('webglcontextlost', fallback, options);
        timeout = setTimeout(fallback, 12000);
        const [THREE, {bouquet}] = await Promise.all([
            import('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.min.js'),
            import('./bouquet.js')
        ]);
        if (leaving || events.signal.aborted) return;
        clearTimeout(timeout);
        renderer = new THREE.WebGLRenderer({canvas, context, alpha:true, antialias:true});
        scene = new THREE.Scene();
        const camera = new THREE.OrthographicCamera(-1,1,1,-1,.1,60);
        camera.position.z = 16;
        const update = bouquet(THREE, scene);
        function resize() {
            const w = intro.clientWidth, h = intro.clientHeight;
            if (!w || !h) return;
            const unit = Math.min(w*.145,h*.1);
            camera.right = -(camera.left = -w/(2*unit));
            camera.top = -(camera.bottom = -h/(2*unit));
            camera.updateProjectionMatrix();
            renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(2300000/(w*h))));
            renderer.setSize(w,h,false);
            renderer.render(scene,camera);
        }
        window.addEventListener('resize',resize,options);
        update(0);
        resize();
        status.hidden = true;
        const begin = performance.now();
        function draw(now) {
            const t = reduced ? 6 : (now-begin)/1000;
            update(t);
            renderer.render(scene,camera);
            if (t >= 5.2 && envelope.hidden) envelope.hidden = false;
            if (!reduced) frame = requestAnimationFrame(draw);
        }
        draw(begin);
    }

    if (alreadySeen()) intro.remove();
    else start().catch(error => { console.warn('Intro 3D:',error); fallback(); });
})();
