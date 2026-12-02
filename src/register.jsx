import React, { useState } from 'react';
import { CalendarDays, ClipboardList, FileText, Layers3, ShieldAlert } from 'lucide-react';
import { Badge, DetailDialog, Empty, Facts, Heatmap, LevelBadge, PageHeading, Panel, SearchField, Source } from './components.jsx';
import { controls, controlsById, domains, evidenceByControl, level, matches, priorityRisks, risks, statusTone, treatmentsByControl } from './model.js';

const riskOptions = [['priority', 'R-1 a R-3'], ['all', 'Todos los riesgos']];

export function RisksView({ navigate }) {
  const [scope, setScope] = useState('all');
  const [phase, setPhase] = useState('inherent');
  const [severity, setSeverity] = useState('');
  const [query, setQuery] = useState('');
  const group = scope === 'all' ? risks : priorityRisks;
  const visible = group.filter(risk => (!severity || level(risk[phase].score) === severity) &&
    matches(query, risk.id, risk.title, risk.asset, risk.treatment));
  return <>
    <PageHeading title="Registro de riesgos" detail="Diagnóstico, tratamiento y riesgo residual esperado." />
    <div className="register-grid">
      <Panel title="Riesgos evaluados" description={visible.length + ' de ' + risks.length + ' riesgos'}>
        <div className="filters">
          <SearchField value={query} onChange={setQuery} label="Buscar riesgos" placeholder="Buscar riesgo o activo" />
          <label className="select-label"><span>Alcance</span><select value={scope} onChange={event => setScope(event.target.value)}>
            {riskOptions.map(([value, name]) => <option value={value} key={value}>{name}</option>)}
          </select></label>
          <label className="select-label"><span>Nivel</span><select value={severity} onChange={event => setSeverity(event.target.value)}>
            {['', 'Crítico', 'Alto', 'Medio', 'Bajo'].map(item => <option value={item} key={item}>{item || 'Todos los niveles'}</option>)}
          </select></label>
        </div>
        {visible.length ? <div className="table-scroll"><table>
          <thead><tr><th scope="col">Riesgo</th><th scope="col">Inherente</th><th scope="col">Residual esperado</th></tr></thead>
          <tbody>{visible.map(risk => <tr key={risk.id}>
            <th scope="row"><button type="button" className="record-link" onClick={() => navigate('riesgos', risk.id)}>
              <span className="record-id">{risk.id}</span><strong>{risk.title}</strong>
            </button></th>
            <td><div className="score-cell"><strong>{risk.inherent.score}</strong><LevelBadge value={risk.inherent.score} /></div></td>
            <td><div className="score-cell"><strong>{risk.residual.score}</strong><LevelBadge value={risk.residual.score} /></div></td>
          </tr>)}</tbody>
        </table></div> : <Empty />}
      </Panel>
      <Panel title="Matriz de probabilidad e impacto" description="El escenario activo también determina el filtro de nivel.">
        <div className="segmented chart-switch" aria-label="Escenario de riesgo">
          <button type="button" aria-pressed={phase === 'inherent'} onClick={() => { setPhase('inherent'); setSeverity(''); }}>Inherente</button>
          <button type="button" aria-pressed={phase === 'residual'} onClick={() => { setPhase('residual'); setSeverity(''); }}>Residual esperado</button>
        </div>
        <Heatmap risks={visible} phase={phase} onRisk={id => navigate('riesgos', id)} />
      </Panel>
    </div>
    <Source>Informe SGSI, secciones 5.1.2 a 5.2.5 · Canva, láminas 7 y 8</Source>
  </>;
}

