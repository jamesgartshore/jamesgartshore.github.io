/* Built copy, replaced on every build: edit templates/_site/site.js instead. */
// Blog scripts, shared by every page (build_site.py copies this to site/site.js).

// Top menu: highlight the current page, and the "Menu" button on phones.
// Lucide icons (https://lucide.dev): LU(name) gives one. build_site.py fills in the ones this file uses (see icons.py).
const LUCIDE = {"check":"<path d=\"M20 6 9 17l-5-5\" />","thumbs-up":"<path d=\"M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z\" /><path d=\"M7 10v12\" />"};
const LU = (name, cls = '') => LUCIDE[name] ? `<svg class="h${cls ? ' ' + cls : ''}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${LUCIDE[name]}</svg>` : '';

// Language button: shows the list of languages; the choice is remembered for next time.
(function () {
    const btn = document.querySelector('.aqj');
    const menu = document.getElementById('n');
    if (!btn || !menu) return;
    const setOpen = open => { menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
    btn.addEventListener('click', e => { e.stopPropagation(); setOpen(menu.hidden); if (!menu.hidden) (menu.querySelector('a[aria-current]') || menu.querySelector('a')).focus(); });
    document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setOpen(false); btn.focus(); } });
    menu.addEventListener('click', e => { const a = e.target.closest('a[data-lang]'); if (a) { try { localStorage.setItem('lang', a.dataset.lang); } catch (err) {} } });

    // Keep the chosen language everywhere. On a translated page, remember it. On an English page,
    // go to the chosen language's version if there is one; if not (English-only page), keep the flag
    // showing the chosen language and point the links at that language's pages.
    const pageLang = menu.querySelector('a[aria-current]');
    const here = pageLang ? pageLang.dataset.lang : 'en';
    let saved = null;
    try { saved = localStorage.getItem('lang'); } catch (err) {}
    if (here !== 'en') { try { localStorage.setItem('lang', here); } catch (err) {} return; }
    if (!saved || saved === 'en') return;
    const pick = menu.querySelector(`a[data-lang="${saved}"]`);
    if (!pick) return;
    if (document.querySelector('link[rel="alternate"][hreflang]')) { location.replace(pick.href); return; }
    const flag = btn.querySelector('.aqc'), name = btn.querySelector('.aqe');
    const pickImg = pick.querySelector('img'), pickName = pick.querySelector('span');
    if (flag && pickImg) flag.src = pickImg.src;
    if (name && pickName) name.textContent = pickName.textContent;
    menu.querySelectorAll('a[aria-current]').forEach(a => a.removeAttribute('aria-current'));
    pick.setAttribute('aria-current', 'true');
    const root = pick.href.slice(0, pick.href.indexOf(`/${saved}/`) + 1);
    // Every page is translated; files (images, the feed, downloads) are not.
    document.querySelectorAll('a[href]').forEach(a => {
        if (a.closest('#n') || !a.href.startsWith(root)) return;
        const rest = a.href.slice(root.length), path = rest.split(/[?#]/)[0];
        if (/^[a-z]{2}\//.test(path) || /^google/.test(path)) return;
        if (path === '' || path.endsWith('/') || path.endsWith('.html')) a.href = root + saved + '/' + rest;
    });
})();

// Photo galleries: tap a photo to see it full size (Esc, the button or tapping outside closes it).
(function () {
    const items = document.querySelectorAll('[data-photo]');
    if (!items.length || !window.HTMLDialogElement) return;
    const dlg = document.createElement('dialog');
    dlg.className = 'ig';
    dlg.innerHTML = '<button type="button" class="jz">Închide</button><img alt=""><p></p>';
    document.body.appendChild(dlg);
    const big = dlg.querySelector('img'), caption = dlg.querySelector('p');
    items.forEach(btn => btn.addEventListener('click', () => {
        const img = btn.querySelector('img');
        big.src = img.currentSrc || img.src;
        big.alt = img.alt;
        caption.textContent = img.alt;
        dlg.showModal();
    }));
    dlg.querySelector('.jz').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
})();

(function () {
    const links = [...document.querySelectorAll('.aql a:not(.nk)')];
    const here = location.href.split('#')[0];
    const best = links.filter(a => here.startsWith(a.href)).sort((a, b) => b.href.length - a.href.length)[0];
    if (best) best.setAttribute('aria-current', 'page');
    // "More" menu: open/close, close on Escape or a click elsewhere; light up More when the current page is inside it
    const moreBtn = document.querySelector('.acs'), moreList = document.getElementById('aa');
    if (moreBtn && moreList) {
        const setOpen = open => { moreBtn.setAttribute('aria-expanded', open); moreList.hidden = !open; };
        moreBtn.addEventListener('click', e => { e.stopPropagation(); setOpen(moreList.hidden); });
        document.addEventListener('click', e => { if (!moreList.hidden && !moreList.contains(e.target)) setOpen(false); });
        document.addEventListener('keydown', e => { if (e.key === 'Escape' && !moreList.hidden) { setOpen(false); moreBtn.focus(); } });
        if (best && moreList.contains(best)) moreBtn.classList.add('adm');
    }

    const menuBtn = document.getElementById('anj');
    const nav = document.getElementById('q');
    menuBtn.addEventListener('click', () => {
        const open = nav.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', open);
    });
})();

// Display options: text size, colours, easy-read font, spacing and link underlines.
// Each choice is saved on this device; "Match my device" follows the phone/computer setting.
(function () {
    const root = document.documentElement;
    const panel = document.getElementById('h');
    const btn = document.getElementById('ane');
    const save = (key, value) => { try { value ? localStorage.setItem(key, value) : localStorage.removeItem(key); } catch (e) {} };

    function setOpen(open) {
        panel.hidden = !open;
        btn.setAttribute('aria-expanded', open);
        if (open) document.getElementById('t').focus(); else btn.focus();
    }
    btn.addEventListener('click', () => setOpen(panel.hidden));
    document.getElementById('t').addEventListener('click', () => setOpen(false));
    document.getElementById('v').addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) setOpen(false); });

    function refresh() {
        panel.querySelectorAll('[data-setting]').forEach(row => {
            const value = root.dataset[row.dataset.attr] || '';
            row.querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', o.dataset.value === value));
        });
        panel.querySelectorAll('[data-toggle]').forEach(o => {
            o.setAttribute('aria-checked', root.dataset[o.dataset.toggle] === o.dataset.on);
        });
    }

    panel.querySelectorAll('[data-setting] button').forEach(o => o.addEventListener('click', () => {
        const row = o.closest('[data-setting]');
        if (o.dataset.value) root.dataset[row.dataset.attr] = o.dataset.value;
        else delete root.dataset[row.dataset.attr];
        save(row.dataset.setting, o.dataset.value);
        refresh();
    }));

    panel.querySelectorAll('[data-toggle]').forEach(o => o.addEventListener('click', () => {
        const key = o.dataset.toggle;
        const on = root.dataset[key] !== o.dataset.on;
        if (on) root.dataset[key] = o.dataset.on; else delete root.dataset[key];
        if (on && key === 'font') window.loadEasyFont();
        save(key, on ? o.dataset.on : '');
        refresh();
    }));

    document.getElementById('u').addEventListener('click', () => {
        ['text', 'theme', 'font', 'spacing', 'links'].forEach(k => delete root.dataset[k]);
        ['textSize', 'theme', 'font', 'spacing', 'links'].forEach(k => save(k, ''));
        refresh();
    });

    refresh();
})();

