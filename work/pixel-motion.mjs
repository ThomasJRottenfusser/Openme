// Animations are decorative. Keep the actual heading available to assistive technology.
const HANDOFF_MS = 240;
let manuallyPaused = false;
const wordScenes = new Set(['agentNetwork', 'ladderScan', 'workflowBuild', 'factoryRoute']);

function buildTitle(icon) {
  const title = icon.parentElement.querySelector('[data-pixel-heading] h2');
  if (!title) return null;
  let base = title.querySelector('.project-motion-base');
  let visual = title.querySelector('.project-motion-visual');
  if (!base) {
    base = document.createElement('span');
    base.className = 'project-motion-base';
    base.append(...title.childNodes);
    visual = document.createElement('span');
    visual.className = 'project-motion-visual';
    visual.setAttribute('aria-hidden', 'true');
    title.replaceChildren(base, visual);
    title.classList.add('project-motion-title');
  }
  const name = icon.dataset.workPixel;
  if (wordScenes.has(name) && !visual.firstChild) {
    const words = base.textContent.trim().split(/\s+/);
    words.forEach((value, index) => {
      if (index) visual.append(' ');
      const word = document.createElement('span');
      word.className = 'project-motion-word';
      if (name === 'ladderScan') {
        const carriage = document.createElement('span');
        carriage.className = 'project-motion-carriage';
        carriage.textContent = value;
        word.append(carriage);
      } else {
        for (const char of value) {
          const letter = document.createElement('span');
          letter.className = 'project-motion-letter';
          letter.textContent = char;
          word.append(letter);
        }
      }
      visual.append(word);
    });
  }
  return {
    icon, title, base, visual, name, visible: false,
    timers: new Set(), animations: new Set(),
    checkmark: icon.querySelector('[data-pixel-check]'),
    dot: icon.querySelector('[data-pixel-dot]'),
    letters: [...visual.querySelectorAll('.project-motion-letter')],
    words: [...visual.querySelectorAll('.project-motion-word')],
  };
}

function show(view, mode, text) {
  view.title.dataset.motionScene = mode;
  if (text !== undefined) view.visual.textContent = text;
}

function settle(view) {
  delete view.title.dataset.motionScene;
  if (!wordScenes.has(view.name)) view.visual.textContent = '';
  view.checkmark?.style.removeProperty('opacity');
}

function animate(view, element, frames, options) {
  if (!element) return;
  const animation = element.animate(frames, options);
  view.animations.add(animation);
  const remove = () => view.animations.delete(animation);
  animation.finished.then(remove, remove);
}

const WAVE_MS = 2080;
const WAVE_NOTES = [[1,0,0],[4,0,0],[6,-2,0],[9,3,0],[12,-5,1],[15,6,1],[18,-6,1],[21,4,2],[24,-3,2],[27,2,2],[29,0,2],[31,0,2]];
const WAVE_BURSTS = [[390, 240, 1.12], [950, 340, 1.02], [1510, 270, .9]];

function voicePoints(ms) {
  const age = Math.max(0, Math.min(ms, WAVE_MS));
  const envelope = Math.sin(Math.PI * age / WAVE_MS);
  return WAVE_NOTES.map(([x, offset, voice], index) => {
    const [center, width, gain] = WAVE_BURSTS[voice];
    const breath = Math.exp(-Math.pow((age - center) / width, 2));
    const flutter = .7 + .3 * Math.sin(age * (.018 + voice * .004) + index * 1.3);
    const volume = 1 + envelope * (breath * flutter * gain - .45);
    return [x, Math.max(2, Math.min(22, 12 + Math.round(offset * volume)))];
  });
}

function steppedWave(points) {
  let d = 'M' + points[0][0] + ' ' + points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i];
    const step = Math.floor((points[i - 1][0] + x) / 2);
    d += 'H' + step + 'V' + y + 'H' + x;
  }
  return d;
}

