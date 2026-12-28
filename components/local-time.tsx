"use client";

import { useEffect, useState } from "react";

/** Hora de Stavanger. La pone el navegador: la página es estática y no puede saberla. */
export function LocalTime() {
  const [now, setNow] = useState("");
  useEffect(() => {
    const tick = () => setNow(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Oslo" }));
    tick();
    const timer = window.setInterval(tick, 10_000);
    return () => window.clearInterval(timer);
  }, []);
  return <time dateTime={now || undefined}>{now || "--:--"}</time>;
}
