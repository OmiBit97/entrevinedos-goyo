import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, KeyRound, MessageCircle, Phone, ShieldCheck, Wifi } from 'lucide-react';
import { SITE_METADATA } from '../data/siteMetadata';
import '../styles/misterplan-theme.css';

declare global {
  interface Window {
    Budget?: unknown;
    BDG2_startBudgetV2?: () => unknown;
  }
}

const MRPLAN_CONFIRM_SCRIPT_ID = 'fev-mrplan-confirm-loader';
const REDSYS_INSITE_SCRIPT_ID = 'fev-redsys-insite-preload';
const REDSYS_INSITE_SCRIPT_URL = 'https://sis.redsys.es/sis/NC/redsysV3.js';

export const MisterPlanConfirmationPage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = containerRef.current;
    if (!host) return;

    const boundHeaders = new WeakSet<HTMLElement>();
    const boundInputs = new WeakSet<HTMLElement>();
    let autoOpenedStep3 = false;

    const setCollapsed = (section: HTMLElement, collapsed: boolean) => {
      section.classList.toggle('fev-step-collapsed', collapsed);
      const head = section.querySelector<HTMLElement>(':scope > .page_2_head');
      head?.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    };

    const bindAccordionSection = (section: HTMLElement, defaultCollapsed: boolean) => {
      const head = section.querySelector<HTMLElement>(':scope > .page_2_head');
      if (!head || boundHeaders.has(head)) return;
      boundHeaders.add(head);

      setCollapsed(section, defaultCollapsed);
      head.setAttribute('role', 'button');
      head.setAttribute('tabindex', '0');

      const toggle = () => {
        const nextCollapsed = !section.classList.contains('fev-step-collapsed');
        setCollapsed(section, nextCollapsed);
        if (!nextCollapsed) {
          window.setTimeout(() => {
            section.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 80);
        }
      };

      head.addEventListener('click', toggle);
      head.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });
    };

    const setupProgressiveSteps = () => {
      const step1 = host.querySelector<HTMLElement>('#bdg2PreViewInc_V2');
      const step2 = host.querySelector<HTMLElement>('#bdg2DatosCliente');
      const step3 = host.querySelector<HTMLElement>('#bdg2ModoPago');

      // 01 Conceptos empieza abierto; 02 Datos personales y 03 Modalidad de pago empiezan cerrados
      if (step1) bindAccordionSection(step1, false);
      if (step2) bindAccordionSection(step2, true);
      if (step3) bindAccordionSection(step3, true);

      // Botón rápido "Continuar a Datos personales" en el pie de 01 Conceptos
      if (step1 && step2 && !step1.querySelector('.fev-step1-next-btn')) {
        const footer = step1.querySelector<HTMLElement>('.page2_sub_main1');
        if (footer) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'fev-step1-next-btn';
          btn.textContent = 'Continuar a tus datos →';
          btn.addEventListener('click', () => {
            step1.classList.add('fev-step-done');
            setCollapsed(step1, true);
            setCollapsed(step2, false);
            window.setTimeout(() => {
              step2.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 80);
          });
          footer.prepend(btn);
        }
      }

      // En Modalidad de pago dejamos únicamente el compromiso de pago (sin horarios de check-in/out ni normas de la casa)
      if (step3) {
        step3
          .querySelectorAll<HTMLElement>('.bdg_condiciones_tarjeta')
          .forEach((box) => {
            if (box.dataset.fevTrimmed === '1') return;
            const raw = box.textContent || '';
            const cutRegex = /Horario\s+de\s+(?:recepci[oó]n\s+)?Check-?in|Horario\s+de\s+Check-?out|NORMAS\s+DE\s+LA\s+CASA/i;
            const match = cutRegex.exec(raw);
            if (match && match.index > 0) {
              box.textContent = raw.slice(0, match.index).trim();
              box.dataset.fevTrimmed = '1';
            }
          });
      }

      // Al completar los campos obligatorios (*) de 02 Datos personales, abrir 03 Modalidad de pago
      if (step2 && step3) {
        const requiredInputs: HTMLInputElement[] = [];
        step2.querySelectorAll<HTMLElement>('form.form-horizontal > .form-group').forEach((grp) => {
          const labelText = grp.querySelector('label')?.textContent || '';
          const input = grp.querySelector<HTMLInputElement>('input');
          if (input && labelText.includes('(*)')) {
            requiredInputs.push(input);
          }
        });

        const checkStep2Complete = () => {
          if (requiredInputs.length === 0) return;
          const allFilled = requiredInputs.every((inp) => {
            const val = inp.value.trim();
            if (inp.type === 'email' || inp.id.toLowerCase().includes('email')) {
              return val.includes('@') && val.includes('.');
            }
            return val.length >= 2;
          });

          step2.classList.toggle('fev-step-done', allFilled);
          if (allFilled && !autoOpenedStep3) {
            autoOpenedStep3 = true;
            setCollapsed(step3, false);
            window.setTimeout(() => {
              step3.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 120);
          }
        };

        requiredInputs.forEach((inp) => {
          if (boundInputs.has(inp)) return;
          boundInputs.add(inp);
          inp.addEventListener('input', checkStep2Complete);
          inp.addEventListener('blur', checkStep2Complete);
        });
      }
    };

    const observer = new MutationObserver(setupProgressiveSteps);
    observer.observe(host, { childList: true, subtree: true });
    setupProgressiveSteps();

    return () => observer.disconnect();
  }, []);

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

    // Precargamos el SDK oficial Redsys InSite V3 antes de TBudgetV2Inc para que window.getInSiteForm
    // esté disponible en cuanto MisterPlan inyecte por AJAX el contenedor MrPayment (#bdg_div_form_pago_MrPayment_*)
    if (!document.getElementById(REDSYS_INSITE_SCRIPT_ID)) {
      const redsysScript = document.createElement('script');
      redsysScript.id = REDSYS_INSITE_SCRIPT_ID;
      redsysScript.type = 'text/javascript';
      redsysScript.src = REDSYS_INSITE_SCRIPT_URL;
      redsysScript.async = true;
      document.head.appendChild(redsysScript);
    }

    const script = document.createElement('script');
    script.id = MRPLAN_CONFIRM_SCRIPT_ID;
    script.type = 'text/javascript';
    script.src = SITE_METADATA.bookingWidget.confirmBudgetScriptUrl;
    script.async = true;
    host.appendChild(script);
  }, []);

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F6F3EE] pt-24 sm:pt-28 pb-16 sm:pb-20 text-[#1A1615]">
      <div className="mx-auto max-w-6xl min-w-0 px-4 sm:px-6 md:px-8">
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
        <div className="mt-6 sm:mt-8 min-w-0 max-w-full overflow-x-hidden fev-mrplan-confirmation-wrapper">
          <div
            ref={containerRef}
            className="elp_Contenido TBudgetV2Inc_Confirmacion_evnt min-h-[60vh] w-full min-w-0 max-w-full"
          />
        </div>

        {/* Acceso directo a Portal de Huéspedes, Check-In y Normas de la Casa */}
        <div className="mt-8 rounded-2xl border border-[#D8CFC2] bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-technical text-[10px] uppercase tracking-[0.2em] text-[#9A7B56]">
                Portal Digital del Huésped · Tras confirmar tu estancia
              </p>
              <p className="mt-1 text-sm text-[#1A1615] font-medium">
                Accede a los horarios de Check-In/Out, normas de la casa y guía completa de llegada
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/huespedes"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#4A1521] px-4 py-2 font-technical text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F6F3EE] transition hover:bg-[#631D2C]"
              >
                <KeyRound className="h-3.5 w-3.5 text-[#C5A572]" />
                Portal Huéspedes
              </Link>
              <Link
                to="/check-in"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D8CFC2] bg-[#F6F3EE] px-4 py-2 font-technical text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1A1615] transition hover:border-[#4A1521] hover:text-[#4A1521]"
              >
                Guía Check-In
              </Link>
              <Link
                to="/normas"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D8CFC2] bg-[#F6F3EE] px-4 py-2 font-technical text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1A1615] transition hover:border-[#4A1521] hover:text-[#4A1521]"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#9A7B56]" />
                Normas
              </Link>
              <Link
                to="/clave-wifi"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D8CFC2] bg-[#F6F3EE] px-4 py-2 font-technical text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1A1615] transition hover:border-[#4A1521] hover:text-[#4A1521]"
              >
                <Wifi className="h-3.5 w-3.5 text-[#9A7B56]" />
                Wi-Fi
              </Link>
            </div>
          </div>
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