export function RiskDetails({ risk, route, dismiss, navigate }) {
  return <DetailDialog open={Boolean(risk)} title={risk ? risk.id + ' · ' + risk.title : ''} onDismiss={dismiss}>
    {risk && <>
      <div className="score-compare">
        {[[risk.inherent, 'Riesgo inherente'], [risk.residual, 'Residual esperado']].map(([item, label]) =>
          <section key={label}><span>{label}</span><div><strong>{item.score}</strong><LevelBadge value={item.score} /></div>
            <small>Probabilidad {item.p} × impacto {item.i}</small></section>)}
      </div>
      <Facts entries={[
        ['Activo', risk.asset], ['Causa', risk.cause], ['Evento', risk.event], ['Consecuencia', risk.consequence],
        ['Tratamiento', risk.treatment], ['Responsable', risk.owner], ['Plazo previsto', risk.days + ' días'],
        ['Indicador', risk.indicator], ['Evidencia esperada', risk.proof], ['Condición de aceptación residual', risk.acceptance],
      ]} />
      <h3>Controles asociados</h3>
      <div className="chips">
        {[...risk.controls, ...risk.supporting].map(id => <button type="button" className="chip" key={id} onClick={() => navigate('controles', id)} title={controlsById[id].title}>A.{id}</button>)}
      </div>
      {route === 'riesgos' && <button type="button" className="button button-secondary" onClick={() => navigate('tratamiento', risk.id)}><ClipboardList size={17} />Ver plan de tratamiento</button>}
      <Source>Informe SGSI, secciones 5.1.3 a 5.2.5</Source>
    </>}
  </DetailDialog>;
}

export function TreatmentView({ navigate }) {
  const [selected, setSelected] = useState('');
  const visible = selected ? risks.filter(risk => risk.id === selected) : risks;
  const longest = Math.max(...risks.map(risk => risk.days));
  return <>
    <PageHeading title="Plan de tratamiento" detail="Acciones, plazos, responsables e indicadores para los seis riesgos." />
    <Panel title="Cronograma de mitigación" description="Plazos del plan, en días.">
      <div className="filters"><label className="select-label"><span>Riesgo</span>
        <select value={selected} onChange={event => setSelected(event.target.value)}>
          <option value="">Todos los riesgos</option>{risks.map(item => <option key={item.id}>{item.id}</option>)}
        </select></label></div>
      <div className="schedule">
        {visible.map(risk => <article className="schedule-row" key={risk.id}>
          <div><span className="eyebrow">{risk.id}</span><h3>{risk.title}</h3><p>{risk.treatment}</p></div>
          <div className="schedule-time">
            <strong><CalendarDays size={16} aria-hidden="true" /> {risk.days} días</strong>
            <div className="track" aria-hidden="true"><i style={{ width: (risk.days / longest * 100) + '%' }} /></div>
            <span>{risk.owner}</span>
          </div>
          <button type="button" className="button button-secondary" onClick={() => navigate('tratamiento', risk.id)}><FileText size={16} />Ver acción</button>
        </article>)}
      </div>
    </Panel>
    <Source>Informe SGSI, secciones 5.2.1, 5.2.3 y 5.2.4 · Canva, láminas 8 y 9</Source>
  </>;
}

export function DomainCards({ onSelect, selected = '' }) {
  return <div className="domains">
    {domains.map(domain => {
      const group = controls.filter(control => control.domain === domain.id);
      const applicable = group.filter(control => control.applies).length;
      return <button type="button" className="domain-card" key={domain.id}
        aria-pressed={selected === domain.id} onClick={() => onSelect(selected === domain.id ? '' : domain.id)}>
        <span className="domain-name"><Layers3 size={16} aria-hidden="true" />{domain.title}</span>
        <span className="domain-values"><strong>{applicable}</strong><span>de {group.length} aplicables</span></span>
        <div className="track" aria-hidden="true"><i style={{ width: 100 * applicable / group.length + '%' }} /></div>
      </button>;
    })}
  </div>;
}