function animateSpeechWave(view) {
  const signal = view.icon.querySelector('[data-wave-signal]');
  const accent = view.icon.querySelector('[data-wave-accent]');
  if (!signal || !accent) return;
  const line = signal.getAttribute('d');
  const highlight = accent.getAttribute('d');
  let frame = 0, start, previous = -Infinity;
  const animation = {
    cancel() {
      window.cancelAnimationFrame(frame);
      signal.setAttribute('d', line);
      accent.setAttribute('d', highlight);
      view.animations.delete(animation);
    },
  };
  function tick(now) {
    start ??= now;
    const age = now - start;
    if (age >= WAVE_MS) {
      animation.cancel();
      return;
    }
    if (now - previous >= 30) {
      const points = voicePoints(age);
      signal.setAttribute('d', steppedWave(points));
      accent.setAttribute('d', 'M16 ' + points[6][1] + 'H19');
      previous = now;
    }
    frame = window.requestAnimationFrame(tick);
  }
  view.animations.add(animation);
  frame = window.requestAnimationFrame(tick);
}

function speech(view, later) {
  const transcript = [
    [0, 'Speech'],
    [350, 'Speech trans…'],
    [740, 'Speech translation'],
    [1110, 'Speech translation P…'],
    [1490, 'Speech translation Po…'],
    [1890, view.base.textContent],
  ];
  for (const [at, text] of transcript) later(at, () => show(view, 'speech', text));
  animateSpeechWave(view);
  return 2310;
}

function code(view, later) {
  const draft = 'Evaluating code writing';
  const corrected = view.base.querySelector('code').textContent;
  const lastWordStart = draft.lastIndexOf(' ') + 1;
  if (view.checkmark) view.checkmark.style.opacity = '0';
  for (let i = 1; i <= draft.length; i++) {
    later(i * 44, () => show(view, 'code', draft.slice(0, i)));
  }
  later(1130, () => show(view, 'error', draft));
  for (let i = draft.length - 1; i >= lastWordStart; i--) {
    later(1770 + (draft.length - i) * 55, () => show(view, 'code', draft.slice(0, i)));
  }
  for (let i = lastWordStart + 1; i <= corrected.length; i++) {
    later(2260 + (i - lastWordStart) * 70, () => show(view, 'code', corrected.slice(0, i)));
  }
  later(3320, () => {
    show(view, 'correct', corrected);
    if (!view.checkmark) return;
    view.checkmark.style.removeProperty('opacity');
    animate(view, view.checkmark, [
      { opacity: 0, transform: 'scale(.72)' },
      { opacity: 1, transform: 'scale(1.12)', offset: .65 },
      { opacity: 1, transform: 'scale(1)' },
    ], { duration: 310, easing: 'ease-out' });
  });
  return 4330;
}

const clamp = (value, limit) => Math.min(Math.max(0, value), Math.max(0, limit));

function factory(view) {
  show(view, 'factory');
  const area = view.visual.getBoundingClientRect();
  const bounds = view.letters.map(letter => letter.getBoundingClientRect());
  // Shuffle individual letter slots, never the words themselves.
  const order = bounds.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.length > 1 && order.every((slot, i) => slot === i)) order.push(order.shift());
  for (const [i, letter] of view.letters.entries()) {
    const box = bounds[i];
    const slot = bounds[order[i]];
    const endX = box.left - area.left;
    const endY = box.top - area.top;
    const width = area.width - box.width;
    const height = area.height - box.height;
    const jitter = span => (Math.random() - .5) * span;
    const x = clamp(slot.left - area.left + (slot.width - box.width) / 2 + jitter(22), width);
    const y = clamp(slot.top - area.top + jitter(15), height);
    const bendOneX = clamp(x + (endX - x) * .34 + jitter(18), width);
    const bendTwoX = clamp(x + (endX - x) * .72 + jitter(18), width);
    const high = Math.random() < .5;
    const bendOneY = clamp(height * (high ? .14 : .86) + jitter(4), height);
    const bendTwoY = clamp(height * (high ? .84 : .16) + jitter(4), height);
    const position = (left, top, offset, easing = 'linear') => ({
      transform: 'translate(' + (left - endX) + 'px, ' + (top - endY) + 'px)', offset, easing,
    });
    const glide = 'cubic-bezier(.34,.08,.23,.96)';
    animate(view, letter, [
      position(x, y, 0, glide),
      position(bendOneX, bendOneY, .25),
      position(bendOneX, bendOneY, .40, glide),
      position(bendTwoX, bendTwoY, .64),
      position(bendTwoX, bendTwoY, .78, glide),
      position(endX, endY, 1),
    ], { delay: 210 + ((i * 11) % 17) * 28, duration: 2330 + Math.random() * 390, fill: 'backwards' });
  }
  animate(view, view.dot, [
    { opacity: 0, transform: 'translate(0, 0)' },
    { opacity: 1, transform: 'translate(0, 0)', offset: .13, easing: 'steps(6, end)' },
    { opacity: 1, transform: 'translate(0, 6px)', offset: .54, easing: 'steps(6, end)' },
    { opacity: 1, transform: 'translate(6px, 6px)', offset: .88 },
    { opacity: 0, transform: 'translate(6px, 6px)' },
  ], { duration: 2740 });
  return 3480;
}

