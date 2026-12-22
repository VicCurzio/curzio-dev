/**
 * El motor de movimiento del sitio. No sabe de ninguna seccion: mira
 * atributos, y cualquier marcado que los lleve se anima.
 *
 *   data-reveal   entra cuando aparece en pantalla (la clase `in` la pone esto)
 *   data-count    un numero que cuenta desde cero al aparecer
 *   data-tilt     se inclina siguiendo al puntero
 *
 * Todo pregunta antes por `motionOn()`: en pausa, o con "menos movimiento"
 * pedido al sistema, nada de esto se mueve y el contenido esta igual.
 */
const root = document.documentElement;

export const motionOn = (): boolean => root.dataset.motion !== "off";

/** Avisa cada vez que la persona pausa o reanuda las animaciones. */
export const onMotionChange = (listener: () => void): void => {
  new MutationObserver(listener).observe(root, { attributeFilter: ["data-motion"] });
};

const count = (element: HTMLElement): void => {
  const full = element.textContent ?? "";
  const match = /^(\D*)(\d+)(\D*)$/.exec(full.trim());
  if (!match || !motionOn()) return;
  const [, before = "", digits = "0", after = ""] = match;
  const target = Number(digits);
  const start = performance.now();
  const duration = 1100;
  const step = (now: number) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - (1 - progress) ** 3;
    element.textContent = `${before}${Math.round(target * eased)}${after}`;
    if (progress < 1 && motionOn()) requestAnimationFrame(step);
    else element.textContent = full;
  };
  requestAnimationFrame(step);
};

const tilt = (element: HTMLElement): void => {
  element.addEventListener("pointermove", (event) => {
    if (!motionOn() || event.pointerType !== "mouse") return;
    const box = element.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    element.style.setProperty("--tilt-x", `${(-y * 8).toFixed(2)}deg`);
    element.style.setProperty("--tilt-y", `${(x * 10).toFixed(2)}deg`);
  });
  element.addEventListener("pointerleave", () => {
    element.style.removeProperty("--tilt-x");
    element.style.removeProperty("--tilt-y");
  });
};

export const initMotion = (): void => {
  const seen = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target as HTMLElement;
        element.classList.add("in");
        if (element.hasAttribute("data-count")) count(element);
        seen.unobserve(element);
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
  );
  for (const element of document.querySelectorAll<HTMLElement>("[data-reveal], [data-count]")) {
    seen.observe(element);
  }
  for (const element of document.querySelectorAll<HTMLElement>("[data-tilt]")) tilt(element);
};
