import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { SITE_METADATA } from '../data/siteMetadata';
import '../styles/misterplan-theme.css';

declare global {
  interface Window {
    Budget?: unknown;
    BDG2_startBudgetV2?: () => unknown;
  }
}

const MRPLAN_CONFIRM_SCRIPT_ID = 'fev-mrplan-confirm-loader';

export const MisterPlanConfirmationPage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = containerRef.current;
    if (!host) return;

    // Si ya veníamos de otra vista SPA con TindexDB cargado, forzamos carga limpia única
    if (
      typeof (window as unknown as Record<string, unknown>).TindexDB !== 'undefined' &&
      !document.getElementById(MRPLAN_CONFIRM_SCRIPT_ID)
    ) {
      window.location.reload();
      return;
    }

    if (document.getElementById(MRPLAN_CONFIRM_SCRIPT_ID)) {
      if (typeof window.BDG2_startBudgetV2 === 'function') {
        window.Budget = null;
        try {
          window.BDG2_startBudgetV2();
        } catch {
          // ignore
        }
      }
      return;
    }

    window.Budget = null;
    const script = document.createElement('script');
    script.id = MRPLAN_CONFIRM_SCRIPT_ID;
    script.type = 'text/javascript';
    script.src = SITE_METADATA.bookingWidget.confirmBudgetScriptUrl;
    script.async = true;
    host.appendChild(script);
  }, []);

  return (
    <main className="min-h-screen bg-[#F6F3EE] pt-24 sm:pt-28 pb-16 sm:pb-20 text-[#1A1615]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
        {/* Cabecera idéntica a la página de reserva de alojamiento */}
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
              Finaliza tu reserva directa
            </h1>
            <p className="mt-1.5 text-sm text-[#5C5349]">
              Confirmación oficial y pasarela segura · Sin comisiones de intermediarios.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 rounded-full border border-[#D8CFC2] bg-white px-4 py-2 text-xs shadow-sm">
            <span className="inline-flex items-center gap-1.5 text-[#5C5349]">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#C5A572] font-technical text-[10px] font-bold text-[#141110]">
                ✓
              </span>
              Estancia
            </span>
            <span className="text-[#D8CFC2]">/</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#4A1521]">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#4A1521] font-technical text-[10px] font-bold text-[#F6F3EE]">
                2
              </span>
              Datos y Pago Seguro
            </span>
          </div>
        </div>

        {/* Contenedor oficial MisterPlan con estética unificada Finca Entreviñedos (tarjetas sobre #F6F3EE) */}
        <div className="mt-6 sm:mt-8 fev-mrplan-confirmation-wrapper">
          <div
            ref={containerRef}
            className="elp_Contenido TBudgetV2Inc_Confirmacion_evnt min-h-[60vh] w-full"
          />
        </div>

        {/* Garantía y Asistencia Directa (idéntica a BookingPortalPage) */}
        <div className="mt-8 flex flex-col sm:flex-row flex-wrap items-start sm:items-center justify-between gap-4 rounded-2xl border border-[#D8CFC2] bg-white p-5 text-xs text-[#5C5349] shadow-sm">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#4A1521]" />
            <span>
              ¿Necesitas ayuda para completar tu reserva o añadir una{' '}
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
              href={`https://wa.me/${SITE_METADATA.contact.whatsappNumber}?text=${encodeURIComponent('Hola Finca Entreviñedos, necesito ayuda con mi reserva directa.')}`}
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
