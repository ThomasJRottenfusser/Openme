const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

const networkCanvas = document.querySelector("#agent-network");

if (networkCanvas) {
  const context = networkCanvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const nodes = [];
  let width = 0;
  let height = 0;
  let animationFrame = 0;
  let lastTime = 0;

  const palette = {
    line: "rgba(47, 121, 101, 0.18)",
    node: "rgba(47, 121, 101, 0.52)",
    core: "rgba(16, 42, 42, 0.78)",
    signal: "rgba(47, 121, 101, 0.95)",
  };

  function makeNode() {
    const edgeBias = Math.random();
    return {
      x: edgeBias > 0.55 ? width * (0.55 + Math.random() * 0.45) : Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.055,
      vy: (Math.random() - 0.5) * 0.055,
      radius: 2.2 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
    };
  }

  function resizeNetwork() {
    const bounds = networkCanvas.getBoundingClientRect();
    const nextWidth = Math.max(1, bounds.width);
    const nextHeight = Math.max(1, bounds.height);
    const scaleX = width ? nextWidth / width : 1;
    const scaleY = height ? nextHeight / height : 1;

    width = nextWidth;
    height = nextHeight;
    const density = width < 560 ? 10 : width < 900 ? 15 : 22;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    networkCanvas.width = Math.round(width * pixelRatio);
    networkCanvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    nodes.forEach((node) => {
      node.x *= scaleX;
      node.y *= scaleY;
    });
    while (nodes.length < density) nodes.push(makeNode());
    if (nodes.length > density) nodes.length = density;
  }

  function connectionPairs() {
    const pairs = [];
    const maxDistance = Math.min(230, Math.max(145, width * 0.19));

    for (let index = 0; index < nodes.length; index += 1) {
      for (let neighbor = index + 1; neighbor < nodes.length; neighbor += 1) {
        const first = nodes[index];
        const second = nodes[neighbor];
        const distance = Math.hypot(first.x - second.x, first.y - second.y);
        if (distance < maxDistance) pairs.push({ first, second, distance, index, neighbor, maxDistance });
      }
    }
    return pairs;
  }

  function drawNetwork(time, move) {
    context.clearRect(0, 0, width, height);

    if (move) {
      const step = Math.min(32, time - lastTime || 16);
      nodes.forEach((node) => {
        node.x += node.vx * step;
        node.y += node.vy * step;
        if (node.x < -20 || node.x > width + 20) node.vx *= -1;
        if (node.y < -20 || node.y > height + 20) node.vy *= -1;
      });
      lastTime = time;
    }

    connectionPairs().forEach(({ first, second, distance, index, neighbor, maxDistance }) => {
      context.strokeStyle = palette.line;
      context.globalAlpha = 1 - distance / maxDistance;
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(first.x, first.y);
      context.lineTo(second.x, second.y);
      context.stroke();

      if ((index + neighbor) % 3 === 0) {
        const cycle = ((time * 0.00016 + index * 0.19 + neighbor * 0.11) % 2);
        const progress = cycle <= 1 ? cycle : 2 - cycle;
        const signalX = first.x + (second.x - first.x) * progress;
        const signalY = first.y + (second.y - first.y) * progress;
        context.globalAlpha = 0.8;
        context.fillStyle = palette.signal;
        context.beginPath();
        context.arc(signalX, signalY, 2.1, 0, Math.PI * 2);
        context.fill();
      }
    });

    nodes.forEach((node) => {
      const pulse = 1 + Math.sin(time * 0.0015 + node.phase) * 0.18;
      context.globalAlpha = 1;
      context.fillStyle = palette.node;
      context.beginPath();
      context.arc(node.x, node.y, node.radius * 2.3 * pulse, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = palette.core;
      context.beginPath();
      context.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;
  }

  function animate(time) {
    drawNetwork(time, true);
    animationFrame = requestAnimationFrame(animate);
  }

  function setMotion() {
    cancelAnimationFrame(animationFrame);
    if (reduceMotion.matches) {
      drawNetwork(0, false);
    } else {
      lastTime = 0;
      animationFrame = requestAnimationFrame(animate);
    }
  }

  resizeNetwork();
  setMotion();
  window.addEventListener("resize", () => {
    resizeNetwork();
    if (reduceMotion.matches) drawNetwork(0, false);
  });
  reduceMotion.addEventListener("change", setMotion);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(animationFrame);
    else setMotion();
  });
}

const knowledgeModal = document.querySelector("#knowledge-modal");
const knowledgeTriggers = document.querySelectorAll(".knowledge-trigger");
const detailTriggers = document.querySelectorAll(".detail-trigger");

if (knowledgeModal && knowledgeTriggers.length) {
  const modalTitle = knowledgeModal.querySelector("#knowledge-modal-title");
  const modalDescription = knowledgeModal.querySelector("#knowledge-modal-description");
  const modalTags = knowledgeModal.querySelector("#knowledge-modal-tags");
  const modalClose = knowledgeModal.querySelector(".modal-close");
  const modalEyebrow = knowledgeModal.querySelector(".modal-eyebrow");

  const knowledgeAreas = {
    "generative-ai": {
      title: "Generative AI",
      description: "Applying AI models to speech, translation, and content workflows, then testing them for accuracy, performance, and scalability in practical environments.",
      tags: ["PyTorch", "Whisper", "Hugging Face", "Speech AI", "Translation"],
    },
    "agentic-systems": {
      title: "Agentic Systems",
      description: "Designing LLM-based workflows that connect models, tools, and external data sources to complete multi-step tasks with clear, maintainable orchestration.",
      tags: ["MCP", "LangChain", "LLM Workflows", "Tool Integration", "Python"],
    },
    "software-engineering": {
      title: "Software Engineering",
      description: "Building the services and interfaces around intelligent systems—from APIs and real-time backends to containerized deployment and frontend prototypes.",
      tags: ["FastAPI", "Docker", "Node.js", "Angular", "WebSockets"],
    },
    pocs: {
      title: "Proofs of Concept",
      description: "Turning emerging technologies into focused, testable prototypes that make value, feasibility, and technical tradeoffs tangible for stakeholders.",
      tags: ["Rapid Prototyping", "Tech Scouting", "Benchmarking", "Validation", "Stakeholder Demos"],
    },
    "bmw-agentic": { category: "Experience", title: "Agentic AI Engineer", description: "Building and advancing agentic AI capabilities at BMW Group in Munich, with a focus on intelligent workflows and applied software systems.", tags: ["BMW Group", "Agentic AI", "Munich", "2026 — Present"] },
    "bmw-international": { category: "Experience", title: "International Business Analyst Intern", description: "International experience at BMW Manufacturing Co., LLC in Greenville, South Carolina, connecting technical understanding with a global business environment.", tags: ["BMW Manufacturing", "Greenville", "International Experience", "Business Analysis"] },
    "bmw-genai": { category: "Experience", title: "GenAI Tech Scouting & Software Development", description: "Developed AI pipelines and prototypes across speech, translation, LLM workflows, microservices, cloud services, and real-time interfaces while scouting emerging technologies for production.", tags: ["Generative AI", "AWS", "Azure", "FastAPI", "Docker"] },
    "siemens-thesis": { category: "Experience", title: "ML-based Facility Layout Planning", description: "Developed and evaluated machine-learning approaches for automated facility layout planning in continuous 3D brownfield environments, comparing genetic algorithms with deep reinforcement learning.", tags: ["PyTorch", "PyBullet", "Genetic Algorithms", "Reinforcement Learning", "CAD"] },
    "siemens-dmt": { category: "Experience", title: "Digital Manufacturing Technologies", description: "Worked at Siemens as an intern and working student in Digital Manufacturing Technologies, building practical experience at the intersection of software and industrial systems.", tags: ["Siemens", "Digital Manufacturing", "Industrial Software", "2023"] },
    hekuma: { category: "Experience", title: "Software Development & PLC Programming", description: "Built a hands-on foundation in industrial automation through junior software development, PLC programming, and working-student roles at HEKUMA GmbH.", tags: ["HEKUMA", "PLC", "Industrial Automation", "Software Development"] },
    msc: { category: "Education", title: "M.Sc. Computer Science", description: "Completed a Master of Science in Computer Science at Munich University of Applied Sciences in July 2026.", tags: ["Munich", "Computer Science", "2024 — 2026"] },
    bsc: { category: "Education", title: "B.Sc. Computer Science", description: "Completed a Bachelor of Science in Computer Science at Munich University of Applied Sciences, including a machine-learning thesis completed with Siemens.", tags: ["Munich", "Computer Science", "2020 — 2024"] },
    murdoch: { category: "Education", title: "Semester Abroad", description: "Studied at Murdoch University in Perth, Australia, gaining academic and personal experience in an international environment.", tags: ["Murdoch University", "Perth", "Australia", "2022"] },
    mechatronics: { category: "Education", title: "Mechatronics", description: "Completed vocational training in mechatronics at the Municipal Vocational School for Manufacturing Technology in Munich.", tags: ["Mechatronics", "Manufacturing", "Munich", "2015 — 2018"] },
  };

  [...knowledgeTriggers, ...detailTriggers].forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const area = knowledgeAreas[trigger.dataset.knowledge || trigger.dataset.detail];
      if (!area) return;

      modalEyebrow.textContent = area.category || "Knowledge area";
      modalTitle.textContent = area.title;
      modalDescription.textContent = area.description;
      modalTags.replaceChildren(
        ...area.tags.map((tag) => {
          const chip = document.createElement("span");
          chip.textContent = tag;
          return chip;
        }),
      );
      knowledgeModal.showModal();
    });
  });

  modalClose.addEventListener("click", () => knowledgeModal.close());
  knowledgeModal.addEventListener("click", (event) => {
    if (event.target === knowledgeModal) knowledgeModal.close();
  });
}

