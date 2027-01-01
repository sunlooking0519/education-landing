const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.getElementById("navigation");
const mobile = matchMedia("(max-width: 780px)");
let active = null;
let pinned = false;

function showGroup(group, pin = false) {
  if (active) {
    active.querySelector("button").setAttribute("aria-expanded", "false");
    active.querySelector("ul").hidden = true;
  }
  active = group;
  pinned = pin;
  if (active) {
    active.querySelector("button").setAttribute("aria-expanded", "true");
    active.querySelector("ul").hidden = false;
  }
}

function setMenu(open) {
  showGroup(null);
  menuToggle.setAttribute("aria-expanded", String(open));
  navigation.classList.toggle("is-open", open);
}

for (const group of navigation.querySelectorAll(".nav-group")) {
  const toggle = group.querySelector("button");
  toggle.addEventListener("click", () => {
    if (active === group && pinned) showGroup(null);
    else showGroup(group, true);
  });
  group.addEventListener("pointerenter", event => {
    if (!mobile.matches && event.pointerType === "mouse" && !pinned) showGroup(group);
  });
  group.addEventListener("pointerleave", () => {
    if (active === group && !pinned && !group.contains(document.activeElement)) showGroup(null);
  });
  group.addEventListener("focusout", event => {
    if (active === group && !group.contains(event.relatedTarget) &&
        !(mobile.matches && navigation.contains(event.relatedTarget))) showGroup(null);
  });
}

menuToggle.addEventListener("click", () => setMenu(!navigation.classList.contains("is-open")));
mobile.addEventListener("change", () => setMenu(false));
document.addEventListener("click", event => {
  if (!menuToggle.contains(event.target) &&
      (!navigation.contains(event.target) || event.target.closest("a"))) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  if (active) {
    const toggle = active.querySelector("button");
    showGroup(null);
    toggle.focus();
  } else if (navigation.classList.contains("is-open")) {
    setMenu(false);
    menuToggle.focus();
  }
});
