import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Accessibility,
  ArrowLeft,
  ArrowUpRight,
  BedDouble,
  CalendarCheck,
  CheckCircle2,
  KeyRound,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import {
  ACCOMMODATIONS,
  ESTATE_DISCOVERY_CAROUSEL_IMAGES,
} from '../data/accommodations';
import { FAQS, USAGE_POLICIES } from '../data/faqsAndPolicies';
import { SITE_METADATA } from '../data/siteMetadata';
import { AccommodationCard } from '../components/accommodations/AccommodationCard';
import { LightboxGallery } from '../components/accommodations/LightboxGallery';
import { EditorialAccordion } from '../components/ui/EditorialAccordion';
import { OptimizedImage } from '../components/ui/OptimizedImage';

export const AccommodationDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const currentIdx = ACCOMMODATIONS.findIndex((a) => a.slug === slug);
  const safeIdx = currentIdx >= 0 ? currentIdx : 0;
  const accommodation = ACCOMMODATIONS[safeIdx] || ACCOMMODATIONS[0];
  const nextHouse = ACCOMMODATIONS[(safeIdx + 1) % ACCOMMODATIONS.length];
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const otherHouses = useMemo(
    () => ACCOMMODATIONS.filter((a) => a.slug !== accommodation.slug).slice(0, 3),
    [accommodation.slug],
  );

  const policyItems = useMemo(
    () =>
      USAGE_POLICIES.map((p) => ({
        id: p.id,
        title: p.title,
        paragraphs: p.paragraphs,
      })),
    [],
  );

  const faqItems = useMemo(
    () =>
      FAQS.map((f, idx) => ({
        id: `detail-faq-${idx}`,
        title: f.question,
        paragraphs: f.answer,
        badge: String(idx + 1).padStart(2, '0'),
      })),
    [],
  );

  return (
    <main className="bg-[#F6F3EE] pt-20 sm:pt-24 pb-24 lg:pb-0 text-[#1A1615]">
      {/* Breadcrumb y Cabecera */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-5 sm:py-6 md:px-8">
        <Link
          to="/alojamientos"
          className="inline-flex items-center gap-2 font-technical text-xs uppercase tracking-[0.16em] text-[#5C5349] hover:text-[#4A1521] transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a todos los alojamientos
        </Link>

        <div className="mt-4 sm:mt-5 flex flex-col gap-5 sm:gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAE3D9] px-3 sm:px-3.5 py-1 font-technical text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#4A1521]">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                {accommodation.locationLabel}
              </span>
              {accommodation.specialBadge && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C5A572] px-3 sm:px-3.5 py-1 font-technical text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-[#141110]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  {accommodation.specialBadge}
                </span>
              )}
              {accommodation.isPmrAdapted && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4A1521] px-3 sm:px-3.5 py-1 font-technical text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[#F6F3EE]">
                  <Accessibility className="h-3.5 w-3.5 shrink-0" />
                  Adaptado PMR
                </span>
              )}
            </div>

            <h1 className="mt-3 font-editorial text-3xl sm:text-5xl font-medium text-[#1A1615] md:text-6xl">
              {accommodation.name}
            </h1>
            <p className="mt-2.5 sm:mt-3 max-w-3xl text-sm sm:text-base leading-relaxed text-[#5C5349]">
              {accommodation.shortDescription}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to={`${accommodation.bookingRoute}?casa=${accommodation.slug}`}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#4A1521] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#F6F3EE] shadow-md transition hover:bg-[#631D2C]"
            >
              <CalendarCheck className="h-4 w-4 text-[#C5A572]" />
              Reservar {accommodation.name}
            </Link>
          </div>
        </div>
      </div>

      {/* Mosaico Fotográfico Hero de la Estancia */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-8">
            <OptimizedImage
              src={accommodation.gallery[0] || accommodation.heroImage}
              alt={`${accommodation.name} vista principal`}
              aspectClassName="aspect-[16/11] sm:aspect-[16/10] rounded-2xl border border-[#D8CFC2]"
              priority
              onClick={() => setLightboxIdx(0)}
            />
            {accommodation.gallery.length > 1 && (
              <button
                type="button"
                onClick={() => setLightboxIdx(0)}
                className="md:hidden absolute bottom-3 right-3 rounded-full bg-[#141110]/85 px-3.5 py-1.5 font-technical text-[10px] uppercase tracking-wider text-[#F6F3EE] backdrop-blur cursor-pointer"
              >
                Ver {accommodation.gallery.length} fotos
              </button>
            )}
          </div>
          <div className="hidden md:grid grid-cols-1 gap-3 md:col-span-4">
            {accommodation.gallery.slice(1, 3).map((img, i) => (
              <div key={img} className="relative">
                <OptimizedImage
                  src={img}
                  alt={`${accommodation.name} fotografía ${i + 2}`}
                  aspectClassName="aspect-[16/9.7] rounded-2xl border border-[#D8CFC2]"
                  onClick={() => setLightboxIdx(i + 1)}
                />
                {i === 1 && accommodation.gallery.length > 3 && (
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(0)}
                    className="absolute bottom-3 right-3 rounded-full bg-[#141110]/85 px-4 py-1.5 font-technical text-[11px] uppercase tracking-wider text-[#F6F3EE] backdrop-blur hover:bg-[#4A1521] cursor-pointer"
                  >
                    Ver {accommodation.gallery.length} fotos
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Fila de miniaturas táctiles en móvil */}
        {accommodation.gallery.length > 1 && (
          <div className="mt-2.5 grid grid-cols-4 gap-2 md:hidden">
            {accommodation.gallery.slice(1, 5).map((img, idx) => (
              <OptimizedImage
                key={img + idx}
                src={img}
                alt={`${accommodation.name} vista ${idx + 2}`}
                aspectClassName="aspect-[4/3] rounded-xl border border-[#D8CFC2]"
                onClick={() => setLightboxIdx(idx + 1)}
              />
            ))}
          </div>
        )}

        {/* Barra de Especificaciones Técnicas */}
        <div className="mt-5 sm:mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-[#D8CFC2] bg-[#EAE3D9]/55 p-4 sm:p-6 md:grid-cols-4">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Maximize2 className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-[#4A1521]" />
            <div className="min-w-0">
              <p className="font-technical text-[10px] uppercase tracking-widest text-[#5C5349]">
                Superficie
              </p>
              <p className="font-editorial text-lg sm:text-xl font-semibold">
                {accommodation.areaLabel}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Users className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-[#4A1521]" />
            <div className="min-w-0">
              <p className="font-technical text-[10px] uppercase tracking-widest text-[#5C5349]">
                Capacidad
              </p>
              <p className="font-editorial text-lg sm:text-xl font-semibold">
                {accommodation.capacityLabel}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3">
            <BedDouble className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-[#4A1521]" />
            <div className="min-w-0">
              <p className="font-technical text-[10px] uppercase tracking-widest text-[#5C5349]">
                Distribución
              </p>
              <p className="font-editorial text-base sm:text-lg font-semibold leading-tight">
                {accommodation.bedsLabel}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3">
            <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-[#4A1521]" />
            <div className="min-w-0">
              <p className="font-technical text-[10px] uppercase tracking-widest text-[#5C5349]">
                Estancias
              </p>
              <p className="font-editorial text-lg sm:text-xl font-semibold">
                {accommodation.roomsLabel}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Descripción Detallada + Widget Sticky de Reserva */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16 md:px-8">
        <div className="grid grid-cols-1 gap-10 lg:gap-12 lg:grid-cols-12">
          {/* Columna Izquierda: 100% Descripción Original */}
          <div className="lg:col-span-8 space-y-10">
            {/* Bloque de Reserva Individual por Estancias (5 Habitaciones + Cocina Común en Entreviñedos) */}
            {accommodation.subUnits && accommodation.subUnits.length > 0 && (
              <div
                id="espacios-individuales"
                className="scroll-mt-28 rounded-3xl border border-[#C5A572]/55 bg-white p-5 sm:p-7 shadow-md space-y-6"
              >
                <div>
                  <p className="font-technical text-[10px] uppercase tracking-[0.22em] text-[#9A7B56]">
                    {accommodation.specialHighlight?.eyebrow || 'Reserva Individual o Conjunta'}
                  </p>
                  <h2 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-medium text-[#1A1615]">
                    {accommodation.specialHighlight?.title ||
                      `Espacios independientes en ${accommodation.name}`}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#5C5349]">
                    Dentro de <strong>{accommodation.name}</strong> puedes reservar cada una de las{' '}
                    <strong>5 habitaciones con baño privado en suite</strong> de forma individual o
                    conjunta, y añadir aparte el acceso a la <strong>cocina común</strong> si deseas
                    utilizarla.
                  </p>
                </div>

                {/* Bloque 1: Las 5 Habitaciones Independientes con baño en suite */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE3D9] pb-2">
                    <span className="inline-flex items-center gap-1.5 font-technical text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4A1521]">
                      <KeyRound className="h-3.5 w-3.5 text-[#9A7B56]" />
                      5 Habitaciones con baño en suite (reserva individual)
                    </span>
                    <span className="font-technical text-[10px] uppercase tracking-[0.14em] text-[#9A7B56]">
                      1–2 pers. por habitación
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {accommodation.subUnits
                      .filter((u) => u.kind === 'room')
                      .map((room) => (
                        <div
                          key={room.id}
                          className="flex flex-col justify-between rounded-2xl border border-[#E2D9CC] bg-[#FBF9F6] p-4 transition hover:border-[#9A7B56] hover:bg-white hover:shadow-sm"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-editorial text-xl font-semibold text-[#1A1615]">
                                {room.name}
                              </h3>
                              <span className="shrink-0 rounded-full bg-[#EAE3D9] px-2.5 py-0.5 font-technical text-[9px] font-semibold uppercase tracking-[0.12em] text-[#4A1521]">
                                {room.badge}
                              </span>
                            </div>
                            <p className="mt-1 font-technical text-[10px] uppercase tracking-[0.14em] text-[#9A7B56]">
                              {room.capacityLabel} · TV · Calefacción · Wi-Fi
                            </p>
                            <p className="mt-2 text-xs leading-relaxed text-[#5C5349]">
                              {room.description}
                            </p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-[#EAE3D9]">
                            <Link
                              to={`${accommodation.bookingRoute}?casa=${accommodation.slug}&unidad=${room.id}`}
                              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#4A1521] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F6F3EE] transition hover:bg-[#631D2C]"
                            >
                              Reservar {room.name}
                              <ArrowUpRight className="h-3.5 w-3.5 text-[#C5A572]" />
                            </Link>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Bloque 2: Cocina Común Compartida (espacio aparte opcional de pago) */}
                {accommodation.subUnits
                  .filter((u) => u.kind === 'kitchen')
                  .map((kitchen) => (
                    <div
                      key={kitchen.id}
                      className="rounded-2xl border border-[#4A1521]/30 bg-[#F6F3EE] p-4 sm:p-5"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#4A1521] text-[#C5A572]">
                              <UtensilsCrossed className="h-4 w-4" />
                            </span>
                            <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-[#1A1615]">
                              {kitchen.name}
                            </h3>
                            <span className="rounded-full bg-[#C5A572] px-2.5 py-0.5 font-technical text-[9px] font-semibold uppercase tracking-[0.14em] text-[#141110]">
                              {kitchen.badge}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm leading-relaxed text-[#5C5349]">
                            {kitchen.description}
                          </p>
                          <p className="font-technical text-[10px] uppercase tracking-[0.12em] text-[#9A7B56]">
                            {kitchen.bookingHint}
                          </p>
                        </div>

                        <div className="flex flex-col gap-2 sm:w-56 shrink-0">
                          <Link
                            to={`${accommodation.bookingRoute}?casa=${accommodation.slug}&unidad=${kitchen.id}`}
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#141110] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.13em] text-[#C5A572] transition hover:bg-[#4A1521] hover:text-[#F6F3EE]"
                          >
                            Alquilar Cocina Común
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                          <a
                            href={`https://wa.me/${SITE_METADATA.contact.whatsappNumber}?text=${encodeURIComponent('Hola Finca Entreviñedos, me gustaría consultar/añadir el alquiler de la Cocina Común del alojamiento Entreviñedos.')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#4A1521]/35 bg-white px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.13em] text-[#4A1521] transition hover:bg-[#4A1521] hover:text-[#F6F3EE]"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            Consultar por WhatsApp
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {/* Bloque Destacado Especial (solo si no tiene subUnits) */}
            {!accommodation.subUnits && accommodation.specialHighlight && (
              <div className="rounded-3xl border border-[#C5A572]/55 bg-white p-5 sm:p-7 shadow-md">
                <p className="font-technical text-[10px] uppercase tracking-[0.22em] text-[#9A7B56]">
                  {accommodation.specialHighlight.eyebrow}
                </p>
                <h2 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-medium text-[#1A1615]">
                  {accommodation.specialHighlight.title}
                </h2>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {accommodation.specialHighlight.pillars.map((pillar, idx) => (
                    <div
                      key={pillar.title}
                      className={`rounded-2xl border p-4 sm:p-5 ${
                        idx === 1
                          ? 'border-[#4A1521]/25 bg-[#F6F3EE]'
                          : 'border-[#EAE3D9] bg-[#FBF9F6]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                            idx === 1
                              ? 'bg-[#4A1521] text-[#C5A572]'
                              : 'bg-[#141110] text-[#C5A572]'
                          }`}
                        >
                          {idx === 1 ? (
                            <UtensilsCrossed className="h-4 w-4" />
                          ) : (
                            <KeyRound className="h-4 w-4" />
                          )}
                        </span>
                        <h3 className="font-editorial text-lg font-semibold leading-snug text-[#1A1615]">
                          {pillar.title}
                        </h3>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#5C5349]">
                        {pillar.description}
                      </p>
                    </div>
                  ))}
                </div>
                {accommodation.specialHighlight.footnote && (
                  <p className="mt-4 border-t border-[#EAE3D9] pt-3.5 text-xs leading-relaxed text-[#5C5349]">
                    <strong className="text-[#4A1521]">Nota:</strong>{' '}
                    {accommodation.specialHighlight.footnote}
                  </p>
                )}
              </div>
            )}

            <div>
              <h2 className="font-editorial text-3xl font-medium text-[#1A1615]">Descripción</h2>
              <div className="mt-6 space-y-7">
                <div>
                  <h3 className="font-technical text-xs uppercase tracking-[0.18em] text-[#4A1521]">
                    Capacidad y distribución
                  </h3>
                  <div className="mt-2.5 space-y-2 text-[15px] leading-relaxed text-[#5C5349]">
                    {accommodation.sections.capacityAndDistribution.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-technical text-xs uppercase tracking-[0.18em] text-[#4A1521]">
                    Cocina y equipamiento interior
                  </h3>
                  <div className="mt-2.5 space-y-2 text-[15px] leading-relaxed text-[#5C5349]">
                    {accommodation.sections.kitchenAndInterior.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-technical text-xs uppercase tracking-[0.18em] text-[#4A1521]">
                    Exteriores y zonas comunes
                  </h3>
                  <div className="mt-2.5 space-y-2 text-[15px] leading-relaxed text-[#5C5349]">
                    {accommodation.sections.exteriorsAndCommonAreas.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </div>

                {accommodation.sections.includedServices && (
                  <div>
                    <h3 className="font-technical text-xs uppercase tracking-[0.18em] text-[#4A1521]">
                      Servicios incluidos
                    </h3>
                    <div className="mt-2.5 space-y-2 text-[15px] leading-relaxed text-[#5C5349]">
                      {accommodation.sections.includedServices.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>
                  </div>
                )}

                <div className="rounded-2xl border border-[#D8CFC2] bg-[#EAE3D9]/55 p-4 sm:p-6">
                  <h3 className="font-technical text-xs uppercase tracking-[0.18em] text-[#4A1521]">
                    Condiciones y suplementos
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-[#5C5349]">
                    {accommodation.sections.conditionsAndSupplements.map((p, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4A1521]" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Servicios y Facilidades */}
            <div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#1A1615]">
                Servicios
              </h2>
              <p className="mt-1.5 text-sm text-[#5C5349]">
                Estos son los servicios y facilidades disponibles en este alojamiento.
              </p>
              <div className="mt-5 sm:mt-6 grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-3">
                {accommodation.amenities.map((am) => (
                  <div
                    key={am.label}
                    className="flex items-center gap-2.5 sm:gap-3 rounded-xl border border-[#D8CFC2] bg-white p-3 sm:p-3.5 min-w-0"
                  >
                    <img
                      src={am.iconUrl}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-6 w-6 sm:h-7 sm:w-7 shrink-0 object-contain opacity-85"
                    />
                    <span className="text-[11px] sm:text-xs font-medium text-[#1A1615] break-words leading-snug">
                      {am.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Galería Completa del Alojamiento */}
            <div>
              <div className="flex items-end justify-between">
                <div>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#1A1615]">
                    Galería de fotos
                  </h2>
                  <p className="mt-1 text-sm text-[#5C5349]">
                    {accommodation.isProvisionalGallery
                      ? 'Fotografías orientativas de la finca · Próximamente galería exclusiva de esta estancia.'
                      : 'Pulsa cualquier fotografía para ampliar en alta resolución.'}
                  </p>
                </div>
              </div>
              <div className="mt-5 sm:mt-6 grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-3">
                {accommodation.gallery.map((img, idx) => (
                  <OptimizedImage
                    key={img + idx}
                    src={img}
                    alt={`${accommodation.name} interior ${idx + 1}`}
                    aspectClassName="aspect-[4/3] rounded-xl border border-[#D8CFC2]"
                    className="hover:scale-105"
                    onClick={() => setLightboxIdx(idx)}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Columna Derecha: Tarjeta Sticky de Reserva Directa */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-28 rounded-2xl border border-[#D8CFC2] bg-[#141110] p-5 sm:p-7 text-[#F6F3EE] shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-technical text-[10px] uppercase tracking-[0.22em] text-[#C5A572]">
                    Reserva Directa Garantizada
                  </p>
                  <h3 className="mt-1.5 font-editorial text-3xl font-medium">
                    {accommodation.name}
                  </h3>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-[#C5A572]/35 bg-[#1B1715] px-4 py-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-technical text-[10px] uppercase tracking-[0.16em] text-[#D8CFC2]/70">
                    Tarifa orientativa
                  </span>
                  <p className="font-editorial text-2xl font-semibold text-[#C5A572]">
                    Desde {accommodation.startingPrice} €
                    <span className="font-sans text-xs font-normal text-[#D8CFC2]/75"> / noche</span>
                  </p>
                </div>
                <p className="mt-1 text-[11px] text-[#D8CFC2]/65">
                  Mejor precio directo sin comisiones · Varía según temporada y ocupación.
                </p>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-[#D8CFC2]/80">
                {accommodation.location === 'muralla'
                  ? 'Alojamiento en pleno casco histórico de Peñafiel. Reservando La Muralla I y II conjuntamente se alcanzan hasta 16 plazas.'
                  : 'Estancia en Finca Entreviñedos con acceso a piscina de temporada, jardines, merenderos y vistas al Castillo de Peñafiel.'}
              </p>

              <div className="my-5 space-y-2.5 border-y border-white/15 py-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#D8CFC2]/70">Superficie</span>
                  <span className="font-technical text-[#F6F3EE]">{accommodation.areaLabel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#D8CFC2]/70">Capacidad</span>
                  <span className="font-technical text-[#F6F3EE]">
                    {accommodation.capacityLabel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#D8CFC2]/70">Check-in</span>
                  <span className="font-technical text-[#F6F3EE]">12:00–14:00 / 17:00–22:00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#D8CFC2]/70">Check-out</span>
                  <span className="font-technical text-[#F6F3EE]">Hasta 12:00 h</span>
                </div>
              </div>

              <div className="mb-5 space-y-1.5 text-[11px] text-[#D8CFC2]/75">
                <p className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#C5A572]" />
                  <span>Cuna gratuita (&lt; 2 años) bajo petición · Mascotas consultar</span>
                </p>
              </div>

              <Link
                to={`${accommodation.bookingRoute}?casa=${accommodation.slug}`}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#4A1521] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#F6F3EE] transition hover:bg-[#631D2C]"
              >
                RESERVAR AHORA
                <ArrowUpRight className="h-4 w-4 text-[#C5A572]" />
              </Link>

              <Link
                to="/catas"
                className="mt-2.5 flex w-full items-center justify-center rounded-full border border-[#C5A572]/45 px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#C5A572] transition hover:bg-[#C5A572] hover:text-[#141110]"
              >
                Añadir Cata con Magia (25€/pers.)
              </Link>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-white/10 pt-4 text-xs text-[#D8CFC2]/80">
                <a
                  href={`tel:${SITE_METADATA.contact.primaryPhone}`}
                  className="inline-flex items-center gap-1.5 hover:text-[#C5A572]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#C5A572]" />
                  {SITE_METADATA.contact.primaryPhoneFormatted}
                </a>
                <a
                  href={`https://wa.me/${SITE_METADATA.contact.whatsappNumber}?text=${encodeURIComponent(`Hola, me gustaría consultar disponibilidad para el alojamiento ${accommodation.name} en Finca Entreviñedos.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#C5A572] hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp directo
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Descubre nuestra finca */}
      <section className="cv-auto border-y border-[#D8CFC2] bg-[#EAE3D9]/55 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#1A1615] md:text-4xl">
                Descubre nuestra finca
              </h2>
              <p className="mt-1 text-sm text-[#5C5349]">
                Aquí podrás ver todo lo que puedes disfrutar en Finca Entreviñedos.
              </p>
            </div>
            <Link
              to="/lafinca"
              className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4A1521] hover:underline"
            >
              Ver todo →
            </Link>
          </div>
          <div className="mt-6 sm:mt-7 grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-5">
            {ESTATE_DISCOVERY_CAROUSEL_IMAGES.map((img, i) => (
              <OptimizedImage
                key={img}
                src={img}
                alt={`Entorno de Finca Entreviñedos ${i + 1}`}
                aspectClassName="aspect-[4/3] rounded-xl border border-[#D8CFC2]"
              />
            ))}
          </div>
        </div>
      </section>

      {/* Políticas de uso + Preguntas Frecuentes */}
      <section className="cv-auto mx-auto max-w-5xl px-4 sm:px-6 py-12 sm:py-16 md:px-8 space-y-12 sm:space-y-16">
        <div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#1A1615] md:text-4xl">
            Políticas de uso
          </h2>
          <p className="mt-1 mb-6 text-sm text-[#5C5349]">Consulta las normas de la casa</p>
          <EditorialAccordion items={policyItems} defaultOpenIndex={0} />
        </div>

        <div>
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#1A1615] md:text-4xl">
            Preguntas Frecuentes
          </h2>
          <div className="mt-6">
            <EditorialAccordion items={faqItems} defaultOpenIndex={null} />
          </div>
        </div>
      </section>

      {/* Más casas */}
      <section className="cv-auto border-t border-[#D8CFC2] bg-[#EAE3D9]/35 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8">
          <div className="flex items-end justify-between mb-6 sm:mb-8">
            <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#1A1615] md:text-4xl">
              Más casas
            </h2>
            <Link
              to="/alojamientos"
              className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4A1521] hover:underline"
            >
              Ver todas →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3">
            {otherHouses.map((acc) => (
              <AccommodationCard key={acc.slug} accommodation={acc} />
            ))}
          </div>
        </div>
      </section>

      {/* Portal Editorial "Siguiente Estancia" */}
      <section className="cv-auto bg-[#141110] py-16 sm:py-20 text-[#F6F3EE]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8">
          <Link
            to={`/alojamientos/${nextHouse.slug}`}
            data-cursor="SIGUIENTE ESTANCIA"
            className="group grid grid-cols-1 items-center gap-6 overflow-hidden rounded-3xl border border-white/15 bg-[#1B1715] p-5 sm:p-8 transition hover:border-[#C5A572]/60 lg:grid-cols-12"
          >
            <div className="lg:col-span-6 space-y-2.5">
              <span className="font-technical text-[11px] uppercase tracking-[0.24em] text-[#C5A572]">
                Siguiente Estancia · {nextHouse.location === 'muralla' ? 'Casco Histórico' : 'Finca Entreviñedos'}
              </span>
              <h2 className="font-editorial text-4xl sm:text-5xl font-medium text-[#F6F3EE] group-hover:text-[#C5A572] transition-colors">
                {nextHouse.name.replace(/^\d+\.\s*/, '')}
              </h2>
              <p className="font-technical text-xs text-[#D8CFC2]/75">
                {nextHouse.locationLabel} · {nextHouse.areaLabel} · {nextHouse.capacityLabel}
              </p>
              <span className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#C5A572]/45 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#C5A572] transition group-hover:bg-[#C5A572] group-hover:text-[#141110]">
                Descubrir Estancia
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
            <div className="lg:col-span-6 overflow-hidden rounded-2xl border border-white/10">
              <OptimizedImage
                src={nextHouse.heroImage}
                alt={nextHouse.name}
                aspectClassName="aspect-[16/9]"
                className="group-hover:scale-105"
              />
            </div>
          </Link>
        </div>
      </section>

      {/* Barra fija inferior de reserva para móvil y tablet */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-white/15 bg-[#141110]/95 px-4 py-3 text-[#F6F3EE] backdrop-blur-xl shadow-2xl lg:hidden">
        <div className="min-w-0">
          <p className="truncate font-editorial text-base sm:text-lg font-semibold leading-tight text-[#F6F3EE]">
            {accommodation.name}
          </p>
          <p className="truncate font-technical text-[10px] uppercase tracking-wider text-[#C5A572]">
            {accommodation.capacityLabel} · {accommodation.areaLabel}
          </p>
        </div>
        <Link
          to={`${accommodation.bookingRoute}?casa=${accommodation.slug}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#4A1521] px-4 sm:px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F6F3EE] shadow-md transition hover:bg-[#631D2C]"
        >
          Reservar Ahora
          <ArrowUpRight className="h-3.5 w-3.5 text-[#C5A572]" />
        </Link>
      </div>

      <LightboxGallery
        images={accommodation.gallery}
        activeIndex={lightboxIdx}
        title={accommodation.name}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </main>
  );
};
