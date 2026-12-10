// The original portfolio's moving node-and-signal network, scoped to the home hero.
export function startHeroNetwork(main) {
  const canvas = main.querySelector('#agent-network');
  const context = canvas?.getContext('2d');
  if (!context) return () => {};

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const nodes = [];
  const palette = {
    line: 'rgba(24, 67, 92, .42)',
    node: 'rgba(58, 107, 136, .24)',
    core: 'rgba(20, 57, 79, .70)',
    signal: 'rgba(31, 88, 117, .85)',
  };
  let width = 0, height = 0, frame = 0, previous = null, elapsed = 0;
  let visible = true, disposed = false;

  function newNode(index, count) {
    return {
      // Spread the initial nodes across the full width, including both edges.
      x: (index + Math.random()) / count * width,
      y: Math.random() * height,
      vx: (Math.random() - .5) * .055,
      vy: (Math.random() - .5) * .055,
      radius: 2.2 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
    };
  }

  function draw(time, step = 0) {
    context.clearRect(0, 0, width, height);
    for (const node of nodes) {
      node.x += node.vx * step;
      node.y += node.vy * step;
      if ((node.x < -20 && node.vx < 0) || (node.x > width + 20 && node.vx > 0)) node.vx *= -1;
      if ((node.y < -20 && node.vy < 0) || (node.y > height + 20 && node.vy > 0)) node.vy *= -1;
    }

    const maxDistance = Math.min(230, Math.max(130, width * .19));
    for (let i = 0; i < nodes.length; i++) {
      const first = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const second = nodes[j];
        const distance = Math.hypot(first.x - second.x, first.y - second.y);
        if (distance >= maxDistance) continue;

        context.strokeStyle = palette.line;
        context.lineWidth = 1;
        context.globalAlpha = 1 - distance / maxDistance;
        context.beginPath();
        context.moveTo(first.x, first.y);
        context.lineTo(second.x, second.y);
        context.stroke();

        if ((i + j) % 3 === 0) {
          const cycle = (time * .00016 + i * .19 + j * .11) % 2;
          const progress = cycle <= 1 ? cycle : 2 - cycle;
          context.globalAlpha = .8;
          dot(first.x + (second.x - first.x) * progress,
              first.y + (second.y - first.y) * progress, 2.1, palette.signal);
        }
      }
    }
    context.globalAlpha = 1;
    for (const node of nodes) {
      const pulse = 1 + Math.sin(time * .0015 + node.phase) * .18;
      dot(node.x, node.y, node.radius * 2.3 * pulse, palette.node);
      dot(node.x, node.y, node.radius, palette.core);
    }
  }

  function dot(x, y, radius, color) {
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    if (width && height) {
      for (const node of nodes) {
        node.x *= bounds.width / width;
        node.y *= bounds.height / height;
      }
    }
    width = bounds.width;
    height = bounds.height;
    const density = Math.max(10, Math.min(42, Math.round(width / 58)));
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (nodes.length !== density) {
      nodes.length = 0;
      for (let i = 0; i < density; i++) nodes.push(newNode(i, density));
    }
    draw(elapsed);
  }

  function allowed() {
    return !disposed && visible && !document.hidden && !motion.matches;
  }

  function tick(time) {
    frame = 0;
    if (!allowed()) return sync();
    const delta = previous === null ? 0 : Math.max(0, time - previous);
    const step = Math.min(32, delta);
    previous = time;
    elapsed += step;
    draw(elapsed, step);
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    if (allowed()) {
      if (!frame) frame = requestAnimationFrame(tick);
      canvas.dataset.motion = 'animated';
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = null;
      canvas.dataset.motion = 'still';
    }
  }

  const sizeObserver = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
  const visibilityObserver = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }) : null;
  if (sizeObserver) sizeObserver.observe(canvas);
  else window.addEventListener('resize', resize, { passive: true });
  visibilityObserver?.observe(canvas);
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  resize();
  sync();

  return () => {
    disposed = true;
    sync();
    sizeObserver?.disconnect();
    visibilityObserver?.disconnect();
    window.removeEventListener('resize', resize);
    motion.removeEventListener('change', sync);
    document.removeEventListener('visibilitychange', sync);
  };
}
