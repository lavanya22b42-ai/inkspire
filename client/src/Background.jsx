import { useEffect, useRef } from "react";

export default function Background() {
  const glow = useRef(null);
  useEffect(() => {
    const move = (e) => {
      if (glow.current) glow.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return (
    <div className="bg" aria-hidden="true">
      <i className="blob b1" /><i className="blob b2" /><i className="blob b3" />
      <svg viewBox="0 0 1200 800" preserveAspectRatio="none">
        <path pathLength="1" d="M-20 620 C 200 480, 330 760, 560 640 S 900 480, 1220 600" />
        <path pathLength="1" d="M-20 170 C 240 300, 420 20, 700 130 S 1040 270, 1220 100" />
      </svg>
      {["✒️", "✨", "📝", "💡", "✍️", "📖", "✨", "✒️"].map((icon, i) => (
        <span key={i} style={{ left: `${5 + i * 12.5}%`, animationDelay: `${i * -2.6}s` }}>{icon}</span>
      ))}
      <div ref={glow} className="glow" />
    </div>
  );
}
