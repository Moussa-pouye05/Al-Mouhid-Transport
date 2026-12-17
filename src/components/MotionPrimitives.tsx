import { useEffect, useState, type ReactNode } from 'react';
import { motion, useReducedMotion, type Variants } from 'motion/react';

export const PREMIUM_EASE = [0.22, 1, 0.36, 1] as const;

export const DEFAULT_VIEWPORT = {
  once: true,
  amount: 0.12 as const,
};

/**
 * Détecte un écran compact ou tactile afin d'alléger les déplacements
 * et d'éviter les effets de survol inutiles sur mobile.
 */
export function useIsCompactMotion(): boolean {
  const [isCompact, setIsCompact] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(max-width: 767px), (hover: none)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 767px), (hover: none)');
    const onChange = () => setIsCompact(mq.matches);
    onChange();
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  return isCompact;
}

interface SectionRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
}

/**
 * Apparition fluide d'un bloc ou d'un en-tête à l'entrée dans l'écran
 * (opacity + transform uniquement, exécutée une seule fois).
 */
export function SectionReveal({
  children,
  className,
  delay = 0,
  duration = 0.55,
  y = 18,
}: SectionRevealProps) {
  const prefersReduced = useReducedMotion();
  const isCompact = useIsCompactMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const offset = isCompact ? Math.min(y, 10) : y;
  const effectiveDuration = isCompact ? Math.min(duration, 0.45) : duration;

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: offset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={DEFAULT_VIEWPORT}
      transition={{
        duration: effectiveDuration,
        delay,
        ease: PREMIUM_EASE,
      }}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
}

/**
 * Conteneur orchestre pour faire apparaître des cartes ou colonnes
 * avec un léger décalage (staggerChildren).
 */
export function StaggerGroup({
  children,
  className,
  stagger = 0.12,
  delayChildren = 0.04,
}: StaggerGroupProps) {
  const prefersReduced = useReducedMotion();
  const isCompact = useIsCompactMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const variants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: isCompact ? Math.min(stagger, 0.08) : stagger,
        delayChildren,
      },
    },
  };

  return (
    <motion.div
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={DEFAULT_VIEWPORT}
    >
      {children}
    </motion.div>
  );
}

export function createStaggerItemVariants(y = 18, duration = 0.55): Variants {
  return {
    hidden: { opacity: 0, y },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration,
        ease: PREMIUM_EASE,
      },
    },
  };
}

export function createIconPopVariants(duration = 0.45): Variants {
  return {
    hidden: { opacity: 0, scale: 0.86 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration,
        ease: PREMIUM_EASE,
      },
    },
  };
}
