"use client";

import { motion, useReducedMotion } from "framer-motion";

interface BlurTextProps {
  text: string;
  accentText?: string;
  className?: string;
  accentClassName?: string;
  delay?: number;
}

/**
 * React Bits-inspired optical blur-to-sharp word entrance.
 * Renders the full text immediately when prefers-reduced-motion is active.
 */
export default function BlurText({
  text,
  accentText,
  className = "",
  accentClassName = "",
  delay = 0.06,
}: BlurTextProps) {
  const shouldReduceMotion = useReducedMotion();
  const words = text.split(" ");
  const accentWords = accentText ? accentText.split(" ") : [];

  if (shouldReduceMotion) {
    return (
      <span className={className}>
        {text}
        {accentText && (
          <>
            {" "}
            <em className={accentClassName}>{accentText}</em>
          </>
        )}
      </span>
    );
  }

  return (
    <span className={className}>
      {words.map((word, idx) => (
        <motion.span
          key={`w-${idx}`}
          initial={{ filter: "blur(6px)", opacity: 0.001, y: 12 }}
          animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
          transition={{
            duration: 0.55,
            delay: delay + idx * 0.055,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block mr-[0.26em] will-change-[filter,transform,opacity]"
        >
          {word}
        </motion.span>
      ))}
      {accentWords.length > 0 && (
        <em className={accentClassName}>
          {accentWords.map((word, idx) => (
            <motion.span
              key={`a-${idx}`}
              initial={{ filter: "blur(6px)", opacity: 0.001, y: 12 }}
              animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: delay + (words.length + idx) * 0.055,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="inline-block mr-[0.26em] last:mr-0 will-change-[filter,transform,opacity]"
            >
              {word}
            </motion.span>
          ))}
        </em>
      )}
    </span>
  );
}
