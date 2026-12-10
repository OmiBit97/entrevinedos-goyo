import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, Sparkles, X } from 'lucide-react';
import { SITE_METADATA } from '../../data/siteMetadata';
import '../../styles/misterplan-theme.css';

declare global {
  interface Window {
    jQuery?: unknown;
    TWidget?: unknown;
    iCl?: unknown;
    ews_IniciarExperiencias?: () => void;
    ExperienceSystem?: unknown;
    Budget?: unknown;
  }
}

export interface MisterPlanEngineProps {
  variant?: 'hero' | 'page';
  autoLoadResults?: boolean;
  initialCheckIn?: string;
  initialNights?: number;
  initialAdults?: number;
}

const MRPLAN_SCRIPT_ID = 'fev-mrplan-twidget-loader';
const MRPLAN_JQUERY_ID = 'fev-mrplan-jquery-preload';
const MRPLAN_JQUERY_URL = 'https://www.mrplan.es/experiencias/lib/jquery/lib/jquery-3.3.1.min.js';

/** Próximo viernes con al menos 7 días de margen (respeta el release configurado en MisterPlan). */
function getDefaultCheckIn(): string {
  const base = new Date();
  base.setDate(base.getDate() + 7);
  base.setDate(base.getDate() + ((5 - base.getDay() + 7) % 7));
  const dd = String(base.getDate()).padStart(2, '0');
  const mm = String(base.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${base.getFullYear()}`;
}

function toMrPlanDate(isoDate?: string): string {
  if (!isoDate) return getDefaultCheckIn();
  // Formato DD/MM/YYYY esperado por MisterPlan si viene YYYY-MM-DD
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (match) {
    return `${match[3]}/${match[2]}/${match[1]}`;
  }
  return getDefaultCheckIn();
}

/** Pre-carga jQuery antes del loader oficial para evitar "jQuery is not defined" en jquery-ui. */
function ensureJQuery(onReady: () => void): void {
  if (typeof window.jQuery === 'function') {
    onReady();
    return;
  }
  const existing = document.getElementById(MRPLAN_JQUERY_ID) as HTMLScriptElement | null;
  if (existing) {
    existing.addEventListener('load', onReady, { once: true });
    return;
  }
  const s = document.createElement('script');
  s.id = MRPLAN_JQUERY_ID;
  s.src = MRPLAN_JQUERY_URL;
  s.async = true;
  s.addEventListener('load', onReady, { once: true });
  document.head.appendChild(s);
}

export const MisterPlanEngine: React.FC<MisterPlanEngineProps> = ({
  variant = 'hero',
  autoLoadResults = false,
  initialCheckIn,
  initialNights = 2,
  initialAdults = 2,
}) => {
  const searchLayerHostRef = useRef<HTMLDivElement | null>(null);
  const resultsLayerHostRef = useRef<HTMLDivElement | null>(null);
  const resultsWrapperRef = useRef<HTMLDivElement | null>(null);

  const [widgetReady, setWidgetReady] = useState(false);
  const [hasResults, setHasResults] = useState(variant === 'page' && autoLoadResults);

  useEffect(() => {
    const searchHost = searchLayerHostRef.current;
    const resultsHost = resultsLayerHostRef.current;
    if (!searchHost || !resultsHost) return;

    const confirmationUrl = `${window.location.origin}${SITE_METADATA.bookingWidget.confirmationPath}`;
    const formattedDate = toMrPlanDate(initialCheckIn);
    const safeNights = Math.max(1, Math.min(30, initialNights || 2));
    const safeAdults = Math.max(1, Math.min(16, initialAdults || 2));
    const autoloadFlag = autoLoadResults ? '1' : '0';

    // 1. Montamos exactamente las 2 capas oficiales proporcionadas por MisterPlan
    searchHost.innerHTML = `
      <div
        id="TEwsBuscadorB-1-1-584391-"
        class="TEwsWidgetInc capa_izq ancho_total"
        BudgetV="2"
        mini_preview_V="2"
        url_confirmacion="${confirmationUrl}"
        TEws_Hash="${SITE_METADATA.bookingWidget.tewsHash}"
        TEws_onSearch=""
        TEws_version="10"
        TEws_tipo_widget="2"
        BV7_tipo_inicio="0"
        BV7_cambio_inicio="0"
        TEws_quitar_cabecera="0"
        TEws_iniciar_cerrado="0"
        TEws_bus_texto="0"
        TEws_sel_dispo="0"
        TEws_form_contacto="0"
        TEws_result_in_esl="0"
        TEws_result_in_ext="0"
        TEws_cerrar_buscar="0"
        TEws_ver_resto_casas="0"
        TEws_id_elemento="${SITE_METADATA.bookingWidget.idCasa}"
        TEws_tipo_elemento="1"
        TEws_activar_mas_menos="1"
        TEws_posicion="original"
        TEws_formato="2"
        TEws_formato_ficha="10"
        TEws_CoreSearch_V="7"
        TEws_id_categoria="0"
        TEws_modo="RES"
        TEws_fecha_ini="${formattedDate}"
        TEws_n_noches="${safeNights}"
        TEws_n_adultos="${safeAdults}"
        TEws_n_ninos="0"
        TEws_radio="0"
        TEsw_filtro_exp=""
        TEws_filtro_casa=""
        TEws_autoload="${autoloadFlag}"
        TEws_id_destino="${SITE_METADATA.bookingWidget.idDestino}"
        TEws_id_puntoventa="${SITE_METADATA.bookingWidget.idPuntoVenta}"
        TEws_id_idioma="${SITE_METADATA.bookingWidget.idIdioma}"
        id_idioma="${SITE_METADATA.bookingWidget.idIdioma}"
        TEwsResultadoCoreSearch="TEwsResultCoreSearch-1-1-584391-"
        alt="MisterPlan  - Powered by RuralGest  - http://www.misterplan.es"
        title_NO="MisterPlan  - Powered by RuralGest "
      ></div>
    `;

    resultsHost.innerHTML = `
      <div
        id="TEwsResultCoreSearch-1-1-584391-"
        class="capa_izq TEwsBuscador_Experiencias_evnt"
        style="width: 100%; margin-top: 0px;"
        alt_NO="MisterPlan  - Powered by RuralGest  - http://www.misterplan.es"
        title_NO="MisterPlan  - Powered by RuralGest "
      ></div>
    `;

    // 2. Observamos cuándo MisterPlan inyecta el formulario y los resultados
    const searchTarget = searchHost.querySelector('#TEwsBuscadorB-1-1-584391-');
    const resultsTarget = resultsHost.querySelector('#TEwsResultCoreSearch-1-1-584391-');

    const searchObserver = new MutationObserver(() => {
      if (searchTarget && searchTarget.children.length > 0) {
        setWidgetReady(true);
      }
    });
    if (searchTarget) {
      searchObserver.observe(searchTarget, { childList: true, subtree: true });
    }

    let scrolledOnHeroSearch = false;
    const resultsObserver = new MutationObserver(() => {
      if (!resultsTarget) return;
      const content = resultsTarget.innerHTML.trim();
      const nonEmpty = content.length > 20;
      setHasResults(nonEmpty);
      if (nonEmpty && variant === 'hero' && !scrolledOnHeroSearch) {
        scrolledOnHeroSearch = true;
        window.setTimeout(() => {
          resultsWrapperRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 160);
      }
      if (!nonEmpty) {
        scrolledOnHeroSearch = false;
      }
    });
    if (resultsTarget) {
      resultsObserver.observe(resultsTarget, { childList: true, subtree: true });
    }

    // 3. Carga o reinicialización limpia en navegación SPA
    let cancelled = false;
    let pollTimer: number | undefined;

    const bootOrReinitWidget = () => {
      if (cancelled) return;
      if (
        typeof window.TWidget === 'function' &&
        typeof window.iCl === 'function' &&
        typeof window.ews_IniciarExperiencias === 'function'
      ) {
        try {
          window.Budget = null;
          window.ews_IniciarExperiencias();
        } catch {
          // MisterPlan gestiona internamente el renderizado asíncrono
        }
        return;
      }

      const existingScript = document.getElementById(MRPLAN_SCRIPT_ID);
      if (!existingScript) {
        ensureJQuery(() => {
          if (cancelled || document.getElementById(MRPLAN_SCRIPT_ID)) return;
          const script = document.createElement('script');
          script.id = MRPLAN_SCRIPT_ID;
          script.type = 'text/javascript';
          script.src = SITE_METADATA.bookingWidget.widgetScriptUrl;
          script.async = true;
          document.head.appendChild(script);
        });
      } else {
        // El script principal ya se insertó y está terminando de cargar sub-librerías
        let attempts = 0;
        const waitReady = () => {
          if (cancelled) return;
          attempts += 1;
          if (
            typeof window.TWidget === 'function' &&
            typeof window.iCl === 'function' &&
            typeof window.ews_IniciarExperiencias === 'function'
          ) {
            if (searchTarget && searchTarget.children.length === 0) {
              try {
                window.ews_IniciarExperiencias();
              } catch {
                // ignore
              }
            }
          } else if (attempts < 40) {
            pollTimer = window.setTimeout(waitReady, 200);
          }
        };
        pollTimer = window.setTimeout(waitReady, 200);
      }
    };

    bootOrReinitWidget();

    return () => {
      cancelled = true;
      if (pollTimer) window.clearTimeout(pollTimer);
      searchObserver.disconnect();
      resultsObserver.disconnect();
      searchHost.innerHTML = '';
      resultsHost.innerHTML = '';
    };
  }, [autoLoadResults, initialAdults, initialCheckIn, initialNights, variant]);

  const clearHeroResults = () => {
    const resultsEl = resultsLayerHostRef.current?.querySelector('#TEwsResultCoreSearch-1-1-584391-');
    if (resultsEl) {
      resultsEl.innerHTML = '';
    }
    setHasResults(false);
  };

  const isHero = variant === 'hero';

  return (
    <div
      className={`fev-mrplan-root fev-mrplan-${variant} mx-auto w-full ${
        isHero ? 'max-w-5xl' : 'max-w-6xl'
      } text-left`}
    >
      {/* Contenedor Capa Buscador */}
      <div
        className={
          isHero
            ? 'relative rounded-3xl border border-[#C5A572]/40 bg-[#141110]/88 p-4 sm:p-5 shadow-[0_24px_70px_rgba(0,0,0,0.55)] backdrop-blur-xl'
            : 'relative rounded-3xl border border-[#D8CFC2] bg-[#141110] p-4 sm:p-6 shadow-xl'
        }
      >
        {!widgetReady && (
          <div className="flex items-center justify-center gap-2.5 py-4 text-xs font-technical uppercase tracking-[0.18em] text-[#C5A572]">
            <Sparkles className="h-4 w-4 animate-pulse" />
            <span>Conectando disponibilidad en tiempo real · Finca Entreviñedos...</span>
          </div>
        )}

        <div
          ref={searchLayerHostRef}
          className={`fev-mrplan-search-host transition-opacity duration-300 ${
            widgetReady ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'
          }`}
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 px-1 text-[11px] text-[#D8CFC2]/80">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#C5A572]" />
            Reserva oficial directa · Disponibilidad real · Mejor tarifa garantizada
          </span>
          <span className="font-technical text-[10px] uppercase tracking-[0.16em] text-[#C5A572]/90">
            Finca Entreviñedos &amp; La Muralla
          </span>
        </div>
      </div>

      {/* Contenedor Capa Resultados CoreSearch */}
      <div
        ref={resultsWrapperRef}
        className={`fev-mrplan-results-shell transition-all duration-300 ${
          hasResults
            ? 'mt-5 rounded-3xl border border-[#D8CFC2] bg-[#F6F3EE] p-4 sm:p-6 md:p-8 text-[#1A1615] shadow-2xl opacity-100'
            : isHero
              ? 'mt-0 h-0 overflow-hidden opacity-0 pointer-events-none'
              : 'mt-5'
        }`}
      >
        {isHero && hasResults && (
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#D8CFC2] pb-3">
            <div>
              <p className="font-technical text-[10px] uppercase tracking-[0.2em] text-[#9A7B56]">
                Disponibilidad en Tiempo Real
              </p>
              <h3 className="font-editorial text-2xl font-semibold text-[#1A1615]">
                Selecciona tu alojamiento en Peñafiel
              </h3>
            </div>
            <button
              type="button"
              onClick={clearHeroResults}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D8CFC2] bg-white px-3.5 py-1.5 text-xs font-medium text-[#5C5349] transition hover:border-[#4A1521] hover:text-[#4A1521] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Cerrar resultados
            </button>
          </div>
        )}

        <div ref={resultsLayerHostRef} className="fev-mrplan-results-host w-full" />
      </div>
    </div>
  );
};
