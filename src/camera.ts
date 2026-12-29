const MIN_SCALE = 0.06;
const MAX_SCALE = 2.5;

/** Pan and zoom for the tree. Screen = world * scale + offset. */
export function createCamera(svg: SVGSVGElement, world: SVGGElement, onChange: () => void) {
  let scale = 1;
  let x = 0;
  let y = 0;
  let dragged = false;
  const pointers = new Map<number, { x: number; y: number }>();

  const apply = () => {
    world.setAttribute("transform", `translate(${x} ${y}) scale(${scale})`);
    svg.style.setProperty("--scale", String(scale));
    onChange();
  };

  const zoomAt = (factor: number, sx: number, sy: number) => {
    const next = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale * factor));
    x = sx - ((sx - x) * next) / scale;
    y = sy - ((sy - y) * next) / scale;
    scale = next;
    apply();
  };

  const local = (event: MouseEvent) => {
    const box = svg.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  svg.addEventListener("wheel", (event) => {
    event.preventDefault();
    const at = local(event);
    const pixels = event.deltaMode === 1 ? event.deltaY * 33 : event.deltaY;
    zoomAt(Math.exp(-pixels * 0.0015), at.x, at.y);
  }, { passive: false });

  svg.addEventListener("pointerdown", (event) => {
    if (pointers.size === 0) dragged = false;
    pointers.set(event.pointerId, local(event));
  });

  svg.addEventListener("pointermove", (event) => {
    const last = pointers.get(event.pointerId);
    if (!last) return;
    const now = local(event);
    // Ignore tiny movements so a slightly shaky click still counts as a click.
    if (!dragged && Math.hypot(now.x - last.x, now.y - last.y) < 4) return;
    if (!dragged) {
      dragged = true;
      for (const id of pointers.keys()) svg.setPointerCapture(id);
    }
    const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
    pointers.set(event.pointerId, now);
    if (other) {
      const before = Math.hypot(last.x - other.x, last.y - other.y);
      const after = Math.hypot(now.x - other.x, now.y - other.y);
      x += (now.x - last.x) / 2;
      y += (now.y - last.y) / 2;
      zoomAt(after / Math.max(before, 1), (now.x + other.x) / 2, (now.y + other.y) / 2);
    } else {
      x += now.x - last.x;
      y += now.y - last.y;
      apply();
    }
  });

  const release = (event: PointerEvent) => pointers.delete(event.pointerId);
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);

  return {
    /** True when the last press moved the tree, so its click should be ignored. */
    wasDragged: () => dragged,
    toWorld: (event: MouseEvent) => {
      const at = local(event);
      return { x: (at.x - x) / scale, y: (at.y - y) / scale, scale };
    },
    toScreen: (wx: number, wy: number) => ({ x: wx * scale + x, y: wy * scale + y, scale }),
    zoomBy: (factor: number) => zoomAt(factor, svg.clientWidth / 2, svg.clientHeight / 2),
    /** Shows a whole circle of the world, with a margin in pixels. `across` is for a shape wider than the circle. */
    frame(wx: number, wy: number, radius: number, margin = 0, across = radius) {
      scale = Math.max(MIN_SCALE, Math.min((svg.clientWidth - 2 * margin) / (2 * across), (svg.clientHeight - 2 * margin) / (2 * radius)));
      x = svg.clientWidth / 2 - wx * scale;
      y = svg.clientHeight / 2 - wy * scale;
      apply();
    },
    /** Moves a whole circle of the world into view without zooming, and no further than needed. `left` and `top` pixels of the view are covered. */
    reveal(wx: number, wy: number, radius: number, { left, top }: { left: number; top: number }) {
      // A circle larger than the view is centered instead.
      const start = (at: number, view: number) => {
        const room = view - 2 * radius * scale;
        return room < 0 ? room / 2 : Math.max(0, Math.min(room, at));
      };
      x = left + start((wx - radius) * scale + x - left, svg.clientWidth - left) - (wx - radius) * scale;
      y = top + start((wy - radius) * scale + y - top, svg.clientHeight - top) - (wy - radius) * scale;
      apply();
    },
    /** Moves a point, without zooming, to `across` pixels from the left and the given fraction of the way down the view. */
    focus(wx: number, wy: number, across: number, down: number) {
      x = across - wx * scale;
      y = svg.clientHeight * down - wy * scale;
      apply();
    },
  };
}