// Home page: tip search and topic filter.
// Search and topic filter. Without JavaScript every tip is still listed.
(function () {
    const cards = [...document.querySelectorAll('.q')];
    const input = document.getElementById('apz');
    if (!input) return;
    const buttons = [...document.querySelectorAll('.bmk')];
    const results = document.getElementById('aqp');
    let topic = '';

    function apply() {
        const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
        let shown = 0;
        cards.forEach(card => {
            const match = (!topic || card.dataset.topic === topic) &&
                words.every(w => card.dataset.search.includes(w));
            card.hidden = !match;
            shown += match;
        });
        results.textContent = (words.length || topic)
            ? (shown ? `${shown} tip${shown === 1 ? '' : 's'} found` : 'Niciun sfat nu se potrivește, încearcă alt cuvânt.')
            : '';
    }

    input.addEventListener('input', apply);
    buttons.forEach(b => b.addEventListener('click', () => {
        topic = b.dataset.topic;
        buttons.forEach(x => x.classList.toggle('chx', x === b));
        apply();
    }));
})();

// Tech words page: word search.
(function () {
    const input = document.getElementById('apw');
    if (!input) return;
    const words = [...document.querySelectorAll('.ayd')];
    const groups = [...document.querySelectorAll('.awl')];
    input.addEventListener('input', () => {
        const q = input.value.trim().toLowerCase();
        let shown = 0;
        words.forEach(w => { w.hidden = q && !w.dataset.search.includes(q); shown += !w.hidden; });
        groups.forEach(g => { g.hidden = ![...g.querySelectorAll('.ayd')].some(w => !w.hidden); });
        document.getElementById('aqo').hidden = shown > 0;
    });
})();

