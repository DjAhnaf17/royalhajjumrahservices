"use client";

import React, { useEffect, useState } from "react";
import { Clock, Compass, Moon, Sun } from "lucide-react";
import { RoyalGlassCard } from "@/components/animations/royal-effects";
import { cn } from "@/lib/utils";

type SanctuaryCity = "makkah" | "madinah";

const PRAYER_WINDOWS: Record<
  SanctuaryCity,
  {
    cityLabel: string;
    arabic: string;
    qiblaNote: string;
    schedule: { name: string; arabic: string; time: string }[];
  }
> = {
  makkah: {
    cityLabel: "Makkah Mukarramah",
    arabic: "مَكَّةُ الْمُكَرَّمَة",
    qiblaNote: "Masjid al-Haram · AST (UTC+3)",
    schedule: [
      { name: "Fajr", arabic: "الفجر", time: "05:18 AM" },
      { name: "Dhuhr", arabic: "الظهر", time: "12:22 PM" },
      { name: "Asr", arabic: "العصر", time: "03:38 PM" },
      { name: "Maghrib", arabic: "المغرب", time: "05:49 PM" },
      { name: "Isha", arabic: "العشاء", time: "07:19 PM" },
    ],
  },
  madinah: {
    cityLabel: "Madinah Munawwarah",
    arabic: "الْمَدِينَةُ الْمُنَوَّرَة",
    qiblaNote: "Al-Masjid an-Nabawi · AST (UTC+3)",
    schedule: [
      { name: "Fajr", arabic: "الفجر", time: "05:24 AM" },
      { name: "Dhuhr", arabic: "الظهر", time: "12:24 PM" },
      { name: "Asr", arabic: "العصر", time: "03:35 PM" },
      { name: "Maghrib", arabic: "المغرب", time: "05:44 PM" },
      { name: "Isha", arabic: "العشاء", time: "07:14 PM" },
    ],
  },
};

export function PrayerTimesWidget() {
  const [city, setCity] = useState<SanctuaryCity>("makkah");
  const [makkahTime, setMakkahTime] = useState<string>("--:--");
  const [hijriDate, setHijriDate] = useState<string>("");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      try {
        setMakkahTime(
          new Intl.DateTimeFormat("en-US", {
            timeZone: "Asia/Riyadh",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          }).format(now)
        );
        setHijriDate(
          new Intl.DateTimeFormat("en-US-u-ca-islamic-umalqura", {
            timeZone: "Asia/Riyadh",
            day: "numeric",
            month: "long",
            year: "numeric",
          }).format(now)
        );
      } catch {
        setMakkahTime(now.toLocaleTimeString());
      }
    };

    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const current = PRAYER_WINDOWS[city];

  return (
    <section
      aria-label="Haramain Live Time and Prayer Guide"
      className="relative z-20 bg-ivory pt-8 pb-2"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RoyalGlassCard className="p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          {/* Left: Hijri Date + Live Haramain Clock + City Toggle */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest text-gold shadow-sm">
                <Moon className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold-dark">
                  <span>{hijriDate || "Umm al-Qura Calendar"}</span>
                </div>
                <div className="mt-0.5 flex items-center gap-2 font-serif text-lg font-bold text-forest">
                  <Clock className="h-4 w-4 text-emerald-deep" />
                  <span className="font-mono">{makkahTime}</span>
                  <span className="text-xs font-sans font-normal text-muted-foreground">
                    Saudi Arabia
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center rounded-full border border-gold/35 bg-ivory p-1">
              {(["makkah", "madinah"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCity(key)}
                  className={cn(
                    "rounded-full px-3.5 py-1 text-xs font-semibold capitalize transition-all cursor-pointer",
                    city === key
                      ? "bg-emerald-deep text-ivory shadow-xs"
                      : "text-forest hover:text-emerald-deep"
                  )}
                >
                  {key === "makkah" ? "Makkah" : "Madinah"}
                </button>
              ))}
            </div>
          </div>

          {/* Right: 5 Daily Prayer Reference Pills */}
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
            {current.schedule.map((slot) => (
              <div
                key={slot.name}
                className="flex items-center gap-2 rounded-xl border border-border/80 bg-white/80 px-3 py-2 text-xs shadow-2xs"
              >
                <Sun className="h-3.5 w-3.5 text-gold-dark shrink-0" />
                <div>
                  <div className="font-semibold text-forest flex items-center gap-1.5">
                    <span>{slot.name}</span>
                    <span lang="ar" className="font-arabic text-xs text-gold-dark">
                      {slot.arabic}
                    </span>
                  </div>
                  <div className="font-mono text-[11px] text-muted-foreground">
                    {slot.time}
                  </div>
                </div>
              </div>
            ))}
            <div className="hidden xl:flex items-center gap-1.5 pl-2 text-[11px] text-muted-foreground">
              <Compass className="h-3.5 w-3.5 text-emerald-deep" />
              <span>Daily times</span>
            </div>
          </div>
        </div>
      </RoyalGlassCard>
      </div>
    </section>
  );
}
