"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import type { Video } from "@/lib/content";

import { Icon } from "./icons";
import { useT } from "./idioma";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Vídeo con sonido y mandos propios. No descarga nada hasta que se pide. */
export function Film({ src, poster, title, width, height }: Video) {
  const { t } = useT();
  const box = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLVideoElement>(null);
  const [asked, setAsked] = useState(false);
  const [on, setOn] = useState(false);
  const [mute, setMute] = useState(false);
  const [at, setAt] = useState(0);
  const [long, setLong] = useState(0);
  const flip = () => {
    const el = ref.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };

  return (
    <figure>
      <div ref={box} className="pelicula" style={{ aspectRatio: `${width} / ${height}` }}>
        {asked ? (
          <>
            <video
              ref={ref}
              src={src}
              autoPlay
              playsInline
              aria-label={title}
              onClick={flip}
              onPlay={() => setOn(true)}
              onPause={() => setOn(false)}
              onLoadedMetadata={(e) => setLong(e.currentTarget.duration)}
              onTimeUpdate={(e) => setAt(e.currentTarget.currentTime)}
            />
            <div className="tablero" role="group" aria-label={t("Video controls")}>
              <button type="button" className="redondo" aria-label={t(on ? "Pause" : "Play")} onClick={flip} autoFocus>
                <Icon name={on ? "pause" : "play"} filled={!on} />
              </button>
              <input
                type="range"
                min={0}
                max={long || 1}
                step={0.1}
                value={at}
                aria-label={t("Position")}
                aria-valuetext={t("{0} of {1}", clock(at), clock(long))}
                style={{ "--v": `${(at / (long || 1)) * 100}%` } as React.CSSProperties}
                onChange={(e) => {
                  if (ref.current) ref.current.currentTime = Number(e.target.value);
                  setAt(Number(e.target.value));
                }}
              />
              <span className="reloj">{clock(long - at)}</span>
              <button
                type="button"
                className="redondo"
                aria-label={t(mute ? "Unmute" : "Mute")}
                onClick={() => {
                  if (ref.current) ref.current.muted = !mute;
                  setMute(!mute);
                }}
              >
                <Icon name={mute ? "mute" : "sound"} />
              </button>
              <button
                type="button"
                className="redondo"
                aria-label={t("Full screen")}
                onClick={() => {
                  if (document.fullscreenElement) document.exitFullscreen();
                  else if (box.current?.requestFullscreen) box.current.requestFullscreen().catch(() => {});
                  else (ref.current as unknown as { webkitEnterFullscreen?: () => void })?.webkitEnterFullscreen?.();
                }}
              >
                <Icon name="full" />
              </button>
            </div>
          </>
        ) : (
          <button type="button" className="estreno" onClick={() => setAsked(true)}>
            <Image src={poster} alt="" fill sizes="(max-width: 1280px) 100vw, 1280px" />
            <span className="boton principal">
              <Icon name="play" filled /> {title}
            </span>
          </button>
        )}
      </div>
    </figure>
  );
}
