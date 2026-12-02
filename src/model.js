import soa from './datos/soa.json';
import evidence from './datos/evidencias.json';

export const levels = [
  { label: 'Bajo', max: 5, range: '1–5', tone: 'low' },
  { label: 'Medio', max: 12, range: '6–12', tone: 'medium' },
  { label: 'Alto', max: 16, range: '13–16', tone: 'high' },
  { label: 'Crítico', max: 25, range: '17–25', tone: 'critical' },
];

export const axes = {
  probability: ['Rara', 'Improbable', 'Posible', 'Probable', 'Casi segura'],
  impact: ['Insignificante', 'Menor', 'Moderado', 'Mayor', 'Catastrófico'],
};

export function assessment(p, i) { return { p, i, score: p * i }; }
export function level(score) { return levels.find(item => score <= item.max)?.label; }
export function levelClass(score) { return levels.find(item => score <= item.max)?.tone; }

export const domains = [
  { id: '5', title: 'Organizacionales', short: 'Organizacionales' },
  { id: '6', title: 'De personas', short: 'Personas' },
  { id: '7', title: 'Físicos', short: 'Físicos' },
  { id: '8', title: 'Tecnológicos', short: 'Tecnológicos' },
];

export const controls = soa.map(control => ({ ...control, domain: control.id[0] }));
export const controlsById = Object.fromEntries(controls.map(control => [control.id, control]));
export const evidenceCatalog = evidence.map(item => ({ ...item, domain: item.control[0], controlStatus: controlsById[item.control].status }));

const networks = 'División de Redes y Comunicaciones (OCTIC)';
const reportRisks = [
  {
    id: 'R-1', title: 'Falla de servidores', asset: 'Padrón de asegurados',
    cause: 'Redundancia insuficiente en los servidores locales.',
    event: 'Falla física o sobrecarga de servidores de base de datos.',
    consequence: 'Interrupción de la acreditación de coberturas y del registro en línea.',
    inherent: assessment(4, 5), residual: assessment(2, 4),
    treatment: 'Clúster de alta disponibilidad en base de datos, replicación continua y pruebas de restauración y conmutación.',
    owner: 'División de Infraestructura Tecnológica (OCTIC)', days: 90,
    controls: ['8.14', '8.13', '8.16'], supporting: ['5.30', '7.11'],
    indicator: 'RTO ≤ 4 h, RPO ≤ 1 h y 100 % de restauraciones exitosas.',
    proof: 'Diagrama de arquitectura y acta de prueba de restauración y conmutación.',
    acceptance: 'Alta disponibilidad y copias de respaldo.',
  },
  {
    id: 'R-2', title: 'Ataque al portal web', asset: 'Portal y trámites digitales',
    cause: 'Validación insuficiente de entradas y falta de parches.',
    event: 'Ataque web o explotación de fallas en el portal.',
    consequence: 'Caída de trámites digitales y pérdida de disponibilidad del portal.',
    inherent: assessment(4, 5), residual: assessment(2, 5),
    treatment: 'Firewall de aplicaciones web (WAF), análisis SAST/DAST, desarrollo seguro y gestión de parches.',
    owner: 'División de Desarrollo de Sistemas y Software (OCTIC)', days: 120,
    controls: ['8.25', '8.29', '8.8', '8.20'], supporting: [],
    indicator: '100 % de aplicaciones web protegidas por WAF y 100 % de vulnerabilidades críticas corregidas en hasta 15 días.',
    proof: 'Configuración del WAF, reportes de escaneo y registro de remediación.',
    acceptance: 'WAF activo y revisiones de código.',
  },
  {
    id: 'R-3', title: 'Filtración de base de datos', asset: 'Base de datos centralizada',
    cause: 'Control de acceso débil y falta de cifrado.',
    event: 'Fuga de información confidencial.',
    consequence: 'Exposición de datos personales y de salud y posibles sanciones regulatorias.',
    inherent: assessment(4, 4), residual: assessment(2, 4),
    treatment: 'Cifrado en reposo y tránsito, mínimos privilegios mediante roles (RBAC) y auditoría de consultas.',
    owner: 'Responsable de Seguridad de la Información (CISO)', days: 60,
    controls: ['5.15', '8.24', '8.15'], supporting: ['5.18', '8.2'],
    indicator: '100 % de tablas sensibles cifradas y 100 % de eventos críticos registrados.',
    proof: 'Configuración de cifrado, matriz de acceso por roles y logs protegidos de auditoría.',
    acceptance: 'Cifrado de la base de datos y auditoría de accesos.',
  },
  {
    id: 'R-4', title: 'Compromiso de credenciales', asset: 'Personal autorizado',
    cause: 'Contraseñas débiles y ausencia de autenticación multifactor.',
    event: 'Compromiso o abuso de credenciales del personal.',
    consequence: 'Acceso indebido al padrón y uso malintencionado de sus datos.',
    inherent: assessment(3, 4), residual: assessment(2, 2),
    treatment: 'MFA obligatorio para cuentas administrativas, recertificación trimestral y capacitación.',
    owner: 'Administración de Usuarios TI y Gerencia de Aseguramiento', days: 60,
    controls: ['5.17', '8.5', '6.3'], supporting: [],
    indicator: '100 % de cuentas administrativas con MFA activo y seguimiento del personal capacitado.',
    proof: 'Reporte IAM/MFA y registros de capacitación.',
    acceptance: 'Despliegue obligatorio de MFA para el personal.',
  },
  {
    id: 'R-5', title: 'Caída del enlace de fibra', asset: 'Conectividad en línea',
    cause: 'Enlace único de fibra sin respaldo.',
    event: 'Caída del enlace de telecomunicaciones del proveedor.',
    consequence: 'Interrupción de la consulta en línea en las oficinas de seguros.',
    inherent: assessment(3, 4), residual: assessment(1, 3),
    treatment: 'Enlace secundario de fibra con conmutación automática y seguimiento del acuerdo de servicio.',
    owner: networks + ' y Gestión de Contratos', days: 90,
    controls: ['8.14', '5.22', '5.21'], supporting: [],
    indicator: 'Disponibilidad de red WAN y tiempo de conmutación automática.',
    proof: 'Contrato del segundo enlace y acta de prueba de conmutación.',
    acceptance: 'Enlace redundante habilitado y conmutación verificada.',
  },
  {
    id: 'R-6', title: 'Intercepción en redes', asset: 'Redes y comunicaciones',
    cause: 'Canales sin cifrar y sin VPN.',
    event: 'Intercepción del tráfico de red.',
    consequence: 'Pérdida de confidencialidad de datos de asegurados en tránsito.',
    inherent: assessment(3, 4), residual: assessment(1, 3),
    treatment: 'HTTPS obligatorio, túneles VPN para accesos remotos y segmentación por VLAN.',
    owner: networks, days: 45,
    controls: ['8.20', '8.21', '8.22'], supporting: [],
    indicator: 'Proporción de tráfico web cifrado y de segmentos de red aislados.',
    proof: 'Certificados vigentes y diagrama de VLAN.',
    acceptance: 'Cifrado en tránsito y segmentación verificados.',
  },
];

