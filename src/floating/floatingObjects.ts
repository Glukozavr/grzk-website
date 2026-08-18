import Matter from "matter-js";
import controllerIcon from "../assets/icons/controller.svg?raw";
import bookIcon from "../assets/icons/book.svg?raw";
import vhsIcon from "../assets/icons/vhs.svg?raw";
import diceIcon from "../assets/icons/dice.svg?raw";

interface ObjectSpec {
  id: string;
  icon: string;
  color: string;
  size: number;
  label: string;
}

const SPECS: ObjectSpec[] = [
  {
    id: "controller",
    icon: controllerIcon,
    color: "var(--color-accent)",
    size: 46,
    label: "a game controller",
  },
  { id: "book", icon: bookIcon, color: "var(--color-accent-2)", size: 42, label: "a book" },
  { id: "vhs", icon: vhsIcon, color: "var(--color-accent-3)", size: 50, label: "a VHS tape" },
  { id: "dice", icon: diceIcon, color: "#7ee08c", size: 38, label: "a d20" },
];

const CLICKS_TO_POP = 4;
const CLICK_RESET_MS = 1100;
const POP_DURATION_MS = 400;
const TAP_MOVE_THRESHOLD = 6;
const TAP_TIME_THRESHOLD = 400;

function buildObjectList(count: number): ObjectSpec[] {
  const list: ObjectSpec[] = [];
  for (let i = 0; i < count; i++) {
    list.push(SPECS[i % SPECS.length]);
  }
  return list;
}

function createElement(spec: ObjectSpec, index: number): HTMLButtonElement {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "floating-object";
  el.style.setProperty("--fo-size", `${spec.size}px`);
  el.style.setProperty("--fo-color", spec.color);
  el.dataset.kind = spec.id;
  el.dataset.index = String(index);
  el.setAttribute("aria-hidden", "true");
  el.tabIndex = -1;
  el.innerHTML = spec.icon;
  return el;
}

function randomEdgeSpawn(
  edgeBand: number,
  radius: number,
  vw: number,
  vh: number,
): { x: number; y: number } {
  const onLeft = Math.random() < 0.5;
  const innerMargin = radius + 8;
  const outerReach = Math.max(edgeBand - radius, innerMargin + 8);
  const x = onLeft
    ? innerMargin + Math.random() * (outerReach - innerMargin)
    : vw - innerMargin - Math.random() * (outerReach - innerMargin);
  const y = 90 + Math.random() * Math.max(vh - 180, 100);
  return { x, y };
}

function initStatic(container: HTMLElement, specs: ObjectSpec[]): void {
  container.classList.add("is-static");
  specs.forEach((spec, index) => {
    const el = createElement(spec, index);
    container.appendChild(el);
    wireClickToPop(el, () => {
      el.classList.add("is-flash");
      window.setTimeout(() => el.classList.remove("is-flash"), POP_DURATION_MS);
    });
  });
}

function wireClickToPop(el: HTMLElement, onPop: () => void): void {
  let clicks = 0;
  let resetTimer: number | undefined;
  let downX = 0;
  let downY = 0;
  let downT = 0;

  el.addEventListener("pointerdown", (e) => {
    downX = e.clientX;
    downY = e.clientY;
    downT = Date.now();
  });

  el.addEventListener("pointerup", (e) => {
    const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
    const elapsed = Date.now() - downT;
    if (moved > TAP_MOVE_THRESHOLD || elapsed > TAP_TIME_THRESHOLD) return;

    clicks += 1;
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      clicks = 0;
    }, CLICK_RESET_MS);

    if (clicks >= CLICKS_TO_POP) {
      clicks = 0;
      onPop();
    }
  });
}

function spawnBurst(x: number, y: number, color: string): void {
  const particleCount = 10;
  for (let i = 0; i < particleCount; i++) {
    const p = document.createElement("div");
    p.className = "fo-burst-particle";
    p.style.background = color;
    const angle = (Math.PI * 2 * i) / particleCount + Math.random() * 0.4;
    const distance = 40 + Math.random() * 40;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;
    p.style.transform = `translate(${x}px, ${y}px)`;
    document.body.appendChild(p);

    const anim = p.animate(
      [
        { transform: `translate(${x}px, ${y}px)`, opacity: 1 },
        { transform: `translate(${x + dx}px, ${y + dy}px)`, opacity: 0 },
      ],
      { duration: 500, easing: "cubic-bezier(.2,.8,.3,1)" },
    );
    anim.onfinish = () => p.remove();
  }
}

