import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, X } from 'lucide-react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import * as pdfjs from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';

// Set PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

import LandingPage from './components/LandingPage';
import DashboardView from './components/DashboardView';
import { LoginView } from './components/LoginView';
import { TermsModal } from './components/TermsModal';
import { FeatureRequestModal } from './components/FeatureRequestModal';
import { fetchSalesData, fetchServicesData, fetchCollectionsData, fetchMarketingData, fetchCeluAhoraData } from './services/api';
import { updateExchangeRates, EXCHANGE_RATES } from './constants';
import { modules, canAccessModule, filterSubmodules, pathFor, resolvePath, DISABLED_SUBMODULES } from './modules';
import type { SavedReport, ReportFilters } from './types';
import PageLoader from './components/PageLoader';
import ThemeToggle from './components/ThemeToggle';

type View = 'landing' | 'dashboard';

// Título del encabezado de cada módulo API (movido sin cambios desde handleSelectModule).
function getApiModuleTitle(id: string): string {
  let title = '';
  switch (id) {
    case 'consultas': title = 'DataChat'; break;
    case 'sales': title = 'Módulo de Ventas'; break;
    case 'collections': title = 'Módulo de Cobranzas'; break;
    case 'risks': title = 'Módulo de Riesgos'; break;
    case 'bi':    title = 'Business Intelligence'; break;
    case 'marketing': title = 'Módulo de Marketing'; break;
    case 'celu_ahora': title = 'Módulo de Celu-Ahora'; break;
    case 'finance': title = 'Módulo de Finanzas'; break;
    case 'callcenter': title = 'Módulo de Callcenter'; break;
    case 'legal': title = 'Módulo de Legales'; break;
    case 'board': title = 'Módulo de Directorio'; break;
    case 'product': title = 'Módulo de Producto'; break;
    case 'administration': title = 'Módulo de Administración'; break;
    case 'services': title = 'Módulo de Servicios'; break;
  }
  return title;
}

