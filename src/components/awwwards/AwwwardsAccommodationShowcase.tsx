import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { ACCOMMODATIONS } from '../../data/accommodations';
import { AccommodationCard } from '../accommodations/AccommodationCard';
import {
  AccommodationFilterBar,
  type AccommodationFilters,
} from '../accommodations/AccommodationFilterBar';
import { LightboxGallery } from '../accommodations/LightboxGallery';

interface AwwwardsAccommodationShowcaseProps {
  /** En la Home mostramos inicialmente 6 tarjetas grandes (2 filas de 3 en PC) con botón para desplegar las 10; en /alojamientos mostramos las 10 directamente. */
  initialDesktopLimit?: number;
}

export const AwwwardsAccommodationShowcase: React.FC<AwwwardsAccommodationShowcaseProps> = ({
  initialDesktopLimit,
}) => {
  const [filters, setFilters] = useState<AccommodationFilters>({
    location: 'all',
    guests: 'all',
    pmrOnly: false,
    twoBathroomsOnly: false,
  });
  const [showAllDesktop, setShowAllDesktop] = useState<boolean>(!initialDesktopLimit);
  const [lightboxState, setLightboxState] = useState<{
    images: string[];
    title: string;
    index: number | null;
  }>({ images: [], title: '', index: null });

  const hasActiveFilter =
    filters.location !== 'all' ||
    filters.guests !== 'all' ||
    filters.pmrOnly ||
    filters.twoBathroomsOnly;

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

  const shouldSliceDesktop =
    Boolean(initialDesktopLimit) &&
    !showAllDesktop &&
    !hasActiveFilter &&
    filtered.length > (initialDesktopLimit || 0);

  const visibleHouses = shouldSliceDesktop
    ? filtered.slice(0, initialDesktopLimit)
    : filtered;

  return (
    <div className="space-y-6 sm:space-y-8">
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
            Mostrar las {ACCOMMODATIONS.length} estancias
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Indicador táctil discreto solo en móvil */}
          <p className="flex items-center justify-between font-technical text-[10px] uppercase tracking-[0.18em] text-[#9A7B56] md:hidden">
            <span>{filtered.length} estancias</span>
            <span>Desliza para explorar →</span>
          </p>

          {/* Móvil (< md): Carrusel horizontal de tarjetas grandes sin scroll vertical eterno
              Tablet (md): Cuadrícula amplia de 2 tarjetas grandes por fila
              PC (lg+): Cuadrícula elegante de 3 tarjetas grandes por fila con foto protagonista */}
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 no-scrollbar md:hidden">
            {filtered.map((house, idx) => (
              <div
                key={house.slug}
                className="w-[85vw] max-w-[340px] shrink-0 snap-start"
              >
                <AccommodationCard
                  accommodation={house}
                  priority={idx < 2}
                  onOpenLightbox={(images, title, startIndex) =>
                    setLightboxState({ images, title, index: startIndex })
                  }
                />
              </div>
            ))}
          </div>

          <div className="hidden md:grid md:grid-cols-2 md:gap-6 lg:grid-cols-3 lg:gap-7">
            {visibleHouses.map((house, idx) => (
              <AccommodationCard
                key={house.slug}
                accommodation={house}
                priority={idx < 3}
                onOpenLightbox={(images, title, startIndex) =>
                  setLightboxState({ images, title, index: startIndex })
                }
              />
            ))}
          </div>

          {/* Botón elegante en PC/Tablet (solo en Home cuando hay 10 y mostramos 6 inicialmente) */}
          {Boolean(initialDesktopLimit) &&
            !hasActiveFilter &&
            filtered.length > (initialDesktopLimit || 0) && (
              <div className="hidden md:flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setShowAllDesktop((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#1A1615] bg-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#1A1615] shadow-sm transition hover:bg-[#1A1615] hover:text-[#F6F3EE] cursor-pointer"
                >
                  {showAllDesktop ? (
                    <>
                      <span>Recoger vista destacada</span>
                      <ChevronUp className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      <span>Mostrar las {filtered.length} estancias</span>
                      <ChevronDown className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            )}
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
