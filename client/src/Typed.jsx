import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

const words = ["inspires", "excites", "moves", "heals"];

export default function Typed() {
  const reduce = useReducedMotion();
  const [{ w, n, del }, set] = useState({ w: 0, n: 0, del: false });
  useEffect(() => {
    if (reduce) return;
    const full = words[w].length;
    const wait = !del && n === full ? 1400 : del ? 60 : 120;
    const t = setTimeout(() => {
      if (!del && n === full) set({ w, n, del: true });
      else if (del && n === 0) set({ w: (w + 1) % words.length, n: 0, del: false });
      else set({ w, n: n + (del ? -1 : 1), del });
    }, wait);
    return () => clearTimeout(t);
  }, [w, n, del, reduce]);
  return <span className="mark caret">{reduce ? words[0] : words[w].slice(0, n)}</span>;
}
