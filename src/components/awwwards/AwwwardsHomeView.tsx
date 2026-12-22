import React, { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowUpRight,
  Compass,
  MapPin,
  Sparkles,
  Wine,
} from 'lucide-react';
import { HOME_CONTENT, LA_FINCA_DATA } from '../../data/estateAndEvents';
import { SITE_METADATA } from '../../data/siteMetadata';
import { TASTINGS_DATA, WINERY_DATA } from '../../data/wineryAndTastings';
import { OptimizedImage } from '../ui/OptimizedImage';
import { VerifiedReviewsSection } from '../ui/VerifiedReviewsSection';
import { MisterPlanEngine } from '../booking/MisterPlanEngine';
import { AwwwardsAccommodationShowcase } from './AwwwardsAccommodationShowcase';

const LiquidTerroirCanvas = lazy(() => import('../../webgl/scenes/LiquidTerroirCanvas'));

interface AwwwardsHomeViewProps {
  onOpenBooking: () => void;
}

export const AwwwardsHomeView: React.FC<AwwwardsHomeViewProps> = ({ onOpenBooking }) => {
  const experiencePillars = [
    {
      id: 'finca',
      eyebrow: 'Zonas Comunes · Aire Libre',
      title: 'La Finca & Piscina',
      description:
        'Piscina exterior de temporada frente al Castillo de Peñafiel, jardines, merenderos con barbacoa y paseos al atardecer.',
      image: LA_FINCA_DATA.heroImages[0],
      cta: 'Explorar La Finca',
      to: '/lafinca',
      featured: false,
    },
    {
      id: 'catas',
      eyebrow: 'Experiencia Estrella · 25€/persona · 90 min',
      title: 'Catas de Vino con Magia',
      description:
        'Recorrido a pie de cepa, degustación de 3 vinos desde barrica con aperitivo local y espectáculo de magia en directo.',
      image: TASTINGS_DATA.heroImage,
      cta: 'Reservar Cata',
      to: '/catas',
      featured: true,
    },
    {
      id: 'bodega',
      eyebrow: 'Bodega Propia · Desde 1926',
      title: 'Bodegas Marcos',
      description:
        'Vinos Crianza, Reserva y Vendimia Seleccionada elaborados con Tinta del País en el corazón de la Ribera del Duero.',
      image: WINERY_DATA.heroImages[1],
      cta: 'Descubrir la Bodega',
      to: '/bodega',
      featured: false,
    },
    {
      id: 'eventos',
      eyebrow: 'Celebraciones Privadas',
      title: 'Bodas, Eventos & Catering',
      description:
        'Celebraciones íntimas, bodas con encanto y servicio de catering profesional con el Castillo de Peñafiel como telón de fondo.',
      image: HOME_CONTENT.eventsSection.items[0]?.image || LA_FINCA_DATA.heroImages[0],
      cta: 'Ver Eventos',
      to: '/eventos',
      featured: false,
    },
  ];

  return (
    <main className="bg-[#F6F3EE] text-[#1A1615]">
      {/* =========================================================================
          00 · HERO EDITORIAL CENTRADO CON MOTOR DE RESERVA DIRECTO INTEGRADO
          ========================================================================= */}
      <section className="relative min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#141110] pt-20 sm:pt-36 pb-7 sm:pb-12 text-[#F6F3EE]">
        <div className="absolute inset-0 z-0">
          <video
            autoPlay
            loop
            muted
            playsInline
            poster={SITE_METADATA.assets.heroPosterUrl}
            className="h-full w-full object-cover opacity-50 scale-[1.02]"
          >
            <source src={SITE_METADATA.assets.heroVideoUrl} type="video/mp4" />
          </video>
          <Suspense fallback={null}>
            <LiquidTerroirCanvas
              className="absolute inset-0 h-full w-full mix-blend-screen"
              intensity={0.78}
              showParticles
            />
          </Suspense>
          <div className="film-grain pointer-events-none absolute inset-0 opacity-45" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#141110]/80 via-[#141110]/45 to-[#141110]" />
        </div>

        {/* Contenido Totalmente Centrado + Motor Interno Directo */}
        <div className="relative z-10 mx-auto my-auto w-full max-w-6xl px-3.5 sm:px-6 md:px-8 text-center">
          <div className="mx-auto max-w-4xl space-y-3.5 sm:space-y-6">
            <div className="inline-flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 rounded-full border border-[#C5A572]/45 bg-[#141110]/65 px-3 sm:px-4 py-1 sm:py-1.5 backdrop-blur-md">
              <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0 text-[#C5A572]" />
              <span className="font-technical text-[9px] sm:text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#C5A572]">
                Peñafiel · Ribera del Duero · Bodegas Marcos
              </span>
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              <p className="font-editorial text-lg sm:text-2xl italic text-[#C5A572]/95">
                El Arte de Habitar el Viñedo
              </p>
              <h1 className="font-editorial text-[2.2rem] font-medium tracking-tight text-[#F6F3EE] sm:text-6xl lg:text-[5rem] xl:text-[5.75rem] leading-[1.02] sm:leading-[0.98]">
                {HOME_CONTENT.heroTitle}
              </h1>
            </div>

            <p className="mx-auto max-w-2xl text-[13px] sm:text-base md:text-lg font-light leading-relaxed text-[#EAE3D9]/90">
              {HOME_CONTENT.heroSubtitle}
            </p>
          </div>

          {/* Motor Oficial de Reserva Directa MisterPlan Integrado */}
          <div className="mt-5 sm:mt-10">
            <MisterPlanEngine variant="hero" />
          </div>
        </div>

        {/* Scroll Prompt */}
        <div className="relative z-10 mx-auto hidden sm:flex items-center justify-center pt-8">
          <a
            href="#alojamientos-showcase"
            className="inline-flex items-center gap-2 font-technical text-[10px] uppercase tracking-[0.28em] text-[#C5A572]/85 hover:text-[#F6F3EE] transition"
          >
            <span>{HOME_CONTENT.heroScrollLabel}</span>
            <ArrowDownRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>

      {/* =========================================================================
          01 · NUESTROS ALOJAMIENTOS (MOSAICO + ESCENARIO PROTAGONISTA)
          ========================================================================= */}
      <section
        id="alojamientos-showcase"
        className="scroll-mt-24 mx-auto max-w-7xl px-4 sm:px-6 py-14 sm:py-20 md:px-8"
      >
        <div className="mb-8 sm:mb-10 flex flex-col gap-5 border-b border-[#D8CFC2] pb-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="font-technical text-[11px] uppercase tracking-[0.22em] text-[#9A7B56]">
              {HOME_CONTENT.roomsSection.eyebrow}
            </span>
            <h2 className="mt-2 font-editorial text-4xl sm:text-5xl font-medium tracking-tight text-[#1A1615] md:text-6xl">
              {HOME_CONTENT.roomsSection.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#5C5349]">
              {HOME_CONTENT.roomsSection.altDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/mapa-finca"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#4A1521]/35 bg-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#4A1521] transition hover:bg-[#4A1521] hover:text-[#F6F3EE]"
            >
              <Compass className="h-4 w-4 shrink-0" />
              Ver mapa interactivo de la finca
            </Link>
            <Link
              to="/alojamientos"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#1A1615] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#1A1615] transition hover:bg-[#1A1615] hover:text-[#F6F3EE]"
            >
              {HOME_CONTENT.roomsSection.cta}
              <ArrowUpRight className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        </div>

        <AwwwardsAccommodationShowcase initialDesktopLimit={6} />
      </section>

      {/* =========================================================================
          01B · EXPERIENCIA PROTAGONISTA: MAPA INTERACTIVO 3D DE LA FINCA
          ========================================================================= */}
      <section className="cv-auto border-y border-[#D8CFC2] bg-[#EAE3D9]/55 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8">
          <div className="relative overflow-hidden rounded-[2rem] border border-[#C5A572]/45 bg-[#141110] text-[#F6F3EE] shadow-[0_28px_70px_-24px_rgba(20,17,16,0.55)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-center">
              {/* Contenido Editorial */}
              <div className="relative z-10 p-6 sm:p-10 lg:col-span-7 lg:p-12 space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#C5A572]/40 bg-[#C5A572]/10 px-3.5 py-1.5 font-technical text-[10px] uppercase tracking-[0.22em] text-[#C5A572]">
                  <Compass className="h-3.5 w-3.5 shrink-0" />
                  Cartografía Interactiva 3D · Experiencia Exclusiva
                </div>

                <h2 className="font-editorial text-3xl sm:text-5xl font-medium leading-[1.06] text-[#F6F3EE]">
                  Recorre Finca Entreviñedos en{' '}
                  <span className="italic text-[#C5A572]">3D</span> antes de llegar
                </h2>

                <p className="max-w-xl text-sm sm:text-base leading-relaxed text-[#D8CFC2]/85">
                  Descubre la orientación real de cada alojamiento frente al Castillo de Peñafiel,
                  ubica la piscina de temporada, las zonas de barbacoa, los viñedos y Bodegas
                  Marcos. Cambia entre luz de día, atardecer o noche y selecciona tu casa
                  directamente sobre el plano.
                </p>

                <div className="grid grid-cols-3 gap-2.5 sm:gap-3 max-w-lg pt-1">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
                    <p className="font-editorial text-xl sm:text-2xl font-semibold text-[#C5A572]">
                      11
                    </p>
                    <p className="font-technical text-[9px] sm:text-[10px] uppercase tracking-[0.14em] text-[#D8CFC2]/75">
                      Estancias 3D
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
                    <p className="font-editorial text-xl sm:text-2xl font-semibold text-[#C5A572]">
                      360°
                    </p>
                    <p className="font-technical text-[9px] sm:text-[10px] uppercase tracking-[0.14em] text-[#D8CFC2]/75">
                      Vista Libre
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
                    <p className="font-editorial text-xl sm:text-2xl font-semibold text-[#C5A572]">
                      3 Luces
                    </p>
                    <p className="font-technical text-[9px] sm:text-[10px] uppercase tracking-[0.14em] text-[#D8CFC2]/75">
                      Día · Noche
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
                  <Link
                    to="/mapa-finca"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C5A572] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#141110] shadow-lg transition hover:bg-[#d8b885]"
                  >
                    <Compass className="h-4 w-4 shrink-0" />
                    Abrir Mapa Interactivo 3D
                    <ArrowUpRight className="h-4 w-4 shrink-0" />
                  </Link>
                  <Link
                    to="/alojamientos"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F6F3EE] transition hover:border-[#C5A572] hover:text-[#C5A572]"
                  >
                    Comparar Estancias
                  </Link>
                </div>
              </div>

              {/* Preview Visual Cinematográfico del Mapa */}
              <Link
                to="/mapa-finca"
                aria-label="Abrir Mapa Interactivo 3D de Finca Entreviñedos"
                className="group relative block h-64 sm:h-80 lg:col-span-5 lg:h-full lg:min-h-[420px] overflow-hidden border-t border-white/10 lg:border-t-0 lg:border-l"
              >
                <OptimizedImage
                  src={SITE_METADATA.assets.heroPosterUrl}
                  alt="Vista aérea interactiva 3D de Finca Entreviñedos frente al Castillo de Peñafiel"
                  aspectClassName="h-full w-full"
                  className="opacity-75 transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141110] via-[#141110]/30 to-[#141110]/20 lg:bg-gradient-to-r lg:from-[#141110]/85 lg:via-[#141110]/20 lg:to-transparent" />

                {/* Pines flotantes decorativos evocando el mapa 3D */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="flex flex-col items-center gap-2 rounded-2xl border border-[#C5A572]/55 bg-[#141110]/80 px-5 py-3.5 backdrop-blur-md shadow-2xl transition-transform duration-300 group-hover:scale-105">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#4A1521] text-[#C5A572] ring-4 ring-[#C5A572]/20">
                      <Compass className="h-5 w-5" />
                    </span>
                    <span className="font-technical text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F6F3EE]">
                      Entrar al Mapa 3D
                    </span>
                  </div>
                </div>

                <div className="pointer-events-none absolute bottom-4 inset-x-4 flex items-center justify-between text-[10px] font-technical uppercase tracking-[0.16em] text-[#C5A572]/90">
                  <span>41°35′51″N · 4°07′22″O</span>
                  <span>Peñafiel · Ribera del Duero</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          02 · LA FINCA, BODEGA, CATAS Y EVENTOS (4 PILARES SIN REPETICIONES)
          ========================================================================= */}
      <section className="cv-auto bg-[#141110] py-16 sm:py-22 text-[#F6F3EE]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8">
          <div className="mb-10 flex flex-col gap-4 border-b border-white/10 pb-7 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="font-technical text-[11px] uppercase tracking-[0.24em] text-[#C5A572]">
                02 / ENOTURISMO EN PEÑAFIEL
              </p>
              <h2 className="mt-2 font-editorial text-3xl sm:text-5xl font-medium">
                La Finca, Bodega &amp; Experiencias
              </h2>
            </div>
            <p className="max-w-md text-xs sm:text-sm leading-relaxed text-[#D8CFC2]/80">
              {HOME_CONTENT.servicesSection.description}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
            {experiencePillars.map((item) => (
              <Link
                key={item.id}
                to={item.to}
                className={`group flex flex-col justify-between overflow-hidden rounded-3xl border transition-all duration-300 ${
                  item.featured
                    ? 'border-[#C5A572]/55 bg-gradient-to-b from-[#231418] to-[#1B1715] shadow-xl hover:border-[#C5A572]'
                    : 'border-white/12 bg-[#1B1715] hover:border-[#C5A572]/55'
                }`}
              >
                <div>
                  <OptimizedImage
                    src={item.image}
                    alt={item.title}
                    aspectClassName="aspect-[16/9]"
                    className="group-hover:scale-105"
                  />
                  <div className="p-5 sm:p-7 space-y-2.5">
                    <span className="inline-flex items-center gap-1.5 font-technical text-[10px] uppercase tracking-[0.2em] text-[#C5A572]">
                      <Wine className="h-3.5 w-3.5 shrink-0" />
                      {item.eyebrow}
                    </span>
                    <h3 className="font-editorial text-2xl sm:text-3xl font-medium text-[#F6F3EE] group-hover:text-[#C5A572] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#D8CFC2]/80">
                      {item.description}
                    </p>
                  </div>
                </div>
                <div className="px-5 sm:px-7 pb-5 sm:pb-6">
                  <span className="inline-flex items-center gap-1.5 font-technical text-xs uppercase tracking-[0.16em] text-[#C5A572] group-hover:underline underline-offset-4">
                    {item.cta}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          03 · OPINIONES REALES VERIFICADAS DE HUÉSPEDES
          ========================================================================= */}
      <VerifiedReviewsSection compact />

      {/* =========================================================================
          04 · CIERRE CINEMATOGRÁFICO DE CONTACTO Y RESERVA
          ========================================================================= */}
      <section className="relative overflow-hidden bg-[#141110] py-16 sm:py-22 text-[#F6F3EE] border-t border-white/10">
        <video
          autoPlay
          loop
          muted
          playsInline
          poster={SITE_METADATA.assets.contactPosterUrl}
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        >
          <source src={SITE_METADATA.assets.contactVideoUrl} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-r from-[#141110]/92 via-[#4A1521]/55 to-[#141110]/92" />

        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 text-center md:px-8">
          <Sparkles className="mx-auto mb-4 h-6 w-6 text-[#C5A572]" />
          <h2 className="font-editorial text-3xl sm:text-5xl font-medium text-[#F6F3EE]">
            {HOME_CONTENT.contactBanner.title}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-[#EAE3D9]/90">
            {HOME_CONTENT.contactBanner.description}
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onOpenBooking}
              className="w-full sm:w-auto rounded-full bg-[#C5A572] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#141110] transition hover:bg-[#d6b785] cursor-pointer"
            >
              Reservar Alojamiento
            </button>
            <Link
              to="/contacto"
              className="w-full sm:w-auto rounded-full border border-[#F6F3EE]/40 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#F6F3EE] transition hover:border-[#C5A572] hover:text-[#C5A572]"
            >
              Contactar con Recepción
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};
