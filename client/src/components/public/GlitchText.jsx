import React, { useState, useEffect, useCallback, useRef } from 'react';

const CIPHER_CHARS = '01#$*%&!<>_/[{]}-+=~X?@ABCDEF';

export default function GlitchText({
  text = 'Defend with precision.',
  className = '',
  intervalMs = 7000,
  enableAutoTrigger = true
}) {
  const [displayText, setDisplayText] = useState(text);
  const [isGlitching, setIsGlitching] = useState(false);
  const animationFrameRef = useRef(null);
  const isMountedRef = useRef(true);

  // Cipher Decrypt Scramble Animation
  const triggerScramble = useCallback(() => {
    let iteration = 0;
    const totalIterations = text.length * 3;
    setIsGlitching(true);

    if (animationFrameRef.current) {
      clearInterval(animationFrameRef.current);
    }

    animationFrameRef.current = setInterval(() => {
      if (!isMountedRef.current) return;

      setDisplayText(
        text
          .split('')
          .map((char, index) => {
            if (char === ' ') return ' ';
            if (index < iteration / 3) {
              return text[index];
            }
            return CIPHER_CHARS[Math.floor(Math.random() * CIPHER_CHARS.length)];
          })
          .join('')
      );

      iteration += 1;

      if (iteration > totalIterations) {
        clearInterval(animationFrameRef.current);
        if (isMountedRef.current) {
          setDisplayText(text);
          setIsGlitching(false);
        }
      }
    }, 28);
  }, [text]);

  // Initial trigger on mount
  useEffect(() => {
    isMountedRef.current = true;
    const initialTimer = setTimeout(() => {
      triggerScramble();
    }, 400);

    return () => {
      isMountedRef.current = false;
      clearTimeout(initialTimer);
      if (animationFrameRef.current) {
        clearInterval(animationFrameRef.current);
      }
    };
  }, [triggerScramble]);

  // Periodic subtle re-trigger
  useEffect(() => {
    if (!enableAutoTrigger) return;
    const interval = setInterval(() => {
      triggerScramble();
    }, intervalMs);

    return () => clearInterval(interval);
  }, [triggerScramble, intervalMs, enableAutoTrigger]);

  return (
    <span
      className={`cyber-glitch-text ${isGlitching ? 'is-glitching' : ''} ${className}`}
      data-text={text}
      onMouseEnter={triggerScramble}
      title="Click or hover to decrypt"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          triggerScramble();
        }
      }}
    >
      <span className="cyber-glitch-base">{displayText}</span>
      <span className="cyber-glitch-layer cyber-glitch-cyan" aria-hidden="true">
        {displayText}
      </span>
      <span className="cyber-glitch-layer cyber-glitch-green" aria-hidden="true">
        {displayText}
      </span>
    </span>
  );
}

