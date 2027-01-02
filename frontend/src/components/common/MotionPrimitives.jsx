import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';

export function PageTransition({ children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function FadeInSection({ children, delay = 0, direction = 'up', className = '' }) {
  const offsets = {
    up: { y: 24, x: 0 },
    down: { y: -24, x: 0 },
    left: { x: 24, y: 0 },
    right: { x: -24, y: 0 },
    none: { x: 0, y: 0 },
  };
  const offset = offsets[direction] || offsets.up;

  return (
    <motion.div
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Word-by-word kinetic headline reveal.
 * Uses parent-driven variants with viewport amount: "some" so headings NEVER stay stuck invisible.
 */
export function AnimatedWords({ text, className = '', delay = 0, trigger = 'inView' }) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const isMount = trigger === 'mount';

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.05,
        delayChildren: delay,
      },
    },
  };

  const wordVariants = {
    hidden: { opacity: 0, y: 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.45,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  return (
    <motion.span
      variants={containerVariants}
      initial="hidden"
      animate={isMount ? 'visible' : undefined}
      whileInView={!isMount ? 'visible' : undefined}
      viewport={!isMount ? { once: true, amount: 'some' } : undefined}
      className={`inline-flex flex-wrap gap-x-[0.26em] gap-y-1 ${className}`}
    >
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          variants={wordVariants}
          className="inline-block"
        >
          {word}
        </motion.span>
      ))}
    </motion.span>
  );
}

/**
 * Continuous kinetic phrase rotator for modern hero headlines and taglines.
 */
export function RotatingWords({ phrases = [], intervalMs = 3200, className = '' }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!phrases.length) return undefined;
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % phrases.length);
    }, intervalMs);
    return () => clearInterval(id);
  }, [phrases.length, intervalMs]);

  if (!phrases.length) return null;

  return (
    <span className={`relative inline-block overflow-hidden align-bottom ${className}`}>
      <AnimatePresence mode="wait">
        <motion.span
          key={phrases[index]}
          initial={{ y: 22, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -22, opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block"
        >
          {phrases[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * Seamless infinite horizontal marquee ribbon for modern editorial energy.
 */
export function KineticMarquee({ items = [], speed = 26, className = '' }) {
  if (!items.length) return null;
  const repeated = [...items, ...items];

  return (
    <div className={`relative overflow-hidden select-none ${className}`}>
      <motion.div
        className="flex w-max items-center gap-8"
        animate={{ x: ['0%', '-50%'] }}
        transition={{
          duration: speed,
          repeat: Infinity,
          ease: 'linear',
        }}
      >
        {repeated.map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex items-center gap-8 whitespace-nowrap">
            <span className="font-display text-xs font-bold uppercase tracking-[0.22em] text-forest-100 sm:text-sm">
              {label}
            </span>
            <span className="h-2 w-2 rounded-full bg-solar-400" />
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/**
 * Smooth cinematic image entrance + continuous gentle Ken Burns drift and hover zoom.
 */
export function MotionPicture({
  src,
  alt,
  className = '',
  imgClassName = '',
  continuous = true,
  delay = 0,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`group overflow-hidden ${className}`}
    >
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        animate={
          continuous
            ? {
                scale: [1, 1.08, 1],
                x: [0, -5, 0],
              }
            : undefined
        }
        transition={
          continuous
            ? {
                duration: 12,
                repeat: Infinity,
                repeatType: 'mirror',
                ease: 'easeInOut',
              }
            : undefined
        }
        className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${imgClassName}`}
      />
    </motion.div>
  );
}

/**
 * Scroll-linked vertical parallax image container for modern visual depth.
 */
export function ParallaxImage({ src, alt, className = '', offset = 24 }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={`group overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        style={{ y, scale: 1.12 }}
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-115"
      />
    </div>
  );
}

export function HoverLiftCard({ children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
