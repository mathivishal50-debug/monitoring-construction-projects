import React, { useState, useRef } from "react";

export default function BeforeAfterSlider({ beforeSrc, afterSrc }) {
  const [pos, setPos] = useState(50);
  const containerRef = useRef(null);

  const handleMove = (clientX) => {
    const rect = containerRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.min(100, Math.max(0, pct)));
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-video rounded-lg overflow-hidden border border-blueprint-line/40 select-none cursor-ew-resize"
      onMouseMove={(e) => e.buttons === 1 && handleMove(e.clientX)}
      onClick={(e) => handleMove(e.clientX)}
    >
      <img src={afterSrc} alt="After" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 overflow-hidden" style={{ width: `${pos}%` }}>
        <img src={beforeSrc} alt="Before" className="w-full h-full object-cover" style={{ width: containerRef.current?.offsetWidth || "100%" }} />
      </div>
      <div
        className="absolute top-0 bottom-0 w-0.5 bg-safety-500"
        style={{ left: `${pos}%` }}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-safety-500 border-2 border-blueprint-950" />
      </div>
      <span className="absolute top-2 left-2 text-[10px] font-mono bg-blueprint-950/70 px-2 py-1 rounded text-concrete-100">BEFORE</span>
      <span className="absolute top-2 right-2 text-[10px] font-mono bg-blueprint-950/70 px-2 py-1 rounded text-concrete-100">AFTER</span>
    </div>
  );
}
