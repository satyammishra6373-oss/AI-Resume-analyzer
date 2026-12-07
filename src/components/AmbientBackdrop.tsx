import { motion } from 'motion/react';

export function AmbientBackdrop() {
  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-grid-pattern"
      aria-hidden="true"
    >
      {/* Top-right royal purple aura */}
      <motion.div
        animate={{
          transform: [
            'translate3d(0px, 0px, 0) scale(1)',
            'translate3d(-32px, 24px, 0) scale(1.06)',
            'translate3d(0px, 0px, 0) scale(1)',
          ],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -top-40 -right-32 w-[540px] h-[540px] rounded-full opacity-35 dark:opacity-28 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(124,58,237,0.45) 0%, rgba(109,40,217,0.16) 45%, transparent 72%)',
        }}
      />

      {/* Bottom-left deep navy/indigo aura */}
      <motion.div
        animate={{
          transform: [
            'translate3d(0px, 0px, 0) scale(1)',
            'translate3d(36px, -28px, 0) scale(1.08)',
            'translate3d(0px, 0px, 0) scale(1)',
          ],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -bottom-48 left-1/4 w-[580px] h-[580px] rounded-full opacity-30 dark:opacity-25 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(56,189,248,0.28) 0%, rgba(30,58,138,0.22) 48%, transparent 72%)',
        }}
      />
    </div>
  );
}
