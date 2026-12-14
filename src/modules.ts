/**
 * Catálogo de módulos y submódulos de DataPulse, con su ruta (slug) para los links directos.
 *
 * IMPORTANTE: cada `title` tiene que coincidir carácter por carácter con la grilla de permisos
 * (columna `submodulo`), incluidas tildes y la raya de "Cartera ARG – Fideicomiso".
 * Los `slug` son fijos: cambiarlos rompe links ya compartidos.
 * Spec: docs/superpowers/specs/2026-12-09-links-directos.md
 */
import {
  TrendingUp,
  Wallet,
  AlertTriangle,
  Megaphone,
  BarChart3,
  Banknote,
  Headphones,
  Scale,
  Users,
  Package,
  Settings,
  Wrench,
  Smartphone,
  type LucideIcon,
} from 'lucide-react';

export interface AppSubmodule {
  id: string;
  slug: string;
  title: string;
  description: string;
  color: string;
  /** Link externo: la tarjeta abre esta URL en una pestaña nueva y el submódulo no tiene pantalla propia. */
  externalUrl?: string;
}

export interface AppModule {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
  type: string;
  submodules?: AppSubmodule[];
}

export const modules: AppModule[] = [
  // DataChat temporalmente desactivado
  // {
  //   id: 'consultas',
  //   title: 'DataChat',
  //   description: 'Consultá cualquier métrica del warehouse en lenguaje natural. Mora, cosechas, venta, cobranza y más.',
  //   icon: Brain,
  //   color: 'bg-violet-700',
  //   type: 'api'
  // },
  {
    id: 'sales',
    slug: 'ventas',
    title: 'Ventas',
    description: 'Análisis detallado de ingresos, productos top y tendencias comerciales.',
    icon: TrendingUp,
    color: 'bg-blue-600',
    type: 'api'
  },
  {
    id: 'services',
    slug: 'servicios',
    title: 'Servicios',
    description: 'Gestión y seguimiento de servicios, vencimientos y cobros multipais.',
    icon: Wrench,
    color: 'bg-teal-700',
    type: 'api'
  },
  {
    id: 'celu_ahora',
    slug: 'celu-ahora',
    title: 'Celu-Ahora',
    description: 'Ventas de celulares al contado y financiadas del local de Moreno.',
    icon: Smartphone,
    color: 'bg-cyan-700',
    type: 'api'
  },
  {
    id: 'bi',
    slug: 'bi',
    title: 'Business Intelligence',
    description: 'Documentación, herramientas y recursos del área de Business Intelligence.',
    icon: BarChart3,
    color: 'bg-violet-800',
    type: 'api',
    submodules: [
      {
        id: 'bi-documentacion',
        slug: 'documentacion',
        title: 'Documentación',
        description: 'Base de conocimiento y documentación del área de BI.',
        color: 'bg-violet-800'
      },
      {
        id: 'bi-obsidian',
        slug: 'obsidian',
        title: 'Obsidian',
        description: 'Notas y documentación interna del equipo de BI.',
        color: 'bg-violet-800'
      },
      {
        id: 'bi-tools',
        slug: 'tools',
        title: 'Tools',
        description: 'Herramientas y utilidades del área de BI.',
        color: 'bg-violet-800'
      }
    ]
  },
  {
    id: 'collections',
    slug: 'cobranzas',
    title: 'Cobranzas',
    description: 'Seguimiento de pagos, cartera vencida y eficiencia de recaudación.',
    icon: Wallet,
    color: 'bg-indigo-600',
    type: 'api'
  },
  {
    id: 'risks',
    slug: 'riesgos',
    title: 'Riesgos',
    description: 'Evaluación de perfiles crediticios y alertas de comportamiento.',
    icon: AlertTriangle,
    color: 'bg-slate-700',
    type: 'api',
    submodules: [
      {
        id: 'ri-analitico',
        slug: 'analitico',
        title: 'Analítico',
        description: 'Dashboard analítico de cartera y comportamiento crediticio.',
        color: 'bg-slate-700'
      },
      {
        id: 'ri-asistente',
        slug: 'politicas-riesgo',
        title: 'Políticas de Riesgo',
        description: 'Políticas de riesgo, documentación y acceso a herramientas del área.',
        color: 'bg-slate-700'
      },
      {
        id: 'ri-costos',
        slug: 'costos',
        title: 'Costos',
        description: 'Gasto operativo por proveedor/categoría y costo por lead, motor, oferta y venta — Argentina y Colombia.',
        color: 'bg-slate-700'
      },
      {
        id: 'ri-carrera-scores',
        slug: 'carrera-scores',
        title: 'Carrera de Scores',
        description: 'Seguimiento del poder de ordenamiento de los scores propios contra su performance esperada.',
        color: 'bg-slate-700'
      }
    ]
  },
  {
    id: 'marketing',
    slug: 'marketing',
    title: 'Marketing',
    description: 'Performance de campañas, ROI y adquisición de clientes.',
    icon: Megaphone,
    color: 'bg-blue-800',
    type: 'api',
    submodules: [
      {
        id: 'marketing-kpis',
        slug: 'kpis-estrategicos',
        title: 'KPIs Estratégicos',
        description: 'Dashboard de performance de campañas, leads y conversión con análisis de IA.',
        color: 'bg-blue-800'
      },
      {
        id: 'marketing-comunicaciones',
        slug: 'comunicaciones',
        title: 'Comunicaciones',
        description: 'Análisis de envíos por canal, plataforma y tipo de mensaje.',
        color: 'bg-blue-800'
      },
      {
        id: 'marketing-costos-origen',
        slug: 'costos-origen',
        title: 'Costos por origen',
        description: 'Costo de adquisición (CPL/CPM/CPO/CPV) del negocio nuevo, por proveedor de originación.',
        color: 'bg-blue-800'
      },
      {
        id: 'marketing-estrategia',
        slug: 'estrategia-contacto',
        title: 'Estrategia de Contacto',
        description: 'Mapa conceptual de la estrategia de comunicaciones de marketing.',
        color: 'bg-blue-800'
      }
    ]
  },
  {
    id: 'finance',
    slug: 'finanzas',
    title: 'Finanzas',
    description: 'Gestión de presupuestos, flujo de caja y estados financieros.',
    icon: Banknote,
    color: 'bg-slate-800',
    type: 'api',
    submodules: [
      {
        id: 'cartera-fideicomiso-arg',
        slug: 'cartera-arg-fideicomiso',
        title: 'Cartera ARG – Fideicomiso',
        description: 'Gestión y seguimiento de la cartera del fideicomiso en Argentina.',
        color: 'bg-slate-800'
      },
      {
        id: 'flujo-financiero',
        slug: 'flujo-financiero',
        title: 'Flujo Financiero',
        description: 'Cashflow diario/mensual, proveedores y ratio originación/cobranza — Argentina y Colombia.',
        color: 'bg-slate-800'
      }
    ]
  },
  {
    id: 'callcenter',
    slug: 'callcenter',
    title: 'Callcenter',
    description: 'Métricas de atención, tiempos de respuesta y satisfacción del cliente.',
    icon: Headphones,
    color: 'bg-indigo-800',
    type: 'api',
    submodules: [
      {
        id: 'operadores-ventas',
        slug: 'operadores-ventas',
        title: 'Operadores de Ventas',
        description: 'Métricas de desempeño y gestión de operadores del equipo de ventas.',
        color: 'bg-indigo-800'
      },
      {
        id: 'operadores-cobranzas',
        slug: 'operadores-cobranzas',
        title: 'Operadores de Cobranzas',
        description: 'Métricas de desempeño y gestión de operadores del equipo de cobranzas.',
        color: 'bg-indigo-800'
      },
      {
        id: 'buscador-pagos',
        slug: 'buscador-pagos',
        title: 'Buscador de Pagos',
        description: 'Consulta de pagos por CUIL (Argentina) o Cédula (Colombia) sobre la base de cobranzas.',
        color: 'bg-indigo-800'
      },
      {
        id: 'callcenter-upgrade-oferta',
        slug: 'upgrade-oferta',
        title: 'Upgrade de oferta',
        description: 'Uso del upgrade de oferta por país y día: ofertas con upgrade disponible, tomados y tope inicial vs. ajustado.',
        color: 'bg-indigo-800'
      },
      {
        id: 'callcenter-aging-ofertas',
        slug: 'aging-ofertas',
        title: 'Aging de ofertas',
        description: 'Conversión de renovadores por antigüedad de la oferta en meses cerrados (ARG/COL) y export de no vendidos.',
        color: 'bg-indigo-800'
      }
    ]
  },
  {
    id: 'legal',
    slug: 'legales',
    title: 'Legales',
    description: 'Seguimiento de contratos, litigios y cumplimiento normativo.',
    icon: Scale,
    color: 'bg-zinc-700',
    type: 'api',
    submodules: [
      {
        id: 'uif',
        slug: 'uif',
        title: 'UIF',
        description: 'Unidad de Información Financiera. Cumplimiento y reportes de prevención del lavado de activos.',
        color: 'bg-zinc-700'
      },
      {
        id: 'ri-bcra-reclamos',
        slug: 'ri-bcra-reclamos',
        title: 'RI-BCRA Reclamos',
        description: 'Régimen Informativo BCRA. Seguimiento y gestión de reclamos regulatorios ante el Banco Central.',
        color: 'bg-zinc-700'
      },
      {
        id: 'ri-bcra-tasas',
        slug: 'ri-bcra-tasas',
        title: 'RI-BCRA Tasas',
        description: 'Régimen Informativo BCRA. Reporte de tasas de interés para el Banco Central de la República Argentina.',
        color: 'bg-zinc-700'
      },
      {
        id: 'ri-bcra-deudores',
        slug: 'ri-bcra-deudores',
        title: 'RI-BCRA Deudores',
        description: 'Régimen Informativo BCRA. Reporte de deudores para el Banco Central de la República Argentina.',
        color: 'bg-zinc-700'
      },
      {
        id: 'ri-experian',
        slug: 'ri-experian',
        title: 'RI-EXPERIAN',
        description: 'Régimen Informativo Experian. Generación de reportes para el Bureau de crédito.',
        color: 'bg-zinc-700'
      }
    ]
  },
  {
    id: 'board',
    slug: 'directorio',
    title: 'Directorio',
    description: 'Reportes ejecutivos de alto nivel y visión estratégica global.',
    icon: Users,
    color: 'bg-blue-900',
    type: 'api',
    submodules: [
      {
        id: 'board-general',
        slug: 'vision-general',
        title: 'Visión general',
        description: 'Pantalla actual de Directorio: rango de fechas, ingesta de datos y vistas Overview / Datos.',
        color: 'bg-blue-900'
      },
      {
        id: 'board-conversion-renovadores',
        slug: 'conversion-renovadores',
        title: 'Conversión de renovadores',
        description: 'Conversión de renovaciones (crédito n → n+1) por paso y mes, con foco en 1º → 2º. Colombia y Argentina.',
        color: 'bg-blue-900'
      }
    ]
  },
  {
    id: 'product',
    slug: 'producto',
    title: 'Producto',
    description: 'Ciclo de vida, inventario y desarrollo de nuevas funcionalidades.',
    icon: Package,
    color: 'bg-slate-600',
    type: 'api',
    submodules: [
      {
        id: 'catalogo-productos',
        slug: 'catalogo-productos',
        title: 'Catálogo de Productos',
        description: 'Montos, tasas y condiciones vigentes en política de originación, por país.',
        color: 'bg-slate-600'
      }
    ]
  },
  {
    id: 'administration',
    slug: 'administracion',
    title: 'Administración',
    description: 'Control de procesos internos, recursos y gestión operativa.',
    icon: Settings,
    color: 'bg-zinc-800',
    type: 'api',
    submodules: [
      {
        id: 'admin-gastos',
        slug: 'pago-proveedores',
        title: 'Pago a Proveedores',
        description: 'Análisis de facturas y pagos a proveedores con IA. Clasificación por cuenta contable, proveedor y país.',
        color: 'bg-zinc-800'
      },
      {
        id: 'admin-portal-proveedores',
        slug: 'portal-proveedores',
        title: 'Portal de Proveedores',
        description: 'Portal externo de gestión de proveedores (se abre en una pestaña nueva).',
        color: 'bg-zinc-800',
        externalUrl: 'https://script.google.com/a/macros/libgot.com/s/AKfycbzqdgHmbGXUaygDMOnLUlLqTRG2fgSCJIFN7u9cenzxYK5rJzqRLgtVNc9m8Appvx6k/exec'
      }
    ]
  }
];

