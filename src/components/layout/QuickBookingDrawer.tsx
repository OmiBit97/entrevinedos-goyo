import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, MessageCircle, Phone, Users, X } from 'lucide-react';
import { ACCOMMODATIONS } from '../../data/accommodations';
import { SITE_METADATA } from '../../data/siteMetadata';
import { OptimizedImage } from '../ui/OptimizedImage';

interface QuickBookingDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QuickBookingDrawer: React.FC<QuickBookingDrawerProps> = ({ isOpen, onClose }) => {
  const [guests, setGuests] = useState<number>(4);
  const [zone, setZone] = useState<'all' | 'finca' | 'muralla'>('all');
  const [checkIn, setCheckIn] = useState<string>('');
  const [checkOut, setCheckOut] = useState<string>('');

  const matchingHouses = useMemo(() => {
    return ACCOMMODATIONS.filter((acc) => {
      if (zone !== 'all' && acc.location !== zone) return false;
      if (guests > 8) return acc.location === 'muralla' || acc.maxGuests >= 8;
      return guests >= 1 && guests <= acc.maxGuests;
    });
  }, [guests, zone]);

  const buildBookingUrl = (baseRoute: string, slug?: string) => {
    const params = new URLSearchParams();
    if (slug) params.set('casa', slug);
    if (checkIn) params.set('entrada', checkIn);
    if (checkOut) params.set('salida', checkOut);
    if (guests) params.set('huespedes', String(guests));
    const qs = params.toString();
    return qs ? `${baseRoute}?${qs}` : baseRoute;
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Conserje de Reserva de Alojamientos"
      className="fixed inset-0 z-50 flex justify-end bg-[#141110]/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex h-dvh w-full max-w-2xl flex-col justify-between overflow-y-auto bg-[#F6F3EE] text-[#1A1615] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-center justify-between gap-3 border-b border-[#D8CFC2] px-4 sm:px-6 py-4 sm:py-5 bg-[#EAE3D9]/50">
            <div className="min-w-0">
              <p className="font-technical text-[10px] uppercase tracking-[0.22em] text-[#9A7B56]">
                Conserje de Estancias · Peñafiel
              </p>
              <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#1A1615]">
                Reserva tu Alojamiento
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar panel de reserva"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D8CFC2] bg-[#F6F3EE] text-[#1A1615] transition hover:border-[#4A1521] hover:text-[#4A1521] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Controles de Selección sin fricción */}
          <div className="space-y-4 sm:space-y-5 border-b border-[#D8CFC2] p-4 sm:p-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 font-technical text-[10px] uppercase tracking-[0.18em] text-[#5C5349]">
                  <Calendar className="h-3.5 w-3.5 text-[#4A1521]" />
                  Fecha de Entrada
                </span>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[#D8CFC2] bg-white px-3.5 py-2.5 text-sm text-[#1A1615] focus:border-[#4A1521] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 font-technical text-[10px] uppercase tracking-[0.18em] text-[#5C5349]">
                  <Calendar className="h-3.5 w-3.5 text-[#4A1521]" />
                  Fecha de Salida
                </span>
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[#D8CFC2] bg-white px-3.5 py-2.5 text-sm text-[#1A1615] focus:border-[#4A1521] focus:outline-none"
                />
              </label>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-technical text-[10px] uppercase tracking-[0.18em] text-[#5C5349]">
                  <Users className="h-3.5 w-3.5 text-[#4A1521]" />
                  Huéspedes ({guests} {guests === 1 ? 'persona' : 'personas'})
                </span>
                <span className="text-[11px] text-[#9A7B56]">
                  Niños &lt; 2 años gratis
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {[2, 4, 6, 8, 12, 16].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setGuests(num)}
                    className={`rounded-full px-3.5 py-1.5 font-technical text-xs transition cursor-pointer ${
                      guests === num
                        ? 'bg-[#4A1521] text-[#F6F3EE]'
                        : 'border border-[#D8CFC2] bg-white text-[#1A1615] hover:border-[#9A7B56]'
                    }`}
                  >
                    {num === 16 ? 'Hasta 16 (Muralla I+II)' : `${num} Pers.`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-2 flex items-center gap-1.5 font-technical text-[10px] uppercase tracking-[0.18em] text-[#5C5349]">
                <MapPin className="h-3.5 w-3.5 text-[#4A1521]" />
                Ubicación Preferida
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'all', label: 'Todas' },
                  { id: 'finca', label: 'Entreviñedos' },
                  { id: 'muralla', label: 'La Muralla' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setZone(opt.id as 'all' | 'finca' | 'muralla')}
                    className={`rounded-xl px-3 py-2 text-xs font-medium transition cursor-pointer ${
                      zone === opt.id
                        ? 'bg-[#1A1615] text-[#F6F3EE]'
                        : 'border border-[#D8CFC2] bg-white text-[#1A1615] hover:border-[#9A7B56]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Cuadrícula de Tarjetas Grandes Recomendadas */}
          <div className="p-4 sm:p-6 space-y-3.5">
            <div className="space-y-1">
              <p className="font-technical text-[11px] uppercase tracking-[0.18em] text-[#5C5349]">
                Estancias recomendadas ({matchingHouses.length})
              </p>
              {guests > 8 && (
                <p className="text-xs text-[#9A7B56]">
                  Para grupos de {guests} personas recomendamos combinar La Muralla I + II (hasta 16 plazas juntas) o varias casas contiguas en la Finca.
                </p>
              )}
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {matchingHouses.map((house) => {
                const cleanName = house.name.replace(/^\d+\.\s*/, '');
                return (
                  <div
                    key={house.slug}
                    className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#D8CFC2] bg-white shadow-sm transition hover:border-[#9A7B56] hover:shadow-md"
                  >
                    <div>
                      <Link to={`/alojamientos/${house.slug}`} onClick={onClose} className="block">
                        <OptimizedImage
                          src={house.heroImage}
                          alt={cleanName}
                          aspectClassName="aspect-[16/10]"
                          className="transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </Link>
                      <div className="p-4">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-editorial text-xl font-semibold text-[#1A1615]">
                            {cleanName}
                          </h3>
                          <span className="font-technical text-[11px] font-semibold text-[#4A1521]">
                            Desde {house.startingPrice} €
                          </span>
                        </div>
                        <p className="mt-1 font-technical text-[11px] text-[#9A7B56]">
                          {house.areaLabel} · {house.capacityLabel} · {house.roomsLabel}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 border-t border-[#EAE3D9] px-4 py-3">
                      <Link
                        to={`/alojamientos/${house.slug}`}
                        onClick={onClose}
                        className="flex-1 rounded-full border border-[#1A1615] px-3 py-2 text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1A1615] transition hover:bg-[#1A1615] hover:text-[#F6F3EE]"
                      >
                        Ver ficha
                      </Link>
                      <Link
                        to={buildBookingUrl(house.bookingRoute, house.slug)}
                        onClick={onClose}
                        className="flex-1 inline-flex items-center justify-center gap-1 rounded-full bg-[#4A1521] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F6F3EE] transition hover:bg-[#631D2C]"
                      >
                        Reservar
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer de acción directa */}
        <div className="border-t border-[#D8CFC2] bg-[#EAE3D9]/70 p-4 sm:p-6 space-y-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <Link
              to={buildBookingUrl('/reserva-finca')}
              onClick={onClose}
              className="flex items-center justify-center gap-2 rounded-full bg-[#4A1521] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F6F3EE] transition hover:bg-[#631D2C]"
            >
              Reserva en la Finca
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to={buildBookingUrl('/reserva-muralla')}
              onClick={onClose}
              className="flex items-center justify-center gap-2 rounded-full border border-[#1A1615] bg-[#F6F3EE] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#1A1615] transition hover:bg-[#1A1615] hover:text-[#F6F3EE]"
            >
              Reserva en La Muralla
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center text-xs text-[#5C5349]">
            <a
              href={`tel:${SITE_METADATA.contact.primaryPhone}`}
              className="inline-flex items-center gap-1.5 hover:text-[#4A1521]"
            >
              <Phone className="h-3.5 w-3.5 shrink-0" />
              <span>{SITE_METADATA.contact.primaryPhoneFormatted}</span>
            </a>
            <a
              href={`https://wa.me/${SITE_METADATA.contact.whatsappNumber}?text=${encodeURIComponent(`Hola Finca Entreviñedos, consulto disponibilidad para ${guests} personas${checkIn ? ` del ${checkIn} al ${checkOut || '...'}` : ''}.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-[#4A1521] hover:underline"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0" />
              <span>WhatsApp directo</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
