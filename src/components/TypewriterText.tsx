import React, { useEffect, useState } from 'react';

interface TypewriterTextProps {
  text: string;
  speedMs?: number;
  className?: string;
  onComplete?: () => void;
}

export const TypewriterText: React.FC<TypewriterTextProps> = ({
  text,
  speedMs = 14,
  className = '',
  onComplete,
}) => {
  const [displayedCount, setDisplayedCount] = useState(0);

  useEffect(() => {
    setDisplayedCount(0);
  }, [text]);

  useEffect(() => {
    if (displayedCount >= text.length) {
      onComplete?.();
      return;
    }
    const timer = window.setTimeout(() => {
      setDisplayedCount((c) => Math.min(text.length, c + 2));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [displayedCount, text, speedMs, onComplete]);

  const isDone = displayedCount >= text.length;

  return (
    <span
      className={`${className} ${!isDone ? 'cursor-pointer' : ''}`}
      onClick={() => {
        if (!isDone) setDisplayedCount(text.length);
      }}
      title={!isDone ? 'Нажмите, чтобы показать текст сразу' : undefined}
    >
      {text.slice(0, displayedCount)}
      {!isDone && (
        <span className="inline-block w-[2px] h-[1em] ml-0.5 align-middle bg-[#c9a35b] animate-pulse" />
      )}
    </span>
  );
};
