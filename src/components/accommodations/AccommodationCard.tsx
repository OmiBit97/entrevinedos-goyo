import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Accessibility,
  ArrowUpRight,
  BedDouble,
  ChevronLeft,
  ChevronRight,
  Expand,
  KeyRound,
  MapPin,
  Maximize2,
  Sparkles,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import type { Accommodation } from '../../data/accommodations';
import { OptimizedImage } from '../ui/OptimizedImage';

interface AccommodationCardProps {
  accommodation: Accommodation;
  priority?: boolean;
  onOpenLightbox?: (images: string[], title: string, startIndex: number) => void;
}

export const AccommodationCard: React.FC<AccommodationCardProps> = ({
  accommodation,
  priority = false,
  onOpenLightbox,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const previewImages = accommodation.gallery.slice(0, 6);
  const cleanName = accommodation.name.replace(/^\d+\.\s*/, '');

  const nextSlide = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSlideIdx((prev) => (prev + 1) % previewImages.length);
  };

  const prevSlide = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSlideIdx((prev) => (prev - 1 + previewImages.length) % previewImages.length);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#D8CFC2] bg-white shadow-sm transition-all duration-500 hover:-translate-y-1 hover:border-[#9A7B56] hover:shadow-xl">
      {/* Fotografía Protagonista 16:10 con Carrusel y Ampliación */}
      <div className="relative overflow-hidden bg-[#141110]">
        <Link to={`/alojamientos/${accommodation.slug}`} className="block">
          <OptimizedImage
            src={previewImages[slideIdx] || accommodation.heroImage}
            alt={`${cleanName} - ${accommodation.shortDescription}`}
            aspectClassName="aspect-[16/10]"
            priority={priority}
            className="transition-transform duration-700 group-hover:scale-[1.04]"
          />
        </Link>

        {/* Etiquetas superiores */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-gradient-to-b from-[#141110]/65 to-transparent p-3.5 sm:p-4">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#141110]/70 px-3 py-1 font-technical text-[10px] uppercase tracking-[0.16em] text-[#F6F3EE] backdrop-blur-md">
            <MapPin className="h-3 w-3 text-[#C5A572]" />
            {accommodation.location === 'muralla' ? 'Casco Histórico' : 'Entreviñedos'}
          </span>

          <div className="flex items-center gap-1.5">
            {accommodation.specialBadge && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#C5A572] px-2.5 py-1 font-technical text-[10px] font-semibold uppercase tracking-wider text-[#141110] shadow">
                {accommodation.specialBadge}
              </span>
            )}
            {accommodation.isPmrAdapted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#4A1521] px-2.5 py-1 font-technical text-[10px] uppercase tracking-wider text-[#F6F3EE] shadow">
                <Accessibility className="h-3 w-3" />
                PMR
              </span>
            )}
            {onOpenLightbox && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onOpenLightbox(accommodation.gallery, cleanName, slideIdx);
                }}
                aria-label={`Ampliar galería de ${cleanName}`}
                className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#141110]/70 px-2.5 py-1 font-technical text-[10px] text-white backdrop-blur-md transition hover:bg-[#4A1521] cursor-pointer"
              >
                <Expand className="h-3 w-3 text-[#C5A572]" />
                <span>{accommodation.gallery.length}</span>
              </button>
            )}
          </div>
        </div>

        {/* Controles del carrusel fotográfico */}
        {previewImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              aria-label={`Imagen anterior de ${cleanName}`}
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-[#141110]/70 text-white opacity-100 md:opacity-0 transition-opacity md:group-hover:opacity-100 hover:bg-[#4A1521] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label={`Imagen siguiente de ${cleanName}`}
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-[#141110]/70 text-white opacity-100 md:opacity-0 transition-opacity md:group-hover:opacity-100 hover:bg-[#4A1521] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
              {previewImages.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === slideIdx ? 'w-5 bg-[#C5A572]' : 'w-1.5 bg-white/60'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Cuerpo Editorial de la Tarjeta */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-editorial text-2xl sm:text-[1.7rem] font-semibold leading-tight text-[#1A1615] group-hover:text-[#4A1521] transition-colors">
                <Link to={`/alojamientos/${accommodation.slug}`}>{cleanName}</Link>
              </h3>
              <p className="mt-0.5 font-technical text-[10px] uppercase tracking-[0.16em] text-[#9A7B56]">
                {accommodation.roomsLabel} · {accommodation.bathroomsCount}{' '}
                {accommodation.bathroomsCount === 1 ? 'Baño' : 'Baños'}
              </p>
            </div>

            <div className="shrink-0 rounded-2xl border border-[#EAE3D9] bg-[#F6F3EE] px-3 py-1.5 text-right">
              <p className="font-editorial text-lg font-semibold leading-none text-[#4A1521]">
                Desde {accommodation.startingPrice} €
              </p>
              <p className="mt-0.5 font-technical text-[9px] uppercase tracking-wider text-[#9A7B56]">
                por noche
              </p>
            </div>
          </div>

          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#5C5349]">
            {accommodation.shortDescription.replace(/^Casa [^:]+:\s*/i, '')}
          </p>

          {/* Especificaciones Esenciales */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 border-y border-[#EAE3D9] py-3 text-xs text-[#1A1615]">
            <div className="flex items-center gap-1.5">
              <Maximize2 className="h-3.5 w-3.5 shrink-0 text-[#9A7B56]" />
              <span className="font-technical">{accommodation.areaLabel}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 shrink-0 text-[#9A7B56]" />
              <span>{accommodation.capacityLabel}</span>
            </div>
            <div className="col-span-2 flex items-center gap-1.5 border-t border-[#EAE3D9]/70 pt-2 text-[#5C5349]">
              <BedDouble className="h-3.5 w-3.5 shrink-0 text-[#9A7B56]" />
              <span className="truncate" title={accommodation.bedsLabel}>
                {accommodation.bedsLabel}
              </span>
            </div>
          </div>

          {/* Espacios reservables de forma individual (ej. 5 habitaciones + cocina común en Entreviñedos) */}
          {accommodation.subUnits && accommodation.subUnits.length > 0 && (
            <div className="mt-3.5 space-y-2 rounded-2xl border border-[#EAE3D9] bg-[#FBF9F6] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-technical text-[9px] uppercase tracking-[0.16em] text-[#9A7B56]">
                  Espacios reservables por separado
                </span>
                <Link
                  to={`/alojamientos/${accommodation.slug}#espacios-individuales`}
                  className="font-technical text-[9px] font-semibold uppercase tracking-[0.12em] text-[#4A1521] hover:underline"
                >
                  Elegir →
                </Link>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {accommodation.subUnits
                  .filter((u) => u.kind === 'room')
                  .map((unit) => (
                    <Link
                      key={unit.id}
                      to={`${accommodation.bookingRoute}?casa=${accommodation.slug}&unidad=${unit.id}`}
                      title={`Reservar ${unit.name} (${unit.badge})`}
                      className="inline-flex items-center gap-1 rounded-full border border-[#D8CFC2] bg-white px-2.5 py-1 font-technical text-[10px] font-medium text-[#1A1615] transition hover:border-[#4A1521] hover:bg-[#4A1521] hover:text-[#F6F3EE]"
                    >
                      <KeyRound className="h-2.5 w-2.5 text-[#9A7B56]" />
                      {unit.code}
                    </Link>
                  ))}
              </div>
              {accommodation.subUnits
                .filter((u) => u.kind === 'kitchen')
                .map((kitchen) => (
                  <Link
                    key={kitchen.id}
                    to={`${accommodation.bookingRoute}?casa=${accommodation.slug}&unidad=${kitchen.id}`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#4A1521]/20 bg-[#F6F3EE] px-2.5 py-1.5 text-[11px] transition hover:border-[#4A1521]"
                  >
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#4A1521]">
                      <UtensilsCrossed className="h-3 w-3 shrink-0" />
                      {kitchen.name}
                    </span>
                    <span className="font-technical text-[9px] uppercase tracking-[0.12em] text-[#9A7B56]">
                      Alquiler aparte →
                    </span>
                  </Link>
                ))}
            </div>
          )}
        </div>

        {/* Botones de Acción */}
        <div className="mt-5 flex items-center gap-2.5">
          <Link
            to={`/alojamientos/${accommodation.slug}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#1A1615] px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-[0.13em] text-[#1A1615] transition hover:bg-[#1A1615] hover:text-[#F6F3EE]"
          >
            Ver Estancia
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to={`${accommodation.bookingRoute}?casa=${accommodation.slug}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#4A1521] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.13em] text-[#F6F3EE] shadow-sm transition hover:bg-[#631D2C]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#C5A572]" />
            Reservar
          </Link>
        </div>
      </div>
    </article>
  );
};
