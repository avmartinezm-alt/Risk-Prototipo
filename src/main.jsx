import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  CalendarCheck, ChartNoAxesCombined, ClipboardList, FileText, FlaskConical, Info, LayoutDashboard, ListChecks,
  Menu, Monitor, PanelLeftClose, Search, ShieldAlert, ShieldCheck, X,
} from 'lucide-react';
import { AuditView, IndicatorsView, SimulatorView } from './assurance.jsx';
import { EvidenceDetails, EvidenceView } from './evidence.jsx';
import { controls, controlsById, evidenceCatalog, matches, risks, risksById } from './model.js';
import { Overview } from './overview.jsx';
import { ControlDetails, ControlsView, RiskDetails, RisksView, TreatmentView } from './register.jsx';
import './styles.css';
import './records.css';

const pages = [
  { id: 'resumen', label: 'Resumen', icon: LayoutDashboard, view: Overview },
  { id: 'riesgos', label: 'Riesgos', icon: ShieldAlert, view: RisksView },
  { id: 'tratamiento', label: 'Plan de tratamiento', icon: ClipboardList, view: TreatmentView },
  { id: 'controles', label: 'Controles (Anexo A)', icon: ListChecks, view: ControlsView },
  { id: 'evidencias', label: 'Evidencias', icon: FileText, view: EvidenceView },
  { id: 'auditoria', label: 'Auditoría interna', icon: CalendarCheck, view: AuditView },
  { id: 'indicadores', label: 'Indicadores', icon: ChartNoAxesCombined, view: IndicatorsView },
  { id: 'simulador', label: 'Simulador', icon: FlaskConical, view: SimulatorView },
];



const presentationPages = pages.slice(0, 6);
const entries = [
  ...risks.map(item => ({ ...item, route: 'riesgos', code: item.id, kind: 'Riesgo', search: item.asset })),
  ...controls.map(item => ({ ...item, route: 'controles', code: 'A.' + item.id, kind: 'Control' })),
  ...evidenceCatalog.map(item => ({ ...item, route: 'evidencias', code: item.id, kind: 'Evidencia', search: item.owner })),
];

function readRoute() {
  const [key, item] = window.location.hash.slice(1).split('/');
  const aliases = new Map([['cronograma', 'tratamiento'], ['objetivos', 'indicadores'], ['gobernanza', 'auditoria']]);
  const section = aliases.get(key) || key;
  if (pages.some(page => page.id === section)) return { section, item };
  return { section: 'resumen', item: null };
}

function GlobalSearch({ navigate }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const field = useRef(null);
  const results = query.trim() ? entries.filter(entry => matches(query, entry.code, entry.title, entry.search)).slice(0, 8) : [];
  function openResult(result) {
    setOpen(false);
    setQuery('');
    navigate(result.route, result.id);
  }
  return <form className="global-search" role="search"
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
    onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        event.stopPropagation();
        setOpen(false);
        field.current.focus();
      }
    }}
    onSubmit={event => { event.preventDefault(); if (results.length) openResult(results[0]); }}>
    <label className="input-search">
      <Search size={18} aria-hidden="true" />
      <span className="sr-only">Buscar en el dashboard</span>
      <input ref={field} type="search" placeholder="Buscar riesgos, controles o evidencias"
        autoComplete="off" value={query} onFocus={() => setOpen(true)}
        onChange={event => { setQuery(event.target.value); setOpen(true); }} />
    </label>
    {open && query.trim() && <div className="search-results" aria-label="Resultados de búsqueda">
      {results.length ? results.map(result => (
        <button type="button" key={result.route + result.id} onClick={() => openResult(result)}>
          <span><strong>{result.code}</strong><small>{result.kind}</small></span><span>{result.title}</span>
        </button>
      )) : <p role="status">No se encontraron coincidencias.</p>}
    </div>}
  </form>;
}

function Sidebar({ active, menu, onClose, navigate }) {
  return <>
    {menu && <button type="button" className="menu-backdrop" aria-label="Cerrar menú" onClick={onClose} />}
    <aside className={'sidebar' + (menu ? ' sidebar-open' : '')} id="sidebar">
      <a href="#resumen" className="brand" onClick={event => { event.preventDefault(); navigate('resumen'); }}>
        <span className="brand-icon"><ShieldCheck size={26} strokeWidth={1.8} aria-hidden="true" /></span>
        <span><strong>SGSI EsSalud</strong><small>Risk and Security</small></span>
      </a>
      <button type="button" className="icon-button sidebar-close" aria-label="Cerrar menú" onClick={onClose}><X size={22} /></button>
      <nav aria-label="Navegación principal">
        {[[ 'EXPOSICIÓN', pages.slice(0, 6) ], [ 'SEGUIMIENTO', pages.slice(6) ]].map(([name, group]) =>
          <div className="nav-group" key={name}>
            <p>{name}</p>
            {group.map(({ id, icon: Icon, label }) => (
              <a href={'#' + id} key={id} aria-current={active === id ? 'page' : undefined}
                onClick={event => { event.preventDefault(); navigate(id); }}>
                <Icon size={19} aria-hidden="true" />{label}
              </a>
            ))}
          </div>)}
      </nav>
      <div className="sidebar-footer">
        <Info size={18} aria-hidden="true" />
        <div><strong>Proyecto académico</strong><span>EsSalud · Lima, 2026</span></div>
      </div>
    </aside>
  </>;
}