export function PageControls({ page, setPage, total, size = 12 }) {
  const pages = Math.ceil(total / size);
  if (pages < 2) return null;
  return <div className="pagination">
    <span aria-live="polite">Página {page + 1} de {pages} · {total} registros</span>
    <div><button type="button" className="button button-secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Anterior</button>
      <button type="button" className="button button-secondary" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Siguiente</button></div>
  </div>;
}

export function ControlsView({ navigate }) {
  const [domain, setDomain] = useState('');
  const [applies, setApplies] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const filtered = controls.filter(control => (!domain || domain === control.domain) &&
    (!applies || (applies === 'yes') === control.applies) && matches(query, 'A.' + control.id, control.title, control.reason));
  const size = 12;
  return <>
    <PageHeading title="Declaración de aplicabilidad" detail="51 aplicables y 42 no aplicables de 93 controles evaluados." />
    <DomainCards selected={domain} onSelect={value => { setDomain(value); setPage(0); }} />
    <Panel title="Controles del Anexo A" description={filtered.length + ' controles · SOA-SGSI-01'}>
      <div className="filters">
        <SearchField value={query} onChange={value => { setQuery(value); setPage(0); }} label="Buscar controles" placeholder="Buscar código o control" />
        <label className="select-label"><span>Aplicabilidad</span><select value={applies} onChange={event => { setApplies(event.target.value); setPage(0); }}>
          <option value="">Todos</option><option value="yes">Aplica</option><option value="no">No aplica</option>
        </select></label>
      </div>
      {filtered.length > 0 ? <>
        <div className="table-scroll"><table>
          <thead><tr><th scope="col">Control</th><th scope="col">Aplicabilidad</th><th scope="col">Estado del control</th></tr></thead>
          <tbody>{filtered.slice(page * size, (page + 1) * size).map(control => <tr key={control.id}>
            <th scope="row"><button type="button" className="record-link" onClick={() => navigate('controles', control.id)}>
              <span className="record-id">A.{control.id}</span><strong>{control.title}</strong>
            </button></th>
            <td><Badge tone={control.applies ? 'low' : 'neutral'}>{control.applies ? 'Aplica' : 'No aplica'}</Badge></td>
            <td>{control.status ? <Badge tone={statusTone[control.status]}>{control.status}</Badge> : '—'}</td>
          </tr>)}</tbody>
        </table></div>
        <PageControls page={page} setPage={setPage} total={filtered.length} size={size} />
      </> : <Empty />}
    </Panel>
    <Source>Informe SGSI, sección 5.2.2 y Anexo A, pp. 53–79 del PDF · Canva, lámina 8</Source>
  </>;
}

export function ControlDetails({ control, dismiss, navigate }) {
  const evidence = control && evidenceByControl[control.id];
  const related = control ? treatmentsByControl.get(control.id) : [];
  return <DetailDialog open={Boolean(control)} title={control ? 'A.' + control.id + ' · ' + control.title : ''} onDismiss={dismiss}>
    {control && <>
      <div className="chips"><Badge tone={control.applies ? 'low' : 'neutral'}>{control.applies ? 'Aplica' : 'No aplica'}</Badge>
        {control.status && <Badge tone={statusTone[control.status]}>{control.status}</Badge>}</div>
      <Facts entries={[
        ['Tipo de control', control.type],
        [control.applies ? 'Justificación de inclusión' : 'Justificación de exclusión', control.reason],
        ['Métrica ISO/IEC 27004', control.metric], ['Evidencia esperada', control.proof],
      ]} />
      {related.length > 0 && <div className="chips"><ShieldAlert size={17} aria-hidden="true" />
        {related.map(id => <button className="chip" type="button" key={id} onClick={() => navigate('riesgos', id)}>{id}</button>)}</div>}
      {evidence && <button className="button button-secondary" type="button" onClick={() => navigate('evidencias', evidence.id)}><FileText size={17} />Ver {evidence.id}</button>}
      <Source>Informe SGSI, Anexo A · página {control.page} del PDF</Source>
    </>}
  </DetailDialog>;
}
