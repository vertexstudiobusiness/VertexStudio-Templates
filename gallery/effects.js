// Static gallery adaptations of React Bits (github.com/DavidHDev/react-bits).
(() => {
  const menu = $('#industries');
  const heading = document.createElement('h2');
  heading.textContent = 'Browse by industry';
  menu.append(heading);
  for (const name of Object.keys(categories).slice(1)) {
    const items = templates.filter(t => t.category === name);
    const row = document.createElement('button');
    const strip = items.map(t =>
      `<span>${name}<img loading="lazy" alt="" src="${root}gallery/${t.slug}.webp"></span>`
    ).join('');
    row.innerHTML = `<small>0${menu.children.length}</small>${name}${icon('arrow')}
      <div aria-hidden="true"><div>${strip.repeat(2)}</div></div>`;
    row.onpointerenter = e => {
      const box = row.getBoundingClientRect();
      row.style.setProperty('--from', e.clientY < box.top + box.height/2 ? '-101%' : '101%');
    };
    row.style.setProperty("--sample", `url("${root}gallery/${items[0].slug}.webp")`);
    row.onclick = () => showCollection(false, name);
    menu.append(row);
  }
  menu.hidden = false;

  // Share one pixel surface and displacement filter across all previews.
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover)');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const displacement = $('#decay feDisplacementMap');
  let active, animation, level = 0, last = 0;

  function clear() {
    cancelAnimationFrame(animation);
    active?.classList.remove('alive');
    canvas.remove();
    active = null;
    level = 0;
  }
  motion.addEventListener('change', clear);

  function pixels(frame) {
    canvas.width = frame.clientWidth;
    canvas.height = frame.clientHeight;
    frame.prepend(canvas);
    const dots = [];
    const palette = ['#fffceb', '#c58a38', '#536c38'];
    for (let x = 0; x < canvas.width; x += 9) {
      for (let y = 0; y < canvas.height; y += 9) {
        if (Math.random() < .45) continue;
        const distance = Math.hypot(x - canvas.width/2, y - canvas.height/2);
        dots.push({x, y, delay: distance + Math.random()*160, color: palette[Math.floor(Math.random()*3)]});
      }
    }
    const start = last = performance.now();
    function paint(now) {
      if (!frame.isConnected || !frame.matches(':hover')) return clear();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const dot of dots) {
        const age = now - start - dot.delay;
        if (age <= 0) continue;
        const size = Math.min(1, age/160) * (3 + 2*Math.sin(age/190));
        ctx.fillStyle = dot.color;
        ctx.fillRect(dot.x, dot.y, size, size);
      }
      level *= Math.exp(-Math.max(0, now-last)/115);
      last = now;
      displacement.setAttribute('scale', level.toFixed(1));
      if (level < .4) frame.classList.remove('alive');
      animation = requestAnimationFrame(paint);
    }
    animation = requestAnimationFrame(paint);
  }

  document.addEventListener('pointermove', e => {
    if (!motion.matches || e.pointerType === 'touch') return;
    const target = e.target.closest('.frame, .search');
    if (active && active !== target) clear();
    if (!target) return;
    const box = target.getBoundingClientRect();
    const x = e.clientX - box.left - box.width/2;
    const y = e.clientY - box.top - box.height/2;
    target.style.setProperty('--angle', Math.atan2(y,x) + Math.PI/2 + 'rad');
    if (!target.matches('.frame') || cards.matches('.list')) return;
    if (!active) {
      active = target;
      pixels(target);
    }
    level = Math.min(32, level + Math.hypot(e.movementX,e.movementY)*.45);
    if (level > 1) target.classList.add('alive');
  });
})();

// Reveal each item once. Reconnect after search, sort and favorite updates.
(() => {
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('enter');
      observer.unobserve(entry.target);
    }
  });
  function watchCollection() {
    observer.disconnect();
    document.querySelectorAll('#cards article, #industries button, footer').forEach(item => {
      if (!item.classList.contains('enter')) observer.observe(item);
    });
  }
  new MutationObserver(watchCollection).observe(cards, {childList:true});
  watchCollection();
})();