const contactMenu = document.querySelector("#contact-menu");
const contactMenuTriggers = document.querySelectorAll(".contact-menu-trigger");

if (contactMenu && contactMenuTriggers.length) {
  const contactMenuClose = contactMenu.querySelector(".contact-menu-close");
  let activeContactTrigger = null;

  function positionContactMenu(trigger) {
    const bounds = trigger.getBoundingClientRect();
    const menuWidth = contactMenu.offsetWidth;
    const menuHeight = contactMenu.offsetHeight;
    const left = Math.min(window.innerWidth - menuWidth - 16, Math.max(16, bounds.right - menuWidth));
    let top = bounds.bottom + 12;
    if (top + menuHeight > window.innerHeight - 16) top = Math.max(16, bounds.top - menuHeight - 12);
    contactMenu.style.left = `${left}px`;
    contactMenu.style.top = `${top}px`;
  }

  function closeContactMenu(returnFocus = true) {
    if (contactMenu.hidden) return;
    contactMenu.hidden = true;
    contactMenuTriggers.forEach((trigger) => trigger.setAttribute("aria-expanded", "false"));
    if (returnFocus && activeContactTrigger) activeContactTrigger.focus();
    activeContactTrigger = null;
  }

  function openContactMenu(trigger) {
    if (window.location.hash === "#contact") {
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    }
    activeContactTrigger = trigger;
    contactMenu.hidden = false;
    contactMenuTriggers.forEach((item) => item.setAttribute("aria-expanded", String(item === trigger)));
    positionContactMenu(trigger);
    contactMenu.querySelector("a").focus();
  }

  contactMenuTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      if (!contactMenu.hidden && activeContactTrigger === trigger) closeContactMenu(false);
      else openContactMenu(trigger);
    });
  });

  contactMenuClose.addEventListener("click", () => closeContactMenu());
  document.addEventListener("click", (event) => {
    if (!contactMenu.hidden && !contactMenu.contains(event.target) && !event.target.closest(".contact-menu-trigger")) {
      closeContactMenu(false);
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !contactMenu.hidden) closeContactMenu();
  });
  window.addEventListener("resize", () => {
    if (!contactMenu.hidden && activeContactTrigger) positionContactMenu(activeContactTrigger);
  });
  window.addEventListener("hashchange", () => {
    if (window.location.hash === "#contact") openContactMenu(contactMenuTriggers[0]);
  });
  if (window.location.hash === "#contact") openContactMenu(contactMenuTriggers[0]);
}
