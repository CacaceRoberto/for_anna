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
    let frame, timeout, revealTimer, freezeTimer, renderer, scene, leaving = false, reading = false;

    function alreadySeen() {
        try { return SOLO_PRIMA_VISITA && localStorage.getItem(CHIAVE) === '1'; }
        catch { return false; }
    }

    function release() {
        cancelAnimationFrame(frame);
        clearTimeout(timeout);
        clearTimeout(freezeTimer);
        events.abort();
        const resources = new Set();
        scene?.traverse(object => {
            if (object.isInstancedMesh) resources.add(object);
            if (object.geometry) resources.add(object.geometry);
            if (object.material) resources.add(object.material);
            if (object.shadow) resources.add(object.shadow);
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
            clearTimeout(revealTimer);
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

    // Su un foglio corto la frase può essere ancora fuori dalla zona visibile.
    // In tal caso i due accenti luminosi aspettano lo scorrimento del lettore.
    function illuminate(moon, dawn, interval, length) {
        const pulse = (element, peak, delay, duration) => {
            element.animate([{}, {...peak,offset:.26}, {...peak,offset:.55}, {}],
                {delay, duration, easing:'ease-in-out'});
        };
        const play = () => {
            if (leaving) return;
            pulse(find('.moon'), {transform:'scale(1.09)', boxShadow:'0 0 42px 12px #fff,0 0 150px 55px #939aff'}, 0,length);
            pulse(moon, {textShadow:'0 0 6px #9caaff,0 0 14px #7383ff'},0,length);
            pulse(find('.sun'), {transform:'translateY(-39%)', boxShadow:'0 0 40px 20px #fff699,0 0 160px 66px #ffb930'},interval,length-interval);
            pulse(dawn, {textShadow:'0 0 6px #ffbb46,0 0 14px #ff9426'},interval,length-interval);
        };
        if (!window.IntersectionObserver) return play();
        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) {
                observer.disconnect();
                play();
            }
        }, {root:letter,rootMargin:'0px 0px -6% 0px'});
        observer.observe(moon);
        events.signal.addEventListener('abort', () => observer.disconnect(), {once:true});
    }

    function openLetter() {
        if (reading || leaving) return;
        reading = true;
        intro.classList.add('reading');
        envelope.disabled = true;
        letter.hidden = false;
        letter.focus({preventScroll:true});
        let delay = 1850;
        let moon, dawn, phraseEnd;
        for (const paragraph of letter.querySelectorAll('p')) {
            const words = paragraph.textContent.split(' ');
            const pace = paragraph.textContent.length * 17 / words.length;
            paragraph.replaceChildren();
            words.forEach((word, i) => {
                const span = document.createElement('span');
                span.textContent = word;
                if (i) paragraph.append(' ');
                paragraph.append(span);
                if (word === 'luna,') {
                    span.className = 'moon-word';
                    moon = {span, delay};
                } else if (word === "l'alba") {
                    span.className = 'dawn-word';
                    dawn = {span, delay};
                }
                if (word === 'mattina.') phraseEnd = delay + 950;
                if (reduced) return;
                span.animate([{opacity:0}, {opacity:1}],
                    {duration:420, delay, fill:'backwards'});
                if (span === moon?.span) {
                    // Usa la stessa linea temporale delle parole, senza timer separati.
                    const cue = span.animate([], {duration:delay});
                    cue.onfinish = () => {
                        if (dawn && phraseEnd && !leaving) {
                            illuminate(moon.span,dawn.span,dawn.delay-moon.delay,phraseEnd-moon.delay);
                        }
                    };
                }
                delay += moon && !phraseEnd ? 270 : pace;
            });
            delay += 180;
        }
        if (reduced) return;
        const button = find('article button');
        button.hidden = true;
        revealTimer = setTimeout(() => { button.hidden = false; }, delay);
        freezeTimer = setTimeout(() => cancelAnimationFrame(frame), 1900);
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
        for (let i=1; i<=180; i++) {
            const star = document.createElement('i');
            star.style.cssText = `left:${Math.random()*100}%; top:${Math.random()*104}%;
                --size:${i%12 ? 0.6+Math.random()*1.7 : 5+Math.random()*7}px;
                --speed:${5+Math.random()*7}s; --delay:-${Math.random()*12}s`;
            find(i <= 132 ? '.stars' : '.dust').append(star);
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
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap;
        scene = new THREE.Scene();
        const camera = new THREE.OrthographicCamera(-1,1,1,-1,.1,60);
        camera.position.z = 16;
        const update = bouquet(THREE, scene, reduced);
        let pointerX = 0, pointerY = 0;
        if (!reduced) {
            intro.addEventListener('pointermove', event => {
                pointerX = event.clientX / intro.clientWidth - .5;
                pointerY = event.clientY / intro.clientHeight - .5;
            },options);
        }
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
            if (!reduced) {
                const x = Math.sin(.33*t) + pointerX;
                const y = Math.cos(.27*t) + pointerY;
                camera.position.x += (x - camera.position.x)*.045;
                camera.position.y += (y*.7 - camera.position.y)*.045;
                camera.lookAt(0,0,0);
                sky.style.setProperty('--drift',(-camera.position.x*3).toFixed(2)+'px');
                sky.style.setProperty('--lift',(-camera.position.y*3).toFixed(2)+'px');
            }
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
