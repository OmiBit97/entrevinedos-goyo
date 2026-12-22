import React from 'react';
import { Accessibility, RotateCcw } from 'lucide-react';

export interface AccommodationFilters {
  location: 'all' | 'finca' | 'muralla';
  guests: 'all' | '2-4' | '4-6' | '6-8';
  pmrOnly: boolean;
  twoBathroomsOnly: boolean;
}

interface AccommodationFilterBarProps {
  filters: AccommodationFilters;
  totalMatching: number;
  onChange: (next: AccommodationFilters) => void;
}

export const AccommodationFilterBar: React.FC<AccommodationFilterBarProps> = ({
  filters,
  totalMatching,
  onChange,
}) => {
  const hasActiveFilter =
    filters.location !== 'all' ||
    filters.guests !== 'all' ||
    filters.pmrOnly ||
    filters.twoBathroomsOnly;

  return (
    <div className="flex flex-col gap-2.5 sm:gap-3.5 border-b border-[#D8CFC2]/80 pb-4 sm:pb-5 lg:flex-row lg:items-center lg:justify-between">
      {/* Pestañas sutiles de entorno (1 sola línea deslizable en móvil) */}
      <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar">
        {[
          { id: 'all', label: 'Todas (11)' },
          { id: 'finca', label: 'Entreviñedos (9)' },
          { id: 'muralla', label: 'La Muralla (2)' },
        ].map((opt) => {
          const active = filters.location === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() =>
                onChange({
                  ...filters,
                  location: opt.id as AccommodationFilters['location'],
                })
              }
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 sm:px-4 py-2 text-xs font-medium transition-all cursor-pointer ${
                active
                  ? 'bg-[#4A1521] text-[#F6F3EE] shadow-sm'
                  : 'bg-[#EAE3D9]/55 text-[#5C5349] hover:bg-[#EAE3D9] hover:text-[#1A1615]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Filtros secundarios discretos: 1 sola fila táctil en móvil */}
      <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
        {[
          { id: 'all', label: 'Capacidades' },
          { id: '2-4', label: '2–4 pers.' },
          { id: '4-6', label: '4–6 pers.' },
          { id: '6-8', label: '6–8 pers.' },
        ].map((opt) => {
          const active = filters.guests === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() =>
                onChange({
                  ...filters,
                  guests: opt.id as AccommodationFilters['guests'],
                })
              }
              className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-medium transition-all cursor-pointer ${
                active
                  ? 'border-[#1A1615] bg-[#1A1615] text-[#F6F3EE]'
                  : 'border-[#D8CFC2] bg-white/80 text-[#5C5349] hover:border-[#9A7B56] hover:text-[#1A1615]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}

        <span className="hidden sm:inline-block h-4 w-px bg-[#D8CFC2] mx-0.5" aria-hidden="true" />

        <button
          type="button"
          onClick={() => onChange({ ...filters, pmrOnly: !filters.pmrOnly })}
          className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-all cursor-pointer ${
            filters.pmrOnly
              ? 'border-[#4A1521] bg-[#4A1521] text-[#F6F3EE]'
              : 'border-[#D8CFC2] bg-white/80 text-[#5C5349] hover:border-[#9A7B56] hover:text-[#1A1615]'
          }`}
        >
          <Accessibility className="h-3 w-3" />
          PMR
        </button>

        <button
          type="button"
          onClick={() =>
            onChange({ ...filters, twoBathroomsOnly: !filters.twoBathroomsOnly })
          }
          className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-medium transition-all cursor-pointer ${
            filters.twoBathroomsOnly
              ? 'border-[#4A1521] bg-[#4A1521] text-[#F6F3EE]'
              : 'border-[#D8CFC2] bg-white/80 text-[#5C5349] hover:border-[#9A7B56] hover:text-[#1A1615]'
          }`}
        >
          2+ Baños
        </button>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={() =>
              onChange({
                location: 'all',
                guests: 'all',
                pmrOnly: false,
                twoBathroomsOnly: false,
              })
            }
            title={`Mostrando ${totalMatching} estancias · Limpiar filtros`}
            className="shrink-0 whitespace-nowrap inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-medium text-[#4A1521] hover:bg-[#EAE3D9]/60 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Limpiar
          </button>
        )}
      </div>
    </div>
  );
};
