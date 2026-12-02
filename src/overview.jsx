import React, { useState } from 'react';
import { CalendarCheck, ClipboardCheck, Layers3, ShieldAlert, ShieldCheck, ScanLine, FileSearch } from 'lucide-react';
import { Badge, Comparison, Heatmap, LevelBadge, Panel, Source } from './components.jsx';
import { applicable, controls, priorityRisks, program, risks } from './model.js';

const metrics = [
  { icon: ShieldAlert, title: 'Riesgos prioritarios', value: priorityRisks.length, text: '2 críticos y 1 alto en el diagnóstico', tone: 'critical' },
  { icon: Layers3, title: 'Controles evaluados', value: controls.length, text: 'En los 4 dominios del Anexo A', tone: 'blue' },
  { icon: ClipboardCheck, title: 'Controles aplicables', value: applicable, text: (controls.length - applicable) + ' no aplicables según la SoA', tone: 'low' },
  { icon: CalendarCheck, title: 'Auditorías programadas', value: program.length, text: 'Programa anual de 2027', tone: 'violet' },
];

function Metrics() {
  return <div className="metrics">
    {metrics.map(({ icon: Icon, title, value, text, tone }) => (
      <article className="metric" key={title}>
        <span className={'metric-icon badge-' + tone}><Icon size={20} aria-hidden="true" /></span>
        <h2>{title}</h2><strong>{value}</strong><p>{text}</p>
      </article>
    ))}
  </div>;
}

export function Overview({ navigate }) {
  const [all, setAll] = useState(false);
  const [phase, setPhase] = useState('inherent');
  const visible = all ? risks : priorityRisks;
  const inherited = visible.reduce((total, risk) => total + risk.inherent.score, 0);
  const residual = visible.reduce((total, risk) => total + risk.residual.score, 0);
  const openRisk = id => navigate('riesgos', id);

  return <>
    <section className="hero" aria-labelledby="page-title">
      <div className="hero-copy">
        <span className="hero-tag"><ShieldCheck size={16} aria-hidden="true" /> ISO/IEC 27001:2022</span>
        <h1 id="page-title" tabIndex={-1}>Panel de seguridad<br className="desktop-break" /> de la información</h1>
        <p>SGSI del registro de asegurados y empleadores de EsSalud.</p>
        <div className="hero-actions">
          <button type="button" className="button button-light" onClick={() => navigate('riesgos')}><ScanLine size={17} aria-hidden="true" /> Revisar riesgos</button>
          <button type="button" className="button button-ghost" onClick={() => navigate('evidencias')}><FileSearch size={17} aria-hidden="true" /> Consultar evidencias</button>
        </div>
      </div>
      <div className="hero-illustration" aria-hidden="true"><div className="hero-orbit"><ShieldCheck size={92} strokeWidth={1.05} /></div></div>
    </section>
    <Metrics />
    <div className="chart-grid">
      <Panel title="Comparación de riesgos" description="Puntaje de probabilidad × impacto.">
        <div className="segmented chart-switch" aria-label="Alcance del gráfico">
          <button type="button" aria-pressed={!all} onClick={() => setAll(false)}>Prioritarios</button>
          <button type="button" aria-pressed={all} onClick={() => setAll(true)}>Los {risks.length} riesgos</button>
        </div>
        <Comparison key={all ? 'all' : 'priority'} risks={visible} onRisk={openRisk} />
        <div className="chart-summary">
          <span>Inherente <strong>{inherited}</strong></span>
          <span>Residual esperado <strong>{residual}</strong></span>
          <span className="projected">Suma de puntajes del grupo</span>
        </div>
      </Panel>
      <Panel title="Mapa de calor" description="Selecciona un riesgo para ver su evaluación.">
        <div className="segmented chart-switch" aria-label="Escenario del mapa de calor">
          <button type="button" aria-pressed={phase === 'inherent'} onClick={() => setPhase('inherent')}>Inherente</button>
          <button type="button" aria-pressed={phase === 'residual'} onClick={() => setPhase('residual')}>Residual esperado</button>
        </div>
        <Heatmap risks={visible} phase={phase} onRisk={openRisk} />
      </Panel>
    </div>
    <Panel title="Riesgos de la exposición" description="R-1, R-2 y R-3 según la priorización del informe.">
      <div className="featured-grid">
        {priorityRisks.map(risk => <button className="featured" key={risk.id} type="button" onClick={() => openRisk(risk.id)}>
          <span className="featured-meta"><Badge tone="blue">{risk.id}</Badge><LevelBadge value={risk.inherent.score} /></span>
          <strong>{risk.title}</strong>
          <span className="featured-footer">{risk.days} días de tratamiento · Residual {risk.residual.score}</span>
        </button>)}
      </div>
    </Panel>
    <Source>Informe SGSI, secciones 5.1.4, 5.2.2 y 5.2.3 · Canva, láminas 7, 8, 11 y 12</Source>
  </>;
}
