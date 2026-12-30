"use client";
import { useState } from "react";
import { stages } from "@/lib/content";

export function Process() {
  const [active, setActive] = useState(0);
  return <div className="process">
    <div className="process-track" aria-label="Operating model stages">
      {stages.map((stage, i) => <button key={stage.name} onClick={() => setActive(i)} aria-pressed={active === i} className={active === i ? "active" : ""}>
        <span className="track-dot"/><span className="process-number">0{i+1}</span><span className="process-name">{stage.name}</span>
      </button>)}
    </div>
    <p className="process-description" aria-live="polite">{stages[active].description}</p>
  </div>;
}
