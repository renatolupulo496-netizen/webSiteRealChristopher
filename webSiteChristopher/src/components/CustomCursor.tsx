import React, { useEffect, useState } from 'react';

export const CustomCursor: React.FC = () => {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [visible, setVisible] = useState(false);
  const [isPointerDevice, setIsPointerDevice] = useState(false);

  useEffect(() => {
    // Only enable if pointer: fine (desktop mice)
    if (window.matchMedia('(pointer: fine)').matches) {
      setIsPointerDevice(true);
    } else {
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      if (!visible) setVisible(true);
    };

    const handleMouseLeave = () => setVisible(false);
    const handleMouseEnter = () => setVisible(true);

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [visible]);

  if (!isPointerDevice || !visible) return null;

  return (
    <div
      className="fixed pointer-events-none z-[9999] transition-transform duration-75 ease-out"
      style={{
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        transform: 'translate(-50%, -50%)',
        width: '32px',
        height: '32px',
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_8px_#06b6d4]">
        <circle cx="50" cy="50" r="44" fill="none" stroke="#06b6d4" strokeWidth="6" opacity="0.85" />
        <path d="M50 24 V76 M24 50 H76" stroke="#10b981" strokeWidth="7" strokeLinecap="round" />
        <path d="M36 52 L46 64 L66 38" fill="none" stroke="#38bdf8" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};