// The newer cards animate the existing headings and pixel illustrations in place.
function trace(view, element, delay, duration) {
  animate(view, element, [
    { opacity: 1, strokeDashoffset: '1', easing: 'steps(12, end)' },
    { opacity: 1, strokeDashoffset: '0', offset: .72 },
    { opacity: 0, strokeDashoffset: '0' },
  ], { delay, duration });
}

function nodePulse(view, element, delay) {
  animate(view, element, [
    { opacity: 0 }, { opacity: 1, offset: .24 },
    { opacity: 1, offset: .66 }, { opacity: 0 },
  ], { delay, duration: 460 });
}

// Two incoming streams converge on AI; the last word fans out from its center.
function routeGlyph(view, letter, delay, approach, signal) {
  animate(view, letter, [
    { opacity: .14, color: '#1c1b19', transform: approach, easing: 'steps(4, end)' },
    { opacity: 1, color: signal, transform: 'none', offset: .46 },
    { opacity: 1, color: signal, transform: 'none', offset: .69 },
    { opacity: 1, color: '#1c1b19', transform: 'none' },
  ], { delay, duration: 465, fill: 'backwards' });
}

function agentNetwork(view) {
  show(view, 'agentNetwork');
  const [input, hub, output] = view.words;
  if (input && hub && output) {
    const incoming = [...input.children], outgoing = [...output.children];
    for (const [i, letter] of incoming.entries()) {
      const distanceFromEnd = Math.min(i, incoming.length - 1 - i);
      const shift = i < incoming.length / 2 ? -4 : 4;
      routeGlyph(view, letter, 70 + 116 * distanceFromEnd, 'translateX(' + shift + 'px)', '#85501e');
    }
    for (const [i, letter] of [...hub.children].entries()) {
      routeGlyph(view, letter, 655 + i * 105, 'scale(.72)', '#24536b');
    }
    const midpoint = (outgoing.length - 1) / 2;
    for (const [i, letter] of outgoing.entries()) {
      const shift = i < midpoint ? 5 : -5;
      routeGlyph(view, letter, 1065 + 96 * Math.floor(Math.abs(i - midpoint)), 'translateX(' + shift + 'px)', '#24536b');
    }
  }
  for (const [i, route] of [...view.icon.querySelectorAll('[data-agent-route]')].entries()) {
    trace(view, route, [140, 740, 1180][i], 690);
  }
  for (const [i, node] of [...view.icon.querySelectorAll('[data-agent-node]')].entries()) {
    nodePulse(view, node, [635, 1120, 1530][i]);
  }
  return 2260;
}

// A linear carriage moves each word along one axis and stops at its final position.
function ladderScan(view) {
  show(view, 'ladderScan');
  const strokes = ['translateY(-110%)', 'translateX(-104%)', 'translateX(104%)'];
  const startAt = [65, 640, 1220];
  for (const [i, word] of view.words.entries()) {
    const stroke = strokes[i];
    animate(view, word.firstElementChild, [
      { transform: stroke },
      { transform: stroke, offset: .1 },
      { transform: 'translate(0, 0)', offset: .94 },
      { transform: 'translate(0, 0)' },
    ], { delay: startAt[i], duration: 540, easing: 'linear', fill: 'backwards' });
  }
  for (const [i, rung] of [...view.icon.querySelectorAll('[data-plc-rung]')].entries()) {
    trace(view, rung, 115 + i * 730, 780);
  }
  for (const [i, output] of [...view.icon.querySelectorAll('[data-plc-output]')].entries()) {
    nodePulse(view, output, 660 + i * 730);
  }
  return 2180;
}