// "Listen to this tip / lesson / page": reads the page aloud using the browser's built-in voice (no account or
// app needed), highlighting each paragraph as it's read. Skips practice phones, forms, buttons and menus.
// Hidden if the browser can't speak.
(function () {
    const btn = document.getElementById('ang');
    if (!btn || !('speechSynthesis' in window)) return;
    btn.hidden = false;
    const label = btn.querySelector('span');
    const article = btn.closest('article') || document.querySelector('main') || document.body;
    const SKIP = '.awm, nav, form, button, .no-listen, .apz, .auf, .att, .arv, .aqs, .asm, .anx, .feedback, [hidden], noscript, script, .ayi, .ayh';

    function blocks() {
        if (btn.dataset.listen === 'post') return [article.querySelector('h1'), ...article.querySelectorAll('.chp li, article > p')];
        return [...article.querySelectorAll('h1, h2, h3, p, li, dt, dd, blockquote, figcaption')]
            .filter(el => !el.closest(SKIP) && !(el.matches('li') && el.querySelector('p, li')) && el.offsetParent !== null);
    }

    function stop() {
        speechSynthesis.cancel();
        btn.setAttribute('aria-pressed', 'false');
        label.textContent = btn.dataset.label || 'Ascultă';
        document.querySelectorAll('.bs').forEach(el => el.classList.remove('bs'));
    }

    btn.addEventListener('click', () => {
        if (btn.getAttribute('aria-pressed') === 'true') { stop(); return; }
        speechSynthesis.cancel();
        const voices = speechSynthesis.getVoices();
        const pageLang = (document.documentElement.lang || 'en').toLowerCase(), short = pageLang.split('-')[0];
        const voice = short === 'en' ? (voices.find(v => v.lang === 'en-GB') || voices.find(v => v.lang.startsWith('en')))
            : (voices.find(v => v.lang.toLowerCase().startsWith(short)) || null);
        const els = blocks().filter(el => el && el.textContent.trim());
        els.forEach((el, i) => {
            const u = new SpeechSynthesisUtterance(el.textContent.replace(/\s+/g, ' ').trim());
            u.lang = short === 'en' ? 'en-GB' : pageLang;
            u.rate = 0.95;
            if (voice) u.voice = voice;
            u.onstart = () => {
                document.querySelectorAll('.bs').forEach(x => x.classList.remove('bs'));
                el.classList.add('bs');
                const r = el.getBoundingClientRect();
                if (r.top < 0 || r.bottom > window.innerHeight) el.scrollIntoView({block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
            };
            if (i === els.length - 1) u.onend = stop;
            speechSynthesis.speak(u);
        });
        btn.setAttribute('aria-pressed', 'true');
        label.textContent = 'Oprește ascultarea';
    });

    window.addEventListener('pagehide', () => speechSynthesis.cancel());
})();

// Tip pages: "Found this useful? Share it" buttons.
(function () {
    if (!document.querySelector('.arv')) return;
    document.querySelectorAll('.o[data-open]').forEach(b => b.addEventListener('click', () => {
        window.open(b.dataset.open, '_blank', 'noopener');
    }));
    document.querySelectorAll('.o[data-mail]').forEach(b => b.addEventListener('click', () => {
        window.location.href = b.dataset.mail;
    }));
    const copy = document.querySelector('.o[data-copy]');
    copy.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(copy.dataset.copy);
            copy.textContent = 'Link copiat!';
        } catch (err) {
            window.prompt('Copiază acest link:', copy.dataset.copy);
        }
        setTimeout(() => { copy.textContent = 'Copiază linkul'; }, 2000);
    });
    // The phone's own menu (Messages, Messenger and so on) where the browser supports it.
    const more = document.querySelector('.o[data-native]');
    if (navigator.share) {
        more.hidden = false;
        more.addEventListener('click', () => {
            navigator.share({title: more.dataset.title, url: more.dataset.native}).catch(() => {});
        });
    }
})();

