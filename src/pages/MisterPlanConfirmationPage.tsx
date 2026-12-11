import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Phone, ShieldCheck } from 'lucide-react';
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
    <main className="min-h-screen bg-[#F6F3EE] text-[#1A1615]">
      {/* Barra superior limpia y sin interferencias para la página oficial de confirmación */}
      <header className="border-b border-[#EAE3D9] bg-[#141110] px-4 py-3.5 text-[#F6F3EE] sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-technical text-[11px] uppercase tracking-[0.15em] text-[#C5A572] transition hover:border-[#C5A572] hover:bg-[#C5A572] hover:text-[#141110]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Volver a Finca Entreviñedos
            </Link>
            <img
              src={SITE_METADATA.assets.logoLight}
              alt={SITE_METADATA.brandName}
              className="hidden sm:block h-8 w-auto object-contain"
            />
          </div>

          <div className="flex items-center gap-4 text-xs text-[#D8CFC2]/85">
            <span className="hidden md:inline-flex items-center gap-1.5 text-[#C5A572]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Paso 2 · Confirmación y Pago Oficial Seguro
            </span>
            <a
              href={`tel:${SITE_METADATA.contact.primaryPhone}`}
              className="inline-flex items-center gap-1.5 hover:text-[#C5A572]"
            >
              <Phone className="h-3.5 w-3.5 text-[#C5A572]" />
              {SITE_METADATA.contact.primaryPhoneFormatted}
            </a>
          </div>
        </div>
      </header>

      {/* Capa oficial exigida por MisterPlan enmarcada en tarjeta editorial limpia */}
      <div className="mx-auto max-w-6xl px-3 py-6 sm:px-6 sm:py-10">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-technical text-[10px] uppercase tracking-[0.22em] text-[#9A7B56]">
              Finca Entreviñedos · Bodegas Marcos
            </p>
            <h1 className="mt-1 font-editorial text-3xl sm:text-4xl font-medium text-[#1A1615]">
              Finaliza tu reserva directa
            </h1>
          </div>
          <span className="font-technical text-[11px] text-[#5C5349]">
            Conexión cifrada oficial · Sin comisiones
          </span>
        </div>

        <div className="fev-mrplan-confirmation-wrapper rounded-3xl border border-[#D8CFC2] bg-white p-4 sm:p-7 shadow-xl">
          <div
            ref={containerRef}
            className="elp_Contenido TBudgetV2Inc_Confirmacion_evnt min-h-[60vh] w-full"
          />
        </div>
      </div>
    </main>
  );
};