function App() {
  const [route, setRoute] = useState(readRoute);
  const [menu, setMenu] = useState(false);
  const menuToggle = useRef(null);
  const [presentation, setPresentation] = useState(false);
  const page = pages.find(item => item.id === route.section);
  const CurrentView = page.view;
  const presentationIndex = presentationPages.findIndex(item => item.id === page.id);

  useEffect(() => {
    const update = () => setRoute(readRoute());
    window.addEventListener('hashchange', update);
    window.addEventListener('popstate', update);
    return () => {
      window.removeEventListener('hashchange', update);
      window.removeEventListener('popstate', update);
    };
  }, []);

  function navigate(section, item = null, replace = false) {
    const target = '#' + section + (item ? '/' + item : '');
    const sectionChanged = section !== route.section;
    if (window.location.hash !== target) {
      if (replace) window.history.replaceState(null, '', target);
      else window.history.pushState(null, '', target);
    }
    setRoute({ section, item });
    setMenu(false);
    if (sectionChanged || menu) {
      window.scrollTo(0, 0);
      if (!item) requestAnimationFrame(() => document.getElementById('page-title')?.focus());
    }
  }

  function closeMenu() {
    setMenu(false);
    requestAnimationFrame(() => menuToggle.current?.focus());
  }

  function startPresentation() {
    if (presentationIndex < 0) navigate('resumen');
    setPresentation(true);
    setMenu(false);
  }

  useEffect(() => {
    function onKey(event) {
      if (document.querySelector('dialog[open]') || event.defaultPrevented) return;
      if (event.key === 'Escape') {
        if (menu) closeMenu();
        else if (presentation) setPresentation(false);
      }
      if (!presentation || /INPUT|SELECT|TEXTAREA/.test(event.target.tagName) || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      const index = presentationIndex + (event.key === 'ArrowRight' ? 1 : -1);
      if (presentationPages[index]) {
        event.preventDefault();
        navigate(presentationPages[index].id);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menu, presentation, presentationIndex, route.section]);

  const dismiss = () => navigate(route.section, null, true);
  const selectedRisk = ['riesgos', 'tratamiento'].includes(route.section) && Object.hasOwn(risksById, route.item) && risksById[route.item];
  const selectedControl = route.section === 'controles' && Object.hasOwn(controlsById, route.item) && controlsById[route.item];
  const selectedEvidence = route.section === 'evidencias' && evidenceCatalog.find(item => item.id === route.item);

  return <div className={'app' + (presentation ? ' presentation' : '')}>
    <a className="skip-link" href="#main" onClick={event => { event.preventDefault(); document.getElementById('main').focus(); }}>Ir al contenido</a>
    {!presentation && <Sidebar active={page.id} menu={menu} onClose={closeMenu} navigate={navigate} />}
    <div className="workspace">
      <header className="topbar">
        {!presentation && <button type="button" className="icon-button mobile-menu" ref={menuToggle} aria-label="Abrir menú"
          aria-expanded={menu} aria-controls="sidebar" onClick={() => setMenu(true)}><Menu size={23} /></button>}
        <div className="breadcrumb"><span>Panel SGSI</span><span aria-hidden="true">/</span><strong>{page.label}</strong></div>
        {!presentation && <GlobalSearch navigate={navigate} />}
        {presentation ? <button className="button button-secondary" type="button" onClick={() => setPresentation(false)}><PanelLeftClose size={17} />Salir de presentación</button>
          : <button type="button" className="button button-secondary present-button" onClick={startPresentation}><Monitor size={17} /> <span>Presentar</span></button>}
      </header>
      {presentation && <nav className="presentation-bar" aria-label="Navegación de la presentación">
        <button type="button" className="button button-secondary" disabled={presentationIndex <= 0}
          onClick={() => navigate(presentationPages[presentationIndex - 1].id)}>Anterior</button>
        <span>{presentationIndex + 1} / {presentationPages.length} · {page.label}</span>
        <button type="button" className="button button-primary" disabled={presentationIndex >= presentationPages.length - 1}
          onClick={() => navigate(presentationPages[presentationIndex + 1].id)}>Siguiente</button>
      </nav>}
      <main className="main" id="main" tabIndex={-1}>
        <div className="view-content" key={page.id}><CurrentView navigate={navigate} /></div>
        <footer className="footer"><span>Proyecto académico · Registro de asegurados y empleadores</span><span>ISO/IEC 27001:2022</span></footer>
      </main>
    </div>
    <RiskDetails risk={selectedRisk} route={route.section} dismiss={dismiss} navigate={navigate} />
    <ControlDetails control={selectedControl} dismiss={dismiss} navigate={navigate} />
    <EvidenceDetails item={selectedEvidence} dismiss={dismiss} navigate={navigate} />
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
