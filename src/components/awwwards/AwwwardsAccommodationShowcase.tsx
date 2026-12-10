import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Accessibility,
  ArrowUpRight,
  BedDouble,
  ChevronLeft,
  ChevronRight,
  Expand,
  MapPin,
  Maximize2,
  Sparkles,
  Users,
} from 'lucide-react';
import { ACCOMMODATIONS, type Accommodation } from '../../data/accommodations';
import {
  AccommodationFilterBar,
  type AccommodationFilters,
} from '../accommodations/AccommodationFilterBar';
import { LightboxGallery } from '../accommodations/LightboxGallery';
import { OptimizedImage } from '../ui/OptimizedImage';

export const AwwwardsAccommodationShowcase: React.FC = () => {
  const [filters, setFilters] = useState<AccommodationFilters>({
    location: 'all',
    guests: 'all',
    pmrOnly: false,
    twoBathroomsOnly: false,
  });
  const [selectedSlug, setSelectedSlug] = useState<string>(ACCOMMODATIONS[0].slug);
  const [activePhotoIdx, setActivePhotoIdx] = useState<number>(0);
  const [lightboxState, setLightboxState] = useState<{
    images: string[];
    title: string;
    index: number | null;
  }>({ images: [], title: '', index: null });

  const filtered = useMemo(() => {
    return ACCOMMODATIONS.filter((acc) => {
      if (filters.location !== 'all' && acc.location !== filters.location) return false;
      if (filters.pmrOnly && !acc.isPmrAdapted) return false;
      if (filters.twoBathroomsOnly && acc.bathroomsCount < 2) return false;
      if (filters.guests === '2-4' && acc.minGuests > 2) return false;
      if (filters.guests === '4-6' && (acc.maxGuests < 4 || acc.minGuests > 6)) return false;
      if (filters.guests === '6-8' && acc.maxGuests < 6) return false;
      return true;
    });
  }, [filters]);

  const activeIdx = useMemo(() => {
    const idx = filtered.findIndex((a) => a.slug === selectedSlug);
    return idx >= 0 ? idx : 0;
  }, [filtered, selectedSlug]);

  const activeHouse: Accommodation = filtered[activeIdx] || ACCOMMODATIONS[0];

  const showcaseGallery = activeHouse.gallery.slice(0, 5);
  const safePhotoIdx = activePhotoIdx < showcaseGallery.length ? activePhotoIdx : 0;

  const selectHouse = (slug: string) => {
    setSelectedSlug(slug);
    setActivePhotoIdx(0);
  };

  const stepHouse = (dir: -1 | 1) => {
    if (filtered.length <= 1) return;
    const nextIdx = (activeIdx + dir + filtered.length) % filtered.length;
    selectHouse(filtered[nextIdx].slug);
  };

  return (
    <div className="space-y-6">
      {/* Barra de Filtros Sutil */}
      <AccommodationFilterBar
        filters={filters}
        totalMatching={filtered.length}
        onChange={setFilters}
      />

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[#D8CFC2] bg-white p-10 text-center">
          <p className="font-editorial text-2xl text-[#1A1615]">
            Ninguna estancia coincide con esta combinación.
          </p>
          <button
            type="button"
            onClick={() =>
              setFilters({
                location: 'all',
                guests: 'all',
                pmrOnly: false,
                twoBathroomsOnly: false,
              })
            }
            className="mt-4 rounded-full bg-[#4A1521] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F6F3EE] cursor-pointer"
          >
            Mostrar las 10 estancias
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Selector Visual Compacto (en lugar de listaza vertical) */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5 lg:grid-cols-5">
            {filtered.map((house) => {
              const isSelected = house.slug === activeHouse.slug;
              return (
                <button
                  key={house.slug}
                  type="button"
                  onClick={() => selectHouse(house.slug)}
                  className={`group flex items-center gap-2.5 rounded-2xl border p-2 text-left transition-all duration-300 cursor-pointer min-w-0 ${
                    isSelected
                      ? 'border-[#4A1521] bg-[#141110] text-[#F6F3EE] shadow-md'
                      : 'border-[#D8CFC2]/80 bg-white/85 text-[#1A1615] hover:border-[#9A7B56] hover:bg-white'
                  }`}
                >
                  <div className="h-11 w-14 shrink-0 overflow-hidden rounded-xl bg-[#EAE3D9]">
                    <img
                      src={house.heroImage}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-editorial text-[15px] sm:text-base font-medium leading-tight truncate">
                      {house.name.replace(/^\d+\.\s*/, '')}
                    </p>
                    <p
                      className={`mt-0.5 font-technical text-[10px] truncate ${
                        isSelected ? 'text-[#C5A572]' : 'text-[#5C5349]'
                      }`}
                    >
                      {house.capacityLabel.replace(' Personas', ' pax')} · Desde {house.startingPrice} €
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Escenario Protagonista Editorial 50/50 */}
          <article className="grid grid-cols-1 overflow-hidden rounded-3xl border border-[#D8CFC2] bg-white shadow-xl lg:grid-cols-12">
            {/* Galería Izquierda */}
            <div className="lg:col-span-7 flex flex-col bg-[#141110]">
              <div className="relative flex-1">
                <OptimizedImage
                  src={showcaseGallery[safePhotoIdx] || activeHouse.heroImage}
                  alt={`${activeHouse.name} - vista principal`}
                  aspectClassName="aspect-[16/10] lg:h-full lg:min-h-[380px]"
                  priority
                  className="cursor-zoom-in"
                  onClick={() =>
                    setLightboxState({
                      images: activeHouse.gallery,
                      title: activeHouse.name,
                      index: safePhotoIdx,
                    })
                  }
                />

                <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-center justify-between gap-2 p-4 sm:p-5 bg-gradient-to-b from-[#141110]/65 to-transparent">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A572]/45 bg-[#141110]/70 px-3 py-1 font-technical text-[10px] uppercase tracking-[0.16em] text-[#C5A572] backdrop-blur-md">
                    <MapPin className="h-3 w-3" />
                    {activeHouse.location === 'muralla' ? 'Casco Histórico' : 'Entreviñedos'}
                  </span>

                  <div className="flex items-center gap-2">
                    {activeHouse.isPmrAdapted && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#4A1521] px-2.5 py-1 font-technical text-[10px] uppercase tracking-wider text-[#F6F3EE]">
                        <Accessibility className="h-3 w-3" />
                        PMR
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxState({
                          images: activeHouse.gallery,
                          title: activeHouse.name,
                          index: safePhotoIdx,
                        })
                      }
                      className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#141110]/70 px-3 py-1 font-technical text-[10px] uppercase tracking-wider text-white backdrop-blur-md transition hover:bg-[#4A1521] cursor-pointer"
                    >
                      <Expand className="h-3 w-3 text-[#C5A572]" />
                      {activeHouse.gallery.length} fotos
                    </button>
                  </div>
                </div>
              </div>

              {/* 5 Miniaturas Proporcionales */}
              {showcaseGallery.length > 1 && (
                <div className="grid grid-cols-5 gap-1.5 sm:gap-2 border-t border-white/10 bg-[#141110] p-2 sm:p-3">
                  {showcaseGallery.map((imgUrl, idx) => (
                    <button
                      key={imgUrl + idx}
                      type="button"
                      onClick={() => setActivePhotoIdx(idx)}
                      aria-label={`Ver fotografía ${idx + 1} de ${activeHouse.name}`}
                      className={`relative aspect-[16/10] w-full overflow-hidden rounded-lg border-2 transition cursor-pointer ${
                        idx === safePhotoIdx
                          ? 'border-[#C5A572] opacity-100'
                          : 'border-transparent opacity-50 hover:opacity-90'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Ficha Editorial Derecha */}
            <div className="lg:col-span-5 flex flex-col justify-between p-5 sm:p-7 lg:p-8 space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-technical text-[10px] uppercase tracking-[0.2em] text-[#9A7B56]">
                    {String(activeIdx + 1).padStart(2, '0')} / {String(filtered.length).padStart(2, '0')} · {activeHouse.roomsLabel}
                  </span>

                  {filtered.length > 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => stepHouse(-1)}
                        aria-label="Estancia anterior"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D8CFC2] text-[#1A1615] transition hover:border-[#4A1521] hover:text-[#4A1521] cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepHouse(1)}
                        aria-label="Siguiente estancia"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D8CFC2] text-[#1A1615] transition hover:border-[#4A1521] hover:text-[#4A1521] cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1A1615]">
                      {activeHouse.name.replace(/^\d+\.\s*/, '')}
                    </h3>
                    <p className="mt-1 font-technical text-[11px] text-[#9A7B56]">
                      {activeHouse.locationLabel}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#D8CFC2] bg-[#F6F3EE] px-3.5 py-2 text-right">
                    <p className="font-editorial text-lg sm:text-xl font-semibold leading-none text-[#4A1521]">
                      Desde {activeHouse.startingPrice} €
                      <span className="font-sans text-xs font-normal text-[#5C5349]"> / noche</span>
                    </p>
                    <p className="mt-0.5 font-technical text-[9px] uppercase tracking-wider text-[#9A7B56]">
                      Tarifa orientativa
                    </p>
                  </div>
                </div>

                <p className="text-sm sm:text-[15px] leading-relaxed text-[#5C5349]">
                  {activeHouse.shortDescription}
                </p>

                {/* 3 Métricas Esenciales Limpias */}
                <div className="grid grid-cols-2 gap-3 border-y border-[#D8CFC2]/80 py-4">
                  <div>
                    <span className="flex items-center gap-1 font-technical text-[9px] uppercase tracking-widest text-[#9A7B56]">
                      <Maximize2 className="h-3 w-3 shrink-0 text-[#4A1521]" />
                      Superficie
                    </span>
                    <p className="mt-1 font-editorial text-lg font-semibold text-[#1A1615]">
                      {activeHouse.areaLabel}
                    </p>
                  </div>
                  <div>
                    <span className="flex items-center gap-1 font-technical text-[9px] uppercase tracking-widest text-[#9A7B56]">
                      <Users className="h-3 w-3 shrink-0 text-[#4A1521]" />
                      Capacidad
                    </span>
                    <p className="mt-1 font-editorial text-lg font-semibold text-[#1A1615]">
                      {activeHouse.capacityLabel}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <span className="flex items-center gap-1 font-technical text-[9px] uppercase tracking-widest text-[#9A7B56]">
                      <BedDouble className="h-3 w-3 shrink-0 text-[#4A1521]" />
                      Distribución de Camas
                    </span>
                    <p className="mt-1 font-editorial text-base font-semibold leading-snug text-[#1A1615]">
                      {activeHouse.bedsLabel}
                    </p>
                  </div>
                </div>

                {/* Servicios clave discretos */}
                <div className="flex flex-wrap gap-1.5">
                  {activeHouse.amenities.slice(0, 4).map((am) => (
                    <span
                      key={am.label}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F3EE] px-3 py-1 text-[11px] text-[#5C5349]"
                    >
                      <img
                        src={am.iconUrl}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-3.5 w-3.5 object-contain opacity-75"
                      />
                      {am.label}
                    </span>
                  ))}
                  {activeHouse.amenities.length > 4 && (
                    <span className="inline-flex items-center rounded-full bg-[#F6F3EE] px-2.5 py-1 font-technical text-[10px] text-[#9A7B56]">
                      +{activeHouse.amenities.length - 4} más
                    </span>
                  )}
                </div>
              </div>

              {/* Acciones Directas */}
              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <Link
                  to={`/alojamientos/${activeHouse.slug}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-[#1A1615] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#1A1615] transition hover:bg-[#1A1615] hover:text-[#F6F3EE]"
                >
                  Ver Estancia
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  to={`${activeHouse.bookingRoute}?casa=${activeHouse.slug}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#4A1521] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F6F3EE] shadow-md transition hover:bg-[#631D2C]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#C5A572]" />
                  Reservar
                </Link>
              </div>
            </div>
          </article>
        </div>
      )}

      <LightboxGallery
        images={lightboxState.images}
        activeIndex={lightboxState.index}
        title={lightboxState.title}
        onClose={() => setLightboxState((prev) => ({ ...prev, index: null }))}
        onChangeIndex={(idx) => setLightboxState((prev) => ({ ...prev, index: idx }))}
      />
    </div>
  );
};
