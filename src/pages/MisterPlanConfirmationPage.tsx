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

export const MisterPlanConfirmationPage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = containerRef.current;
    if (!host) return;

    host.innerHTML = '';
    // Reiniciamos la instancia global Budget por si el usuario llega por navegación SPA
    window.Budget = null;

    if (typeof window.BDG2_startBudgetV2 === 'function') {
      try {
        window.BDG2_startBudgetV2();
      } catch {
        // fallback al script oficial
      }
      return;
    }

    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = SITE_METADATA.bookingWidget.confirmBudgetScriptUrl;
    script.async = true;
    host.appendChild(script);

    return () => {
      host.innerHTML = '';
    };
  }, []);

  return (
    <main className="min-h-screen bg-white text-[#1A1615]">
      {/* Barra superior limpia y sin interferencias para la página en blanco de confirmación */}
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
              Pasarela Oficial Segura · Reserva Directa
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

      {/* Capa oficial exigida por MisterPlan: elp_Contenido TBudgetV2Inc_Confirmacion_evnt */}
      <div className="fev-mrplan-confirmation-wrapper mx-auto max-w-6xl px-3 py-6 sm:px-6 sm:py-10">
        <div
          ref={containerRef}
          className="elp_Contenido TBudgetV2Inc_Confirmacion_evnt min-h-[60vh] w-full"
        />
      </div>
    </main>
  );
};
