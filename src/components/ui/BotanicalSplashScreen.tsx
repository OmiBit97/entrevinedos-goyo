import React, { useEffect, useState } from 'react';
import { SITE_METADATA } from '../../data/siteMetadata';

const STORAGE_KEY = 'fev_splash_seen_v1';

interface BotanicalSplashScreenProps {
  /** Duración aproximada de la animación de carga en milisegundos */
  durationMs?: number;
}

/**
 * Splash screen editorial con estética de lámina botánica / bestiario antiguo de viñedos tipo boticario.
 * Se muestra brevemente la primera vez de la sesión y se desvanece suavemente.
 */
export const BotanicalSplashScreen: React.FC<BotanicalSplashScreenProps> = ({
  durationMs = 1750,
}) => {
  const [shouldRender, setShouldRender] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return !window.sessionStorage.getItem(STORAGE_KEY);
    } catch {
      return true;
    }
  });
  const [progress, setProgress] = useState<number>(8);
  const [fadingOut, setFadingOut] = useState<boolean>(false);

  useEffect(() => {
    if (!shouldRender) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const effectiveDuration = prefersReduced ? 450 : durationMs;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / effectiveDuration);
      // Curva suave desacelerada hasta 100%
      const eased = 1 - Math.pow(1 - t, 2.4);
      setProgress(Math.round(8 + eased * 92));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        try {
          window.sessionStorage.setItem(STORAGE_KEY, '1');
        } catch {
          // Ignorar si sessionStorage no está disponible
        }
        setFadingOut(true);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [durationMs, shouldRender]);

  useEffect(() => {
    if (!fadingOut) return;
    const timer = window.setTimeout(() => {
      setShouldRender(false);
    }, 520);
    return () => window.clearTimeout(timer);
  }, [fadingOut]);

  if (!shouldRender) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Cargando Finca Entreviñedos"
      className={`fixed inset-0 z-[80] flex items-center justify-center overflow-hidden bg-[#EDE4D3] text-[#1A1615] transition-opacity duration-500 ease-out ${
        fadingOut ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Fondo pergamino antiguo con viñeta cálida de boticario */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, #F7F1E5 0%, #ECE2CF 58%, #DDD0B8 100%)',
        }}
      />

      {/* Grano sutil de papel verjurado */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35 mix-blend-multiply"
        style={{
          backgroundImage:
            'radial-gradient(rgba(74, 53, 35, 0.14) 0.75px, transparent 0)',
          backgroundSize: '4px 4px',
        }}
      />

      {/* Marco tipográfico de lámina botánica antigua */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 sm:inset-6 border border-[#7A6248]/35"
      >
        <div className="absolute inset-1.5 border border-[#7A6248]/20" />
        {/* Anotaciones de herbario / boticario en las esquinas */}
        <span className="absolute top-3 left-4 font-technical text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-[#6B543D]/75">
          LÁM. I · VITIS VINIFERA
        </span>
        <span className="absolute top-3 right-4 hidden sm:inline font-technical text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-[#6B543D]/75">
          PEÑAFIEL · RIBERA DEL DUERO
        </span>
        <span className="absolute bottom-3 left-4 hidden sm:inline font-technical text-[9px] uppercase tracking-[0.2em] text-[#6B543D]/65">
          HERBARIO AMPELOGRÁFICO · BODEGAS MARCOS
        </span>
        <span className="absolute bottom-3 right-4 hidden sm:inline font-technical text-[9px] uppercase tracking-[0.2em] text-[#6B543D]/65">
          SOLUM CALCAREUM · 754 M
        </span>
      </div>

      {/* Grabado SVG de fondo: Bestiario / Herbario Antiguo de Viñedos */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 800"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.26] sm:opacity-[0.30]"
        preserveAspectRatio="xMidYMid slice"
      >
        <g
          fill="none"
          stroke="#5A4531"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Círculo central de tratado astronómico / ampelográfico */}
          <circle cx="600" cy="400" r="285" strokeWidth="0.9" strokeDasharray="4 6" opacity="0.55" />
          <circle cx="600" cy="400" r="262" strokeWidth="0.6" opacity="0.4" />
          <line x1="250" y1="400" x2="950" y2="400" strokeWidth="0.5" opacity="0.3" />
          <line x1="600" y1="80" x2="600" y2="720" strokeWidth="0.5" opacity="0.3" />

          {/* Cepa izquierda: sarmiento retorcido, hojas de vid y racimo */}
          <path
            d="M110,690 C165,610 190,515 245,425 C285,360 355,315 415,245 C445,210 465,165 495,125"
            strokeWidth="2.4"
          />
          <path
            d="M126,695 C175,620 205,525 256,435 C295,368 362,324 420,256"
            strokeWidth="1.1"
            opacity="0.7"
          />
          {/* Zarcillos en espiral */}
          <path
            d="M275,382 C255,340 220,340 225,365 C230,388 260,375 250,352"
            strokeWidth="1.1"
          />
          <path
            d="M380,280 C410,240 435,260 422,282 C410,300 392,284 406,272"
            strokeWidth="1.1"
          />

          {/* Hoja botánica grande izquierda con nervaduras */}
          <g transform="translate(215, 290) rotate(-18)">
            <path
              d="M0,75 C-35,55 -70,25 -60,-10 C-42,-15 -35,-30 -40,-52 C-15,-45 -5,-65 5,-82 C15,-65 28,-45 50,-52 C44,-30 52,-15 70,-10 C75,25 40,55 5,75 Z"
              strokeWidth="1.5"
              fill="#E5D8C0"
              fillOpacity="0.35"
            />
            <path d="M2,75 L5,-72 M4,32 L-48,-5 M4,32 L54,-5 M4,2 L-32,-40 M4,2 L38,-40" strokeWidth="0.9" />
          </g>

          {/* Racimo de uva Tinta del País izquierda (grabado en círculos) */}
          <g transform="translate(260, 445)">
            <path d="M0,-25 L0,0" strokeWidth="1.6" />
            {[
              [-16, 8], [0, 6], [16, 8],
              [-22, 22], [-7, 21], [8, 21], [22, 22],
              [-15, 36], [0, 36], [15, 36],
              [-8, 50], [8, 50],
              [0, 64],
            ].map(([cx, cy], i) => (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r="8.2"
                strokeWidth="1.2"
                fill="#4A1521"
                fillOpacity="0.16"
              />
            ))}
          </g>

          {/* Cepa derecha especular: sarmientos, zarcillos, hoja y racimo */}
          <path
            d="M1085,685 C1025,605 995,515 940,425 C900,360 835,315 775,245 C745,210 725,165 695,125"
            strokeWidth="2.4"
          />
          <path
            d="M1070,692 C1015,615 985,525 930,435 C892,368 825,324 770,256"
            strokeWidth="1.1"
            opacity="0.7"
          />
          <path
            d="M915,382 C935,340 970,340 965,365 C960,388 930,375 940,352"
            strokeWidth="1.1"
          />
          <path
            d="M810,280 C780,240 755,260 768,282 C780,300 798,284 784,272"
            strokeWidth="1.1"
          />

          {/* Hoja botánica derecha */}
          <g transform="translate(970, 290) rotate(18)">
            <path
              d="M0,75 C-35,55 -70,25 -60,-10 C-42,-15 -35,-30 -40,-52 C-15,-45 -5,-65 5,-82 C15,-65 28,-45 50,-52 C44,-30 52,-15 70,-10 C75,25 40,55 5,75 Z"
              strokeWidth="1.5"
              fill="#E5D8C0"
              fillOpacity="0.35"
            />
            <path d="M2,75 L5,-72 M4,32 L-48,-5 M4,32 L54,-5 M4,2 L-32,-40 M4,2 L38,-40" strokeWidth="0.9" />
          </g>

          {/* Racimo derecho */}
          <g transform="translate(925, 445)">
            <path d="M0,-25 L0,0" strokeWidth="1.6" />
            {[
              [-16, 8], [0, 6], [16, 8],
              [-22, 22], [-7, 21], [8, 21], [22, 22],
              [-15, 36], [0, 36], [15, 36],
              [-8, 50], [8, 50],
              [0, 64],
            ].map(([cx, cy], i) => (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r="8.2"
                strokeWidth="1.2"
                fill="#4A1521"
                fillOpacity="0.16"
              />
            ))}
          </g>

          {/* Detalles de fauna / insecto de bestiario antiguo (mariposa & abeja en trazo fino) */}
          <g transform="translate(600, 142)" opacity="0.8">
            <line x1="0" y1="-12" x2="0" y2="14" strokeWidth="1.4" />
            <path d="M0,-4 C-18,-22 -32,-10 -20,4 C-12,10 -4,6 0,2" strokeWidth="1.1" />
            <path d="M0,-4 C18,-22 32,-10 20,4 C12,10 4,6 0,2" strokeWidth="1.1" />
            <path d="M0,4 C-14,4 -18,18 -8,18 C-2,18 0,10 0,6" strokeWidth="1" />
            <path d="M0,4 C14,4 18,18 8,18 C2,18 0,10 0,6" strokeWidth="1" />
          </g>

          {/* Escala graduada inferior de tratado naturalista */}
          <g transform="translate(490, 660)" opacity="0.7">
            <line x1="0" y1="0" x2="220" y2="0" strokeWidth="1" />
            {[0, 44, 88, 132, 176, 220].map((x) => (
              <line key={x} x1={x} y1="-5" x2={x} y2="5" strokeWidth="1" />
            ))}
          </g>
        </g>
      </svg>

      {/* Núcleo central: Logo + Barra de Carga elegante */}
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center px-8 text-center">
        <p className="mb-4 font-technical text-[10px] uppercase tracking-[0.28em] text-[#7A5E42]">
          Viñedos &amp; Estancias · Desde 1926
        </p>

        <img
          src={SITE_METADATA.assets.logoLight}
          alt="Finca Entreviñedos - Bodegas Marcos"
          className="h-14 sm:h-16 w-auto brightness-0 opacity-95"
        />

        {/* Barra de carga fina de precisión */}
        <div className="mt-7 w-full max-w-[240px]">
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#7A6248]/25">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#4A1521] via-[#7E293B] to-[#9A7B56] transition-[width] duration-75 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between font-technical text-[10px] uppercase tracking-[0.2em] text-[#6B543D]">
            <span>Preparando finca</span>
            <span className="display-numeral font-semibold text-[#4A1521]">{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};
