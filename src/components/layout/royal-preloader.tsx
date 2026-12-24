"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const FLOATING_MOTES = [
  { id: 1, x: "14%", y: "22%", size: 4, delay: 0.1, duration: 3.2 },
  { id: 2, x: "82%", y: "18%", size: 5, delay: 0.35, duration: 3.6 },
  { id: 3, x: "24%", y: "74%", size: 3, delay: 0.2, duration: 2.9 },
  { id: 4, x: "76%", y: "78%", size: 4, delay: 0.45, duration: 3.4 },
  { id: 5, x: "48%", y: "12%", size: 3, delay: 0.15, duration: 3.1 },
  { id: 6, x: "88%", y: "52%", size: 4, delay: 0.3, duration: 3.3 },
  { id: 7, x: "10%", y: "50%", size: 3, delay: 0.25, duration: 3.0 },
  { id: 8, x: "62%", y: "86%", size: 5, delay: 0.4, duration: 3.5 },
];

const PRELOADER_SESSION_KEY = "rhu_preloader_seen_v1";

export function RoyalPreloader() {
  const [visible, setVisible] = React.useState(true);
  const [exiting, setExiting] = React.useState(false);
  const shouldReduceMotion = useReducedMotion();

  React.useEffect(() => {
    try {
      if (sessionStorage.getItem(PRELOADER_SESSION_KEY) === "1") {
        const skipTimer = window.setTimeout(() => setVisible(false), 0);
        return () => window.clearTimeout(skipTimer);
      }
      sessionStorage.setItem(PRELOADER_SESSION_KEY, "1");
    } catch {
      // Ignore storage access errors in private browsing modes
    }

    const exitDelay = shouldReduceMotion ? 450 : 1950;
    const hideDelay = shouldReduceMotion ? 750 : 2800;

    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, exitDelay);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, hideDelay);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(hideTimer);
    };
  }, [shouldReduceMotion]);

  if (!visible) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="royal-preloader"
          initial={{ opacity: 1 }}
          animate={{ opacity: exiting ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#0D0B09] text-ivory select-none ${
            exiting ? "pointer-events-none" : "pointer-events-auto"
          }`}
          aria-live="polite"
          aria-label="Loading Royal Hajj and Umrah Store"
        >
          {/* Split Obsidian & Espresso Royal Curtains */}
          <motion.div
            initial={{ x: "0%" }}
            animate={{ x: exiting ? "-102%" : "0%" }}
            transition={{ duration: 0.78, ease: [0.76, 0, 0.24, 1] }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 border-r border-gold/25 bg-gradient-to-br from-[#1A120D] via-[#241A13] to-[#0D0B09]"
          />
          <motion.div
            initial={{ x: "0%" }}
            animate={{ x: exiting ? "102%" : "0%" }}
            transition={{ duration: 0.78, ease: [0.76, 0, 0.24, 1] }}
            className="pointer-events-none absolute inset-y-0 right-0 w-1/2 border-l border-gold/25 bg-gradient-to-bl from-[#1A120D] via-[#241A13] to-[#0D0B09]"
          />

          {/* Subtle Radial Ambient Gold Aura */}
          <motion.div
            initial={{ opacity: 0.2, scale: 0.85 }}
            animate={
              shouldReduceMotion
                ? { opacity: 0.45, scale: 1 }
                : {
                    opacity: exiting ? 0 : [0.25, 0.55, 0.35],
                    scale: exiting ? 1.35 : [0.92, 1.08, 1],
                  }
            }
            transition={{ duration: 2.2, ease: "easeInOut", repeat: exiting ? 0 : Infinity }}
            className="pointer-events-none absolute h-[380px] w-[380px] rounded-full bg-gold/15 blur-3xl sm:h-[520px] sm:w-[520px]"
          />

          {/* Mihrab Arch Watermark Silhouette */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: exiting ? 0 : 0.22, scale: exiting ? 1.06 : 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-4 rounded-t-[200px] border border-gold/25 sm:inset-10 sm:rounded-t-[320px]"
          />

          {/* Floating Golden Light Motes */}
          {!shouldReduceMotion &&
            FLOATING_MOTES.map((mote) => (
              <motion.span
                key={mote.id}
                style={{ left: mote.x, top: mote.y, width: mote.size, height: mote.size }}
                initial={{ opacity: 0, y: 12, scale: 0.6 }}
                animate={{
                  opacity: exiting ? 0 : [0, 0.75, 0.2, 0.8, 0],
                  y: [10, -18, -32],
                  scale: [0.6, 1.25, 0.8],
                }}
                transition={{
                  duration: mote.duration,
                  delay: mote.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="pointer-events-none absolute rounded-full bg-gold shadow-[0_0_12px_rgba(198,161,91,0.85)]"
              />
            ))}

          {/* Centerpiece Haramain (Mecca & Madinah) Emblem & Calligraphy */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{
              opacity: exiting ? 0 : 1,
              scale: exiting ? 0.95 : 1,
              y: exiting ? -12 : 0,
            }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center px-6 text-center"
          >
            {/* Al-Haramain: Makkah (Holy Kaaba) & Madinah (Green Dome) Crest */}
            <div className="relative flex h-36 w-[272px] items-center justify-center sm:h-44 sm:w-[340px]">
              {/* Breathing Sanctuary Halo */}
              <motion.div
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { scale: [0.95, 1.06, 0.95], opacity: [0.3, 0.6, 0.3] }
                }
                transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute inset-x-6 inset-y-3 rounded-full bg-gold/12 blur-xl"
              />

              <svg
                viewBox="0 0 320 154"
                className="relative h-full w-full drop-shadow-[0_10px_28px_rgba(0,0,0,0.45)]"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="preloader-gold-band" x1="50" y1="74" x2="122" y2="96" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#9E7C22" />
                    <stop offset="50%" stopColor="#F3E3B6" />
                    <stop offset="100%" stopColor="#D4AF37" />
                  </linearGradient>
                  <linearGradient id="preloader-green-dome" x1="196" y1="44" x2="248" y2="86" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#F3E3B6" />
                    <stop offset="50%" stopColor="#D4AF37" />
                    <stop offset="100%" stopColor="#8F6B1E" />
                  </linearGradient>
                  <linearGradient id="preloader-arch-glow" x1="160" y1="8" x2="160" y2="128" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#F3E3B6" stopOpacity="0.72" />
                    <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.18" />
                  </linearGradient>
                  <linearGradient id="preloader-horizon" x1="18" y1="126" x2="302" y2="126" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#D4AF37" stopOpacity="0" />
                    <stop offset="20%" stopColor="#F3E3B6" stopOpacity="0.88" />
                    <stop offset="50%" stopColor="#F5EFE6" stopOpacity="0.95" />
                    <stop offset="80%" stopColor="#F3E3B6" stopOpacity="0.88" />
                    <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Subtle Mihrab Frame Arch & Center Crescent */}
                <motion.path
                  d="M 20 126 V 68 C 20 22, 84 8, 160 8 C 236 8, 300 22, 300 68 V 126"
                  stroke="url(#preloader-arch-glow)"
                  strokeWidth="1.15"
                  initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0.3 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.path
                  d="M 162.4 16.5 a 6.5 6.5 0 1 0 4.8 10.8 a 5.4 5.4 0 1 1 -4.8 -10.8 Z"
                  fill="#F3E3B6"
                  initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 0.95, scale: 1 }}
                  transition={{ duration: 0.7, delay: 0.25 }}
                />

                {/* ================= LEFT: MAKKAH — HOLY KAABA & HARAM ARCHES ================= */}
                <motion.g
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.75, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                >
                  {/* Subtle Masjid al-Haram Twin Minarets & Colonnade Backdrop */}
                  <path
                    d="M36 124V72l3-9 3 9v52M130 124V72l3-9 3 9v52"
                    stroke="#D4AF37"
                    strokeWidth="1"
                    strokeOpacity="0.5"
                  />
                  <path
                    d="M39 58v5M133 58v5M37 74h4M131 74h4M37 88h4M131 88h4"
                    stroke="#F3E3B6"
                    strokeWidth="0.9"
                    strokeOpacity="0.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M42 124V111c0-5 5-5 5 0v13M125 124V111c0-5 5-5 5 0v13"
                    stroke="#D4AF37"
                    strokeWidth="0.9"
                    strokeOpacity="0.45"
                  />

                  {/* Mataf Courtyard Glow */}
                  <ellipse cx="86" cy="122" rx="34" ry="6.5" fill="#FAF8F1" fillOpacity="0.11" />

                  {/* Holy Kaaba 3D Structure */}
                  <path d="M86 54L117 67.5L86 81L55 67.5Z" fill="#232323" />
                  <path d="M55 67.5L86 81V120L55 106.5Z" fill="#0E0E0E" />
                  <path d="M86 81L117 67.5V106.5L86 120Z" fill="#1A1A1A" />

                  {/* Subtle Kaaba Structural Edges */}
                  <path
                    d="M55.5 67.8L86 81L116.5 67.8M86 81V119.5"
                    stroke="#333333"
                    strokeWidth="1"
                  />
                  <path
                    d="M86 54L117 67.5V106.5L86 120L55 106.5V67.5Z"
                    stroke="#D4AF37"
                    strokeWidth="1.2"
                    strokeOpacity="0.85"
                    strokeLinejoin="round"
                  />

                  {/* Golden Kiswah Belt (Hizam) */}
                  <path d="M55 76.5L86 90V98L55 84.5Z" fill="url(#preloader-gold-band)" />
                  <path d="M86 90L117 76.5V84.5L86 98Z" fill="url(#preloader-gold-band)" />
                  <path
                    d="M62 83.4L68 86M73 88.2L79 90.8M93 90.8L99 88.2M104 86L110 83.4"
                    stroke="#6B4D18"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                    strokeOpacity="0.7"
                  />

                  {/* Golden Bab al-Kaaba (Door) */}
                  <path d="M97 98.5L107 94.2V107L97 111.4Z" fill="#F3E3B6" />
                  <path
                    d="M99.3 100.3L104.7 97.9V105.6L99.3 108Z"
                    stroke="#6B4D18"
                    strokeWidth="0.85"
                    strokeOpacity="0.65"
                  />
                </motion.g>

                {/* Center Vertical Divider Flourish */}
                <motion.path
                  d="M160 44V116"
                  stroke="#D4AF37"
                  strokeWidth="0.9"
                  strokeDasharray="3 4"
                  strokeOpacity="0.45"
                  initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.35 }}
                />

                {/* ================= RIGHT: MADINAH — AL-MASJID AN-NABAWI & GREEN DOME ================= */}
                <motion.g
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.75, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                >
                  {/* Tall Madinah Minaret on Right */}
                  <path
                    d="M271 125V58l4-13 4 13v67"
                    fill="#1A120D"
                    stroke="#D4AF37"
                    strokeWidth="1.1"
                    strokeOpacity="0.88"
                  />
                  {/* Minaret Spire & Crescent */}
                  <path d="M275 38V45" stroke="#F3E3B6" strokeWidth="1.2" strokeLinecap="round" />
                  <path
                    d="M275.7 33.8a2.5 2.5 0 1 0 1.9 4.2 2 2 0 1 1-1.9-4.2Z"
                    fill="#F3E3B6"
                  />
                  {/* Minaret Balconies */}
                  <path
                    d="M269.5 62H280.5M269 80H281M269 98H281"
                    stroke="#F3E3B6"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />

                  {/* Secondary Left Mosque Dome */}
                  <path
                    d="M180 88c0-9.5 6.5-15 13.5-15S207 78.5 207 88Z"
                    fill="#241A13"
                    stroke="#D4AF37"
                    strokeWidth="1"
                    strokeOpacity="0.72"
                  />

                  {/* Iconic Dome of Madinah (Burnished Gold in Obsidian & Espresso Theme), centered at x=222 */}
                  {/* Finial & Crescent above Dome */}
                  <path d="M222 35V44.5" stroke="#F3E3B6" strokeWidth="1.4" strokeLinecap="round" />
                  <path
                    d="M223.2 28.5a3.6 3.6 0 1 0 2.7 6 2.9 2.9 0 1 1-2.7-6Z"
                    fill="#F3E3B6"
                  />

                  {/* Dome Drum & Cupola */}
                  <path
                    d="M195 83.5C195 57.5 207.5 45 222 44C236.5 45 249 57.5 249 83.5Z"
                    fill="url(#preloader-green-dome)"
                    stroke="#F3E3B6"
                    strokeWidth="1.35"
                  />
                  {/* Subtle Vertical Rib Highlight on Dome */}
                  <path
                    d="M222 44.5C216.5 56 214.5 69 214.5 83"
                    stroke="#FBF6EC"
                    strokeWidth="0.95"
                    strokeOpacity="0.45"
                  />
                  <rect
                    x="193"
                    y="83"
                    width="58"
                    height="5"
                    rx="1"
                    fill="#241A13"
                    stroke="#F3E3B6"
                    strokeWidth="1.1"
                  />

                  {/* Sacred Facade & Rawdah Arches (centered at x=222) */}
                  <rect
                    x="177"
                    y="88"
                    width="90"
                    height="37"
                    fill="#1A120D"
                    stroke="#D4AF37"
                    strokeWidth="1.15"
                    strokeOpacity="0.88"
                  />
                  {/* Decorative Parapet Cornice */}
                  <path
                    d="M177 93H267"
                    stroke="#F3E3B6"
                    strokeWidth="0.95"
                    strokeOpacity="0.65"
                  />
                  {/* Five Arched Bays / Rawdah Grilles */}
                  {[185, 200, 215, 230, 245].map((x) => (
                    <path
                      key={x}
                      d={`M${x} 125V106c0-5 3.5-8.5 7-8.5s7 3.5 7 8.5v19`}
                      fill="#0D0B09"
                      stroke="#D4AF37"
                      strokeWidth="1.05"
                      strokeOpacity="0.85"
                    />
                  ))}
                  {/* Central Sacred Chamber Arch Glow */}
                  <path
                    d="M217 125V106.5c0-4 2.3-6.8 5-6.8s5 2.8 5 6.8V125Z"
                    fill="#F3E3B6"
                    fillOpacity="0.22"
                  />
                </motion.g>

                {/* Unified Sanctuary Horizon Line */}
                <motion.rect
                  x="18"
                  y="125.3"
                  width="284"
                  height="1.4"
                  rx="0.7"
                  fill="url(#preloader-horizon)"
                  initial={shouldReduceMotion ? false : { scaleX: 0, opacity: 0 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={{ duration: 0.85, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                />

                {/* City Labels */}
                <text
                  x="86"
                  y="142"
                  textAnchor="middle"
                  fill="#F3E3B6"
                  fillOpacity="0.88"
                  fontSize="8.5"
                  fontWeight="600"
                  letterSpacing="2.4"
                >
                  MAKKAH
                </text>
                <text
                  x="222"
                  y="142"
                  textAnchor="middle"
                  fill="#F3E3B6"
                  fillOpacity="0.88"
                  fontSize="8.5"
                  fontWeight="600"
                  letterSpacing="2.4"
                >
                  MADINAH
                </text>
              </svg>
            </div>

            {/* Arabic Calligraphy Reveal */}
            <motion.p
              dir="rtl"
              lang="ar"
              initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="font-arabic mt-4 text-2xl font-normal tracking-wide text-gold sm:text-3xl"
            >
              لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ
            </motion.p>

            {/* Decorative Ornate Flourish Line */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.75, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="my-4 flex items-center gap-3"
            >
              <span className="h-px w-12 bg-gradient-to-r from-transparent to-gold/75 sm:w-16" />
              <motion.span
                animate={shouldReduceMotion ? undefined : { rotate: 180 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="h-2 w-2 rotate-45 border border-gold bg-gold/40"
              />
              <span className="h-px w-12 bg-gradient-to-l from-transparent to-gold/75 sm:w-16" />
            </motion.div>

            {/* Ornate Gold Brand Logo Reveal */}
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="mt-1"
            >
              <h1 className="sr-only">Royal Hajj &amp; Umrah Collections</h1>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/brand/royal-hajj-umrah-collections-transparent.png"
                alt="Royal Hajj & Umrah Collections"
                width={1300}
                height={522}
                className="mx-auto h-16 w-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.55)] sm:h-24"
              />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.55 }}
              className="mt-2 text-[11px] font-medium uppercase tracking-[0.28em] text-ivory/75 sm:text-xs"
            >
              Sacred Pilgrimage Essentials
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
