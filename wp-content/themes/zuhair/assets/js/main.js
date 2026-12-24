/**
 * Site theme — interactions & motion (no dependencies).
 * Loader · header · mobile menu · custom cursor · entrance reveals · 3D tilt · magnetic buttons ·
 * parallax · counters · skill bars · glitter reveal hero · service previews · portfolio tabs + scrolling screenshots ·
 * review slider · looping videos · lazy map · contact form.
 */
(function () {
	'use strict';

	var d = document, root = d.documentElement, W = window;
	var reduce = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var fine = W.matchMedia('(hover: hover) and (pointer: fine)').matches;
	var CFG = W.IK || {};
	var $ = function (s, c) { return (c || d).querySelector(s); };
	var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
	var clamp = function (n, a, b) { return Math.max(a, Math.min(b, n)); };

	/* ---------------------------------------------------------------- tiny spring */
	function Spring(opt) {
		opt = opt || {};
		var k = opt.stiffness || 170, c = opt.damping || 22, m = opt.mass || 1;
		var x = opt.from || 0, v = 0, target = x, raf = 0, last = 0, subs = [];
		function frame(t) {
			var dt = Math.min(0.064, (t - (last || t)) / 1000); last = t;
			var steps = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / steps;
			for (var i = 0; i < steps; i++) { var a = (-k * (x - target) - c * v) / m; v += a * h; x += v * h; }
			if (Math.abs(v) < 0.0005 && Math.abs(x - target) < 0.0005) { x = target; v = 0; raf = 0; last = 0; emit(); return; }
			emit(); raf = requestAnimationFrame(frame);
		}
		function emit() { for (var i = 0; i < subs.length; i++) subs[i](x); }
		return {
			set: function (n) { target = n; if (reduce) { x = n; emit(); return; } if (!raf) { last = 0; raf = requestAnimationFrame(frame); } },
			jump: function (n) { target = x = n; v = 0; emit(); },
			get: function () { return x; },
			on: function (fn) { subs.push(fn); }
		};
	}

	/* ---------------------------------------------------------------- loader */
	var loader = $('[data-loader]');
	var started = false;
	function start() {
		if (started) return; started = true;
		root.classList.add('ik-ready');
		try { sessionStorage.setItem('ik-seen', '1'); } catch (e) {}
		if (loader) { loader.classList.add('is-done'); setTimeout(function () { loader.remove(); }, 900); }
		enterBanners();
	}
	if (loader && !root.classList.contains('ik-seen') && !reduce) {
		var minTime = new Promise(function (r) { setTimeout(r, 900); });
		var loaded = new Promise(function (r) { if (d.readyState === 'complete') r(); else W.addEventListener('load', r, { once: true }); });
		Promise.all([minTime, loaded]).then(start);
		setTimeout(start, 3200); // never wait longer than this
	} else {
		if (loader) loader.remove();
		if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
	}

	/* ---------------------------------------------------------------- header */
	var header = $('[data-header]');
	if (header) {
		var lastY = W.scrollY, ticking = false;
		var onScroll = function () {
			var y = W.scrollY;
			header.classList.toggle('is-scrolled', y > 24);
			var menuOpen = root.classList.contains('menu-open');
			header.classList.toggle('is-hidden', !menuOpen && y > 500 && y > lastY + 4);
			if (y < lastY - 4 || y < 500) header.classList.remove('is-hidden');
			lastY = y; ticking = false;
		};
		W.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
		onScroll();
	}

	/* ---------------------------------------------------------------- mobile menu */
	var burger = $('[data-menu-toggle]'), mmenu = $('[data-mobile-menu]');
	if (burger && mmenu) {
		var setMenu = function (open) {
			burger.setAttribute('aria-expanded', open ? 'true' : 'false');
			root.classList.toggle('menu-open', open);
			d.body.style.overflow = open ? 'hidden' : '';
			if (open) {
				mmenu.hidden = false;
				$$('li, .ik-mmenu__foot > *', mmenu).forEach(function (el, i) {
					el.style.opacity = 0; el.style.transform = 'translateY(24px)';
					el.style.transition = 'opacity .6s cubic-bezier(.22,1,.36,1) ' + (i * 55) + 'ms, transform .7s cubic-bezier(.22,1,.36,1) ' + (i * 55) + 'ms';
					requestAnimationFrame(function () { requestAnimationFrame(function () { el.style.opacity = 1; el.style.transform = 'none'; }); });
				});
				var first = $('a', mmenu); if (first) first.focus({ preventScroll: true });
			} else { mmenu.hidden = true; }
		};
		burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
		d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });
		mmenu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
		W.addEventListener('resize', function () { if (W.innerWidth > 1060 && root.classList.contains('menu-open')) setMenu(false); });
	}

	/* ---------------------------------------------------------------- custom cursor */
	(function () {
		var cur = $('[data-cursor]');
		if (!cur || !fine || reduce || CFG.cursor === false) { if (cur) cur.remove(); return; }
		var ring = $('.ik-cursor__ring', cur), dot = $('.ik-cursor__dot', cur);
		var sx = Spring({ stiffness: 380, damping: 30, mass: 0.6, from: -100 }), sy = Spring({ stiffness: 380, damping: 30, mass: 0.6, from: -100 });
		var place = function () { ring.style.transform = 'translate3d(' + sx.get() + 'px,' + sy.get() + 'px,0)'; };
		sx.on(place); sy.on(place);
		var shown = false;
		W.addEventListener('pointermove', function (e) {
			if (e.pointerType !== 'mouse') return;
			if (!shown) { shown = true; root.classList.add('has-cursor'); sx.jump(e.clientX); sy.jump(e.clientY); }
			sx.set(e.clientX); sy.set(e.clientY);
			dot.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)';
			var t = e.target.closest ? e.target.closest('a, button, summary, [role="tab"], label') : null;
			var txt = e.target.closest ? e.target.closest('input, textarea, select, iframe') : null;
			cur.classList.toggle('is-link', !!t && !txt);
			cur.classList.toggle('is-text', !!txt);
		}, { passive: true });
		W.addEventListener('pointerdown', function () { cur.classList.add('is-down'); });
		W.addEventListener('pointerup', function () { cur.classList.remove('is-down'); });
		root.addEventListener('pointerleave', function () { root.classList.remove('has-cursor'); shown = false; });
	})();

	/* ---------------------------------------------------------------- reveals */
	// Split headings into words.
	$$('[data-reveal="words"]').forEach(function (el) {
		var i = 0;
		// Gradient (gold) text is applied to each word, because a clipped gradient on a parent
		// does not paint moving child words (that made gold words invisible on phones).
		var walk = function (node, gold) {
			Array.prototype.slice.call(node.childNodes).forEach(function (n) {
				if (n.nodeType === 3) {
					var frag = d.createDocumentFragment();
					n.textContent.split(/(\s+)/).forEach(function (part) {
						if (!part) return;
						if (/^\s+$/.test(part)) { frag.appendChild(d.createTextNode(' ')); return; }
						var o = d.createElement('span'); o.className = 'ik-rw';
						var s = d.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
						if (gold) s.className = 'ik-gold';
						o.appendChild(s); frag.appendChild(o);
					});
					n.parentNode.replaceChild(frag, n);
				} else if (n.nodeType === 1) {
					var g = gold || n.classList.contains('ik-gold');
					if (n.classList.contains('ik-gold')) { n.classList.remove('ik-gold'); n.classList.add('ik-gold-host'); }
					walk(n, g);
				}
			});
		};
		el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
		walk(el, el.classList.contains('ik-gold'));
		$$('.ik-rw', el).forEach(function (w) { w.setAttribute('aria-hidden', 'true'); });
	});
	// Stagger children.
	$$('[data-stagger]').forEach(function (g) {
		$$('[data-reveal]', g).forEach(function (el, i) { if (el.parentElement.closest('[data-stagger]') === g) el.style.setProperty('--d', Math.min(i, 8) * 0.08 + 's'); });
	});
	var io = 'IntersectionObserver' in W ? new IntersectionObserver(function (entries) {
		entries.forEach(function (en) {
			if (!en.isIntersecting) return;
			en.target.classList.add('is-in');
			io.unobserve(en.target);
		});
	}, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }) : null;
	$$('[data-reveal], .ik-skill').forEach(function (el) {
		if (el.closest('.ik-phero, .ik-reveal')) return;
		if (io && !reduce) io.observe(el); else el.classList.add('is-in');
	});

	/* ---------------------------------------------------------------- banner entrances */
	function enterBanners() {
		$$('.ik-phero, .ik-reveal').forEach(function (b) {
			$$('.ik-w', b).forEach(function (w, i) { w.style.setProperty('--i', i); });
			$$('[data-in]', b).forEach(function (el, i) { el.style.setProperty('--d', 0.45 + i * 0.1 + 's'); });
			var go = function () { b.classList.add('is-entered'); $$('[data-in], [data-reveal]', b).forEach(function (el) { el.classList.add('is-in'); }); };
			var imgs = $$('.ik-phero__media img, .ik-arch img', b).slice(0, 2);
			var ready = imgs.map(function (im) { return im.decode ? im.decode().catch(function () {}) : null; });
			Promise.race([Promise.all(ready), new Promise(function (r) { setTimeout(r, 1200); })]).then(function () { requestAnimationFrame(go); });
		});
	}

	/* ---------------------------------------------------------------- 3D tilt + shine */
	if (fine && !reduce) {
		$$('.ik-tilt').forEach(function (el) {
			var max = el.classList.contains('ik-frame') ? 6 : 8, raf = 0;
			el.addEventListener('pointermove', function (e) {
				var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
				cancelAnimationFrame(raf);
				raf = requestAnimationFrame(function () {
					el.classList.add('is-tilting');
					el.style.setProperty('--ry', ((px - 0.5) * max).toFixed(2) + 'deg');
					el.style.setProperty('--rx', ((0.5 - py) * max).toFixed(2) + 'deg');
					el.style.setProperty('--glow-x', (px * 100).toFixed(1) + '%');
					el.style.setProperty('--glow-y', (py * 100).toFixed(1) + '%');
				});
			});
			el.addEventListener('pointerleave', function () {
				cancelAnimationFrame(raf);
				el.classList.remove('is-tilting');
				el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
			});
		});

		/* magnetic buttons */
		$$('.ik-magnetic').forEach(function (el) {
			var mx = Spring({ stiffness: 260, damping: 18 }), my = Spring({ stiffness: 260, damping: 18 });
			var apply = function () { el.style.translate = mx.get().toFixed(2) + 'px ' + my.get().toFixed(2) + 'px'; };
			mx.on(apply); my.on(apply);
			el.addEventListener('pointermove', function (e) {
				var r = el.getBoundingClientRect();
				mx.set((e.clientX - r.left - r.width / 2) * 0.22); my.set((e.clientY - r.top - r.height / 2) * 0.3);
			});
			el.addEventListener('pointerleave', function () { mx.set(0); my.set(0); });
		});
	}

	/* ---------------------------------------------------------------- glowing card borders
	   The gold light on card borders follows the cursor across neighbouring cards. */
	if (fine && !reduce && 'IntersectionObserver' in W) {
		var gl = $$('.ik-post, .ik-svc, .ik-feat, .ik-step, .ik-review, .ik-pf, .ik-icard, .ik-skill, .ik-qa, .ik-mini__item, .ik-tool, .ik-card, .ik-prefooter__card, .ik-stat, .ik-map__card');
		var seen = new Set();
		var vo = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }); });
		gl.forEach(function (el) { vo.observe(el); });
		var gx = 0, gy = 0, gRaf = 0;
		var paint = function () {
			gRaf = 0;
			seen.forEach(function (el) {
				var r = el.getBoundingClientRect();
				el.style.setProperty('--mx', (gx - r.left).toFixed(0) + 'px');
				el.style.setProperty('--my', (gy - r.top).toFixed(0) + 'px');
			});
		};
		W.addEventListener('pointermove', function (e) { gx = e.clientX; gy = e.clientY; if (!gRaf) gRaf = requestAnimationFrame(paint); }, { passive: true });
		W.addEventListener('scroll', function () { if (!gRaf) gRaf = requestAnimationFrame(paint); }, { passive: true });
	}

	/* ---------------------------------------------------------------- parallax */
	var px = $$('[data-parallax]');
	if (px.length && !reduce) {
		var pTick = false;
		var runP = function () {
			var vh = W.innerHeight;
			px.forEach(function (el) {
				var host = el.parentElement, r = host.getBoundingClientRect();
				if (r.bottom < -100 || r.top > vh + 100) return;
				var speed = parseFloat(el.getAttribute('data-parallax')) || 0.1;
				var off = (r.top + r.height / 2 - vh / 2) * speed * -1;
				// Images that cover their box never move far enough to show an edge.
				if (el.offsetHeight >= host.clientHeight) {
					var overTop = -el.offsetTop, overBottom = el.offsetTop + el.offsetHeight - host.clientHeight;
					off = clamp(off, -Math.max(0, overBottom), Math.max(0, overTop));
				}
				el.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)';
			});
			pTick = false;
		};
		W.addEventListener('scroll', function () { if (!pTick) { pTick = true; requestAnimationFrame(runP); } }, { passive: true });
		W.addEventListener('resize', runP);
		runP();
	}

	/* ---------------------------------------------------------------- counters */
	$$('[data-count]').forEach(function (el) {
		var end = parseFloat(el.getAttribute('data-count')) || 0;
		if (reduce || !io) { el.textContent = end; return; }
		el.textContent = '0';
		var o = new IntersectionObserver(function (en) {
			if (!en[0].isIntersecting) return; o.disconnect();
			var t0 = performance.now(), dur = 1600 + Math.min(end, 200) * 4;
			(function tick(t) {
				var p = clamp((t - t0) / dur, 0, 1), e = 1 - Math.pow(1 - p, 4);
				el.textContent = Math.round(end * e);
				if (p < 1) requestAnimationFrame(tick);
			})(t0);
		}, { threshold: 0.6 });
		o.observe(el);
	});

	/* ---------------------------------------------------------------- glitter reveal hero
	   Two stacked scenes are painted on one canvas. Where the brush has been, the front scene
	   is erased and the back scene shows through, with a glowing edge and
	   sparkles. The trail slowly heals, so the front scene always returns. */
	$$('[data-reveal-hero]').forEach(function (hero) {
		var cfg; try { cfg = JSON.parse(hero.getAttribute('data-config')); } catch (e) { return; }
		var canvas = $('.ik-reveal__canvas', hero), ctx = canvas.getContext('2d');
		var hint = $('[data-reveal-hint]', hero);
		if (!fine && hint && hero.getAttribute('data-hint-touch')) { var hs = hint.querySelectorAll('span'); hs[hs.length - 1].textContent = hero.getAttribute('data-hint-touch'); }
		var SW = cfg.stage[0], SH = cfg.stage[1];
		var load = function (src) { return new Promise(function (res) { var im = new Image(); im.decoding = 'async'; im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; }); };
		// The big names follow the theme's CSS variables (font, weight, colours).
		var css = getComputedStyle(hero);
		var cv = function (n, f) { var v = css.getPropertyValue(n).trim(); return v || f; };
		var NAME = { font: cv('--k-name-font', '"Playfair Display", serif'), weight: cv('--k-name-weight', '800'), track: parseFloat(cv('--k-name-track', '-0.03')) || 0, f1: cv('--k-name-front-1', '#ffffff'), f2: cv('--k-name-front-2', '#dfe5ee'), b1: cv('--k-name-back-1', '#7fb0ff'), b2: cv('--k-name-back-2', '#2f6bff'), glow: cv('--k-name-glow', 'rgba(61,123,255,.55)'), acc: cv('--k-acc-rgb', '61 123 255').split(/\s+/).join(','), acc2: cv('--k-acc2-rgb', '140 180 255').split(/\s+/).join(',') };
		var fontsReady = (d.fonts && d.fonts.load) ? Promise.all([d.fonts.load(NAME.weight + ' 100px ' + NAME.font)]).catch(function () {}) : Promise.resolve();
		var L = { front: cfg.front, back: cfg.back };
		Promise.all([load(L.front.plate), load(L.front.person), load(L.back.plate), load(L.back.person), fontsReady]).then(function (r) {
			L.front.plateImg = r[0]; L.front.personImg = r[1]; L.back.plateImg = r[2]; L.back.personImg = r[3];
			init();
		});

		var W = 0, H = 0, dpr = 1, scale = 1, ox = 0, oy = 0;
		var front = d.createElement('canvas'), back = d.createElement('canvas'), tmp = d.createElement('canvas');
		var trail = d.createElement('canvas'), glow = d.createElement('canvas');
		var TS = 0.25; // trail resolution (soft edges for free)
		var fx, bx, tx, trx, glx;
		var textCache = {};
		var px = Spring({ stiffness: 60, damping: 16 }), py = Spring({ stiffness: 60, damping: 16 });
		var particles = [], running = false, lastMove = 0, pointer = null, prev = null, active = false, visible = true;

		function layout() {
			var r = hero.getBoundingClientRect();
			dpr = Math.min(W > 900 ? 1.5 : 2, window.devicePixelRatio || 1);
			W = Math.round(r.width); H = Math.round(r.height);
			[canvas, front, back, tmp].forEach(function (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); });
			canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
			trail.width = glow.width = Math.max(2, Math.round(W * TS)); trail.height = glow.height = Math.max(2, Math.round(H * TS));
			fx = front.getContext('2d'); bx = back.getContext('2d'); tx = tmp.getContext('2d'); trx = trail.getContext('2d'); glx = glow.getContext('2d');
			// Fit the stage: fill the height (people stay large), crop the wide sides; phones keep the person big.
			var mobile = W < 760;
			scale = Math.max(W / SW, (H * (mobile ? 0.72 : 1)) / SH);
			ox = (W - SW * scale) / 2;
			// Desktop: anchored to the bottom. Phones: the head sits near the top so the face stays above the text.
			oy = mobile ? Math.min(H - SH * scale * 0.72, H * 0.17 - L.front.personBox[1] * scale) : H - SH * scale;
			textCache = {};
		}

		function nameCanvas(side) {
			if (textCache[side]) return textCache[side];
			var name = (L[side].name || '').toUpperCase();
			var c = d.createElement('canvas'), x = c.getContext('2d');
			var maxW = W * (W < 760 ? 0.96 : 0.88);
			var size = Math.min(W < 760 ? W * 0.2 : H * 0.27, 360);
			x.font = NAME.weight + ' ' + size + 'px ' + NAME.font;
			var track = size * NAME.track;
			var measure = function () { return x.measureText(name).width + track * (name.length - 1); };
			var w = measure();
			if (w > maxW) { size *= maxW / w; x.font = NAME.weight + ' ' + size + 'px ' + NAME.font; track = size * NAME.track; w = measure(); }
			c.width = Math.ceil((w + size * 0.4) * dpr); c.height = Math.ceil(size * 1.3 * dpr);
			x = c.getContext('2d'); x.scale(dpr, dpr);
			x.font = NAME.weight + ' ' + size + 'px ' + NAME.font;
			x.textBaseline = 'alphabetic';
			var g = x.createLinearGradient(0, size * 0.1, 0, size * 1.1);
			if (side === 'front') { g.addColorStop(0, NAME.f1); g.addColorStop(1, NAME.f2); }
			else { g.addColorStop(0, NAME.b1); g.addColorStop(1, NAME.b2); }
			x.fillStyle = g;
			x.shadowColor = side === 'front' ? 'rgba(0,0,0,.45)' : NAME.glow;
			x.shadowBlur = size * 0.12;
			var cx = size * 0.2, base = size * 1.02;
			if ('letterSpacing' in x) { x.letterSpacing = track + 'px'; x.fillText(name, cx, base); }
			else { for (var i = 0; i < name.length; i++) { x.fillText(name[i], cx, base); cx += x.measureText(name[i]).width + track; } }
			c._w = c.width / dpr; c._h = c.height / dpr; c._size = size;
			textCache[side] = c; return c;
		}

		function paintLayer(c2, side, sx, sy) {
			var l = L[side];
			c2.setTransform(dpr, 0, 0, dpr, 0, 0);
			c2.fillStyle = side === 'front' ? '#060607' : '#04070d';
			c2.fillRect(0, 0, W, H);
			// background plate (moves least)
			var pb = l.plateBox, k = scale * 1.04;
			if (l.plateImg) c2.drawImage(l.plateImg, ox + pb[0] * scale - SW * scale * 0.02 + sx * 6, oy + pb[1] * scale - SH * scale * 0.04 + sy * 4, pb[2] * k, pb[3] * k);
			// darkness + vignette so the name reads clearly
			var ov = cfg.overlay;
			c2.fillStyle = 'rgba(0,0,0,' + ov + ')'; c2.fillRect(0, 0, W, H);
			var vg = c2.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.2, W / 2, H * 0.5, Math.max(W, H) * 0.75);
			vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.65)');
			c2.fillStyle = vg; c2.fillRect(0, 0, W, H);
			// big name behind the person (mid depth)
			var t = nameCanvas(side), pbx = l.personBox;
			// centred a little above the shoulders, so the head overlaps the middle of the name
			var midY = oy + (pbx[1] + pbx[3] * 0.2) * scale;
			c2.drawImage(t, (W - t._w) / 2 + sx * 14, midY - t._h * 0.5 + sy * 8, t._w, t._h);
			// person (front-most)
			if (l.personImg) c2.drawImage(l.personImg, ox + pbx[0] * scale + sx * 22, oy + pbx[1] * scale + sy * 10, pbx[2] * scale, pbx[3] * scale);
			// soft top fade (phones can show a strip above the scene)
			if (oy > 0) { var tg = c2.createLinearGradient(0, 0, 0, oy + 90); tg.addColorStop(0, side === 'front' ? '#060607' : '#04070d'); tg.addColorStop(1, 'rgba(0,0,0,0)'); c2.fillStyle = tg; c2.fillRect(0, 0, W, oy + 90); }
			// floor fade
			var fg = c2.createLinearGradient(0, H * 0.72, 0, H);
			fg.addColorStop(0, 'rgba(5,5,6,0)'); fg.addColorStop(1, 'rgba(5,5,6,.95)');
			c2.fillStyle = fg; c2.fillRect(0, H * 0.72, W, H * 0.28);
		}

		function stamp(x, y, r, strength) {
			var X = x * TS, Y = y * TS, R = r * TS;
			var g = trx.createRadialGradient(X, Y, 0, X, Y, R);
			g.addColorStop(0, 'rgba(255,255,255,' + strength + ')'); g.addColorStop(0.78, 'rgba(255,255,255,' + strength + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
			trx.globalCompositeOperation = 'source-over'; trx.fillStyle = g; trx.beginPath(); trx.arc(X, Y, R, 0, 6.2832); trx.fill();
		}
		// A soft ring of light around the brush (one per frame, so it never saturates).
		function rim(x, y, r) {
			var X = x * TS, Y = y * TS, R = r * TS * 1.12, t = performance.now() / 700;
			var mix = 0.5 + 0.5 * Math.sin(t);
			var A = NAME.acc.split(',').map(Number); var col = Math.round(A[0] + (255 - A[0]) * mix * 0.6) + ',' + Math.round(A[1] + (255 - A[1]) * mix * 0.6) + ',' + Math.round(A[2] + (255 - A[2]) * mix * 0.6) + ',';
			var gg = glx.createRadialGradient(X, Y, R * 0.7, X, Y, R);
			gg.addColorStop(0, 'rgba(' + col + '0)'); gg.addColorStop(0.55, 'rgba(' + col + '.16)'); gg.addColorStop(0.8, 'rgba(' + col + '.28)'); gg.addColorStop(1, 'rgba(' + col + '0)');
			glx.globalCompositeOperation = 'lighter'; glx.fillStyle = gg; glx.beginPath(); glx.arc(X, Y, R, 0, 6.2832); glx.fill();
		}

		function sparkle(x, y, speed) {
			var n = Math.min(3, 1 + Math.floor(speed / 24));
			for (var i = 0; i < n && particles.length < 160; i++) {
				var a = Math.random() * 6.2832, v = 0.4 + Math.random() * 1.6;
				particles.push({ x: x + (Math.random() - 0.5) * 60, y: y + (Math.random() - 0.5) * 60, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.4, life: 1, s: 1.5 + Math.random() * 3.5, c: Math.random() < 0.5 ? NAME.acc : (Math.random() < 0.5 ? NAME.acc2 : '255,255,255'), tw: Math.random() * 6 });
			}
		}

		function drawStar(x, y, s, alpha, col) {
			ctx.fillStyle = 'rgba(' + col + ',' + alpha + ')';
			ctx.beginPath();
			ctx.moveTo(x, y - s * 2.2); ctx.quadraticCurveTo(x, y, x + s * 2.2, y); ctx.quadraticCurveTo(x, y, x, y + s * 2.2); ctx.quadraticCurveTo(x, y, x - s * 2.2, y); ctx.quadraticCurveTo(x, y, x, y - s * 2.2);
			ctx.fill();
			ctx.fillStyle = 'rgba(' + col + ',' + alpha * 0.35 + ')';
			ctx.beginPath(); ctx.arc(x, y, s * 1.6, 0, 6.2832); ctx.fill();
		}

		var trailAmount = 0; // rough measure of how much is still revealed
		function frame(now) {
			running = false;
			if (!visible) return;
			var sx = px.get(), sy = py.get();
			// brush along the pointer path
			if (pointer && active) {
				var r = cfg.brush * (W < 760 ? 0.8 : 1) * (W / 1440 * 0.5 + 0.5);
				if (prev) {
					var dx = pointer.x - prev.x, dy = pointer.y - prev.y, dist = Math.sqrt(dx * dx + dy * dy), steps = Math.max(1, Math.ceil(dist / (r * 0.25)));
					for (var i = 1; i <= steps; i++) stamp(prev.x + dx * i / steps, prev.y + dy * i / steps, r, 1);
					if (dist > 1) { sparkle(pointer.x, pointer.y, dist); rim(pointer.x, pointer.y, r); }
				} else { stamp(pointer.x, pointer.y, r, 1); rim(pointer.x, pointer.y, r); }
				prev = { x: pointer.x, y: pointer.y };
				trailAmount = 1;
			}
			// heal: the trail and the glow fade away
			trx.globalCompositeOperation = 'destination-out'; trx.fillStyle = 'rgba(0,0,0,' + (now - lastMove > 250 ? 0.13 : 0.045) + ')'; trx.fillRect(0, 0, trail.width, trail.height);
			glx.globalCompositeOperation = 'destination-out'; glx.fillStyle = 'rgba(0,0,0,.32)'; glx.fillRect(0, 0, glow.width, glow.height);
			trailAmount *= now - lastMove > 250 ? 0.9 : 1;

			paintLayer(fx, 'front', sx, sy);
			paintLayer(bx, 'back', sx, sy);
			// front minus trail
			tx.setTransform(1, 0, 0, 1, 0, 0);
			tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, tmp.width, tmp.height); tx.drawImage(front, 0, 0);
			tx.globalCompositeOperation = 'destination-out'; tx.imageSmoothingEnabled = true; tx.drawImage(trail, 0, 0, tmp.width, tmp.height);
			ctx.setTransform(1, 0, 0, 1, 0, 0);
			ctx.globalCompositeOperation = 'source-over';
			ctx.drawImage(back, 0, 0); ctx.drawImage(tmp, 0, 0);
			// glowing edge
			ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.7; ctx.drawImage(glow, 0, 0, canvas.width, canvas.height); ctx.globalAlpha = 1;
			// sparkles
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			for (var p = particles.length - 1; p >= 0; p--) {
				var q = particles[p];
				q.x += q.vx; q.y += q.vy; q.vy += 0.02; q.vx *= 0.98; q.life -= 0.045;
				if (q.life <= 0) { particles.splice(p, 1); continue; }
				var tw = 0.55 + 0.45 * Math.sin(now / 90 + q.tw);
				drawStar(q.x, q.y, q.s * (0.6 + q.life * 0.4), q.life * tw, q.c);
			}
			ctx.globalCompositeOperation = 'source-over';
			var moving = Math.abs(px.get() - sx) > 0.0005 || (now - lastMove < 700);
			if (trailAmount > 0.01 || particles.length || moving) request();
		}
		function request() { if (!running && !reduce) { running = true; requestAnimationFrame(frame); } else if (reduce) { frame(performance.now()); } }

		function init() {
			layout();
			hero.classList.add('is-ready');
			px.on(request); py.on(request);
			request();
			var aim = function (x, y) {
				var r = hero.getBoundingClientRect();
				pointer = { x: x - r.left, y: y - r.top };
				active = pointer.y > 0 && pointer.y < r.height;
				lastMove = performance.now();
				px.set(((pointer.x / r.width) - 0.5) * 2); py.set(((pointer.y / r.height) - 0.5) * 2);
				if (hint && active) hint.classList.add('is-gone');
				request();
			};
			if (fine) {
				hero.addEventListener('pointermove', function (e) { aim(e.clientX, e.clientY); });
				hero.addEventListener('pointerleave', function () { active = false; prev = null; px.set(0); py.set(0); request(); });
			} else {
				hero.addEventListener('touchstart', function (e) { prev = null; var t = e.touches[0]; aim(t.clientX, t.clientY); }, { passive: true });
				hero.addEventListener('touchmove', function (e) { var t = e.touches[0]; aim(t.clientX, t.clientY); }, { passive: true });
				hero.addEventListener('touchend', function () { active = false; prev = null; setTimeout(function () { px.set(0); py.set(0); }, 600); request(); });
			}
			var rt = 0;
			window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { layout(); request(); }, 120); });
			if (io) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) request(); }).observe(hero);
		}
	});

	/* ---------------------------------------------------------------- service rows: floating preview */
	$$('[data-srows]').forEach(function (list) {
		var box = list.parentElement.querySelector('.ik-srows__preview'), img = box && $('img', box);
		if (!box || !fine || reduce) return;
		var bxS = Spring({ stiffness: 170, damping: 22 }), byS = Spring({ stiffness: 170, damping: 22 }), rot = Spring({ stiffness: 120, damping: 14 });
		var place = function () { box.style.transform = 'translate3d(' + bxS.get() + 'px,' + byS.get() + 'px,0) rotate(' + rot.get() + 'deg)'; };
		bxS.on(place); byS.on(place); rot.on(place);
		var lastX = 0;
		list.addEventListener('pointermove', function (e) {
			var r = list.parentElement.getBoundingClientRect();
			bxS.set(e.clientX - r.left - 160); byS.set(e.clientY - r.top - 110);
			rot.set(clamp((e.clientX - lastX) * 0.6, -8, 8)); lastX = e.clientX;
		});
		$$('.ik-srow__link', list).forEach(function (a) {
			a.addEventListener('pointerenter', function () {
				var src = a.getAttribute('data-preview');
				if (src) { if (img.getAttribute('src') !== src) img.src = src; box.classList.add('is-on'); } else box.classList.remove('is-on');
			});
		});
		list.addEventListener('pointerleave', function () { box.classList.remove('is-on'); rot.set(0); });
	});

	/* ---------------------------------------------------------------- portfolio */
	$$('[data-portfolio]').forEach(function (sec) {
		var grid = $('.ik-pf-grid', sec), tabs = $$('.ik-tab', sec);
		tabs.forEach(function (t) {
			t.addEventListener('click', function () {
				var f = t.getAttribute('data-filter');
				tabs.forEach(function (x) { var on = x === t; x.classList.toggle('is-active', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
				grid.classList.remove('is-filtering'); void grid.offsetWidth; grid.classList.add('is-filtering');
				$$('.ik-pf', grid).forEach(function (card) {
					var list = (card.getAttribute('data-tabs') || '').split(' ');
					var show = f === '*' || list.indexOf(f) > -1;
					card.classList.toggle('is-hidden', !show);
					if (show) card.classList.add('is-in');
				});
			});
		});
	});

	/* Scrolling full-page screenshots */
	$$('[data-scroll-shot]').forEach(function (box) {
		var img = $('.ik-pf__shot', box);
		if (!img) return;
		box.classList.add('has-shot');
		var measure = function () {
			var dist = img.getBoundingClientRect().height - box.getBoundingClientRect().height;
			if (dist < 20) { box.classList.add('is-short'); return 0; }
			box.classList.remove('is-short');
			box.style.setProperty('--scroll-y', (-dist).toFixed(0) + 'px');
			// calm, even speed: ~150px per second, between 5s and 20s
			box.style.setProperty('--scroll-dur', clamp(dist / 150, 5, 20).toFixed(2) + 's');
			box.style.setProperty('--scroll-back', clamp(dist / 1800, 0.9, 1.8).toFixed(2) + 's');
			return dist;
		};
		var go = function () { if (measure() > 0) box.classList.add('is-scrolling'); };
		var back = function () { box.classList.remove('is-scrolling'); };
		if (img.complete) measure(); else img.addEventListener('load', measure, { once: true });
		W.addEventListener('resize', measure);
		var card = box.closest('.ik-pf') || box;
		if (fine) {
			card.addEventListener('pointerenter', go);
			card.addEventListener('pointerleave', back);
			card.addEventListener('focusin', go);
			card.addEventListener('focusout', back);
		} else if (io && !reduce) {
			// Phones: play the preview when the card is in the middle of the screen.
			new IntersectionObserver(function (en) {
				en.forEach(function (e) { if (e.isIntersecting) go(); else back(); });
			}, { rootMargin: '-30% 0px -30% 0px', threshold: 0 }).observe(box);
		}
	});

	/* ---------------------------------------------------------------- review slider */
	$$('[data-slider]').forEach(function (s) {
		var track = $('[data-track]', s), prev = $('[data-prev]', s), next = $('[data-next]', s), dotsBox = $('[data-dots]', s);
		if (!track) return;
		var cards = $$('.ik-review', track);
		var step = function () { var c = cards[0]; if (!c) return track.clientWidth; var gap = parseFloat(getComputedStyle(track).columnGap) || 24; return c.getBoundingClientRect().width + gap; };
		var pages = function () { return Math.max(1, cards.length - Math.round(track.clientWidth / step()) + 1); };
		var dots = [];
		var buildDots = function () {
			if (!dotsBox) return;
			dotsBox.innerHTML = ''; dots = [];
			var n = pages();
			if (n < 2) { if (prev) prev.parentElement.hidden = true; return; }
			if (prev) prev.parentElement.hidden = false;
			for (var i = 0; i < n; i++) {
				var b = d.createElement('button'); b.type = 'button'; b.tabIndex = -1;
				(function (k) { b.addEventListener('click', function () { track.scrollTo({ left: k * step(), behavior: reduce ? 'auto' : 'smooth' }); }); })(i);
				dotsBox.appendChild(b); dots.push(b);
			}
			sync();
		};
		var sync = function () {
			var i = Math.round(track.scrollLeft / step());
			dots.forEach(function (b, k) { b.classList.toggle('is-active', k === i); });
		};
		var go = function (dir) {
			var max = track.scrollWidth - track.clientWidth;
			var to = track.scrollLeft + dir * step();
			if (dir > 0 && track.scrollLeft >= max - 4) to = 0;
			if (dir < 0 && track.scrollLeft <= 4) to = max;
			track.scrollTo({ left: to, behavior: reduce ? 'auto' : 'smooth' });
		};
		if (prev) prev.addEventListener('click', function () { go(-1); stop(); });
		if (next) next.addEventListener('click', function () { go(1); stop(); });
		var sT = false;
		track.addEventListener('scroll', function () { if (!sT) { sT = true; requestAnimationFrame(function () { sync(); sT = false; }); } }, { passive: true });
		W.addEventListener('resize', buildDots);
		buildDots();
		// gentle autoplay while visible, paused on hover/touch
		var timer = null, paused = false;
		var stop = function () { clearInterval(timer); timer = null; };
		var play = function () { if (reduce || timer || pages() < 2) return; timer = setInterval(function () { if (!paused && !d.hidden) go(1); }, 5500); };
		s.addEventListener('pointerenter', function () { paused = true; });
		s.addEventListener('pointerleave', function () { paused = false; });
		track.addEventListener('touchstart', stop, { passive: true });
		if (io) new IntersectionObserver(function (en) { if (en[0].isIntersecting) play(); else stop(); }, { threshold: 0.3 }).observe(s);
	});

	/* ---------------------------------------------------------------- looping videos */
	$$('video[data-autoplay]').forEach(function (v) {
		v.muted = true; v.setAttribute('muted', '');
		var ok = function () { v.classList.add('is-playing'); };
		v.addEventListener('playing', ok);
		v.addEventListener('error', function () { v.remove(); }, true);
		var src = $('source', v); if (src) src.addEventListener('error', function () { v.remove(); });
		if (reduce) { v.removeAttribute('autoplay'); return; }
		var tryPlay = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
		if (io) new IntersectionObserver(function (en) { if (en[0].isIntersecting) tryPlay(); else v.pause(); }, { threshold: 0.1 }).observe(v);
		else tryPlay();
	});

	/* ---------------------------------------------------------------- lazy map */
	$$('[data-map-src]').forEach(function (m) {
		var load = function () {
			if (m.querySelector('iframe')) return;
			var f = d.createElement('iframe');
			f.src = m.getAttribute('data-map-src'); f.title = m.getAttribute('data-map-title') || 'Map';
			f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
			f.addEventListener('load', function () { f.classList.add('is-loaded'); });
			m.appendChild(f);
		};
		if (io) { var o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '300px' }); o.observe(m); } else load();
	});

	/* ---------------------------------------------------------------- contact form */
	$$('[data-contact-form]').forEach(function (form) {
		var status = $('.ik-form__status', form), btn = $('button[type="submit"]', form), label = $('.ik-btn__label', btn), orig = label ? label.textContent : '';
		form.addEventListener('submit', function (e) {
			e.preventDefault();
			var bad = null;
			$$('[required]', form).forEach(function (f) {
				var wrap = f.closest('.ik-field'), invalid = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
				if (wrap) wrap.classList.toggle('is-invalid', invalid);
				f.setAttribute('aria-invalid', invalid ? 'true' : 'false');
				if (invalid && !bad) bad = f;
			});
			if (bad) { bad.focus(); status.className = 'ik-form__status is-err'; status.textContent = form.getAttribute('data-msg-invalid') || 'Please fill in your name, a valid email and your message.'; return; }
			if (!CFG.ajax) { var d = new FormData(form), lines = []; d.forEach(function (v, k) { if (String(v).trim()) lines.push(k.charAt(0).toUpperCase() + k.slice(1) + ': ' + v); }); var to = form.getAttribute('data-mailto') || 'a2zitcenter@gmail.com'; location.href = 'mailto:' + to + '?subject=' + encodeURIComponent('New enquiry from website') + '&body=' + encodeURIComponent(lines.join('\n')); status.className = 'ik-form__status is-ok'; status.textContent = 'Your email app is opening with your message ready to send.'; return; }
			var fd = new FormData(form); fd.append('action', 'ikc_contact'); fd.append('nonce', CFG.nonce || ''); fd.append('page', location.href);
			form.classList.add('is-sending'); if (label) label.textContent = (CFG.i18n && CFG.i18n.sending) || 'Sending…';
			status.className = 'ik-form__status'; status.textContent = '';
			fetch(CFG.ajax, { method: 'POST', body: fd, credentials: 'same-origin' })
				.then(function (r) { return r.json(); })
				.then(function (r) {
					if (r && r.success) { form.reset(); status.className = 'ik-form__status is-ok'; status.textContent = (r.data && r.data.message) || CFG.i18n.sent; }
					else { status.className = 'ik-form__status is-err'; status.textContent = (r && r.data && r.data.message) || CFG.i18n.error; }
				})
				.catch(function () { status.className = 'ik-form__status is-err'; status.textContent = (CFG.i18n && CFG.i18n.error) || 'Error'; })
				.then(function () { form.classList.remove('is-sending'); if (label) label.textContent = orig; });
		});
		$$('input, textarea', form).forEach(function (f) { f.addEventListener('input', function () { var w = f.closest('.ik-field'); if (w) w.classList.remove('is-invalid'); }); });
	});

	/* ---------------------------------------------------------------- copy link (blog) */
	$$('[data-copy-link]').forEach(function (b) {
		b.addEventListener('click', function () {
			var done = function () { b.classList.add('is-copied'); setTimeout(function () { b.classList.remove('is-copied'); }, 1600); };
			if (navigator.clipboard) navigator.clipboard.writeText(b.getAttribute('data-copy-link')).then(done, function () {}); else done();
		});
	});

	/* ---------------------------------------------------------------- back to top */
	var top = $('[data-totop]');
	if (top) top.addEventListener('click', function () { W.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); var m = $('#main'); if (m) m.focus({ preventScroll: true }); });
})();
