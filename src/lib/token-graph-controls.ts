// Tooltip and keyboard for the days of the token graph
// (src/components/TokenUsage.astro). The graph is one Tab stop.

/**
 * `box` is the positioned box that holds the `graph` of day buttons and the
 * `tip`. Each button has its tooltip text in `aria-label`.
 */
export function graphControls(
  box: HTMLElement,
  graph: HTMLElement,
  tip: HTMLElement,
  columns: number,
) {
  // Cells are in date order, row by row.
  const steps: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -columns,
    ArrowDown: columns,
    Home: -Infinity,
    End: Infinity,
  };

  const cells = [...graph.querySelectorAll<HTMLButtonElement>('button')];
  // The day that had focus last: the Tab stop. The last day until then.
  let picked: string | undefined;

  const focusedCell = () =>
    cells.find((cell) => cell === document.activeElement);

  const cellOf = (event: Event) =>
    (event.target as Element).closest<HTMLButtonElement>('button');

  const setStop = (stop: HTMLButtonElement | undefined) => {
    for (const cell of cells) cell.tabIndex = cell === stop ? 0 : -1;
  };

  function showTip(cell: HTMLElement) {
    tip.textContent = cell.getAttribute('aria-label');
    tip.hidden = false;

    // Centred above the cell, and never past the sides of the box.
    const left = cell.offsetLeft + (cell.offsetWidth - tip.offsetWidth) / 2;
    const max = box.clientWidth - tip.offsetWidth;
    tip.style.left = `${Math.max(0, Math.min(left, max))}px`;
    tip.style.top = `${cell.offsetTop - tip.offsetHeight - 6}px`;
  }

  /**
   * Changes the cells without losing the focused day or the Tab stop. A new
   * day moves every day one square, so focus follows its day.
   */
  function update(paint: () => void) {
    const focused = focusedCell();
    const focusedDate = focused?.dataset.date;
    paint();

    const stop =
      cells.find((cell) => cell.dataset.date === picked) ?? cells.at(-1);
    setStop(stop);

    if (focused && focused.dataset.date !== focusedDate) stop?.focus();

    const tipped = focusedCell();

    if (tipped && !tip.hidden) showTip(tipped);
  }

  graph.addEventListener('pointerover', (event) => {
    const cell = cellOf(event);

    if (cell) showTip(cell);
  });

  graph.addEventListener('pointerleave', (event) => {
    // A touch pointer leaves as soon as the finger lifts.
    if (event.pointerType !== 'mouse') return;

    const focused = graph.querySelector<HTMLElement>(':focus-visible');

    if (focused) showTip(focused);
    else tip.hidden = true;
  });

  graph.addEventListener('click', (event) => {
    const cell = cellOf(event);

    if (!cell) return;

    // Safari does not focus a button on a tap.
    cell.focus();
    showTip(cell);
  });

  graph.addEventListener('focusin', (event) => {
    const cell = cellOf(event)!;
    picked = cell.dataset.date;
    setStop(cell);
    showTip(cell);
  });

  graph.addEventListener('focusout', () => {
    tip.hidden = true;
  });

  graph.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') tip.hidden = true;

    const step = steps[event.key];

    if (step === undefined || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    event.preventDefault();

    const to = Number.isFinite(step)
      ? cells.indexOf(cellOf(event)!) + step
      : step < 0
        ? 0
        : cells.length - 1;

    cells[to]?.focus();
  });

  return { cells, update };
}
