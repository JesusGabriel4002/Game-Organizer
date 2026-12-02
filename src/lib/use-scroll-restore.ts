import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/** New pages open at the top; going back returns to where the list was. Attach to the scrolling element. */
export function useScrollRestore<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const positions = useRef(new Map<string, number>());
  const { key } = useLocation();
  const type = useNavigationType();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.scrollTop = type === "POP" ? (positions.current.get(key) ?? 0) : 0;
    const onScroll = () => positions.current.set(key, el.scrollTop);
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [key, type]);

  return ref;
}
