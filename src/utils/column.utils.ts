export const getDropIndex = (container: HTMLElement, clientY: number): number => {
  if (!container) return 0;

  const items = Array.from(container.querySelectorAll<HTMLElement>('[data-task-id]'));
  if (!items.length) return 0;

  const rect = container.getBoundingClientRect();
  const scroll = container.scrollTop;
  const y = clientY - rect.top + scroll;

  let index = items.length;
  const bounds = items.map((el) => el.getBoundingClientRect());

  for (let i = 0; i < bounds.length; i++) {
    const mid = bounds[i].top - rect.top + bounds[i].height / 2 + scroll;
    if (y < mid) {
      index = i;
      break;
    }
  }

  return Math.max(0, Math.min(index, items.length));
};
