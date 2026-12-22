import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BedDouble,
  Calendar,
  ExternalLink,
  Loader2,
  MapPin,
  Maximize2,
  ShieldCheck,
  Sparkles,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { ACCOMMODATIONS, type Accommodation } from '../../data/accommodations';
import { SITE_METADATA } from '../../data/siteMetadata';
import { OptimizedImage } from '../ui/OptimizedImage';
import '../../styles/misterplan-theme.css';

type EnvironmentOption = 'all' | 'finca' | 'muralla';

interface JQueryChain {
  val(v: string): JQueryChain;
  val(): string;
  html(v: string): JQueryChain;
  html(): string;
  attr(k: string, v: string): JQueryChain;
  attr(k: string): string;
  trigger(ev: string): JQueryChain;
  click(): JQueryChain;
  find(sel: string): JQueryChain;
  length: number;
}

interface JQueryLike {
  (selector: string | Element): JQueryChain;
}

interface MrPlanBudgetInstance {
  setModuloOrigen?: (modulo: string) => void;
  setMiniPreview?: (version: number) => void;
  setFuncV2?: (active: boolean, urlConfirmacion: string) => void;
  bdg2_setBudget?: (active: boolean) => void;
}

type MrPlanBudgetConstructor = new (
  rutaRaiz: string,
  idIdioma: number,
  sideLayerHtml: string,
  extra: string,
  modulo: string,
) => MrPlanBudgetInstance;

declare global {
  interface Window {
    jQuery?: JQueryLike;
    TWidget?: unknown;
    TindexDB?: unknown;
    TBudget?: MrPlanBudgetConstructor;
    iCl?: JQueryLike;
    ews_IniciarExperiencias?: () => void;
    TSS_setActivarBudget?: (active: boolean) => void;
    BuscarDisponibilidadCasa?: (idCasa: number) => void;
    TSS_en_proceso_de_carga?: boolean;
    usar_cesta_compra?: boolean;
    ews_usar_cesta_compra?: boolean;
    WDG_usar_cesta_compra?: boolean;
    TSS_usar_cesta_compra?: boolean;
    expb_usar_cesta_compra?: boolean;
    ExperienceSystem?: unknown;
    Budget?: unknown;
  }
}

export interface MisterPlanEngineProps {
  variant?: 'hero' | 'page';
  autoLoadResults?: boolean;
  initialEnvironment?: EnvironmentOption;
  initialHouseSlug?: string;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialNights?: number;
  initialAdults?: number;
}

interface ParsedTariffOption {
  rowId: string;
  rawOccupancy: string;
  occupancyKey: string;
  occupancyLabel: string;
  estimatedCapacity: number;
  isNonRefundable: boolean;
  boardLabel: string;
  totalPrice: number;
}

interface ParsedLiveHouse {
  mrPlanRoomId: string;
  rawName: string;
  displayName: string;
  availabilityNote: string;
  fallbackImage: string;
  matchedHouse?: Accommodation;
  tariffs: ParsedTariffOption[];
  lowestPrice: number;
}

const MRPLAN_SCRIPT_ID = 'fev-mrplan-twidget-loader';
const MRPLAN_JQUERY_ID = 'fev-mrplan-jquery-preload';
const MRPLAN_JQUERY_URL =
  'https://www.mrplan.es/experiencias/lib/jquery/lib/jquery-3.7.1-migrate.min.js';
const MRPLAN_TINDEXDB_ID = 'fev-mrplan-tindexdb-preload';
const MRPLAN_TINDEXDB_URL =
  'https://www.mrplan.es/experiencias/modulos/TindexDB/lib/class.TindexDB.min.js';
const MRPLAN_SIDELAYER_ID = 'fev-mrplan-sidelayer-preload';
const MRPLAN_SIDELAYER_URL =
  'https://www.mrplan.es/scr/modulos/side_layer/lib/TSideLayer.js';
const MRPLAN_TBUDGET_ID = 'fev-mrplan-tbudget-preload';
const MRPLAN_TBUDGET_URL =
  'https://www.mrplan.es/scr/modulos/budget/lib/class.TBudget.min.js';

