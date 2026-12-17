(() => {
  const menu = document.getElementById('site-nav');
  const toggle = document.querySelector('.menu-toggle');
  const narrow = window.matchMedia('(max-width: 37rem)');
  function update(open) {
    const expanded = narrow.matches && open;
    toggle.hidden = !narrow.matches;
    toggle.setAttribute('aria-expanded', String(expanded));
    menu.hidden = narrow.matches && !expanded;
  }
  update(false);
  narrow.addEventListener('change', () => update(false));
  toggle.addEventListener('click', () => update(menu.hidden));
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) update(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && narrow.matches && !menu.hidden) {
      update(false);
      toggle.focus();
    }
  });

  const navLinks = Array.from(menu.querySelectorAll('a'));
  const targets = navLinks.map(link => document.getElementById(link.hash.slice(1)));
  let scheduled = false;
  function markSection() {
    const active = targets.filter(section => section.getBoundingClientRect().top <= 125).pop() || targets[0];
    for (const link of navLinks) {
      if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    scheduled = false;
  }
  function schedule() {
    if (!scheduled) requestAnimationFrame(markSection);
    scheduled = true;
  }
  markSection();
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', schedule, {passive: true});
})();

(() => {
  function enhancePublications() {
    const shelf = document.getElementById("publications");
    if (!shelf) return;
    const controls = shelf.querySelector(".pub-controls");
    const buttons = Array.from(controls.querySelectorAll("button"));
    const panels = Array.from(shelf.querySelectorAll(".pub-panel"));
    if (!panels.length) return;

    function choose(id) {
      for (const panel of panels) panel.hidden = panel.id !== id;
      for (const button of buttons) {
        button.setAttribute("aria-pressed", String(button.getAttribute("aria-controls") === id));
      }
    }

    function selectFromLocation(scrollToTarget) {
      const target = document.getElementById(location.hash.slice(1));
      const panel = target?.closest(".pub-panel");
      if (panel && shelf.contains(panel)) {
        choose(panel.id);
        if (scrollToTarget) target.scrollIntoView({ block: "start" });
      } else if (!location.hash || target === shelf) {
        choose(panels[0].id);
      }
    }

    for (const button of buttons) {
      button.addEventListener("click", () => {
        const id = button.getAttribute("aria-controls");
        choose(id);
        if (location.hash !== "#" + id) {
          // Some embedded previews disallow history changes.
          try { history.pushState(null, "", "#" + id); } catch {}
        }
      });
    }
    choose(panels[0].id);
    shelf.setAttribute("data-filterable", "");
    controls.hidden = false;
    selectFromLocation(false);
    window.addEventListener("hashchange", () => selectFromLocation(true));
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", enhancePublications, { once: true });
  } else {
    enhancePublications();
  }
})();