// Contact form and comment forms (Web3Forms): send in the background and show the result in place.
// Without JavaScript they still post normally and come back to the site.
document.querySelectorAll('#apu, .asc').forEach(form => {
    const status = form.querySelector('.asb');
    const button = form.querySelector('button[type="submit"]');
    const okText = form.dataset.ok || "Mulțumesc, mesajul tău este pe drum. Îți voi răspunde prin e-mail, de obicei în câteva zile.";

    form.addEventListener('submit', async e => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(form));
        if (data.topic) data.subject = 'Mesaj de pe blog: ' + data.topic;
        delete data.redirect;
        button.disabled = true;
        status.className = 'asb';
        status.textContent = 'Se trimite...';
        try {
            const r = await fetch(form.action, {
                method: 'POST',
                headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
                body: JSON.stringify(data),
            });
            const result = await r.json();
            if (!result.success) throw new Error(result.message);
            form.reset();
            status.classList.add('aaq');
            status.textContent = okText;
        } catch (err) {
            status.classList.add('vv');
            status.textContent = "Ne pare rău, nu s-a trimis. Încearcă din nou peste un minut.";
        } finally {
            button.disabled = false;
        }
    });
});

// Tip pages: "This helped me". Counted by my own Cloudflare Worker (on my own web address, so ad
// blockers leave it alone). Once per browser, remembered on this device; nothing about the visitor is sent.
(function () {
    const box = document.getElementById('anu');
    if (!box) return;
    const btn = box.querySelector('.aru');
    const label = box.querySelector('.aqr');
    const countEl = box.querySelector('.aqq');
    const tip = box.dataset.tip;
    const key = 'helped:' + tip;
    const nextdoor = parseInt(box.dataset.nextdoor, 10) || 0;  // likes on Nextdoor, added when the blog is published
    let total = null;  // clicks on the blog, from the counter

    const remembered = () => { try { return localStorage.getItem(key) === '1'; } catch (e) { return false; } };
    function show() {
        const done = remembered();
        btn.setAttribute('aria-pressed', done);
        btn.disabled = done;
        label.textContent = done ? 'Mulțumesc că mi-ai spus!' : 'M-a ajutat';
        const all = (total || 0) + nextdoor;
        if (all) {
            countEl.textContent = (all === 1 ? '1 persoană a considerat acest sfat util' : all.toLocaleString('en-GB') + ' persoane au considerat acest sfat util')
                + (!nextdoor ? '' : total ? ` (${nextdoor.toLocaleString('en-GB')} pe Nextdoor)` : ' pe Nextdoor');
        }
    }

    fetch(box.dataset.api + '/counts')
        .then(r => r.json())
        .then(counts => { total = counts[tip] || 0; show(); })
        .catch(() => {});  // offline: just don't show a total

    btn.addEventListener('click', () => {
        if (remembered()) return;
        try { localStorage.setItem(key, '1'); } catch (e) {}
        if (total !== null) total += 1;
        show();
        fetch(box.dataset.api + '/helpful/' + tip, {method: 'POST'})
            .then(r => r.json())
            .then(d => { if (d.count) { total = d.count; show(); } })
            .catch(() => {});
    });

    show();
})();