function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isoToDdMmYyyy(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return '';
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function getDefaultIsoDates(): { checkIn: string; checkOut: string } {
  // Próximo viernes con al menos 7 días de margen para respetar el release de MisterPlan
  const friday = new Date();
  friday.setDate(friday.getDate() + 7);
  friday.setDate(friday.getDate() + ((5 - friday.getDay() + 7) % 7));
  const sunday = new Date(friday);
  sunday.setDate(friday.getDate() + 2);
  return {
    checkIn: formatIsoDate(friday),
    checkOut: formatIsoDate(sunday),
  };
}

function computeNights(inIso: string, outIso: string): number {
  if (!inIso || !outIso) return 2;
  const start = new Date(`${inIso}T12:00:00`);
  const end = new Date(`${outIso}T12:00:00`);
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff >= 1 ? diff : 1;
}

function loadExternalScriptOnce(
  id: string,
  src: string,
  isReady: () => boolean,
  onDone: () => void,
): void {
  if (isReady()) {
    onDone();
    return;
  }
  const existing = document.getElementById(id) as HTMLScriptElement | null;
  if (existing) {
    existing.addEventListener('load', () => onDone(), { once: true });
    existing.addEventListener('error', () => onDone(), { once: true });
    return;
  }
  const s = document.createElement('script');
  s.id = id;
  s.type = 'text/javascript';
  s.src = src;
  s.async = true;
  s.addEventListener('load', () => onDone(), { once: true });
  s.addEventListener('error', () => onDone(), { once: true });
  document.head.appendChild(s);
}

function ensureActiveBudget(confirmationUrl: string): void {
  window.usar_cesta_compra = true;
  window.ews_usar_cesta_compra = true;
  window.WDG_usar_cesta_compra = true;
  window.TSS_usar_cesta_compra = true;
  window.expb_usar_cesta_compra = true;
  window.TSS_setActivarBudget?.(true);

  if (
    (typeof window.Budget === 'undefined' || window.Budget === null) &&
    typeof window.TBudget === 'function'
  ) {
    try {
      const budgetInstance = new window.TBudget('https://www.mrplan.es/scr/', 0, '', '', 'TPack');
      budgetInstance.setModuloOrigen?.('TPack');
      budgetInstance.setMiniPreview?.(2);
      budgetInstance.setFuncV2?.(true, confirmationUrl);
      budgetInstance.bdg2_setBudget?.(true);
      window.Budget = budgetInstance;
    } catch {
      // ignore
    }
  }
}

function ensureMrPlanCoreDeps(confirmationUrl: string, onReady: () => void): void {
  loadExternalScriptOnce(
    MRPLAN_JQUERY_ID,
    MRPLAN_JQUERY_URL,
    () => typeof window.jQuery === 'function' || typeof window.iCl === 'function',
    () => {
      if (typeof window.jQuery === 'function' && typeof window.iCl !== 'function') {
        window.iCl = window.jQuery;
      } else if (typeof window.iCl === 'function' && typeof window.jQuery !== 'function') {
        window.jQuery = window.iCl;
      }

      loadExternalScriptOnce(
        MRPLAN_TINDEXDB_ID,
        MRPLAN_TINDEXDB_URL,
        () => typeof window.TindexDB !== 'undefined',
        () => {
          loadExternalScriptOnce(
            MRPLAN_SIDELAYER_ID,
            MRPLAN_SIDELAYER_URL,
            () => Boolean(document.getElementById(MRPLAN_SIDELAYER_ID)),
            () => {
              if (typeof window.iCl === 'function' && typeof window.jQuery !== 'function') {
                window.jQuery = window.iCl;
              }
              loadExternalScriptOnce(
                MRPLAN_TBUDGET_ID,
                MRPLAN_TBUDGET_URL,
                () => typeof window.TBudget === 'function',
                () => {
                  if (typeof window.iCl === 'function' && typeof window.jQuery !== 'function') {
                    window.jQuery = window.iCl;
                  }
                  ensureActiveBudget(confirmationUrl);
                  onReady();
                },
              );
            },
          );
        },
      );
    },
  );
}

function normalizeText(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function matchCatalogHouse(rawName: string): Accommodation | undefined {
  const norm = normalizeText(rawName);
  if (norm.includes('muralla ii') || norm.includes('muralla 2')) {
    return ACCOMMODATIONS.find((a) => a.slug === 'la-muralla-ii');
  }
  if (norm.includes('muralla i') || norm.includes('muralla 1')) {
    return ACCOMMODATIONS.find((a) => a.slug === 'la-muralla-i');
  }
  if (norm.includes('malbec')) return ACCOMMODATIONS.find((a) => a.slug === 'malbec');
  if (norm.includes('merlot')) return ACCOMMODATIONS.find((a) => a.slug === 'merlot');
  if (norm.includes('bodegas marcos') || norm.includes('marcos')) {
    return ACCOMMODATIONS.find((a) => a.slug === 'bodegas-marcos');
  }
  if (norm.includes('tempranillo')) return ACCOMMODATIONS.find((a) => a.slug === 'tempranillo');
  if (norm.includes('verdejo')) return ACCOMMODATIONS.find((a) => a.slug === 'verdejo');
  if (norm.includes('garnacha')) return ACCOMMODATIONS.find((a) => a.slug === 'garnacha');
  if (norm.includes('cabernet') || norm.includes('cavernet')) {
    return ACCOMMODATIONS.find((a) => a.slug === 'cabernet-sauvignon');
  }
  if (norm.includes('albillo')) return ACCOMMODATIONS.find((a) => a.slug === 'albillo');
  if (norm.includes('entrevinedos') || norm.includes('entre vinedos')) {
    return ACCOMMODATIONS.find((a) => a.slug === 'entrevinedos');
  }
  return undefined;
}

function parseOccupancyTier(rawText: string, priceNoteText: string): {
  isNonRefundable: boolean;
  occupancyKey: string;
  occupancyLabel: string;
  estimatedCapacity: number;
} {
  const isNonRefundable =
    /no\s*reembolsable/i.test(rawText) || /no\s*reembolsable/i.test(priceNoteText);

  const cleaned = rawText
    .replace(/no\s*reembolsable/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Calculamos plazas reales: ej. "para 4" -> 4, "para 4 + 1 Sup." -> 5, "para 5 + 1 Sup." -> 6
  const baseMatch = /para\s*(\d+)/i.exec(cleaned);
  const supMatch = /\+\s*(\d+)\s*sup/i.exec(cleaned);
  const basePax = baseMatch ? Number(baseMatch[1]) : 2;
  const extraPax = supMatch ? Number(supMatch[1]) : 0;
  const totalPax = basePax + extraPax;

  let occupancyLabel = cleaned;
  if (baseMatch && extraPax === 0) {
    occupancyLabel = `Hasta ${basePax} personas`;
  } else if (baseMatch && extraPax > 0) {
    occupancyLabel = `${totalPax} personas (${basePax} + ${extraPax} supletoria)`;
  } else if (!occupancyLabel) {
    occupancyLabel = 'Ocupación estándar';
  }

  const occupancyKey = normalizeText(occupancyLabel) || `tier-${totalPax}`;

  return {
    isNonRefundable,
    occupancyKey,
    occupancyLabel,
    estimatedCapacity: totalPax,
  };
}

function parsePriceNumber(text: string): number {
  // Ej: "480€ x1" o "1.120,50 €" -> 480 o 1120.5
  const cleaned = text.replace(/x\s*\d+/gi, '').trim();
  const match = /(\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?|\d+(?:\.\d{1,2})?)/.exec(cleaned);
  if (!match) return 0;
  const raw = match[1];
  const normalized =
    raw.includes(',') && raw.includes('.')
      ? raw.replace(/\./g, '').replace(',', '.')
      : raw.includes(',')
        ? raw.replace(',', '.')
        : raw;
  return Math.round(Number(normalized) || 0);
}

function parseMisterPlanResultsDom(resultsRoot: Element): {
  errorMessage: string | null;
  houses: ParsedLiveHouse[];
  hasUnparsedFallbackContent: boolean;
} {
  const errEl = resultsRoot.querySelector('#TSS_capa_error');
  if (errEl && errEl.textContent && errEl.textContent.trim().length > 5) {
    return {
      errorMessage: errEl.textContent.replace(/\s+/g, ' ').trim(),
      houses: [],
      hasUnparsedFallbackContent: false,
    };
  }

  const houseNodes = Array.from(resultsRoot.querySelectorAll('.TSS8_capa_habitacion_padre'));
  const houses: ParsedLiveHouse[] = [];

  houseNodes.forEach((node, idx) => {
    const mrPlanRoomId =
      node.getAttribute('tss2_id_habitacion') ||
      node.getAttribute('id_habitacion') ||
      `room-${idx}`;

    const headerEl = node.querySelector('.TSS_capa_habitacion_cabecera_info_nombre');
    const subEl = node.querySelector('.TSS_capa_habitacion_cabecera_info_subtitulo');
    const availabilityNote = subEl?.textContent?.replace(/\s+/g, ' ').trim() || 'Disponible';

    let rawName = headerEl?.textContent || '';
    if (subEl?.textContent) {
      rawName = rawName.replace(subEl.textContent, '');
    }
    rawName = rawName.replace(/\s+/g, ' ').trim();

    const matchedHouse = matchCatalogHouse(rawName);
    const imgEl = node.querySelector('img.TSS2_img_habitacion') as HTMLImageElement | null;
    const fallbackImage =
      matchedHouse?.heroImage || imgEl?.getAttribute('src') || SITE_METADATA.assets.heroPosterUrl;

    const displayName = matchedHouse
      ? matchedHouse.name.replace(/^\d+\.\s*/, '')
      : rawName
          .replace(/^\d+\s*/, '')
          .toLowerCase()
          .replace(/\b\w/g, (c) => c.toUpperCase());

    const rowNodes = Array.from(
      node.querySelectorAll('.TSS_capa_habitacion_comportamientos_fila'),
    );

    const tariffs: ParsedTariffOption[] = [];
    rowNodes.forEach((row, rIdx) => {
      const selectEl = row.querySelector('select.TSS_set_cantidad_evnt') as HTMLSelectElement | null;
      if (!selectEl || selectEl.disabled) return;

      let rowId = row.getAttribute('id');
      if (!rowId) {
        rowId = `fev-tariff-${mrPlanRoomId}-${rIdx}`;
        row.setAttribute('id', rowId);
      }

      const rawOcc =
        row.querySelector('.TSS8_munecos_texto')?.textContent?.replace(/\s+/g, ' ').trim() ||
        row.querySelector('.TSS8_capa_lineapersonas')?.textContent?.replace(/\s+/g, ' ').trim() ||
        'Estancia completa';

      const priceNote =
        row
          .querySelector('.TSS_capa_habitacion_comportamientos_importe_txt1')
          ?.textContent?.replace(/\s+/g, ' ')
          .trim() || '';

      const priceValText =
        row
          .querySelector('.TSS_capa_habitacion_comportamientos_importe_txt2')
          ?.textContent?.replace(/\s+/g, ' ')
          .trim() || '0';

      const boardLabel =
        row.querySelector('.TSS8_label_regimen')?.textContent?.replace(/\s+/g, ' ').trim() ||
        'Alojamiento completo';

      const totalPrice = parsePriceNumber(priceValText);
      if (totalPrice <= 0) return;

      const tier = parseOccupancyTier(rawOcc, priceNote);

      tariffs.push({
        rowId,
        rawOccupancy: rawOcc,
        occupancyKey: tier.occupancyKey,
        occupancyLabel: tier.occupancyLabel,
        estimatedCapacity: tier.estimatedCapacity,
        isNonRefundable: tier.isNonRefundable,
        boardLabel,
        totalPrice,
      });
    });

    if (tariffs.length > 0) {
      const lowestPrice = Math.min(...tariffs.map((t) => t.totalPrice));
      houses.push({
        mrPlanRoomId,
        rawName,
        displayName,
        availabilityNote,
        fallbackImage,
        matchedHouse,
        tariffs,
        lowestPrice,
      });
    }
  });

  const rawTextLen = resultsRoot.textContent?.trim().length || 0;
  return {
    errorMessage: null,
    houses,
    hasUnparsedFallbackContent: houses.length === 0 && rawTextLen > 80,
  };
}

export const MisterPlanEngine: React.FC<MisterPlanEngineProps> = ({
  variant = 'hero',
  autoLoadResults = false,
  initialEnvironment = 'all',
  initialHouseSlug,
  initialCheckIn,
  initialCheckOut,
  initialNights,
  initialAdults = 4,
}) => {
  const defaults = useMemo(() => getDefaultIsoDates(), []);

  const computedInitialOut = useMemo(() => {
    if (initialCheckOut) return initialCheckOut;
    if (initialCheckIn && initialNights) {
      const d = new Date(`${initialCheckIn}T12:00:00`);
      if (!Number.isNaN(d.getTime())) {
        d.setDate(d.getDate() + initialNights);
        return formatIsoDate(d);
      }
    }
    return defaults.checkOut;
  }, [defaults.checkOut, initialCheckIn, initialCheckOut, initialNights]);

  const [checkIn, setCheckIn] = useState<string>(initialCheckIn || defaults.checkIn);
  const [checkOut, setCheckOut] = useState<string>(computedInitialOut);
  const [guests, setGuests] = useState<number>(initialAdults || 4);
  const [environment, setEnvironment] = useState<EnvironmentOption>(initialEnvironment);
  const [promoCode, setPromoCode] = useState<string>('');
  const [showPromoInput, setShowPromoInput] = useState<boolean>(false);

  const [engineReady, setEngineReady] = useState<boolean>(false);
  const [isSearching, setIsSearching] = useState<boolean>(autoLoadResults);
  const [panelOpen, setPanelOpen] = useState<boolean>(autoLoadResults || Boolean(initialHouseSlug));

  const [liveHouses, setLiveHouses] = useState<ParsedLiveHouse[]>([]);
  const [mrPlanError, setMrPlanError] = useState<string | null>(null);
  const [useNativeFallback, setUseNativeFallback] = useState<boolean>(false);
  const [redirectingRowId, setRedirectingRowId] = useState<string | null>(null);

  const [occupancyByRoom, setOccupancyByRoom] = useState<Record<string, string>>({});
  const [nonRefByRoom, setNonRefByRoom] = useState<Record<string, boolean>>({});

  const searchLayerHostRef = useRef<HTMLDivElement | null>(null);
  const resultsLayerHostRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const pendingSearchRef = useRef<boolean>(autoLoadResults || Boolean(initialHouseSlug));
  const latestQueryRef = useRef({ checkIn, checkOut, guests, promoCode });
  const searchWatchdogRef = useRef<{ retry?: number; fail?: number }>({});

  latestQueryRef.current = { checkIn, checkOut, guests, promoCode };

  const nights = useMemo(() => computeNights(checkIn, checkOut), [checkIn, checkOut]);

  useEffect(() => {
    setEnvironment(initialEnvironment);
  }, [initialEnvironment]);

  const clearSearchWatchdogs = useCallback(() => {
    if (searchWatchdogRef.current.retry) {
      window.clearTimeout(searchWatchdogRef.current.retry);
    }
    if (searchWatchdogRef.current.fail) {
      window.clearTimeout(searchWatchdogRef.current.fail);
    }
    searchWatchdogRef.current = {};
  }, []);

  // Sincroniza nuestros campos con el DOM oculto de MisterPlan y ejecuta la búsqueda real
  const triggerMisterPlanSearch = useCallback(
    (inIso: string, outIso: string, numGuests: number, promo: string) => {
      const searchHost = searchLayerHostRef.current;
      const resultsHost = resultsLayerHostRef.current;
      const $ = window.iCl;
      if (
        !searchHost ||
        !resultsHost ||
        typeof $ !== 'function' ||
        typeof window.TSS_setActivarBudget !== 'function'
      ) {
        pendingSearchRef.current = true;
        return;
      }

      const btn = searchHost.querySelector('.expf_comprar_ticket_CASA_evnt');
      if (!btn) {
        pendingSearchRef.current = true;
        return;
      }

      const confirmationUrl = `${window.location.origin}${SITE_METADATA.bookingWidget.confirmationPath}`;
      ensureActiveBudget(confirmationUrl);

      pendingSearchRef.current = false;
      clearSearchWatchdogs();
      setIsSearching(true);
      setMrPlanError(null);

      const inDdMm = isoToDdMmYyyy(inIso);
      const outDdMm = isoToDdMmYyyy(outIso);
      const nNights = String(computeNights(inIso, outIso));
      const idCasa = SITE_METADATA.bookingWidget.idCasa;

      // Limpiamos resultados previos para detectar la nueva respuesta sin ambigüedad
      const resultsTarget = resultsHost.querySelector('#TEwsResultCoreSearch-1-1-584391-');
      if (resultsTarget) {
        resultsTarget.innerHTML = '';
      }

      // Actualizamos todos los selectores de fecha y noches que lee BuscarDisponibilidadCasa
      $(`#ecc1_fecha_ini_${idCasa}`).val(inDdMm);
      $(`#expf_fecha_ini_1_${idCasa}`).val(inDdMm);
      $(`#ecc1_fecha_fin_${idCasa}`).val(outDdMm);
      $(`#expf_fecha_fin_1_${idCasa}`).val(outDdMm);
      $(`#ecc1_n_noches_${idCasa}`).val(nNights);
      $(`#expf_n_noches_1_${idCasa}`).val(nNights);
      $('.TExpCalendario_Inc[TExpCalType=in]').val(inDdMm);
      $('.TExpCalendario_Inc[TExpCalType=out]').val(outDdMm);
      $('.TExpCalendario_Inc[TExpCalType=noches]').val(nNights);
      $('.TS_input_datepicker_V12')
        .val(`${inDdMm} - ${outDdMm}`)
        .attr('fecha_ini', inDdMm)
        .attr('fecha_fin', outDdMm);

      // Para no ocultar casas de menor capacidad si el usuario busca para grupos o quiere comparar todas,
      // pasamos 2 adultos como base mínima a RuralGest (que devuelve todas las casas libres con todos sus tramos)
      // y preseleccionamos el tramo exacto de huéspedes en nuestra interfaz limpia.
      const queryAdults = numGuests <= 2 ? '2' : '2';
      $('.wM_filtro_personas .wM12_filtro_select_adultos').val(queryAdults);
      $('.wM_filtro_personas .wM12_filtro_select_ninos').val('0');

      // Código promocional si existe
      $('#rve_codigo_promocional').val(promo.trim());

      // Reiniciamos flag de bloqueo por si una petición previa quedó colgada
      window.TSS_en_proceso_de_carga = false;

      const runOfficialSearch = () => {
        ensureActiveBudget(confirmationUrl);
        window.TSS_en_proceso_de_carga = false;
        if (typeof window.BuscarDisponibilidadCasa === 'function') {
          window.BuscarDisponibilidadCasa(Number(idCasa));
        } else {
          $(btn).click();
        }
      };

      runOfficialSearch();

      // Watchdog: si una petición previa en vuelo hizo que MisterPlan ignorase el disparo, reintentamos una vez
      searchWatchdogRef.current.retry = window.setTimeout(() => {
        const hasContent =
          Boolean(resultsTarget?.querySelector('.TSS8_capa_habitacion_padre')) ||
          Boolean(resultsTarget?.querySelector('#TSS_capa_error'));
        if (!hasContent) {
          runOfficialSearch();
        }
      }, 6500);

      searchWatchdogRef.current.fail = window.setTimeout(() => {
        const hasContent =
          Boolean(resultsTarget?.querySelector('.TSS8_capa_habitacion_padre')) ||
          Boolean(resultsTarget?.querySelector('#TSS_capa_error'));
        if (!hasContent) {
          setIsSearching(false);
          setMrPlanError(
            'La consulta al servidor de disponibilidad ha tardado más de lo habitual. Pulsa «Disponibilidad» para volver a consultar.',
          );
        }
      }, 15000);
    },
    [clearSearchWatchdogs],
  );

  // Montaje e inicialización única del motor oficial oculto
  useEffect(() => {
    const searchHost = searchLayerHostRef.current;
    const resultsHost = resultsLayerHostRef.current;
    if (!searchHost || !resultsHost) return;

    const confirmationUrl = `${window.location.origin}${SITE_METADATA.bookingWidget.confirmationPath}`;
    const initDateDdMm = isoToDdMmYyyy(checkIn);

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
        TEws_fecha_ini="${initDateDdMm}"
        TEws_n_noches="${nights}"
        TEws_n_adultos="2"
        TEws_n_ninos="0"
        TEws_radio="0"
        TEsw_filtro_exp=""
        TEws_filtro_casa=""
        TEws_autoload="0"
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

    const searchTarget = searchHost.querySelector('#TEwsBuscadorB-1-1-584391-');
    const resultsTarget = resultsHost.querySelector('#TEwsResultCoreSearch-1-1-584391-');

    let parseDebounce: number | undefined;
    let readyCheckTimer: number | undefined;

    const checkAndRunPendingSearch = () => {
      const hasBtn = Boolean(searchTarget?.querySelector('.expf_comprar_ticket_CASA_evnt'));
      const canSearch =
        hasBtn &&
        typeof window.iCl === 'function' &&
        typeof window.TSS_setActivarBudget === 'function';
      if (!canSearch) return false;

      ensureActiveBudget(confirmationUrl);
      setEngineReady(true);
      if (pendingSearchRef.current) {
        const q = latestQueryRef.current;
        window.setTimeout(() => {
          triggerMisterPlanSearch(q.checkIn, q.checkOut, q.guests, q.promoCode);
        }, 80);
      }
      return true;
    };

    const searchObserver = new MutationObserver(() => {
      checkAndRunPendingSearch();
    });
    if (searchTarget) {
      searchObserver.observe(searchTarget, { childList: true, subtree: true });
    }

    const resultsObserver = new MutationObserver(() => {
      if (!resultsTarget) return;
      if (parseDebounce) window.clearTimeout(parseDebounce);
      parseDebounce = window.setTimeout(() => {
        const html = resultsTarget.innerHTML.trim();
        if (html.length < 25) return;

        // Si aún es solo un spinner intermedio de MisterPlan sin resultados ni error, esperamos
        const hasHouses = resultsTarget.querySelectorAll('.TSS8_capa_habitacion_padre').length > 0;
        const hasErr = Boolean(resultsTarget.querySelector('#TSS_capa_error'));
        if (!hasHouses && !hasErr && html.length < 400) {
          return;
        }

        clearSearchWatchdogs();
        const parsed = parseMisterPlanResultsDom(resultsTarget);
        setMrPlanError(parsed.errorMessage);
        setLiveHouses(parsed.houses);
        setUseNativeFallback(parsed.hasUnparsedFallbackContent);
        setIsSearching(false);
      }, 180);
    });
    if (resultsTarget) {
      resultsObserver.observe(resultsTarget, { childList: true, subtree: true });
    }

    let cancelled = false;
    let pollTimer: number | undefined;

    const startReadyPoll = () => {
      let ticks = 0;
      const tick = () => {
        if (cancelled) return;
        ticks += 1;
        if (!checkAndRunPendingSearch() && ticks < 75) {
          readyCheckTimer = window.setTimeout(tick, 200);
        }
      };
      readyCheckTimer = window.setTimeout(tick, 200);
    };

    const bootWidget = () => {
      if (cancelled) return;
      if (
        typeof window.TWidget === 'function' &&
        typeof window.iCl === 'function' &&
        typeof window.ews_IniciarExperiencias === 'function'
      ) {
        try {
          ensureActiveBudget(confirmationUrl);
          window.ews_IniciarExperiencias();
        } catch {
          // ignore
        }
        startReadyPoll();
        return;
      }

      const existingScript = document.getElementById(MRPLAN_SCRIPT_ID);
      if (!existingScript) {
        ensureMrPlanCoreDeps(confirmationUrl, () => {
          if (cancelled || document.getElementById(MRPLAN_SCRIPT_ID)) {
            startReadyPoll();
            return;
          }
          const script = document.createElement('script');
          script.id = MRPLAN_SCRIPT_ID;
          script.type = 'text/javascript';
          script.src = SITE_METADATA.bookingWidget.widgetScriptUrl;
          script.async = true;
          document.head.appendChild(script);
          startReadyPoll();
        });
      } else {
        let attempts = 0;
        const waitReady = () => {
          if (cancelled) return;
          attempts += 1;
          if (
            typeof window.TWidget === 'function' &&
            typeof window.iCl === 'function' &&
            typeof window.ews_IniciarExperiencias === 'function'
          ) {
            try {
              ensureActiveBudget(confirmationUrl);
              window.ews_IniciarExperiencias();
            } catch {
              // ignore
            }
            startReadyPoll();
          } else if (attempts < 60) {
            pollTimer = window.setTimeout(waitReady, 200);
          }
        };
        pollTimer = window.setTimeout(waitReady, 200);
      }
    };

    bootWidget();

    return () => {
      cancelled = true;
      clearSearchWatchdogs();
      if (pollTimer) window.clearTimeout(pollTimer);
      if (readyCheckTimer) window.clearTimeout(readyCheckTimer);
      if (parseDebounce) window.clearTimeout(parseDebounce);
      searchObserver.disconnect();
      resultsObserver.disconnect();
      searchHost.innerHTML = '';
      resultsHost.innerHTML = '';
    };
    // Solo al montar el contenedor del motor
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Filtrado por entorno (Finca vs La Muralla) y ordenación poniendo primero la casa preseleccionada si existe
  const filteredHouses = useMemo(() => {
    const byEnv = liveHouses.filter((item) => {
      if (environment === 'all') return true;
      if (!item.matchedHouse) return environment === 'finca';
      return item.matchedHouse.location === environment;
    });

    if (!initialHouseSlug) return byEnv;
    return [...byEnv].sort((a, b) => {
      const aMatch = a.matchedHouse?.slug === initialHouseSlug ? -1 : 0;
      const bMatch = b.matchedHouse?.slug === initialHouseSlug ? -1 : 0;
      return aMatch - bMatch;
    });
  }, [environment, initialHouseSlug, liveHouses]);

  const handleCheckInChange = (nextIn: string) => {
    setCheckIn(nextIn);
    if (nextIn && checkOut && nextIn >= checkOut) {
      const next = new Date(`${nextIn}T12:00:00`);
      next.setDate(next.getDate() + 2);
      setCheckOut(formatIsoDate(next));
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPanelOpen(true);
    triggerMisterPlanSearch(checkIn, checkOut, guests, promoCode);
    window.setTimeout(() => {
      panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
  };

  // Dispara la reserva real de la tarjeta elegida en el DOM oculto de MisterPlan para saltar a /confirmacion
  const handleProceedToOfficialCheckout = (tariff: ParsedTariffOption) => {
    const resultsHost = resultsLayerHostRef.current;
    const $ = window.iCl;
    if (!resultsHost || typeof $ !== 'function') return;

    const targetRow = document.getElementById(tariff.rowId);
    if (!targetRow) return;

    const confirmationUrl = `${window.location.origin}${SITE_METADATA.bookingWidget.confirmationPath}`;
    ensureActiveBudget(confirmationUrl);

    setRedirectingRowId(tariff.rowId);

    // 1. Ponemos a 0 cualquier selección previa en MisterPlan
    resultsHost.querySelectorAll('select.TSS_set_cantidad_evnt').forEach((sel) => {
      const s = sel as HTMLSelectElement;
      if (s.value !== '0') {
        $(s).val('0').trigger('change');
      }
    });

    // 2. Seleccionamos '1' en la tarifa exacta elegida por el usuario y pulsamos su botón oficial Reservar
    const chosenSelect = targetRow.querySelector(
      'select.TSS_set_cantidad_evnt',
    ) as HTMLSelectElement | null;
    if (chosenSelect) {
      $(chosenSelect).val('1').trigger('change');
    }

    window.setTimeout(() => {
      const reserveBtn = targetRow.querySelector('.TSS_capa_reservar_individual');
      if (reserveBtn) {
        $(reserveBtn).trigger('click');
      } else {
        setRedirectingRowId(null);
      }
    }, 180);
  };

  const renderLiveHouseCard = (item: ParsedLiveHouse) => {
    const catalog = item.matchedHouse;
    const isHighlightedSlug = Boolean(initialHouseSlug && catalog?.slug === initialHouseSlug);

    // Agrupamos tramos de ocupación únicos para esta tarjeta
    const groupMap = new Map<
      string,
      {
        occupancyKey: string;
        occupancyLabel: string;
        estimatedCapacity: number;
        standard?: ParsedTariffOption;
        nonRefundable?: ParsedTariffOption;
      }
    >();

    item.tariffs.forEach((t) => {
      const existing = groupMap.get(t.occupancyKey) || {
        occupancyKey: t.occupancyKey,
        occupancyLabel: t.occupancyLabel,
        estimatedCapacity: t.estimatedCapacity,
      };
      if (t.isNonRefundable) {
        if (!existing.nonRefundable || t.totalPrice < existing.nonRefundable.totalPrice) {
          existing.nonRefundable = t;
        }
      } else {
        if (!existing.standard || t.totalPrice < existing.standard.totalPrice) {
          existing.standard = t;
        }
      }
      groupMap.set(t.occupancyKey, existing);
    });

    const groups = Array.from(groupMap.values()).sort(
      (a, b) => a.estimatedCapacity - b.estimatedCapacity,
    );

    const chosenOccKey = occupancyByRoom[item.mrPlanRoomId];
    const activeGroup =
      (chosenOccKey && groups.find((g) => g.occupancyKey === chosenOccKey)) ||
      groups.find((g) => g.estimatedCapacity >= guests) ||
      groups[groups.length - 1];

    const preferNonRef = Boolean(nonRefByRoom[item.mrPlanRoomId]);
    const activeTariff =
      (preferNonRef && activeGroup?.nonRefundable
        ? activeGroup.nonRefundable
        : activeGroup?.standard || activeGroup?.nonRefundable) || item.tariffs[0];

    const perNight = Math.round(activeTariff.totalPrice / Math.max(1, nights));
    const isThisRedirecting = redirectingRowId === activeTariff.rowId;
    const hasBothModes = Boolean(activeGroup?.standard && activeGroup?.nonRefundable);

    return (
      <article
        key={item.mrPlanRoomId}
        className={`group flex h-full flex-col overflow-hidden rounded-3xl border bg-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl ${
          isHighlightedSlug
            ? 'border-[#4A1521] ring-2 ring-[#4A1521]/20 shadow-lg'
            : 'border-[#D8CFC2] shadow-sm hover:border-[#9A7B56]'
        }`}
      >
        {/* Fotografía Protagonista 16:10 */}
        <div className="relative overflow-hidden bg-[#141110]">
          <OptimizedImage
            src={item.fallbackImage}
            alt={item.displayName}
            aspectClassName="aspect-[16/10]"
            className="transition-transform duration-700 group-hover:scale-[1.04]"
          />

          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-gradient-to-b from-[#141110]/65 to-transparent p-3.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#141110]/70 px-3 py-1 font-technical text-[10px] uppercase tracking-[0.15em] text-[#F6F3EE] backdrop-blur-md">
              <MapPin className="h-3 w-3 text-[#C5A572]" />
              {catalog?.location === 'muralla' ? 'Casco Histórico' : 'Entreviñedos'}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-950/85 border border-emerald-400/40 px-2.5 py-1 font-technical text-[10px] text-emerald-200 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {item.availabilityNote}
            </span>
          </div>
        </div>

        {/* Contenido y Configuración Directa en la Tarjeta */}
        <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
          <div className="space-y-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-editorial text-2xl font-semibold leading-tight text-[#1A1615]">
                  {item.displayName}
                </h3>
                {catalog && (
                  <p className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-technical text-[11px] text-[#5C5349]">
                    <span className="inline-flex items-center gap-1">
                      <Maximize2 className="h-3 w-3 text-[#9A7B56]" />
                      {catalog.areaLabel}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3 w-3 text-[#9A7B56]" />
                      {catalog.capacityLabel}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <BedDouble className="h-3 w-3 text-[#9A7B56]" />
                      {catalog.roomsLabel}
                    </span>
                  </p>
                )}
              </div>

              {catalog && (
                <Link
                  to={`/alojamientos/${catalog.slug}`}
                  className="shrink-0 inline-flex items-center gap-1 rounded-full border border-[#D8CFC2] px-2.5 py-1 text-[11px] font-medium text-[#5C5349] hover:border-[#4A1521] hover:text-[#4A1521]"
                >
                  Ficha
                  <ExternalLink className="h-2.5 w-2.5" />
                </Link>
              )}
            </div>

            {/* Selector compacto de plazas si tiene supletorias */}
            {groups.length > 1 && (
              <div className="space-y-1.5 border-t border-[#EAE3D9] pt-3">
                <span className="block font-technical text-[9px] uppercase tracking-[0.18em] text-[#9A7B56]">
                  Ocupación
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {groups.map((grp) => {
                    const isAct = grp.occupancyKey === activeGroup?.occupancyKey;
                    const shortLabel = grp.occupancyLabel
                      .replace(' personas', ' pers.')
                      .replace(' supletoria', ' sup.');
                    return (
                      <button
                        key={grp.occupancyKey}
                        type="button"
                        onClick={() =>
                          setOccupancyByRoom((prev) => ({
                            ...prev,
                            [item.mrPlanRoomId]: grp.occupancyKey,
                          }))
                        }
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                          isAct
                            ? 'border-[#4A1521] bg-[#4A1521] text-[#F6F3EE]'
                            : 'border-[#D8CFC2] bg-[#F6F3EE]/80 text-[#5C5349] hover:border-[#9A7B56]'
                        }`}
                      >
                        {shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Selector compacto Estándar vs No Reembolsable */}
            {hasBothModes && activeGroup && (
              <div className="space-y-1.5 border-t border-[#EAE3D9] pt-3">
                <span className="block font-technical text-[9px] uppercase tracking-[0.18em] text-[#9A7B56]">
                  Tarifa
                </span>
                <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#F6F3EE] p-1">
                  <button
                    type="button"
                    onClick={() =>
                      setNonRefByRoom((prev) => ({ ...prev, [item.mrPlanRoomId]: false }))
                    }
                    className={`rounded-lg px-2 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                      !activeTariff.isNonRefundable
                        ? 'bg-white text-[#1A1615] shadow-sm font-semibold'
                        : 'text-[#5C5349] hover:text-[#1A1615]'
                    }`}
                  >
                    Estándar · {activeGroup.standard?.totalPrice}€
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setNonRefByRoom((prev) => ({ ...prev, [item.mrPlanRoomId]: true }))
                    }
                    className={`rounded-lg px-2 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                      activeTariff.isNonRefundable
                        ? 'bg-white text-[#1A1615] shadow-sm font-semibold'
                        : 'text-[#5C5349] hover:text-[#1A1615]'
                    }`}
                  >
                    No reemb. · {activeGroup.nonRefundable?.totalPrice}€
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Precio Real + Botón Directo de Reserva en 1 Clic */}
          <div className="space-y-3 border-t border-[#EAE3D9] pt-3.5">
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="font-technical text-[10px] uppercase tracking-wider text-[#9A7B56]">
                  Total {nights} {nights === 1 ? 'noche' : 'noches'} (IVA incl.)
                </p>
                <p className="font-technical display-numeral text-xs text-[#5C5349]">
                  {perNight} € / noche
                </p>
              </div>
              <p className="font-editorial text-3xl font-semibold leading-none text-[#4A1521]">
                {activeTariff.totalPrice} €
              </p>
            </div>

            <button
              type="button"
              disabled={Boolean(redirectingRowId)}
              onClick={() => handleProceedToOfficialCheckout(activeTariff)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#4A1521] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F6F3EE] shadow-md transition hover:bg-[#631D2C] disabled:opacity-70 cursor-pointer"
            >
              {isThisRedirecting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C5A572]" />
                  <span>Abriendo Pasarela...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-[#C5A572]" />
                  <span>Reservar · {activeTariff.totalPrice} €</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="mx-auto w-full max-w-6xl text-left">
      {/* =========================================================================
          1. BARRA DE BÚSQUEDA DE LUJO PROPIA (DISEÑO SIMULACIÓN FINCA ENTREVIÑEDOS)
          ========================================================================= */}
      <form
        onSubmit={handleSearchSubmit}
        className={`rounded-3xl border border-[#C5A572]/45 bg-[#141110]/90 p-3 sm:p-5 backdrop-blur-xl ${
          variant === 'page' ? 'shadow-xl' : 'shadow-[0_24px_60px_rgba(0,0,0,0.45)]'
        }`}
      >
        <div className="grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-12 xl:items-end">
          {/* Fecha de Entrada */}
          <label className="min-w-0 col-span-1 xl:col-span-3 block rounded-2xl border border-white/12 bg-white/[0.04] px-2.5 sm:px-3.5 py-2 sm:py-2.5 transition focus-within:border-[#C5A572]">
            <span className="flex items-center gap-1 sm:gap-1.5 font-technical text-[9px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#C5A572] truncate">
              <Calendar className="h-3 w-3 shrink-0" />
              <span className="sm:hidden">Entrada</span>
              <span className="hidden sm:inline">Entrada (Check-In)</span>
            </span>
            <input
              type="date"
              required
              value={checkIn}
              onChange={(e) => handleCheckInChange(e.target.value)}
              className="mt-1 w-full min-w-0 bg-transparent font-technical text-[11px] sm:text-sm text-[#F6F3EE] focus:outline-none [color-scheme:dark]"
            />
          </label>

          {/* Fecha de Salida */}
          <label className="min-w-0 col-span-1 xl:col-span-3 block rounded-2xl border border-white/12 bg-white/[0.04] px-2.5 sm:px-3.5 py-2 sm:py-2.5 transition focus-within:border-[#C5A572]">
            <span className="flex items-center gap-1 sm:gap-1.5 font-technical text-[9px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#C5A572] truncate">
              <Calendar className="h-3 w-3 shrink-0" />
              <span className="sm:hidden">Salida ({nights}n)</span>
              <span className="hidden sm:inline">
                Salida ({nights} {nights === 1 ? 'noche' : 'noches'})
              </span>
            </span>
            <input
              type="date"
              required
              min={checkIn}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="mt-1 w-full min-w-0 bg-transparent font-technical text-[11px] sm:text-sm text-[#F6F3EE] focus:outline-none [color-scheme:dark]"
            />
          </label>

          {/* Huéspedes */}
          <label className="min-w-0 col-span-1 xl:col-span-2 block rounded-2xl border border-white/12 bg-white/[0.04] px-2.5 sm:px-3 py-2 sm:py-2.5 transition focus-within:border-[#C5A572]">
            <span className="flex items-center gap-1 sm:gap-1.5 font-technical text-[9px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#C5A572] truncate">
              <Users className="h-3 w-3 shrink-0" />
              Huéspedes
            </span>
            <select
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="mt-1 w-full min-w-0 bg-transparent font-technical text-xs sm:text-sm text-[#F6F3EE] focus:outline-none cursor-pointer [&>option]:bg-[#141110]"
            >
              {[2, 3, 4, 5, 6, 8, 12, 16].map((n) => (
                <option key={n} value={n}>
                  {n >= 12 ? `Grupo (${n})` : `${n} Pers.`}
                </option>
              ))}
            </select>
          </label>

          {/* Entorno */}
          <label className="min-w-0 col-span-1 xl:col-span-2 block rounded-2xl border border-white/12 bg-white/[0.04] px-2.5 sm:px-3 py-2 sm:py-2.5 transition focus-within:border-[#C5A572]">
            <span className="flex items-center gap-1 sm:gap-1.5 font-technical text-[9px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#C5A572] truncate">
              <MapPin className="h-3 w-3 shrink-0" />
              Entorno
            </span>
            <select
              value={environment}
              onChange={(e) => setEnvironment(e.target.value as EnvironmentOption)}
              className="mt-1 w-full min-w-0 bg-transparent font-technical text-xs sm:text-sm text-[#F6F3EE] focus:outline-none cursor-pointer [&>option]:bg-[#141110]"
            >
              <option value="all">Todas</option>
              <option value="finca">Entreviñedos</option>
              <option value="muralla">La Muralla</option>
            </select>
          </label>

          {/* Botón Buscar Disponibilidad */}
          <div className="col-span-2 xl:col-span-2 min-w-0">
            <button
              type="submit"
              className="flex h-full min-h-[46px] sm:min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#4A1521] px-4 py-2.5 sm:py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F6F3EE] shadow-lg transition hover:bg-[#631D2C] cursor-pointer"
            >
              {isSearching && panelOpen ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C5A572]" />
                  <span>Buscando</span>
                </>
              ) : (
                <>
                  <span>Disponibilidad</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#C5A572]" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Sub-barra de garantías + Código promocional */}
        <div className="mt-2.5 sm:mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[10px] sm:text-[11px] text-[#D8CFC2]/80">
          <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5 text-[#C5A572]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span className="sm:hidden">Tarifa oficial directa · Sin comisiones</span>
              <span className="hidden sm:inline">
                Disponibilidad real oficial · Sin comisiones · Mejor tarifa directa
              </span>
            </span>

            {!showPromoInput && (
              <button
                type="button"
                onClick={() => setShowPromoInput(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[11px] text-[#EAE3D9]/90 hover:border-[#C5A572]/60 hover:text-[#C5A572] transition cursor-pointer"
              >
                <Tag className="h-3 w-3 text-[#C5A572]" />
                <span>¿Tienes código promocional?</span>
              </button>
            )}
          </div>

          {panelOpen && variant === 'hero' && (
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              className="inline-flex items-center gap-1 font-technical text-[10px] uppercase tracking-wider text-[#C5A572] hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Cerrar resultados
            </button>
          )}
        </div>

        {/* Campo desplegable cómodo para Código Promocional */}
        {showPromoInput && (
          <div className="mt-3 flex flex-wrap sm:flex-nowrap items-center gap-2.5 rounded-2xl border border-[#C5A572]/45 bg-white/[0.06] px-3.5 py-2.5 sm:px-4">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <Tag className="h-4 w-4 shrink-0 text-[#C5A572]" />
              <span className="hidden sm:inline font-technical text-[10px] uppercase tracking-[0.18em] text-[#C5A572] shrink-0">
                Código Promocional
              </span>
              <input
                type="text"
                autoFocus
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Escribe aquí tu código promocional..."
                className="min-h-[34px] w-full min-w-0 flex-1 rounded-xl border border-white/10 bg-[#141110]/70 px-3.5 py-1.5 font-technical text-sm text-[#F6F3EE] placeholder:text-[#D8CFC2]/50 focus:border-[#C5A572] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {promoCode.trim().length > 0 && (
                <button
                  type="submit"
                  className="rounded-xl bg-[#C5A572] px-3.5 py-2 font-technical text-[11px] font-semibold uppercase tracking-[0.14em] text-[#141110] transition hover:bg-[#d8b885] cursor-pointer"
                >
                  Aplicar
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setPromoCode('');
                  setShowPromoInput(false);
                }}
                aria-label="Cerrar campo de código promocional"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#D8CFC2] transition hover:border-[#C5A572] hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </form>

      {/* =========================================================================
          2. PANEL EDITORIAL DE SELECCIÓN DE ESTANCIA Y TARIFA SIMPLIFICADA
          ========================================================================= */}
      {panelOpen && !useNativeFallback && (
        <div
          ref={panelRef}
          id="motor-reserva-misterplan"
          className="scroll-mt-24 mt-4 overflow-hidden rounded-3xl border border-[#C5A572]/40 bg-[#F6F3EE] text-[#1A1615] shadow-2xl"
        >
          {/* Cabecera del Motor */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8CFC2] bg-[#EAE3D9]/75 px-5 sm:px-7 py-4">
            <div className="flex flex-wrap items-center gap-2 sm:gap-4">
              <span className="font-technical text-[10px] uppercase tracking-[0.2em] text-[#4A1521]">
                {environment === 'muralla'
                  ? 'Disponibilidad en Tiempo Real · Alojamientos La Muralla'
                  : environment === 'finca'
                    ? 'Disponibilidad en Tiempo Real · Finca Entreviñedos'
                    : 'Disponibilidad en Tiempo Real · Entreviñedos & La Muralla'}
              </span>
              <span className="hidden sm:inline text-[#9A7B56]">·</span>
              <span className="font-technical display-numeral text-xs text-[#5C5349]">
                {isoToDdMmYyyy(checkIn)} → {isoToDdMmYyyy(checkOut)} ({nights}{' '}
                {nights === 1 ? 'noche' : 'noches'}) · {guests} pers.
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4A1521] px-3 py-1 font-technical text-[10px] uppercase tracking-wider text-[#F6F3EE]">
                1 · Elige Estancia
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#D8CFC2] bg-white px-3 py-1 font-technical text-[10px] uppercase tracking-wider text-[#5C5349]">
                2 · Confirmación y Pago
              </span>
              {variant === 'hero' && (
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  aria-label="Cerrar resultados de reserva"
                  className="ml-1 flex h-8 w-8 items-center justify-center rounded-full border border-[#D8CFC2] bg-white text-[#1A1615] hover:border-[#4A1521] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Estado 2A: Cargando disponibilidad real de MisterPlan */}
          {(isSearching || !engineReady) && (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-[#4A1521]" />
              <p className="font-editorial text-2xl font-medium text-[#1A1615]">
                Consultando disponibilidad y tarifas reales...
              </p>
              <p className="font-technical text-[11px] uppercase tracking-[0.18em] text-[#9A7B56]">
                Conectando en directo con el calendario oficial de Finca Entreviñedos
              </p>
            </div>
          )}

          {/* Estado 2B: Mensaje oficial de MisterPlan (ej. estancia mínima o sin disponibilidad) */}
          {!isSearching && engineReady && mrPlanError && (
            <div className="p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row items-start gap-4 rounded-2xl border border-[#4A1521]/25 bg-white p-5 sm:p-6">
                <AlertCircle className="h-6 w-6 shrink-0 text-[#4A1521] mt-0.5" />
                <div className="space-y-2">
                  <h3 className="font-editorial text-2xl font-semibold text-[#4A1521]">
                    Aviso de disponibilidad para estas fechas
                  </h3>
                  <p className="text-sm leading-relaxed text-[#5C5349]">{mrPlanError}</p>
                  <p className="text-xs text-[#9A7B56]">
                    Prueba seleccionando al menos 2 noches o fechas alternativas en la barra
                    superior, o contáctanos en el{' '}
                    <a
                      href={`tel:${SITE_METADATA.contact.primaryPhone}`}
                      className="font-semibold text-[#4A1521] underline"
                    >
                      {SITE_METADATA.contact.primaryPhoneFormatted}
                    </a>
                    .
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Estado 2C: Sin casas en el filtro de entorno concreto */}
          {!isSearching &&
            engineReady &&
            !mrPlanError &&
            liveHouses.length > 0 &&
            filteredHouses.length === 0 && (
              <div className="p-8 text-center space-y-4">
                <p className="font-editorial text-2xl text-[#1A1615]">
                  {environment === 'muralla'
                    ? `Para las fechas ${isoToDdMmYyyy(checkIn)} → ${isoToDdMmYyyy(checkOut)} no figuran plazas online en La Muralla, pero sí disponemos de ${liveHouses.length} ${liveHouses.length === 1 ? 'alojamiento libre' : 'alojamientos libres'} en Finca Entreviñedos.`
                    : `No hay estancias libres en este entorno concreto para las fechas seleccionadas, pero sí tenemos ${liveHouses.length} ${liveHouses.length === 1 ? 'alojamiento disponible' : 'alojamientos disponibles'} en el resto de nuestras casas.`}
                </p>
                {environment === 'muralla' && (
                  <p className="mx-auto max-w-xl text-xs sm:text-sm text-[#5C5349]">
                    Si deseas reservar <strong>La Muralla I o II</strong> (o ambas juntas para grupos de hasta 16 personas), consúltanos disponibilidad directa por WhatsApp o explora las casas disponibles en la Finca:
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setEnvironment('all')}
                    className="rounded-full bg-[#4A1521] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F6F3EE] transition hover:bg-[#631D2C] cursor-pointer"
                  >
                    Ver estancias disponibles ({liveHouses.length})
                  </button>
                  {environment === 'muralla' && (
                    <a
                      href={`https://wa.me/${SITE_METADATA.contact.whatsappNumber}?text=${encodeURIComponent(`Hola Finca Entreviñedos, consulto disponibilidad en La Muralla (casco histórico) del ${isoToDdMmYyyy(checkIn)} al ${isoToDdMmYyyy(checkOut)} para ${guests} personas.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-[#4A1521] bg-white px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#4A1521] transition hover:bg-[#4A1521] hover:text-[#F6F3EE]"
                    >
                      Consultar La Muralla por WhatsApp
                    </a>
                  )}
                </div>
              </div>
            )}

          {/* Estado 2D: Cuadrícula amplia de tarjetas grandes (2 en tablet, 3 en PC, carrusel de tarjetas grandes en móvil) */}
          {!isSearching &&
            engineReady &&
            !mrPlanError &&
            filteredHouses.length > 0 && (
              <div className="p-4 sm:p-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-technical text-[11px] uppercase tracking-[0.18em] text-[#5C5349]">
                    {filteredHouses.length}{' '}
                    {filteredHouses.length === 1
                      ? 'alojamiento disponible'
                      : 'alojamientos disponibles'}{' '}
                    con reserva inmediata
                  </p>
                  <span className="font-technical text-[10px] uppercase tracking-[0.16em] text-[#9A7B56] md:hidden">
                    Desliza tarjetas →
                  </span>
                </div>

                {/* Móvil (< md): Carrusel horizontal de tarjetas grandes */}
                <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 no-scrollbar md:hidden">
                  {filteredHouses.map((item) => (
                    <div
                      key={item.mrPlanRoomId}
                      className="w-[85vw] max-w-[335px] shrink-0 snap-start"
                    >
                      {renderLiveHouseCard(item)}
                    </div>
                  ))}
                </div>

                {/* Tablet (md: 2 columnas) y PC (lg: 3 columnas de tarjetas grandes) */}
                <div className="hidden md:grid md:grid-cols-2 md:gap-5 lg:grid-cols-3 lg:gap-6">
                  {filteredHouses.map((item) => renderLiveHouseCard(item))}
                </div>
              </div>
            )}
        </div>
      )}

      {/* =========================================================================
          3. MOTOR OFICIAL MISTERPLAN OCULTO EN EL DOM (Y MODO RESPALDO AUTOMÁTICO)
          ========================================================================= */}
      <div
        className={
          useNativeFallback && panelOpen
            ? 'fev-mrplan-root mt-5 rounded-3xl border border-[#D8CFC2] bg-[#F6F3EE] p-5 text-[#1A1615] shadow-2xl'
            : 'fev-mrplan-headless-bridge sr-only pointer-events-none fixed -left-[9999px] top-0 h-px w-px overflow-hidden opacity-0'
        }
        aria-hidden={!useNativeFallback}
      >
        <div ref={searchLayerHostRef} className="fev-mrplan-search-host" />
        <div ref={resultsLayerHostRef} className="fev-mrplan-results-host" />
      </div>
    </div>
  );
};
