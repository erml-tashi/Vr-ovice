import React, { useRef, useState } from 'react';

interface TouchJoystickProps {
  onChange: (x: number, y: number) => void;
}

const MAX_RADIUS = 40;

export const TouchJoystick: React.FC<TouchJoystickProps> = ({ onChange }) => {
  const baseRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const updateFromEvent = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, MAX_RADIUS);
    const nx = dist > 0.001 ? dx / dist : 0;
    const ny = dist > 0.001 ? dy / dist : 0;
    const ox = nx * clamped;
    const oy = ny * clamped;
    setKnob({ x: ox, y: oy });
    onChange(ox / MAX_RADIUS, oy / MAX_RADIUS);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerIdRef.current = e.pointerId;
    setActive(true);
    updateFromEvent(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateFromEvent(e.clientX, e.clientY);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    pointerIdRef.current = null;
    setActive(false);
    setKnob({ x: 0, y: 0 });
    onChange(0, 0);
  };

  return (
    <div
      ref={baseRef}
      role="application"
      aria-label="Dotykový joystick pro pohyb"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      className="relative flex items-center justify-center rounded-full touch-none select-none pointer-events-auto"
      style={{
        width: 112,
        height: 112,
        backgroundColor: active ? 'rgba(18, 28, 48, 0.78)' : 'rgba(18, 28, 48, 0.56)',
        border: '1.5px solid rgba(233, 185, 86, 0.52)',
        boxShadow: '0 8px 24px rgba(6, 10, 20, 0.45)',
      }}
    >
      {/* Subtle cross ticks */}
      <svg
        viewBox="0 0 112 112"
        className="absolute inset-0 pointer-events-none opacity-40"
        aria-hidden="true"
      >
        <line x1="56" y1="14" x2="56" y2="24" stroke="#e9b956" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="56" y1="88" x2="56" y2="98" stroke="#e9b956" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="14" y1="56" x2="24" y2="56" stroke="#e9b956" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="88" y1="56" x2="98" y2="56" stroke="#e9b956" strokeWidth="1.5" strokeLinecap="round" />
      </svg>

      {/* Movable thumbstick */}
      <div
        className="rounded-full pointer-events-none"
        style={{
          width: 48,
          height: 48,
          transform: `translate3d(${knob.x}px, ${knob.y}px, 0)`,
          backgroundColor: active ? 'rgba(233, 185, 86, 0.92)' : 'rgba(247, 240, 226, 0.85)',
          border: '2px solid rgba(18, 28, 48, 0.8)',
          boxShadow: '0 4px 12px rgba(6, 10, 20, 0.45)',
          transition: active ? 'none' : 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />
    </div>
  );
};