// AI starts the sequence, then the workflow builds in two steps.
function workflowBuild(view) {
  show(view, 'workflowBuild');
  const [trigger, flow] = view.words;
  if (trigger && flow) {
    for (const [i, letter] of [...trigger.children].entries()) {
      routeGlyph(view, letter, 70 + 80 * i, 'scale(.8)', '#85501e');
    }
    const letters = [...flow.children];
    const split = Math.ceil(letters.length / 2);
    for (const [i, letter] of letters.entries()) {
      const firstStep = i < split;
      routeGlyph(view, letter, firstStep ? 570 + 36 * i : 1110 + 36 * (i - split), 'translateY(3px)', '#24536b');
    }
  }
  for (const [i, path] of [...view.icon.querySelectorAll('[data-workflow-path]')].entries()) {
    trace(view, path, [220, 550, 1085][i], 615);
  }
  for (const [i, node] of [...view.icon.querySelectorAll('[data-workflow-node]')].entries()) {
    nodePulse(view, node, [125, 870, 1480][i]);
  }
  return 2410;
}

export function startWorkPixels(main) {
  const icons = [...main.querySelectorAll('[data-work-pixel]')];
  if (!icons.length || typeof icons[0].animate !== 'function') return () => {};
  const effects = { agentNetwork, waveform: speech, checkmark: code, ladderScan, factoryRoute: factory, workflowBuild };
  const views = icons.filter(icon => Object.hasOwn(effects, icon.dataset.workPixel)).map(buildTitle).filter(Boolean);
  const lookup = new Map(views.map(view => [view.icon, view]));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = main.querySelector('[data-pause-project-motion]');
  const allowed = view => view.visible && !manuallyPaused && !reduce.matches && !document.hidden;
  function cancel(view) {
    for (const timer of view.timers) window.clearTimeout(timer);
    view.timers.clear();
    for (const animation of view.animations) animation.cancel();
    view.animations.clear();
    settle(view);
  }
  let active = null;
  let next = 0;
  let handoff = null;
  let disposed = false;

  function clearHandoff() {
    if (handoff !== null) window.clearTimeout(handoff);
    handoff = null;
  }

  function playNext() {
    handoff = null;
    // Keep source order, skipping cards that are offscreen on narrower layouts.
    for (let offset = 0; offset < views.length; offset++) {
      const index = (next + offset) % views.length;
      const view = views[index];
      if (!allowed(view)) continue;
      active = view;
      next = (index + 1) % views.length;

      function later(ms, callback) {
        const timer = window.setTimeout(() => {
          view.timers.delete(timer);
          if (active === view && allowed(view)) callback();
        }, ms);
        view.timers.add(timer);
      }

      const duration = effects[view.name](view, later);
      later(duration, () => {
        cancel(view);
        active = null;
        reconcile();
      });
      return;
    }
  }

  function reconcile() {
    if (disposed) return;
    if (active && !allowed(active)) {
      // Resume the interrupted card after a pause, unless it has scrolled away.
      if (active.visible) next = views.indexOf(active);
      cancel(active);
      active = null;
    }
    if (!views.some(allowed)) {
      clearHandoff();
    } else if (!active && handoff === null) {
      handoff = window.setTimeout(playNext, HANDOFF_MS);
    }
  }
  function update() {
    if (toggle) {
      toggle.hidden = reduce.matches || !views.length;
      toggle.textContent = manuallyPaused ? 'Play motion' : 'Pause motion';
    }
    reconcile();
  }
  function toggleMotion() {
    manuallyPaused = !manuallyPaused;
    update();
  }
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      const view = lookup.get(target);
      view.visible = isIntersecting;
    }
    reconcile();
  }) : null;
  for (const view of views) {
    if (observer) observer.observe(view.icon);
    else view.visible = true;
  }
  document.addEventListener('visibilitychange', update);
  reduce.addEventListener?.('change', update);
  toggle?.addEventListener('click', toggleMotion);
  update();

  return () => {
    disposed = true;
    clearHandoff();
    observer?.disconnect();
    document.removeEventListener('visibilitychange', update);
    reduce.removeEventListener?.('change', update);
    toggle?.removeEventListener('click', toggleMotion);
    if (active) cancel(active);
    active = null;
  };
}
