// ---------- mobile menu ----------
  const burger = document.getElementById('burgerBtn');
  const panel = document.getElementById('mobilePanel');
  burger.addEventListener('click', () => {
    panel.classList.toggle('open');
  });
  panel.querySelectorAll('a').forEach(a => a.addEventListener('click', () => panel.classList.remove('open')));

  // mantém o painel mobile sempre colado exatamente abaixo do header,
  // independente do tamanho da logo ou da largura da tela
  (function () {
    const header = document.querySelector('header');
    if (!header) return;
    function setHeaderHeight() {
      document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px');
    }
    setHeaderHeight();
    window.addEventListener('resize', setHeaderHeight);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(setHeaderHeight);
    }
  })();

  // ---------- scroll reveal ----------
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveals = document.querySelectorAll('[data-reveal]');
  function siblingRevealIndex(el) {
    const group = Array.from(el.parentElement.children).filter(c => c.hasAttribute('data-reveal'));
    return group.indexOf(el);
  }
  if (reduced) {
    reveals.forEach(el => el.classList.add('in'));
  } else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const delay = Math.min(siblingRevealIndex(e.target), 4) * 90;
          e.target.style.transitionDelay = delay + 'ms';
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  // ---------- hero proof counter ----------
  (function () {
    const el = document.querySelector('.proof-item b');
    if (!el || reduced) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        let n = 0;
        const step = () => {
          n += 4;
          if (n >= 100) { el.textContent = '100%'; return; }
          el.textContent = n + '%';
          requestAnimationFrame(step);
        };
        step();
      });
    }, { threshold: 0.5 });
    io.observe(el);
  })();

  // ---------- inclinação 3D suave nos cards (só com mouse de verdade) ----------
  (function () {
    if (reduced) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const cards = document.querySelectorAll('.plan, .case, .testi');

    // enquanto a página está rolando, o mouse fica parado mas os cards passam
    // por baixo dele — isso dispara "mouseenter/mouseleave" em cascata e trava
    // a animação. Aqui a gente simplesmente ignora o mouse durante a rolagem.
    let isScrolling = false;
    let scrollTimer = null;
    window.addEventListener('scroll', () => {
      isScrolling = true;
      cards.forEach((card) => { card.style.transform = ''; });
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => { isScrolling = false; }, 120);
    }, { passive: true });

    cards.forEach((card) => {
      let raf = null;
      card.style.transformStyle = 'preserve-3d';
      card.addEventListener('mousemove', (e) => {
        if (raf || isScrolling) return;
        raf = requestAnimationFrame(() => {
          const rect = card.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;
          const rx = (0.5 - py) * 6;
          const ry = (px - 0.5) * 7;
          card.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-5px)`;
          raf = null;
        });
      });
      card.addEventListener('mouseleave', () => {
        card.style.transition = 'transform .45s cubic-bezier(.2,.8,.2,1), opacity .5s ease';
        card.style.transform = '';
      });
      card.addEventListener('mouseenter', () => {
        if (isScrolling) return;
        card.style.transition = 'transform .25s ease-out, opacity .5s ease';
      });
    });
  })();

  // ---------- roda do processo (PDCA em círculo) ----------
  (function () {
    const wheel = document.getElementById('pdcaWheel');
    if (!wheel) return;

    const steps = [
      { kicker: 'Planejar', title: 'Descoberta & briefing', desc: 'Entendemos seu negócio, seu cliente e o que o site precisa provar. Sai daqui um briefing e um prazo fechado.' },
      { kicker: 'Desenvolver', title: 'Design & construção', desc: 'Você aprova o layout antes de qualquer linha de código. Depois, construímos o site aprovado do zero.' },
      { kicker: 'Checar', title: 'Testes & validação', desc: 'Testamos em todos os dispositivos e revisamos velocidade, SEO e comportamento antes da entrega.' },
      { kicker: 'Agir', title: 'Lançamento & ajustes', desc: 'Site no ar, domínio configurado, equipe treinada. Os primeiros dados reais entram no próximo ciclo.' }
    ];

    const arcs = wheel.querySelectorAll('.arc');
    const badges = wheel.querySelectorAll('.wheel-badge');
    const textBlock = wheel.parentElement.querySelector('.wheel-text');
    const kickerEl = document.getElementById('pdcaKicker');
    const titleEl = document.getElementById('pdcaTitle');
    const descEl = document.getElementById('pdcaDesc');
    const dotGroup = document.getElementById('wheelDotGroup');

    const STEP_MS = 2800;
    const CYCLE_MS = STEP_MS * 4;

    let active = -1;
    let fading = false;

    function setActive(i) {
      if (i === active || fading) return;
      active = i;
      fading = true;
      arcs.forEach((a, idx) => a.classList.toggle('active', idx === i));
      badges.forEach((b, idx) => b.classList.toggle('active', idx === i));
      textBlock.classList.add('fading');
      setTimeout(() => {
        kickerEl.textContent = steps[i].kicker;
        titleEl.innerHTML = steps[i].title.replace('&', '&amp;');
        descEl.textContent = steps[i].desc;
        textBlock.classList.remove('fading');
        fading = false;
      }, 180);
    }

    setActive(0);

    if (reduced) return;

    // um único relógio controla a bolinha (contínua) e o texto (por etapa) — sempre sincronizados
    const start = performance.now();
    function tick(now) {
      const elapsed = (now - start) % CYCLE_MS;
      const angle = (elapsed / CYCLE_MS) * 360;
      dotGroup.setAttribute('transform', 'rotate(' + angle.toFixed(2) + ' 120 120)');
      setActive(Math.floor(elapsed / STEP_MS) % 4);
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();

  // ---------- 3D crystal ----------
  (function () {
    const canvas = document.getElementById('crystalCanvas');
    const stage = canvas.closest('.crystal-stage');
    if (!canvas || !window.THREE || reduced) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch (e) { return; }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 7.4);

    function size() {
      const w = stage.clientWidth, h = stage.clientHeight;
      renderer.setSize(w, h, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    size();
    window.addEventListener('resize', size);

    // grupo principal (permite flutuar/respirar tudo junto)
    const rig = new THREE.Group();
    scene.add(rig);

    // geometry: low-poly gem with vertex colors following the logo gradient
    const geo = new THREE.IcosahedronGeometry(1.7, 0);
    geo.computeVertexNormals();
    const pos = geo.attributes.position;
    const colors = [];
    const cTop = new THREE.Color('#FF9E4D');
    const cMid = new THREE.Color('#1FD1B8');
    const cLow = new THREE.Color('#173F63');
    let minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
    for (let i = 0; i < pos.count; i++) {
      const t = (pos.getY(i) - minY) / (maxY - minY);
      const c = t > 0.55
        ? cMid.clone().lerp(cTop, (t - 0.55) / 0.45)
        : cLow.clone().lerp(cMid, t / 0.55);
      colors.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true, flatShading: true, metalness: 0.4, roughness: 0.2,
      emissive: new THREE.Color('#0a2233'), emissiveIntensity: 0.18
    });
    const gem = new THREE.Mesh(geo, mat);
    rig.add(gem);

    // wireframe overlay to emphasize facets
    const wire = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ color: 0x0a1420, wireframe: true, transparent: true, opacity: 0.35 })
    );
    wire.scale.setScalar(1.001);
    rig.add(wire);

    // casca de brilho (efeito de "bloom" sem post-processing): malha maior,
    // só o lado de dentro visível, cor aditiva, para simular luz saindo do cristal
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x38E0C8, transparent: true, opacity: 0.16,
      side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const glow = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 0), glowMat);
    rig.add(glow);

    // anel/halo inclinado girando ao redor do cristal
    const ringGeo = new THREE.TorusGeometry(2.1, 0.02, 8, 120);
    const ringPos = ringGeo.attributes.position;
    const ringColors = [];
    for (let i = 0; i < ringPos.count; i++) {
      const a = (Math.atan2(ringPos.getY(i), ringPos.getX(i)) + Math.PI) / (Math.PI * 2);
      const c = cLow.clone().lerp(cMid, 0.5 + 0.5 * Math.sin(a * Math.PI * 2)).lerp(cTop, Math.max(0, Math.sin(a * Math.PI * 2 - 1)) * 0.5);
      ringColors.push(c.r, c.g, c.b);
    }
    ringGeo.setAttribute('color', new THREE.Float32BufferAttribute(ringColors, 3));
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    ring.rotation.x = Math.PI / 2.4;
    ring.rotation.y = 0.4;
    rig.add(ring);

    // poeira de partículas brilhantes ao redor
    function sparkleTexture() {
      const s = 64;
      const cnv = document.createElement('canvas');
      cnv.width = s; cnv.height = s;
      const ctx = cnv.getContext('2d');
      const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.4, 'rgba(255,255,255,0.6)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
      return new THREE.CanvasTexture(cnv);
    }
    const sparkleCount = 70;
    const sparkleGeo = new THREE.BufferGeometry();
    const sparklePos = new Float32Array(sparkleCount * 3);
    const sparkleSeed = [];
    for (let i = 0; i < sparkleCount; i++) {
      const r = 1.5 + Math.random() * 0.9;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      sparklePos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      sparklePos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.6;
      sparklePos[i * 3 + 2] = r * Math.cos(phi);
      sparkleSeed.push(Math.random() * Math.PI * 2, 0.3 + Math.random() * 0.6);
    }
    sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePos, 3));
    const sparkles = new THREE.Points(sparkleGeo, new THREE.PointsMaterial({
      size: 0.05, map: sparkleTexture(), transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending, depthWrite: false, color: 0xBFEFE8
    }));
    rig.add(sparkles);

    // pequenos fragmentos orbitando
    const shards = [];
    for (let i = 0; i < 4; i++) {
      const sGeo = new THREE.TetrahedronGeometry(0.14 + i * 0.025, 0);
      const sMat = new THREE.MeshStandardMaterial({
        color: [0x1FD1B8, 0x2AA9D8, 0xFF8A42, 0x1B4C7A][i], flatShading: true, metalness: 0.45, roughness: 0.25,
        emissive: [0x1FD1B8, 0x2AA9D8, 0xFF8A42, 0x1B4C7A][i], emissiveIntensity: 0.25
      });
      const shard = new THREE.Mesh(sGeo, sMat);
      rig.add(shard);
      shards.push({ mesh: shard, radius: 1.6 + i * 0.2, speed: 0.35 + i * 0.12, offset: i * 1.7, tilt: 0.28 + i * 0.16 });
    }

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const dl = new THREE.DirectionalLight(0xffffff, 1.1);
    dl.position.set(3, 4, 5);
    scene.add(dl);
    const pl = new THREE.PointLight(0x1FD1B8, 1.3, 14);
    pl.position.set(-3, -2, 3);
    scene.add(pl);
    const pl2 = new THREE.PointLight(0xFF8A42, 0.8, 14);
    pl2.position.set(3, 2, -2);
    scene.add(pl2);

    let mouseX = 0, mouseY = 0, targetX = 0, targetY = 0;
    window.addEventListener('pointermove', (e) => {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    });

    const clock = new THREE.Clock();
    let visible = true;
    let rafId = null;
    function animate() {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      targetX += (mouseX - targetX) * 0.04;
      targetY += (mouseY - targetY) * 0.04;

      gem.rotation.y = t * 0.28 + targetX * 0.6;
      gem.rotation.x = Math.sin(t * 0.2) * 0.15 - targetY * 0.4;
      wire.rotation.copy(gem.rotation);
      glow.rotation.copy(gem.rotation);

      // flutuação suave do conjunto + "respiração" de escala
      rig.position.y = Math.sin(t * 0.6) * 0.12;
      const breathe = 1 + Math.sin(t * 0.9) * 0.02;
      gem.scale.setScalar(breathe);
      wire.scale.setScalar(breathe * 1.001);
      glow.scale.setScalar(1 + Math.sin(t * 0.9 + 0.3) * 0.03);

      ring.rotation.z = -t * 0.18;

      sparkles.rotation.y = t * 0.05;
      sparkles.rotation.x = Math.sin(t * 0.08) * 0.1;

      // brilho pulsante das luzes coloridas
      pl.intensity = 1.1 + Math.sin(t * 1.4) * 0.35;
      pl2.intensity = 0.7 + Math.sin(t * 1.4 + Math.PI) * 0.3;
      pl.position.x = -3 + targetX * 1.2;
      pl.position.y = -2 + targetY * 1.2;

      shards.forEach(s => {
        const a = t * s.speed + s.offset;
        s.mesh.position.set(Math.cos(a) * s.radius, Math.sin(a * 0.8) * s.tilt * 2, Math.sin(a) * s.radius * 0.6);
        s.mesh.rotation.set(a, a * 0.6, 0);
      });

      renderer.render(scene, camera);
    }
    animate();

    // só renderiza o cristal 3D enquanto ele está de fato visível na tela —
    // economiza bastante processamento quando o site é rolado pra baixo,
    // deixando o resto das animações mais livres/leves.
    if ('IntersectionObserver' in window) {
      const vis = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && !visible) {
            visible = true;
            if (!rafId) animate();
          } else if (!e.isIntersecting && visible) {
            visible = false;
            if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
          }
        });
      }, { threshold: 0.01 });
      vis.observe(stage);
    }
  })();