// Tips lists (home and topic pages): add a thumbs-up total to each card that has one.
(function () {
    const list = document.querySelector('[data-helpful-api]');
    if (!list) return;
    // Blog clicks come live from the counter; Nextdoor likes are in the page. If the counter can't be
    // reached, the Nextdoor likes still show.
    const addBadges = counts => {
            list.querySelectorAll('.q[data-tip]').forEach(card => {
                const n = (counts[card.dataset.tip] || 0) + (parseInt(card.dataset.nextdoor, 10) || 0);
                const meta = card.querySelector('.meta');
                if (!n || !meta) return;
                const badge = document.createElement('span');
                badge.className = 'll';
                badge.innerHTML = LU('thumbs-up');
                badge.append(String(n));
                const sr = document.createElement('span');
                sr.className = 'j';
                sr.textContent = n === 1 ? ' persoană a considerat acest sfat util' : ' persoane au considerat acest sfat util';
                badge.append(sr);
                meta.append(badge);
            });
    };
    fetch(list.dataset.helpfulApi + '/counts')
        .then(r => r.json())
        .then(addBadges)
        .catch(() => addBadges({}));
})();

// Learn: course progress (saved on this device), practice exercises and printing handouts.
(function () {
    const read = course => { try { return JSON.parse(localStorage.getItem('learn:' + course) || '[]'); } catch (e) { return []; } };
    const save = (course, list) => { try { localStorage.setItem('learn:' + course, JSON.stringify(list)); } catch (e) {} };

    // Lesson page: mark the lesson done when they move on, and show progress dots.
    const lesson = document.querySelector('article.lesson');
    if (lesson) {
        const course = lesson.dataset.course, slug = lesson.dataset.lesson;
        try { localStorage.setItem('learn-last', course); } catch (e) {}
        const done = read(course);
        lesson.querySelectorAll('.ats span').forEach(s => s.classList.toggle('done', done.includes(s.dataset.lesson)));
        const doneBtn = lesson.querySelector('.atx');
        // Lessons with a required practice phone: finish it before moving on (that's the proof it's been done).
        const sim = lesson.querySelector('.awm[data-required]');
        const simDone = () => { try { return !sim || localStorage.getItem('sim-done:' + sim.dataset.sim) === '1'; } catch (e) { return true; } };
        doneBtn.addEventListener('click', e => {
            if (!simDone()) {
                e.preventDefault();
                const note = document.getElementById('any');
                note.hidden = false;
                sim.scrollIntoView({behavior: 'smooth', block: 'start'});
                return;
            }
            const list = read(course);
            if (!list.includes(slug)) { list.push(slug); save(course, list); }
        });
        if (sim) sim.addEventListener('sim:done', () => { document.getElementById('any').hidden = true; });
    }

    // Learn list and course page: progress, "Carry on", ticks and the certificate.
    document.querySelectorAll('[data-course][data-lessons]').forEach(el => {
        const course = el.dataset.course;
        const all = el.dataset.lessons.split(',');
        const done = read(course).filter(s => all.includes(s));
        const finished = done.length === all.length;
        const progress = el.querySelector('.avf');
        const coming = parseInt(el.dataset.coming, 10) || 0;  // lessons not written yet
        if (progress && done.length) {
            progress.innerHTML = !finished ? `${done.length} din ${all.length} lecții terminate`
                : coming ? `Ai terminat ${all.length === 1 ? 'prima lecție' : 'all ' + all.length + ' lessons'} până acum. Mai multe în curând!`
                : 'Completed ' + LU('check');
        }
        const go = el.querySelector('.azp');
        if (go && done.length) go.textContent = finished ? 'Parcurge-l din nou →' : 'Continuă →';
        // Progress bar (cards and the course page).
        const bar = el.querySelector('.axx') || document.getElementById('aos');
        if (bar && done.length) { bar.hidden = false; bar.firstElementChild.style.width = Math.round(100 * done.length / all.length) + '%'; }
        if (finished) el.classList.add('ur');
        if (!el.matches('article.bcu')) return;

        el.querySelectorAll('.ayl li').forEach(li => {
            const ok = done.includes(li.dataset.lesson);
            li.classList.toggle('done', ok);
            if (ok) li.querySelector('.asq').innerHTML = 'Done ' + LU('check');
        });
        const next = all.find(s => !done.includes(s));
        const goBtn = document.getElementById('aot');
        if (finished) {
            goBtn.textContent = 'Parcurge-l din nou';
            const doneBox = document.getElementById('course-done');  // absent while lessons are still to come
            if (doneBox) doneBox.hidden = false;
        } else if (done.length) {
            const nextLi = el.querySelector(`.ayl li[data-lesson="${next}"]`);
            goBtn.textContent = `Carry on: ${nextLi ? nextLi.querySelector('.atz strong').firstChild.textContent.trim() : 'next lesson'} →`;
            goBtn.href = next + '/';
        }
        if (!finished) {
            const upNext = el.querySelector(`.ayl li[data-lesson="${next}"] .auw`);
            if (upNext) { upNext.hidden = false; upNext.closest('li').classList.add('next'); }
        }
        const date = el.querySelector('.azn');
        if (date) date.textContent = new Date().toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric'});
        const pick = el.querySelector('.cco');
        if (pick) {
            const names = {windows: 'Windows', mac: 'un Mac', linux: 'Linux'};
            let now = null;
            try { now = localStorage.getItem('sim-os'); } catch (e) {}
            if (names[now]) {
                pick.querySelector('.cfk').hidden = false;
                pick.querySelector('.cfk strong').textContent = names[now];
                const cur = pick.querySelector(`[data-os="${now}"]`);
                if (cur) cur.classList.add('auv');
            }
            pick.querySelectorAll('[data-os]').forEach(b => b.addEventListener('click', () => {
                if (done.length && !confirm(`Începi din nou acest curs pe ${names[b.dataset.os]}? Bifele pentru acest curs vor fi șterse.`)) return;
                try {
                    localStorage.setItem('sim-os', b.dataset.os);
                    pick.dataset.sims.split(',').filter(Boolean).forEach(s => localStorage.removeItem('sim-done:' + s));
                } catch (e) {}
                save(course, []);
                location.href = pick.dataset.first;
            }));
        }
        document.getElementById('aop').addEventListener('click', () => {
            if (confirm('Ștergi progresul pentru acest curs de pe acest dispozitiv?')) { save(course, []); location.reload(); }
        });
    });

    // Learn page: "Carry on where you left off", from the course they last opened a lesson in.
    const cont = document.getElementById('aqg');
    if (cont) {
        let last = null;
        try { last = localStorage.getItem('learn-last'); } catch (e) {}
        const card = last && document.querySelector(`.aur[data-course="${last}"]`);
        if (card) {
            const all = card.dataset.lessons.split(','), titles = card.dataset.titles.split('|');
            const done = read(last).filter(s => all.includes(s));
            const n = all.findIndex(s => !done.includes(s));
            if (n >= 0) {
                cont.href = `${last}/${all[n]}/`;
                cont.querySelector('.cht').innerHTML = card.querySelector('.avl').innerHTML;  // the course's icon
                cont.querySelector('strong').textContent = card.dataset.title;
                cont.querySelector('.chu > span').textContent = `Lecția ${n + 1} din ${all.length}: ${titles[n]}`;
                cont.hidden = false;
                const start = document.getElementById('aqn');
                if (start) start.hidden = true;
            }
        }
    }

    // Quizzes: pick an answer, see straight away whether it's right and why.
    document.querySelectorAll('.cgd').forEach(quiz => {
        const items = [...quiz.querySelectorAll('.ayt')];
        const score = quiz.querySelector('.bmj');
        let answered = 0, right = 0;
        items.forEach(item => {
            const buttons = [...item.querySelectorAll('.ays button')];
            buttons.forEach(b => b.addEventListener('click', () => {
                if (item.classList.contains('answered')) return;
                item.classList.add('answered');
                const ok = b.hasAttribute('data-correct');
                buttons.forEach(x => {
                    x.disabled = true;
                    if (x.hasAttribute('data-correct')) x.classList.add('jh');
                });
                if (!ok) b.classList.add('ji');
                b.setAttribute('aria-pressed', 'true');
                const explain = item.querySelector('.ayr');
                const verdict = document.createElement('p');
                verdict.className = 'hd ' + (ok ? 'right' : 'rw');
                verdict.textContent = ok ? 'Corect!' : 'Nu chiar.';
                explain.prepend(verdict);
                explain.hidden = false;
                explain.tabIndex = -1;
                explain.focus({preventScroll: true});
                answered += 1;
                right += ok;
                if (answered === items.length) {
                    score.textContent = `Ai obținut ${right} din ${items.length}.` +
                        (right === items.length ? ' Brilliant!' : ' Citește explicațiile și încearcă din nou oricând.');
                }
            }));
        });
    });

    // "Find the warning signs": tap the suspicious parts of a message.
    document.querySelectorAll('.chh').forEach(hunt => {
        const flags = [...hunt.querySelectorAll('.flag')];
        const notes = hunt.querySelector('.chc');
        const count = hunt.querySelector('.chb');
        const update = () => {
            const n = flags.filter(f => f.classList.contains('found')).length;
            count.textContent = n === flags.length ? `Le-ai găsit pe toate ${n}. Bine observat!` : `Găsite ${n} din ${flags.length}`;
        };
        const find = f => {
            if (f.classList.contains('found')) return;
            f.classList.add('found');
            f.setAttribute('aria-pressed', 'true');
            const li = document.createElement('li');
            li.textContent = f.dataset.note;
            notes.append(li);
            update();
        };
        flags.forEach(f => {
            f.setAttribute('aria-pressed', 'false');
            f.addEventListener('click', () => find(f));
        });
        hunt.querySelector('.chi').addEventListener('click', () => flags.forEach(find));
    });

    // Fill-in cards (emergency card, certificate). Only the certificate name is remembered on this device.
    document.querySelectorAll('.ayz input[data-target]').forEach(input => {
        const out = document.getElementById(input.dataset.target);
        const blank = out.textContent;
        const remember = input.id === 'cert-name';
        if (remember) { try { input.value = localStorage.getItem('learn:name') || ''; } catch (e) {} }
        const sync = () => {
            out.textContent = input.value.trim() || blank;
            if (remember) { try { localStorage.setItem('learn:name', input.value.trim()); } catch (e) {} }
        };
        input.addEventListener('input', sync);
        sync();
    });

    // Print buttons: the whole lesson as a handout, or just the card or certificate.
    document.querySelectorAll('[data-print]').forEach(b => b.addEventListener('click', () => {
        if (b.dataset.print !== 'page') document.body.dataset.printOnly = b.dataset.print;
        window.print();
    }));
    window.addEventListener('afterprint', () => { delete document.body.dataset.printOnly; });
})();

// Contact page opened from "Help for local groups" (#group): pick the group topic.
(function () {
    const option = document.getElementById('apv');
    if (option && location.hash === '#group') option.selected = true;
})();
