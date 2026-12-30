/* ========== DIAGONAL TRANSITION + TALL SECTIONS ========== */
(() => {
  const ZOOM = 0.25; // EDIT: zoom-out strength
  const LENGTH = 1.2; // EDIT: screens of scrolling per transition, higher is slower
  const SMOOTH = 150; // EDIT: ms of glide, higher is softer
  const DIRECTIONS = ["right", "left", "right"]; // EDIT: page1→2, 2→3, 3→4

  const root = document.documentElement;
  const stage = document.querySelector(".stage");
  const view = document.querySelector(".viewport");
  const camera = document.querySelector(".camera");
  const track = document.querySelector(".track");
  const grid = document.querySelector(".grid-bg");
  const pages = [...document.querySelectorAll(".page")];
  const last = pages.length - 1;
  const wide = matchMedia(
    "(min-width: 992px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)",
  );

  const xs = [0];
  for (let i = 1; i <= last; i++) {
    xs[i] = xs[i - 1] + (DIRECTIONS[i - 1] === "left" ? -1 : 1);
  }

  let extras = []; // how much taller than the screen each page is
  let starts = []; // scroll position where each page begins
  let move = 0; // scroll distance of one transition
  let target = 0,
    shown = 0,
    before = null,
    running = false;

  const scrolled = () => Math.max(-stage.getBoundingClientRect().top, 0);
  const clamp = (v, max) => Math.min(Math.max(v, 0), max);

  function measure() {
    const height = view.offsetHeight;
    move = height * LENGTH;
    let y = 0;
    pages.forEach((page, i) => {
      const box = page.querySelector(".container");
      extras[i] = box ? Math.max(box.offsetHeight - height, 0) : 0;
      if (extras[i])
        page.style.setProperty("align-items", "flex-start", "important");
      starts[i] = y;
      y += extras[i] + move;
    });
    stage.style.height = `${starts[last] + extras[last] + height}px`;
  }

  function draw() {
    // which page are we on, or between which two?
    let p = 0;
    for (let i = 0; i <= last; i++) {
      const end = starts[i] + extras[i];
      if (shown >= starts[i]) p = i;
      if (i < last && shown > end) p = i + clamp((shown - end) / move, 1);
    }

    // scroll the content inside each tall page
    let contentScrolled = 0;
    pages.forEach((page, i) => {
      const inner = clamp(shown - starts[i], extras[i]);
      contentScrolled += inner;
      const box = page.querySelector(".container");
      if (box) box.style.transform = `translateY(${-inner}px)`;
    });
    grid.style.backgroundPosition = `0 ${-contentScrolled}px`;

    const i = Math.max(Math.min(Math.floor(p), last - 1), 0);
    const x = last ? xs[i] + (xs[i + 1] - xs[i]) * (p - i) : 0;
    track.style.transform = `translate(${-x * 100}%, ${-p * 100}%)`;
    camera.style.transform = `scale(${1 - ZOOM * Math.abs(Math.sin(Math.PI * p))})`;
  }

  function tick(now) {
    if (!wide.matches) {
      running = false;
      return;
    }
    const elapsed = before === null ? 16 : now - before;
    before = now;
    shown += (target - shown) * (1 - Math.exp(-elapsed / SMOOTH));
    if (Math.abs(target - shown) < 0.5) shown = target;
    draw();
    if (shown !== target) requestAnimationFrame(tick);
    else running = false;
  }

  addEventListener(
    "scroll",
    () => {
      if (!wide.matches) return;
      target = scrolled();
      if (!running) {
        running = true;
        before = null;
        requestAnimationFrame(tick);
      }
    },
    { passive: true },
  );

  function setMode() {
    root.classList.toggle("fx", wide.matches);
    pages.forEach((page, i) => {
      page.style.transform = wide.matches
        ? `translate(${xs[i] * 100}%, ${i * 100}%)`
        : "";
      page.style.overflow = wide.matches ? "hidden" : "";
    });
    grid.style.inset = wide.matches
      ? `-100% ${-(Math.max(...xs) + 1) * 100}% ${-(last + 1) * 100}% ${(Math.min(...xs) - 1) * 100}%`
      : "";

    if (wide.matches) {
      measure();
      target = shown = scrolled();
      draw();
    } else {
      stage.style.height = "";
      camera.style.transform =
        track.style.transform =
        grid.style.backgroundPosition =
          "";
      pages.forEach((page) => {
        const box = page.querySelector(".container");
        if (box) box.style.transform = "";
      });
    }
  }

  // nav links go straight to the top of their page
  pages.forEach((page, i) => {
    document.querySelectorAll(`a[href="#${page.id}"]`).forEach((link) => {
      link.addEventListener("click", (e) => {
        if (!wide.matches) return;
        e.preventDefault();
        target = shown = starts[i];
        draw();
        scrollTo({ top: starts[i], behavior: "instant" });
      });
    });
  });

  wide.addEventListener("change", setMode);
  addEventListener("resize", setMode);
  addEventListener("load", setMode);
  setMode();
})();

/* ========== TYPEWRITER (loops) ========== */
(() => {
  const typed = document.getElementById("typed");
  const rest = document.getElementById("rest");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const text = typed.textContent;
  const typeSpeed = 300; // EDIT: ms per letter when typing
  const deleteSpeed = 300; // EDIT: ms per letter when backspacing
  const holdTime = 5000; // EDIT: how long the full word stays
  const restartDelay = 700; // EDIT: pause before typing again
  let i = 0;
  let deleting = false;

  function type() {
    typed.textContent = text.slice(0, i);
    rest.textContent = text.slice(i);
    let delay = deleting ? deleteSpeed : typeSpeed;

    if (!deleting && i === text.length) {
      deleting = true;
      delay = holdTime;
    } else if (deleting && i === 0) {
      deleting = false;
      delay = restartDelay;
    } else {
      i += deleting ? -1 : 1;
    }
    setTimeout(type, delay);
  }
  type();
})();