function initPhysics(container: HTMLElement, specs: ObjectSpec[]): void {
  const { Engine, Runner, Bodies, Composite, Body } = Matter;

  const engine = Engine.create({ gravity: { x: 0, y: 0 } });
  const world = engine.world;

  let vw = window.innerWidth;
  let vh = window.innerHeight;

  const wallThickness = 80;
  let walls: Matter.Body[] = [];

  function buildWalls(): void {
    if (walls.length) Composite.remove(world, walls);
    walls = [
      Bodies.rectangle(vw / 2, -wallThickness / 2, vw + wallThickness * 2, wallThickness, {
        isStatic: true,
      }),
      Bodies.rectangle(vw / 2, vh + wallThickness / 2, vw + wallThickness * 2, wallThickness, {
        isStatic: true,
      }),
      Bodies.rectangle(-wallThickness / 2, vh / 2, wallThickness, vh + wallThickness * 2, {
        isStatic: true,
      }),
      Bodies.rectangle(vw + wallThickness / 2, vh / 2, wallThickness, vh + wallThickness * 2, {
        isStatic: true,
      }),
    ];
    Composite.add(world, walls);
  }

  function edgeBand(): number {
    const contentWidth = Math.min(vw - 32, 736);
    return Math.max(76, (vw - contentWidth) / 2);
  }

  buildWalls();

  const elements: HTMLButtonElement[] = [];
  const bodies: Matter.Body[] = [];

  specs.forEach((spec, index) => {
    const el = createElement(spec, index);
    container.appendChild(el);
    elements.push(el);

    const radius = spec.size / 2;
    const { x, y } = randomEdgeSpawn(edgeBand(), radius, vw, vh);
    const body = Bodies.circle(x, y, radius, {
      restitution: 0.7,
      frictionAir: 0.025,
      friction: 0,
      density: 0.0015,
    });
    Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.02);
    bodies.push(body);

    wireClickToPop(el, () => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      el.classList.add("is-popping");
      el.style.opacity = "0";
      spawnBurst(cx, cy, spec.color.startsWith("var(") ? "#ff8a3d" : spec.color);

      window.setTimeout(() => {
        const respawn = randomEdgeSpawn(edgeBand(), radius, vw, vh);
        Body.setPosition(body, respawn);
        Body.setVelocity(body, { x: 0, y: 0 });
        Body.setAngularVelocity(body, 0);
        el.classList.remove("is-popping");
        el.style.opacity = "1";
      }, POP_DURATION_MS);
    });
  });

  Composite.add(world, bodies);

  const mouse = Matter.Mouse.create(container);
  // Matter binds a non-passive "wheel" listener purely to block page scroll while
  // dragging; since this layer covers the whole viewport that would break normal
  // scrolling everywhere, so strip it.
  const mouseWithWheel = mouse as unknown as { mousewheel: (event: Event) => void };
  mouse.element.removeEventListener("wheel", mouseWithWheel.mousewheel);

  const mouseConstraint = Matter.MouseConstraint.create(engine, {
    mouse,
    constraint: { stiffness: 0.08, damping: 0.15, render: { visible: false } },
  });
  Composite.add(world, mouseConstraint);

  const MAX_SPEED = 2.2;
  const WANDER_FORCE = 0.00004;
  const REPEL_FORCE = 0.00018;

  Matter.Events.on(engine, "beforeUpdate", () => {
    const band = edgeBand();
    bodies.forEach((body) => {
      if (mouseConstraint.body === body) return;

      const radius = body.circleRadius ?? 20;
      const safeBoundary = band - radius;
      const inTextZone = body.position.x > safeBoundary && body.position.x < vw - safeBoundary;
      if (inTextZone) {
        const towardLeft = body.position.x < vw / 2;
        Body.applyForce(body, body.position, {
          x: (towardLeft ? -1 : 1) * REPEL_FORCE * body.mass,
          y: 0,
        });
      } else {
        Body.applyForce(body, body.position, {
          x: (Math.random() - 0.5) * WANDER_FORCE * body.mass,
          y: (Math.random() - 0.5) * WANDER_FORCE * body.mass,
        });
      }

      const speed = Body.getSpeed(body);
      if (speed > MAX_SPEED) {
        Body.setVelocity(body, {
          x: (body.velocity.x / speed) * MAX_SPEED,
          y: (body.velocity.y / speed) * MAX_SPEED,
        });
      }
    });
  });

  Matter.Events.on(engine, "afterUpdate", () => {
    bodies.forEach((body, i) => {
      const el = elements[i];
      const half = body.circleRadius ?? 20;
      el.style.transform = `translate(${body.position.x - half}px, ${body.position.y - half}px) rotate(${body.angle}rad)`;
    });
  });

  const runner = Runner.create();
  Runner.run(runner, engine);

  let resizeTimer: number | undefined;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      buildWalls();
    }, 150);
  });
}

export function initFloatingObjects(): void {
  const container = document.getElementById("floating-objects");
  if (!container) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isNarrow = window.innerWidth < 640;
  const count = reducedMotion ? SPECS.length : isNarrow ? 4 : 7;
  const specs = buildObjectList(count);

  if (reducedMotion) {
    initStatic(container, specs);
  } else {
    initPhysics(container, specs);
  }
}