export default function App() {
  const [currentView, setCurrentView] = useState<View>('landing');
  const [activeModule, setActiveModule] = useState<any>(null);
  const [activeSubmoduleId, setActiveSubmoduleId] = useState<string | null>(null);
  const [moduleData, setModuleData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isFeatureRequestOpen, setIsFeatureRequestOpen] = useState(false);
  const [authStatus, setAuthStatus] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [exchangeRates, setExchangeRates] = useState(EXCHANGE_RATES);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [savedReports, setSavedReports] = useState<SavedReport[]>([]);
  const [tokenUsage, setTokenUsage] = useState<{ total: number; sesiones: number } | null>(null);
  const [initialReport, setInitialReport] = useState<any>(null);
  const [sheetPicker, setSheetPicker] = useState<{
    spreadsheetId: string;
    sheetUrl: string;
    sheets: Array<{ title: string; sheetId: number; index: number }>;
    spreadsheetTitle: string;
  } | null>(null);
  const [sheetPickerLoading, setSheetPickerLoading] = useState(false);
  const isMounted = useRef(true);

  const showError = (msg: string) => {
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(null), 6000);
  };

  const checkAuth = useCallback(async () => {
    const queryParams = window.location.search;
    const params = new URLSearchParams(queryParams);
    
    // If we are simulating or retrying, clear the manual logout flag
    if (params.has('test_email') || params.has('login_retry')) {
      localStorage.removeItem('iap_logged_out');
    }

    // Check if user manually logged out to show the landing page
    if (localStorage.getItem('iap_logged_out') === 'true') {
      console.log('[App] User is manually logged out. Showing LoginView.');
      setAuthStatus({
        email: '',
        isGuest: true,
        hasAllAccess: false,
        allowedModules: []
      });
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    
    // Use an AbortController to prevent infinite "thinking" state
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout
    
    try {
      const cacheBuster = `t=${Date.now()}`;
      const fetchUrl = `/api/auth/status${queryParams ? queryParams + '&' + cacheBuster : '?' + cacheBuster}`;
      
      console.log(`[App] Checking auth at: ${fetchUrl}`);
      
      const response = await fetch(fetchUrl, {
        signal: controller.signal,
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      
      clearTimeout(timeoutId);
      
      if (isMounted.current) {
        if (response.ok) {
          const data = await response.json();
          console.log('[App] Auth status received:', data.email);
          setAuthStatus(data);
        } else {
          throw new Error(`Servidor respondió con código ${response.status}`);
        }
      }
    } catch (err: any) {
      clearTimeout(timeoutId);
      const isTimeout = err.name === 'AbortError';
      console.error('[App] Auth check error:', isTimeout ? 'Timeout' : err.message);
      
      if (isMounted.current) {
        setAuthStatus({
          email: '',
          isGuest: true,
          hasAllAccess: false,
          allowedModules: [],
          error: isTimeout ? 'La verificación de identidad tardó demasiado. Reintenta.' : `Error de conexión: ${err.message}`
        });
      }
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
    }
  }, []);

  const fetchRates = useCallback(async () => {
    try {
      const response = await fetch(`/api/exchange-rates?t=${Date.now()}`);
      if (response.ok) {
        const rates = await response.json();
        updateExchangeRates(rates);
        setExchangeRates({ ...EXCHANGE_RATES });
        console.log('[App] Exchange rates updated from server');
      }
    } catch (err) {
      console.error('[App] Failed to fetch exchange rates:', err);
    }
  }, []);

  const handleRefreshRates = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/refresh-rates', { method: 'POST' });
      if (response.ok) {
        const data = await response.json();
        updateExchangeRates(data.current);
        setExchangeRates({ ...EXCHANGE_RATES });
        console.log('[App] Exchange rates manually refreshed');
      }
    } catch (err) {
      console.error('[App] Failed to refresh exchange rates:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    isMounted.current = true;
    checkAuth();
    fetchRates();

    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'IAP_AUTH_SUCCESS') {
        console.log('[App] Auth success message received from popup');
        localStorage.removeItem('iap_logged_out'); // Ensure flag is cleared
        checkAuth();
      }
    };

    window.addEventListener('message', handleMessage);
    
    return () => {
      isMounted.current = false;
      window.removeEventListener('message', handleMessage);
    };
  }, [checkAuth]);

  const fetchReports = useCallback(async (email: string) => {
    try {
      const res = await fetch(`/api/reports?email=${encodeURIComponent(email)}`);
      if (res.ok) setSavedReports(await res.json());
    } catch (err) {
      console.error('[App] Failed to fetch reports:', err);
    }
  }, []);

  const fetchTokenUsage = useCallback(async (email: string) => {
    try {
      const res = await fetch(`/api/tokens?email=${encodeURIComponent(email)}`);
      if (res.ok) setTokenUsage(await res.json());
    } catch (err) {
      console.error('[App] Failed to fetch token usage:', err);
    }
  }, []);

  useEffect(() => {
    if (authStatus?.email && !authStatus.isGuest) {
      fetchReports(authStatus.email);
      fetchTokenUsage(authStatus.email);
    }
  }, [authStatus?.email, authStatus?.isGuest, fetchReports, fetchTokenUsage]);

  const handleSaveReport = async (nombre: string, modulo: string, filtros: ReportFilters) => {
    if (!authStatus?.email) return;
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: authStatus.email, nombre, modulo, filtros })
    });
    if (res.ok) {
      const report = await res.json();
      setSavedReports(prev => [...prev, report]);
    }
  };

  const handleDeleteReport = async (id: string) => {
    if (!authStatus?.email) return;
    const res = await fetch(`/api/reports/${id}?email=${encodeURIComponent(authStatus.email)}`, { method: 'DELETE' });
    if (res.ok) setSavedReports(prev => prev.filter(r => r.id !== id));
  };

  const loadSheetData = useCallback(async (
    spreadsheetId: string,
    sheetUrl: string,
    sheetName?: string,
    gid?: string,
    reportToLoad?: any,
    sheets?: Array<{ title: string; sheetId: number; index: number }>,
    isSwitch?: boolean
  ) => {
    const params = new URLSearchParams({ spreadsheetId });
    if (sheetName) params.set('sheetName', sheetName);
    else if (gid) params.set('gid', gid);

    const response = await fetch(`/api/sheets/fetch?${params}`);
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.details || 'Sin acceso al Google Sheet. Verificá que esté compartido con la cuenta de servicio.');
    }

    const csvText = await response.text();
    return new Promise<void>((resolve, reject) => {
      Papa.parse(csvText, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: 'greedy',
        complete: (results: any) => {
          const title = sheetName || `Google Sheet: ${spreadsheetId.substring(0, 8)}...`;
          setInitialReport(reportToLoad || null);
          setModuleData(results.data);
          setActiveModule({ id: title, title, type: 'sheet', sheetUrl, sheets: sheets || [] });
          setCurrentView('dashboard');
          if (!isSwitch) {
            window.history.pushState({ view: 'dashboard' }, '');
            window.scrollTo({ top: 0, behavior: 'instant' });
          }
          setLoading(false);
          resolve();
        },
        error: (err: any) => {
          reject(new Error(`Error al procesar los datos del Sheet: ${err.message}`));
        }
      });
    });
  }, []);

  const handleSheetSelect = useCallback(async (sheetTitle: string) => {
    if (!sheetPicker) return;
    setSheetPickerLoading(true);
    setLoading(true);
    try {
      await loadSheetData(sheetPicker.spreadsheetId, sheetPicker.sheetUrl, sheetTitle, undefined, undefined, sheetPicker.sheets);
      setSheetPicker(null);
    } catch (err: any) {
      showError(err.message);
      setLoading(false);
    } finally {
      setSheetPickerLoading(false);
    }
  }, [sheetPicker, loadSheetData]);

  const handleSwitchSheet = useCallback(async (sheetTitle: string) => {
    if (!activeModule?.sheetUrl) return;
    const spreadsheetId = activeModule.sheetUrl.match(/\/d\/([a-zA-Z0-9-_]+)/)?.[1];
    if (!spreadsheetId) return;
    setLoading(true);
    try {
      await loadSheetData(spreadsheetId, activeModule.sheetUrl, sheetTitle, undefined, undefined, activeModule.sheets, true);
    } catch (err: any) {
      showError(err.message);
      setLoading(false);
    }
  }, [activeModule, loadSheetData]);

  // ── Links directos (spec: docs/superpowers/specs/2026-12-09-links-directos.md) ──
  // La URL manda: se decide siempre por location.pathname, nunca por history.state.

  // Cambia la URL conservando location.search (p. ej. ?test_email= en desarrollo).
  const navigate = (path: string, replace = false) => {
    const url = path + window.location.search;
    if (replace) {
      window.history.replaceState({ route: true }, '', url);
    } else if (url !== window.location.pathname + window.location.search) {
      window.history.pushState({ route: true }, '', url);
    }
  };

  const goHome = () => {
    setCurrentView('landing');
    setActiveModule(null);
    setActiveSubmoduleId(null);
    setModuleData([]);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const openApiModule = (id: string, subId: string | null, submodules: any[], reportToLoad?: any) => {
    setInitialReport(reportToLoad || null);
    setModuleData([]);
    setActiveModule({ id, title: getApiModuleTitle(id), type: 'api', submodules });
    setActiveSubmoduleId(subId);
    setCurrentView('dashboard');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleSelectSubmodule = (subId: string | null) => {
    setActiveSubmoduleId(subId);
    navigate(pathFor(activeModule?.id, subId));
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Lo que muestra la app ahora: 'home', 'manual' (archivo o Sheet) o 'modulo/submodulo'.
  const routeKey = currentView === 'landing'
    ? 'home'
    : activeModule?.type === 'api' ? `${activeModule.id}/${activeSubmoduleId ?? ''}` : 'manual';

  // Aplica la URL actual. Es idempotente: si la app ya muestra esa ruta no toca nada, así los
  // pushState({modal:true}) de LandingPage (misma URL) no interfieren. replaceState solo en errores.
  const applyLocation = () => {
    if (!authStatus || authStatus.isGuest) return;
    const pathname = window.location.pathname;
    const r = resolvePath(pathname);
    const showHome = () => {
      if (routeKeyRef.current !== 'home') goHome();
    };

    if (r.kind === 'home') return showHome();
    if (r.kind === 'notFound') {
      showError(`La dirección ${pathname} no existe.`);
      navigate(pathFor(null), true);
      return showHome();
    }

    const mod = r.module;
    if (!canAccessModule(authStatus, mod.id)) {
      showError(`No tenés acceso a ${mod.title}. Pedí el permiso al administrador.`);
      navigate(pathFor(null), true);
      return showHome();
    }

    const allowedSubs = filterSubmodules(authStatus, mod);
    let subId: string | null = null;
    if (r.kind === 'subNotFound') {
      showError(`La dirección ${pathname} no existe en ${mod.title}.`);
      navigate(pathFor(mod.id), true);
    } else if (r.submodule) {
      const sub = r.submodule;
      if (!allowedSubs.some((s: any) => s.id === sub.id)) {
        showError(`No tenés acceso a ${mod.title} › ${sub.title}. Pedí el permiso al administrador.`);
        navigate(pathFor(mod.id), true);
      } else if (sub.externalUrl) {
        // Link externo: no tiene pantalla propia y sin un clic el navegador bloquea la pestaña nueva.
        // Se muestra la grilla del módulo, donde está la tarjeta que abre el link.
        navigate(pathFor(mod.id), true);
      } else if (DISABLED_SUBMODULES.includes(sub.id)) {
        showError(`${mod.title} › ${sub.title} todavía no está disponible.`);
        navigate(pathFor(mod.id), true);
      } else {
        subId = sub.id;
      }
    }

    if (routeKeyRef.current === `${mod.id}/${subId ?? ''}`) return;
    // Mismo módulo ya abierto: solo cambia el submódulo, sin reiniciar el dashboard.
    if (activeModule?.type === 'api' && activeModule.id === mod.id &&
        (subId === null || activeModule.submodules?.some((s: any) => s.id === subId))) {
      setActiveSubmoduleId(subId);
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    openApiModule(mod.id, subId, allowedSubs);
  };

  // Refs con la ruta actual y la última versión de applyLocation, para que el listener
  // de popstate (registrado una sola vez) compare contra lo que se ve ahora.
  const routeKeyRef = useRef('home');
  const applyLocationRef = useRef(applyLocation);
  useEffect(() => {
    routeKeyRef.current = routeKey;
    applyLocationRef.current = applyLocation;
  });

  // Atrás/Adelante: se vuelve a leer la URL (nunca event.state).
  useEffect(() => {
    const onPopState = () => applyLocationRef.current();
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // F5 o link pegado: la ruta de la URL se aplica UNA vez por identidad, cuando llega.
  // checkAuth puede volver a correr con el usuario adentro (StrictMode en desarrollo o un
  // IAP_AUTH_SUCCESS tardío); en ese caso no se toca lo que está viendo (archivo, Sheet o módulo).
  const routeAppliedForRef = useRef<string | null>(null);
  useEffect(() => {
    if (!authStatus || authStatus.isGuest) return;
    if (routeAppliedForRef.current === authStatus.email) return;
    routeAppliedForRef.current = authStatus.email;
    applyLocationRef.current();
  }, [authStatus]);

  // Título de la pestaña: DataPulse · Módulo › Submódulo
  useEffect(() => {
    const mod = currentView === 'dashboard' && activeModule?.type === 'api'
      ? modules.find(m => m.id === activeModule.id)
      : undefined;
    const sub = mod?.submodules?.find(s => s.id === activeSubmoduleId);
    document.title = mod ? `DataPulse · ${mod.title}${sub ? ` › ${sub.title}` : ''}` : 'DataPulse Libgot';
  }, [currentView, activeModule, activeSubmoduleId]);

  const handleSelectModule = async (id: string, type: 'api' | 'file' | 'sheet', file?: File, sheetUrl?: string, reportToLoad?: any, submodules?: any[]) => {
    // Helper to finalize module selection
    const finalizeSelection = (data: any[], moduleInfo: any) => {
      setInitialReport(reportToLoad || null);
      setModuleData(data);
      setActiveModule(moduleInfo);
      setActiveSubmoduleId(null);
      setCurrentView('dashboard');
      window.history.pushState({ view: 'dashboard' }, '');
      window.scrollTo({ top: 0, behavior: 'instant' });
    };

    if (type === 'sheet' && sheetUrl) {
      setLoading(true);
      try {
        const match = sheetUrl.match(/\/d\/([a-zA-Z0-9-_]+)/);
        if (!match) throw new Error('El link de Google Sheet no parece válido. Asegúrate de copiar la URL completa.');
        const spreadsheetId = match[1];

        // Fetch available sheet tabs first
        const listRes = await fetch(`/api/sheets/list?spreadsheetId=${spreadsheetId}`);
        const listData = await listRes.json();

        if (listData.canList && listData.sheets.length > 1) {
          // Multiple sheets — show picker, don't navigate yet
          setSheetPicker({
            spreadsheetId,
            sheetUrl,
            sheets: listData.sheets,
            spreadsheetTitle: listData.title || spreadsheetId.substring(0, 8),
          });
          setLoading(false);
          return;
        }

        // Single sheet or no service account — load directly
        const gidMatch = sheetUrl.match(/[#&]gid=([0-9]+)/);
        const gid = gidMatch ? gidMatch[1] : undefined;
        const firstName = listData.sheets?.[0]?.title;
        await loadSheetData(spreadsheetId, sheetUrl, firstName, gid, reportToLoad, listData.sheets || []);
      } catch (err: any) {
        console.error('Google Sheet Error:', err);
        showError(err.message);
        setLoading(false);
      }
      return;
    }

    if (type === 'file' && file) {
      setLoading(true);
      
      if (file.name.endsWith('.pdf')) {
        try {
          const arrayBuffer = await file.arrayBuffer();
          const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
          const pdf = await loadingTask.promise;
          
          let fullText = '';
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item: any) => item.str).join(' ');
            fullText += pageText + '\n';
          }
          
          // For PDF, we send a special structure that the Dashboard and Gemini will recognize
          finalizeSelection([{ rawText: fullText }], { id: `PDF: ${file.name}`, title: `Análisis PDF: ${file.name}`, type: 'file' });
        } catch (err: any) {
          console.error('Error parsing PDF:', err);
          alert(`Error al leer el PDF: ${err.message}`);
        } finally {
          setLoading(false);
        }
        return;
      }

      if (file.name.endsWith('.csv')) {
        Papa.parse(file, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: 'greedy',
          delimiter: "", // Auto-detect delimiter
          complete: (results) => {
            finalizeSelection(results.data, { id: `Archivo: ${file.name}`, title: `Análisis: ${file.name}`, type: 'file' });
            setLoading(false);
          },
          error: (err) => {
            console.error('Error parsing CSV:', err);
            setLoading(false);
          }
        });
      } else {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = new Uint8Array(e.target?.result as ArrayBuffer);
            const workbook = XLSX.read(data, { type: 'array' });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet);
            
            finalizeSelection(jsonData, { id: `Archivo: ${file.name}`, title: `Análisis: ${file.name}`, type: 'file' });
          } catch (err) {
            console.error('Error parsing Excel:', err);
          } finally {
            setLoading(false);
          }
        };
        reader.readAsArrayBuffer(file);
      }
      return;
    }

    // API Modules - Fast entry: cada módulo tiene su ruta (links directos)
    openApiModule(id, null, submodules || [], reportToLoad);
    navigate(pathFor(id));
  };

  const handleFetchData = async (id: string, fecha_desde: string, fecha_hasta: string) => {
    setLoading(true);
    try {
      let data: any[] = [];
      if (id === 'sales') {
        const salesResponse = await fetchSalesData(fecha_desde, fecha_hasta);
        data = salesResponse.records;
      } else if (id === 'services') {
        const servicesResponse = await fetchServicesData(fecha_desde, fecha_hasta);
        data = servicesResponse.records;
      } else if (id === 'collections') {
        const collectionsResponse = await fetchCollectionsData(fecha_desde, fecha_hasta);
        data = collectionsResponse.records;
      } else if (id === 'marketing') {
        const marketingResponse = await fetchMarketingData(fecha_desde, fecha_hasta);
        data = marketingResponse.records;
      } else if (id === 'celu_ahora') {
        const celuAhoraResponse = await fetchCeluAhoraData(fecha_desde, fecha_hasta);
        data = celuAhoraResponse.records;
      }
      // Add other modules here as they become available
      setModuleData(data);
    } catch (err) {
      console.error('Error fetching module data:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950">
        <PageLoader coverHeader message="Verificando identidad..." subtitle="Google Cloud IAP SSO" />
        <ThemeToggle floating />
      </div>
    );
  }

  // If user is a guest, show the dedicated Login View
  if (authStatus?.isGuest) {
    return (
      <div className="min-h-screen bg-slate-950">
        <LoginView 
          onLogin={() => window.location.reload()} 
          onSimulate={(email) => {
            // Update URL without full reload
            const url = new URL(window.location.href);
            url.searchParams.set('test_email', email);
            window.history.pushState({}, '', url.toString());
            // Trigger auth check
            checkAuth();
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-zinc-100 selection:bg-blue-500/30 selection:text-blue-200">
      <AnimatePresence mode="wait">
        {currentView === 'landing' ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <LandingPage
              onSelectModule={handleSelectModule}
              onOpenTerms={() => setIsTermsOpen(true)}
              onOpenFeatureRequest={() => setIsFeatureRequestOpen(true)}
              onRefreshRates={handleRefreshRates}
              authStatus={authStatus}
              isLoading={isLoading}
              exchangeRates={exchangeRates}
              savedReports={savedReports}
              onDeleteReport={handleDeleteReport}
              tokenUsage={tokenUsage}
              sheetPicker={sheetPicker}
              onSheetSelect={handleSheetSelect}
              onSheetPickerClose={() => setSheetPicker(null)}
              sheetPickerLoading={sheetPickerLoading}
            />
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <DashboardView
              key={activeModule?.id}
              title={activeModule?.title}
              moduleId={activeModule?.id}
              moduleType={activeModule?.type}
              moduleSheetUrl={activeModule?.sheetUrl}
              sheetsList={activeModule?.sheets}
              onSwitchSheet={handleSwitchSheet}
              data={moduleData}
              onBack={() => { goHome(); navigate(pathFor(null)); }}
              loading={loading}
              onFetchData={handleFetchData}
              onOpenTerms={() => setIsTermsOpen(true)}
              onOpenFeatureRequest={() => setIsFeatureRequestOpen(true)}
              exchangeRates={exchangeRates}
              savedReports={savedReports.filter(r => r.modulo === activeModule?.id)}
              onSaveReport={handleSaveReport}
              userEmail={authStatus?.email}
              initialReport={initialReport}
              submodules={activeModule?.submodules || []}
              activeSubmoduleId={activeSubmoduleId}
              onSelectSubmodule={handleSelectSubmodule}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <TermsModal
        isOpen={isTermsOpen}
        onClose={() => setIsTermsOpen(false)}
      />

      <FeatureRequestModal
        isOpen={isFeatureRequestOpen}
        onClose={() => setIsFeatureRequestOpen(false)}
        userEmail={authStatus?.email || ''}
      />

      {loading && currentView === 'landing' && (
        <PageLoader coverHeader message="Procesando ingesta de datos..." />
      )}

      <AnimatePresence>
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] flex items-start gap-3 max-w-md w-full mx-4 bg-red-950 border border-red-500/40 rounded-2xl px-5 py-4 shadow-2xl shadow-red-900/30"
          >
            <AlertCircle className="text-red-400 shrink-0 mt-0.5" size={18} />
            <p className="text-sm text-red-200 flex-1 leading-relaxed">{errorMessage}</p>
            <button onClick={() => setErrorMessage(null)} className="text-red-400 hover:text-zinc-50 transition-colors shrink-0">
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
