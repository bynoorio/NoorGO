(() => {
  const one = (selector) => document.querySelector(selector);

  const all = (selector) => [...document.querySelectorAll(selector)];
  const track = (name, detail) => { if (typeof gtag === "function") gtag("event", name, detail); };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // === The light: the dot of the ن throws the letters' shadows =============
  (() => {
    const hero = one("[data-hero]");
    const word = one("[data-word]");
    const dot = one("[data-dot]");
    const canvas = one("[data-shadow]");
    const pen = canvas.getContext("2d");
    // The letters' outlines as points: corners as they are, curves in five
    const outline = one("[data-letters]").getAttribute("d").split("M").filter(Boolean).map((ring) => {
      const points = [];
      `L${ring}`.match(/[LQ][^LQZ]+/g).forEach((part) => {
        const [a, b, c, d] = part.slice(1).split(" ").map(Number);
        const from = points[points.length - 1];
        if (part[0] === "L") points.push({ x: a, y: b });
        else for (let t = 0.2; t < 1.01; t += 0.2) {
          const u = 1 - t;
          points.push({ x: u * u * from.x + 2 * u * t * a + t * t * c, y: u * u * from.y + 2 * u * t * b + t * t * d });
        }
      });
      return points;
    });
    const shade = getComputedStyle(document.documentElement).getPropertyValue("--shade");
    const HOME = { x: 1317, y: -743 }; // in the letters' own units
    const light = { ...HOME, vx: 0, vy: 0 };
    let goal = { ...HOME };
    let box = null;
    let frame = 0;

    const measure = () => {
      const h = hero.getBoundingClientRect();
      const w = word.getBoundingClientRect();
      const sharp = Math.min(devicePixelRatio || 1, 2);
      box = { x: w.left - h.left, y: w.top - h.top, unit: w.width / 1424, w: h.width, h: h.height, sharp };
      canvas.width = Math.round(h.width * sharp);
      canvas.height = Math.round(h.height * sharp);
      draw();
    };

    // Every bit of outline throws a strip of shadow straight away from the
    // light. Together the strips make the true shadow, in one flat colour.
    const draw = () => {
      const { x, y, unit, sharp } = box;
      const s = unit * sharp;
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.clearRect(0, 0, canvas.width, canvas.height);
      pen.fillStyle = shade;
      const ox = x * sharp + light.x * s;
      const oy = (y + 850 * unit) * sharp + light.y * s;
      pen.setTransform(s, 0, 0, s, ox - light.x * s, oy - light.y * s);
      pen.beginPath();
      const far = (p) => [light.x + (p.x - light.x) * 14, light.y + (p.y - light.y) * 14];
      outline.forEach((ring) => ring.forEach((p, n) => {
        const q = ring[(n + 1) % ring.length];
        // Wound the same way each time, so overlaps add up and never cut out
        const turn = (p.x - light.x) * (q.y - light.y) - (p.y - light.y) * (q.x - light.x);
        const [a, b] = turn > 0 ? [p, q] : [q, p];
        pen.moveTo(a.x, a.y);
        pen.lineTo(...far(a));
        pen.lineTo(...far(b));
        pen.lineTo(b.x, b.y);
        pen.closePath();
      }));
      pen.fill();
      dot.style.transform = `translate(${(light.x - HOME.x) * unit}px, ${(light.y - HOME.y) * unit}px)`;
    };

    // The spring runs at 60 steps a second, however fast the screen is
    let last = 0;
    const step = (now) => {
      const steps = Math.min(4, Math.max(1, Math.round((now - last) / 16.7)));
      last = now;
      for (let n = 0; n < steps; n += 1) {
        light.vx = (light.vx + (goal.x - light.x) * 0.075) * 0.8;
        light.vy = (light.vy + (goal.y - light.y) * 0.075) * 0.8;
        light.x += light.vx;
        light.y += light.vy;
      }
      const there = Math.hypot(goal.x - light.x, goal.y - light.y) < 0.6 && Math.hypot(light.vx, light.vy) < 0.6;
      if (there) Object.assign(light, goal, { vx: 0, vy: 0 });
      draw();
      frame = there ? 0 : requestAnimationFrame(step);
    };
    const go = (to) => {
      goal = to;
      if (still) { Object.assign(light, goal); draw(); return; }
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };
    const under = (event) => {
      const w = word.getBoundingClientRect();
      return { x: (event.clientX - w.left) / box.unit, y: (event.clientY - w.top) / box.unit - 850 };
    };

    // A mouse carries the light. Over words and buttons it goes home, out of the way
    hero.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse" || still) return;
      if (event.target.closest(".hello")) return go({ ...HOME });
      hero.classList.add("is-moved");
      go(under(event));
    });
    hero.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse") go({ ...HOME }); });

    // A finger drags it, and it stays where it is let go
    dot.addEventListener("pointerdown", (event) => { if (event.pointerType !== "mouse") dot.setPointerCapture(event.pointerId); });
    dot.addEventListener("pointermove", (event) => { if (!dot.hasPointerCapture(event.pointerId)) return; hero.classList.add("is-moved"); go(under(event)); });
    dot.addEventListener("pointerup", () => track("move_light"), { once: true });
    dot.addEventListener("keydown", (event) => {
      const by = { ArrowLeft: [-140, 0], ArrowRight: [140, 0], ArrowUp: [0, -140], ArrowDown: [0, 140] }[event.key];
      if (event.key === "Escape") go({ ...HOME });
      if (!by) return;
      event.preventDefault();
      go({ x: goal.x + by[0], y: goal.y + by[1] });
    });

    new ResizeObserver(measure).observe(hero);
    measure();
    // It comes in once from the far side, and lands on its letter
    if (!still) {
      Object.assign(light, { x: -500, y: 200 });
      draw();
      setTimeout(() => go({ ...goal }), 250);
    }
  })();

  // === I want to: opening one row closes the last, so keep this one in view =
  all("[data-wants] > details").forEach((row) => row.addEventListener("toggle", () => {
    if (!row.open) return;
    if (row.dataset.seen) track("open_want", { want: row.id });
    row.dataset.seen = "yes";
    const top = row.getBoundingClientRect().top;
    if (top < 0) row.scrollIntoView({ block: "start" });
  }));
  all("[data-wants] > details:not([open])").forEach((row) => { row.dataset.seen = "yes"; });

  // === Right or wrong: habits from the newest talk, word for word ==========
  (() => {
    const habits = [
      { claim: "Finish the full course first. Then start a real project.", right: false, why: "Courses teach syntax. Real problems teach engineering. Do both at once." },
      { claim: "Let AI write code for your graduation project.", right: true, why: "Using AI is not cheating. Shipping code you cannot explain is." },
      { claim: "Give the agent access to everything. More context, better code.", right: false, why: "More context, yes. More access, no. Give it only what the task needs." },
      { claim: "Your first prompt should not ask for code.", right: true, why: "First ask how it can fail. Planning is cheaper than Day-1 firefighting." },
    ];
    const vote = one("[data-vote]");
    const [claim, why, sign, votes, after, next] = ["claim", "why", "sign", "votes", "after", "next"].map((part) => one(`[data-${part}]`));
    const question = why.textContent;
    let at = 0;
    let score = 0;
    const ask = () => {
      delete vote.dataset.verdict;
      claim.textContent = `“${habits[at].claim}”`;
      why.textContent = question;
      sign.textContent = "Vote";
      votes.hidden = false;
      after.hidden = true;
    };
    votes.addEventListener("click", (event) => {
      const said = event.target.closest("[data-say]");
      if (!said) return;
      const { right, why: reason } = habits[at];
      const agreed = (said.dataset.say === "right") === right;
      if (agreed) score += 1;
      vote.dataset.verdict = right ? "right" : "wrong";
      sign.textContent = right ? "Right" : "Wrong";
      const last = at === habits.length - 1;
      why.textContent = `${agreed ? "Yes." : "Not quite."} ${reason}${last ? ` You got ${score} of ${habits.length}.` : ""}`;
      next.textContent = last ? "Play again" : "Next one";
      votes.hidden = true;
      after.hidden = false;
      next.focus({ preventScroll: true });
      track("vote", { habit: at + 1, agreed });
    });
    next.addEventListener("click", () => {
      at = (at + 1) % habits.length;
      if (at === 0) score = 0;
      ask();
      one("[data-say]").focus({ preventScroll: true });
    });
    ask();
  })();

  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-track]");
    if (!link) return;
    if ("book" in link.dataset) track("book_call", { place: link.dataset.track });
    else track("open_link", { link: link.dataset.track });
  });

  // === The light follows as a button, and grows into the last one ==========
  if ("IntersectionObserver" in window) {
    const follow = one("[data-follow]");
    const seen = new Set();
    const watch = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => seen[isIntersecting ? "add" : "delete"](target));
      follow.classList.toggle("is-shown", !seen.size);
      follow.inert = seen.size > 0;
    });
    [one(".hero .cta"), one(".end"), ...all(".want [data-book]")].forEach((el) => watch.observe(el));
  }
  // The lamps flicker on in turn once, to say the rows open
  if ("IntersectionObserver" in window && !still) {
    const lamps = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-near");
      lamps.disconnect();
    }, { threshold: 0.35 });
    lamps.observe(one("[data-wants]"));
  }
  if (!still) {
    const sun = one(".sun");
    const end = one(".end");
    const grow = () => {
      const near = (innerHeight - end.getBoundingClientRect().top) / (innerHeight * 0.75);
      if (near > -0.2) sun.style.setProperty("--grow", (0.25 + 0.75 * Math.min(1, Math.max(0, near))).toFixed(3));
    };
    addEventListener("scroll", grow, { passive: true });
    grow();
  }

  // === Copying =============================================================
  const toast = one("[data-toast]");
  let timer = 0;
  const say = (message) => {
    // An open dialog covers everything outside it, so the toast moves in
    (one("dialog[open]") || document.body).append(toast);
    toast.textContent = message;
    requestAnimationFrame(() => toast.classList.add("is-shown"));
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove("is-shown"), 2200);
  };

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      // In-app browsers often block the clipboard API, so try the old way
    }
    const field = document.createElement("textarea");
    field.value = text;
    field.readOnly = true;
    field.style.cssText = "position:fixed;opacity:0;font-size:16px";
    (one("dialog[open]") || document.body).append(field);
    field.select();
    let done = false;
    try { done = document.execCommand("copy"); } catch (_) { /* reported below */ }
    field.remove();
    return done;
  };

  document.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-copy]");
    if (!button) return;
    const shown = button.dataset.copy.replace("https://", "");
    say((await copy(button.dataset.copy)) ? `Copied ${shown}` : `This browser blocks copying. It’s ${shown}`);
  });

  // === Sharing: the phone's own share sheet, or a QR code ==================
  const sheet = one("[data-share]");
  one("[data-open-share]").addEventListener("click", async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Mohammad Noor", url: "https://go.bynoor.io/" });
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }
    sheet.showModal();
  });
  one("[data-close-share]").addEventListener("click", () => sheet.close());
  sheet.addEventListener("click", (event) => { if (event.target === sheet) sheet.close(); });
})();