export const risks = reportRisks;
export const priorityRisks = risks.filter(risk => risk.inherent.score > 12);
export const risksById = Object.fromEntries(risks.map(risk => [risk.id, risk]));
export const treatmentsByControl = new Map(controls.map(control => [
  control.id, risks.filter(risk => risk.controls.includes(control.id) || risk.supporting.includes(control.id)).map(risk => risk.id),
]));
export const evidenceByControl = Object.fromEntries(evidenceCatalog.map(item => [item.control, item]));
export const applicable = controls.filter(control => control.applies).length;

export const program = [
  { id: 'AUD-01', period: 'Marzo 2027', title: 'Contexto, liderazgo y riesgos' },
  { id: 'AUD-02', period: 'Junio 2027', title: 'Controles organizacionales, de personas y políticas' },
  { id: 'AUD-03', period: 'Septiembre 2027', title: 'Controles tecnológicos y físicos' },
  { id: 'AUD-04', period: 'Noviembre 2027', title: 'Indicadores, cierre de no conformidades y revisión por la dirección' },
];

export const objectiveRows = [
  ['Cumplimiento del plan de tratamiento', '100 %', 'Mensual', 'CISO'],
  ['Acciones vencidas', '≤ 10 %', 'Mensual', 'CISO'],
  ['Uso de MFA en personal administrativo', '100 %', 'Mensual', 'Administración de Usuarios TI'],
  ['Restauraciones de datos exitosas', '100 %', 'Trimestral', 'DBA'],
  ['Disponibilidad del sistema web', '≥ 99,9 %', 'Mensual', 'Infraestructura Tecnológica (OCTIC)'],
  ['Proveedores críticos evaluados', '100 %', 'Semestral', 'Gestión de Contratos'],
];

export const statusTone = {
  'Implementado': 'low',
  'En implementación': 'blue',
  'Planificado': 'medium',
};

export function matches(query, ...values) {
  const normalize = text => String(text).normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es-PE');
  return normalize(values.filter(value => value != null).join(' ')).includes(normalize(query.trim()));
}
