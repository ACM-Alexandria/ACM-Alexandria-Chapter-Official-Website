import { useEffect, useRef, useState } from "react";

const EDGE = 56; // how near the top or bottom of the scrolling area starts scrolling it, in px
const SPEED = 9; // px per frame

const scrollParent = (node) => {
  let parent = node.parentElement;
  while (parent && !/auto|scroll/.test(getComputedStyle(parent).overflowY)) parent = parent.parentElement;
  return parent || document.scrollingElement;
};

// Ordering a list by dragging a handle in each row, with a mouse, finger or pen, or with the arrow keys on it.
// Put `listRef` on the element whose children are the rows. While dragging, `from` is the row being moved and `gap` the
// gap it would land in: 0 is above the first row, `count` is under the last. Both are null otherwise.
const useDragOrder = ({ count, onMove, disabled }) => {
  const listRef = useRef(null);
  const stopRef = useRef(null);
  const [drag, setDrag] = useState({ from: null, gap: null });
  useEffect(() => () => stopRef.current?.(), []);

  const start = (event, from) => {
    if (disabled || count < 2 || event.button !== 0 || stopRef.current) return;
    const handle = event.currentTarget;
    const { pointerId } = event;
    const scroller = scrollParent(listRef.current);
    let y = event.clientY;
    let gap = from;
    let frame;

    const track = () => {
      const { top, bottom } = scroller.getBoundingClientRect();
      if (y < top + EDGE) scroller.scrollTop -= SPEED;
      else if (y > bottom - EDGE) scroller.scrollTop += SPEED;
      gap = [...listRef.current.children].filter((row) => {
        const box = row.getBoundingClientRect();
        return box.top + box.height / 2 < y;
      }).length;
      // Either side of the row itself leaves it where it is
      const shown = gap === from || gap === from + 1 ? null : gap;
      setDrag((d) => (d.from === from && d.gap === shown ? d : { from, gap: shown }));
      frame = requestAnimationFrame(track);
    };
    const follow = (e) => { y = e.clientY; };
    const stop = () => {
      cancelAnimationFrame(frame);
      handle.removeEventListener("pointermove", follow);
      handle.removeEventListener("pointerup", drop);
      handle.removeEventListener("pointercancel", stop);
      if (handle.hasPointerCapture(pointerId)) handle.releasePointerCapture(pointerId);
      stopRef.current = null;
      setDrag({ from: null, gap: null });
    };
    const drop = () => {
      stop();
      const to = gap > from ? gap - 1 : gap;
      if (to !== from) onMove(from, to);
    };

    handle.setPointerCapture(pointerId);
    handle.addEventListener("pointermove", follow);
    handle.addEventListener("pointerup", drop);
    handle.addEventListener("pointercancel", stop);
    stopRef.current = stop;
    frame = requestAnimationFrame(track);
  };

  const handleKeys = (event, index) => {
    if (event.key === "Escape" && stopRef.current) {
      event.stopPropagation(); // cancels the drag, not the dialog
      stopRef.current();
      return;
    }
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!step || disabled) return;
    event.preventDefault();
    const to = index + step;
    if (!stopRef.current && to >= 0 && to < count) onMove(index, to);
  };

  const handleProps = (index) => ({
    onPointerDown: (event) => start(event, index),
    onKeyDown: (event) => handleKeys(event, index),
  });

  return { listRef, handleProps, ...drag };
};

export default useDragOrder;
