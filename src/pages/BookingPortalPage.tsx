import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { ACCOMMODATIONS } from '../data/accommodations';
import { SITE_METADATA } from '../data/siteMetadata';
import { MisterPlanEngine } from '../components/booking/MisterPlanEngine';

interface BookingPortalPageProps {
  mode: 'finca' | 'muralla';
}

function computeNightsFromParams(inDate?: string, outDate?: string): number {
  if (!inDate || !outDate) return 2;
  const start = new Date(`${inDate}T12:00:00`);
  const end = new Date(`${outDate}T12:00:00`);
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff >= 1 && diff <= 30 ? diff : 2;
}

export const BookingPortalPage: React.FC<BookingPortalPageProps> = ({ mode }) => {
  const [searchParams] = useSearchParams();
  const casaSlug = searchParams.get('casa') || undefined;
  const unidadId = searchParams.get('unidad') || undefined;
  const entradaParam = searchParams.get('entrada') || undefined;
  const salidaParam = searchParams.get('salida') || undefined;
  const huespedesRaw = searchParams.get('huespedes');
  const huespedesParam = huespedesRaw ? Number(huespedesRaw) || 2 : 2;

  const nightsParam = useMemo(
    () => computeNightsFromParams(entradaParam, salidaParam),
    [entradaParam, salidaParam],
  );

  const isMuralla = mode === 'muralla';
  const preselectedHouse = casaSlug
    ? ACCOMMODATIONS.find((a) => a.slug === casaSlug)
    : undefined;
  const preselectedUnit =
    unidadId && preselectedHouse?.subUnits
      ? preselectedHouse.subUnits.find((u) => u.id === unidadId)
      : undefined;

  const zoneHouses = ACCOMMODATIONS.filter((a) =>
    isMuralla ? a.location === 'muralla' : a.location === 'finca',
  );

  return (
    <main className="min-h-screen bg-[#F6F3EE] pt-24 sm:pt-28 pb-16 sm:pb-20 text-[#1A1615]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end justify-between gap-4 border-b border-[#D8CFC2] pb-6">
          <div>
            <Link
              to="/alojamientos"
              className="inline-flex items-center gap-2 font-technical text-xs uppercase tracking-[0.16em] text-[#5C5349] hover:text-[#4A1521]"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver a Alojamientos
            </Link>
            <h1 className="mt-3 font-editorial text-3xl sm:text-4xl font-medium md:text-5xl">
              {isMuralla
                ? 'Reserva Oficial · La Muralla (Casco Histórico)'
                : 'Reserva Oficial · Finca Entreviñedos'}
            </h1>
            <p className="mt-1.5 text-sm text-[#5C5349]">
              {preselectedHouse
                ? `Consultando disponibilidad en tiempo real · Estancia de referencia: ${preselectedHouse.name.replace(/^\d+\.\s*/, '')}${preselectedUnit ? ` — ${preselectedUnit.name} (${preselectedUnit.badge})` : ` (${preselectedHouse.capacityLabel} · ${preselectedHouse.startingPriceLabel})`}.`
                : isMuralla
                  ? 'Muralla I y Muralla II en el centro histórico de Peñafiel (capacidad conjunta hasta 16 personas).'
                  : '9 estancias en nuestra propia finca en Peñafiel (8 casas completas y Entreviñedos con 5 habitaciones en suite y cocina común opcional), con vistas al Castillo y piscina de temporada.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/reserva-finca"
              className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition ${
                mode === 'finca'
                  ? 'bg-[#4A1521] text-[#F6F3EE]'
                  : 'border border-[#D8CFC2] bg-white text-[#1A1615] hover:border-[#4A1521]'
              }`}
            >
              Finca Entreviñedos
            </Link>
            <Link
              to="/reserva-muralla"
              className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition ${
                mode === 'muralla'
                  ? 'bg-[#4A1521] text-[#F6F3EE]'
                  : 'border border-[#D8CFC2] bg-white text-[#1A1615] hover:border-[#4A1521]'
              }`}
            >
              La Muralla
            </Link>
          </div>
        </div>

        {/* Referencia rápida de estancias del enclave */}
        <div className="mt-5 flex flex-wrap gap-1.5 sm:gap-2">
          {zoneHouses.map((h) => (
            <Link
              key={h.slug}
              to={`/alojamientos/${h.slug}`}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 sm:px-3.5 py-1.5 text-xs transition ${
                casaSlug === h.slug
                  ? 'border-[#4A1521] bg-[#4A1521] text-[#F6F3EE]'
                  : 'border-[#D8CFC2] bg-white text-[#1A1615] hover:border-[#4A1521]'
              }`}
            >
              <span className="font-semibold">{h.name.replace(/^\d+\.\s*/, '')}</span>
              <span className={casaSlug === h.slug ? 'text-[#C5A572]' : 'text-[#9A7B56]'}>
                · {h.capacityLabel.replace(' Personas', ' pax')} · Desde {h.startingPrice} €
              </span>
            </Link>
          ))}
        </div>

        {/* Motor Oficial MisterPlan (Interfaz Boutique Propia + Puente Oficial) */}
        <div className="mt-6 sm:mt-8">
          <MisterPlanEngine
            variant="page"
            autoLoadResults
            initialEnvironment={isMuralla ? 'muralla' : 'finca'}
            initialHouseSlug={casaSlug}
            initialCheckIn={entradaParam}
            initialCheckOut={salidaParam}
            initialNights={nightsParam}
            initialAdults={huespedesParam}
          />
        </div>

        {/* Garantía y Asistencia Directa */}
        <div className="mt-8 flex flex-col sm:flex-row flex-wrap items-start sm:items-center justify-between gap-4 rounded-2xl border border-[#D8CFC2] bg-white p-5 text-xs text-[#5C5349] shadow-sm">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#4A1521]" />
            <span>
              ¿Necesitas reservar varias casas juntas para un grupo o añadir una{' '}
              <Link to="/catas" className="font-semibold text-[#4A1521] underline">
                Cata con Magia
              </Link>
              ? Te atendemos personalmente:
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={`tel:${SITE_METADATA.contact.primaryPhone}`}
              className="inline-flex items-center gap-1.5 font-semibold text-[#1A1615] hover:text-[#4A1521]"
            >
              <Phone className="h-3.5 w-3.5 text-[#4A1521]" />
              {SITE_METADATA.contact.primaryPhoneFormatted}
            </a>
            <a
              href={`https://wa.me/${SITE_METADATA.contact.whatsappNumber}?text=${encodeURIComponent('Hola Finca Entreviñedos, necesito ayuda con una reserva directa.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-[#4A1521] hover:underline"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp Recepción
            </a>
          </div>
        </div>
      </div>
    </main>
  );
};