// Submódulos "Próximamente": se ven en la grilla pero no se pueden abrir.
export const DISABLED_SUBMODULES = ['ri-analitico', 'bi-tools', 'marketing-estrategia'];

// --- Permisos (copiados de LandingPage: checkAccess y getFilteredSubmodules) ---

export const canAccessModule = (authStatus: any, moduleId: string) => {
  if (!authStatus) return false; // Block until loaded
  if (authStatus.hasAllAccess) return true;
  return authStatus.allowedModules?.includes(moduleId);
};

export const filterSubmodules = (authStatus: any, module: any): any[] => {
  if (!module.submodules) return [];
  if (!authStatus || authStatus.hasAllAccess) return module.submodules;
  const allowed = authStatus.allowedSubmodules?.[module.id];
  if (!allowed || allowed === 'all') return module.submodules;
  return module.submodules.filter((sub: any) =>
    (allowed as string[]).some(a => a.toLowerCase() === sub.title.toLowerCase())
  );
};

// --- Rutas ---
// Siempre relativas a la raíz de la app (BASE_URL de Vite, hoy "/"): nunca dependen del dominio.

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export function pathFor(moduleId?: string | null, submoduleId?: string | null): string {
  const mod = modules.find(m => m.id === moduleId);
  if (!mod) return `${BASE}/`;
  const sub = submoduleId ? mod.submodules?.find(s => s.id === submoduleId) : undefined;
  return sub ? `${BASE}/${mod.slug}/${sub.slug}` : `${BASE}/${mod.slug}`;
}

export type ResolvedPath =
  | { kind: 'home' }
  | { kind: 'module'; module: AppModule; submodule: AppSubmodule | null }
  | { kind: 'subNotFound'; module: AppModule }
  | { kind: 'notFound' };

export function resolvePath(pathname: string): ResolvedPath {
  let p = pathname;
  if (BASE && p.startsWith(BASE)) p = p.slice(BASE.length);
  try {
    p = decodeURIComponent(p);
  } catch {
    /* URL mal codificada: se usa tal cual */
  }
  const parts = p.toLowerCase().split('/').filter(Boolean);
  if (parts.length === 0) return { kind: 'home' };

  const mod = modules.find(m => m.slug === parts[0]);
  if (!mod) return { kind: 'notFound' };
  if (parts.length === 1) return { kind: 'module', module: mod, submodule: null };

  const sub = parts.length === 2 ? mod.submodules?.find(s => s.slug === parts[1]) : undefined;
  return sub ? { kind: 'module', module: mod, submodule: sub } : { kind: 'subNotFound', module: mod };
}
