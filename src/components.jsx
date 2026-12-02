import React, { useEffect, useRef } from 'react';
import { CalendarDays, CircleAlert, FileText, Search, X } from 'lucide-react';
import { level, levelClass, levels, axes } from './model.js';

export function Badge({ children, tone = 'neutral' }) {
  return <span className={'badge badge-' + tone}>{children}</span>;
}

export function LevelBadge({ value }) {
  return <Badge tone={levelClass(value)}>{level(value)}</Badge>;
}

export function Panel({ title, description, action, children, className = '' }) {
  return <section className={'panel ' + className}>
    <div className="panel-head">
      <div><h2>{title}</h2>{description && <p>{description}</p>}</div>
      {action}
    </div>
    {children}
  </section>;
}

export function PageHeading({ title, detail, children }) {
  return <div className="page-heading">
    <div><h1 tabIndex={-1} id="page-title">{title}</h1><p>{detail}</p></div>
    {children}
  </div>;
}

export function Source({ children }) {
  return <p className="source"><FileText size={15} aria-hidden="true" />{children}</p>;
}

export function SearchField({ value, onChange, label, placeholder }) {
  return <label className="input-search">
    <Search size={17} aria-hidden="true" />
    <span className="sr-only">{label}</span>
    <input type="search" value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder} />
  </label>;
}

export function Empty({ children = 'No hay coincidencias para los filtros seleccionados.' }) {
  return <div className="empty"><CircleAlert size={18} aria-hidden="true" /><p>{children}</p></div>;
}

export function DetailDialog({ title, open, onDismiss, children }) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);
  return <dialog ref={dialog} onCancel={event => { event.preventDefault(); onDismiss(); }} aria-labelledby="dialog-title">
    {open && <>
      <header className="dialog-heading">
        <h2 id="dialog-title">{title}</h2>
        <button type="button" className="icon-button" aria-label="Cerrar detalle" onClick={onDismiss}>
          <X size={22} aria-hidden="true" />
        </button>
      </header>
      <div className="dialog-body">{children}</div>
    </>}
  </dialog>;
}

export function Facts({ entries }) {
  return <dl className="facts">
    {entries.filter(([, value]) => value != null && value !== '').map(([label, value]) => (
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
    ))}
  </dl>;
}

export function Period({ children }) {
  return <span className="inline-icon"><CalendarDays size={16} aria-hidden="true" />{children}</span>;
}

export function Comparison({ risks, onRisk, simulated }) {
  const secondary = simulated ? 'Simulado' : 'Residual esperado';
  return <div className="comparison">
    <div className="chart-legend">
      <span><i className="swatch swatch-inherent" />{simulated ? 'Base' : 'Inherente'}</span>
      <span><i className="swatch swatch-residual" />{secondary}</span>
    </div>
    <div className="comparison-chart">
      <div className="chart-scale" aria-hidden="true">{[25, 20, 15, 10, 5, 0].map(n => <span key={n}>{n}</span>)}</div>
      <div className="chart-data" style={{ '--groups': risks.length }}>
        {risks.map(risk => (
          <div className="bar-group" key={risk.id}>
            <div className="bars">
              {[risk.inherent, risk.residual].map(({ score }, index) => (
                <div key={index} className={'bar bar-' + index} style={{ '--score': score }}
                  role="img" aria-label={risk.id + ', ' + (index ? secondary : simulated ? 'Base' : 'Inherente') + ', ' + score + ' de 25'}>
                  <span>{score}</span>
                </div>
              ))}
            </div>
            {onRisk ? <button type="button" onClick={() => onRisk(risk.id)} title={risk.title}>{risk.id}</button> : <span>{risk.id}</span>}
          </div>
        ))}
      </div>
    </div>
  </div>;
}

export function Heatmap({ risks, phase, onRisk }) {
  const axis = [1, 2, 3, 4, 5];
  return <>
    <div className="heatmap-wrap">
      <span className="matrix-axis">Impacto</span>
      <div className="heatmap" key={phase} role="group" aria-label={'Mapa de calor del riesgo ' + (phase === 'inherent' ? 'inherente' : 'residual esperado')}>
        {[...axis].reverse().map(impact => <React.Fragment key={impact}>
          <span className="axis-number" title={axes.impact[impact - 1]}>{impact}</span>
          {axis.map(probability => {
            const score = probability * impact;
            const matching = risks.filter(risk => risk[phase].p === probability && risk[phase].i === impact);
            return <div className={'cell cell-' + levelClass(score)} key={probability}
              aria-label={axes.probability[probability - 1] + ', impacto ' + axes.impact[impact - 1] + ', ' + level(score)}>
              {matching.length > 0 ? matching.map(risk => (
                <button type="button" key={risk.id} onClick={() => onRisk(risk.id)} aria-label={risk.id + ' ' + risk.title}>{risk.id}</button>
              )) : <span aria-hidden="true">{score}</span>}
            </div>;
          })}
        </React.Fragment>)}
        <span />
        {axis.map(probability => <span className="axis-number" key={probability} title={axes.probability[probability - 1]}>{probability}</span>)}
      </div>
      <span className="matrix-label">Probabilidad</span>
    </div>
    <div className="matrix-legend">{levels.map(({ label, range, tone }) => <Badge key={tone} tone={tone}>{label} · {range}</Badge>)}</div>
  </>;
}
