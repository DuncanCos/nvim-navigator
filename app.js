(function () {
  let currentElement = document.body;
  let level = 0;
  let colorIndex = 0;
  const colors = ["red", "blue", "green", "orange", "purple", "cyan"];
  let overlays = [];

  function clearOverlays() {
    overlays.forEach((o) => o.remove());
    overlays = [];
  }

  function isSelectable(el) {
    if (!el) return false;
    const tag = el.tagName.toLowerCase();
    if (tag === "script") return false;
    if (tag === "div" && !el.textContent.trim() && el.children.length === 0)
      return false;

    const rect = el.getBoundingClientRect();

    // On bannit les éléments invisibles (width ou height = 0)
    if (rect.width === 0 || rect.height === 0) return false;

    return true;
  }

  function createOverlay(rect, color, border = true, alpha = 0.2) {
    const overlay = document.createElement("div");
    overlay.style.position = "absolute";
    overlay.style.top = rect.top + window.scrollY + "px";
    overlay.style.left = rect.left + window.scrollX + "px";
    overlay.style.width = rect.width + "px";
    overlay.style.height = rect.height + "px";
    overlay.style.pointerEvents = "none";
    overlay.style.zIndex = "9999";
    if (border) overlay.style.border = `2px solid ${color}`;
    else overlay.style.backgroundColor = `rgba(255, 255, 0, ${alpha})`;
    document.body.appendChild(overlay);
    overlays.push(overlay);
  }

  function highlightElement(el) {
    clearOverlays();
    if (!el) return;

    // Déterminer la couleur : spéciale si cliquable
    const tag = el.tagName.toLowerCase();
    let color;
    if (
      tag === "button" ||
      tag === "a" ||
      tag === "input" ||
      tag === "textarea"
    ) {
      color = "lime"; // couleur spéciale cliquable
    } else {
      color = colors[colorIndex % colors.length];
      colorIndex++;
    }

    // Overlay sur élément courant
    const rect = el.getBoundingClientRect();
    createOverlay(rect, color, true);

    // Frères semi-transparents
    const siblings = el.parentElement
      ? Array.from(el.parentElement.children)
          .filter(isSelectable)
          .filter((s) => s !== el)
      : [];
    siblings.forEach((s) =>
      createOverlay(s.getBoundingClientRect(), color, false, 0.2)
    );

    // Console logs
    const siblingTags = el.parentElement
      ? Array.from(el.parentElement.children)
          .map((s) =>
            s === el ? `[${s.tagName.toLowerCase()}]` : s.tagName.toLowerCase()
          )
          .join(" | ")
      : "";

    console.clear();
    console.log(`Niveau ${level}:`);
    console.log(`Élément courant: <${el.tagName.toLowerCase()}>`);
    if (el.id) console.log(`ID: ${el.id}`);
    if (el.className) console.log(`Classes: ${el.className}`);
    console.log(`Dimensions: ${el.offsetWidth} x ${el.offsetHeight}px`);
    console.log(`Frères: ${siblingTags}`);
  }

  function selectChild(el) {
    if (!el) return null;
    console.log(el.children, " ", isSelectable);
    const selectableChildren = Array.from(el.children).filter(isSelectable);
    if (selectableChildren.length === 0) return null;
    if (selectableChildren.length === 1) {
      level++;
      return selectChild(selectableChildren[0]); // descend automatique
    }
    return selectableChildren[0]; // prend le premier si plusieurs
  }

  function autoSelectSibling(el, direction) {
    const siblings = [];
    let sibling =
      direction === "next" ? el.nextElementSibling : el.previousElementSibling;
    while (sibling) {
      if (isSelectable(sibling)) siblings.push(sibling);
      sibling =
        direction === "next"
          ? sibling.nextElementSibling
          : sibling.previousElementSibling;
    }
    if (siblings.length === 1) return siblings[0]; // auto-sélection si unique
    return siblings[0] || null; // si plusieurs, prend le premier
  }

  function scrollIfNeeded(el) {
    const rect = el.getBoundingClientRect();
    const buffer = 10; // petit espace pour ne pas coller l’élément au bord
    if (rect.top < buffer || rect.bottom > window.innerHeight - buffer) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function universalClick(el) {
    console.log(el);
    if (!el) return false;

    const event = new MouseEvent("click", {
      view: window,
      bubbles: true,
      cancelable: true,
    });

    // Dispatch de l'événement sur l'élément
    el.dispatchEvent(event);

    const lien = el.querySelector("a");

    if (lien) {
      lien.click(); // simule le clic sur le lien
      console.log("Lien cliqué :", lien.href);
    } else {
      console.log("Aucun lien trouvé dans cet élément.");
    }

    const button = el.querySelector("button");
    if (button) {
      button.click(); // simule le clic sur le lien
      
    } else {
      console.log("Aucun lien trouvé dans cet élément.");
    }


    const input = el.querySelector("input");
    if (input) {
      input.click(); // simule le clic sur le lien
     
    } else {
      console.log("Aucun lien trouvé dans cet élément.");
    }


    return true;
  }

  highlightElement(currentElement);
  scrollIfNeeded(currentElement);

  document.addEventListener("keydown", (e) => {
    if (!(e.ctrlKey && e.altKey)) return;

    switch (e.key) {
      case "j":
        const child = selectChild(currentElement);
        if (child) {
          currentElement = child;
          highlightElement(currentElement);
          currentElement.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
        break;
      case "k":
        if (currentElement.parentElement && currentElement !== document.body) {
          currentElement = currentElement.parentElement;
          level = Math.max(0, level - 1);
          highlightElement(currentElement);
          currentElement.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
        break;
      case "l":
        const next = autoSelectSibling(currentElement, "next");
        if (next) {
          currentElement = next;
          highlightElement(currentElement);
          currentElement.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
        break;
      case "h":
        const prev = autoSelectSibling(currentElement, "prev");
        if (prev) {
          currentElement = prev;
          highlightElement(currentElement);
          currentElement.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
        break;
      case ";":
        const tag = currentElement.tagName.toLowerCase();

        if (tag === "input" || tag === "textarea") {
          currentElement.focus();
        } else {
          console.log("click");
          universalClick(currentElement);
        }
        break;
      case "'": // Ctrl + Alt + R → remonter au niveau 0
        currentElement = document.body;
        level = 0;
        highlightElement(currentElement);
        currentElement.scrollIntoView({ behavior: "smooth", block: "center" });
        break;
    }
  });
})();
