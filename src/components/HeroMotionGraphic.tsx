import { motion } from 'motion/react';

export function HeroMotionGraphic() {
  return (
    <div
      className="relative w-full h-[220px] sm:h-[250px] flex items-center justify-center overflow-hidden rounded-xl border border-slate-200/70 dark:border-slate-700/50 bg-gradient-to-br from-slate-100/90 via-purple-50/60 to-slate-200/70 dark:from-[#0B1224]/90 dark:via-[#161232]/85 dark:to-[#090E1A]/90"
      aria-hidden="true"
    >
      {/* Animated orbital SVG rings */}
      <svg
        viewBox="0 0 360 220"
        className="w-full h-full max-w-[360px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="heroOrbGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.65" />
          </linearGradient>
        </defs>

        {/* Outer dashed orbit */}
        <motion.g
          animate={{ rotate: 360 }}
          transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '180px 110px' }}
        >
          <circle
            cx="180"
            cy="110"
            r="84"
            stroke="url(#heroOrbGrad)"
            strokeOpacity="0.45"
            strokeWidth="1.25"
            strokeDasharray="6 8"
          />
          <circle cx="264" cy="110" r="4" fill="#8B5CF6" />
          <circle cx="96" cy="110" r="3.5" fill="#38BDF8" />
        </motion.g>

        {/* Inner counter-rotating orbit */}
        <motion.g
          animate={{ rotate: -360 }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '180px 110px' }}
        >
          <circle
            cx="180"
            cy="110"
            r="60"
            stroke="#7C3AED"
            strokeOpacity="0.35"
            strokeWidth="1"
            strokeDasharray="3 6"
          />
          <circle cx="180" cy="50" r="3.5" fill="#A78BFA" />
        </motion.g>

        {/* Center stylized glass document vector */}
        <motion.g
          animate={{ y: [-3, 3, -3] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <rect
            x="132"
            y="56"
            width="96"
            height="108"
            rx="10"
            className="fill-white/90 dark:fill-slate-900/90 stroke-slate-300 dark:stroke-slate-600"
            strokeWidth="1.2"
          />
          <rect x="146" y="72" width="38" height="7" rx="3.5" fill="#7C3AED" />
          <rect
            x="146"
            y="87"
            width="68"
            height="4"
            rx="2"
            className="fill-slate-300 dark:fill-slate-700"
          />
          <rect
            x="146"
            y="97"
            width="54"
            height="4"
            rx="2"
            className="fill-slate-300 dark:fill-slate-700"
          />

          {/* Skill match progress bars */}
          <rect
            x="146"
            y="114"
            width="68"
            height="6"
            rx="3"
            className="fill-slate-200 dark:fill-slate-800"
          />
          <motion.rect
            x="146"
            y="114"
            width="54"
            height="6"
            rx="3"
            fill="#22C55E"
            animate={{ opacity: [0.75, 1, 0.75] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          />

          <rect
            x="146"
            y="128"
            width="68"
            height="6"
            rx="3"
            className="fill-slate-200 dark:fill-slate-800"
          />
          <motion.rect
            x="146"
            y="128"
            width="42"
            height="6"
            rx="3"
            fill="#8B5CF6"
            animate={{ opacity: [0.75, 1, 0.75] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
          />

          <rect
            x="146"
            y="142"
            width="68"
            height="6"
            rx="3"
            className="fill-slate-200 dark:fill-slate-800"
          />
          <motion.rect
            x="146"
            y="142"
            width="60"
            height="6"
            rx="3"
            fill="#38BDF8"
            animate={{ opacity: [0.75, 1, 0.75] }}
            transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.g>
      </svg>
    </div>
  );
}
