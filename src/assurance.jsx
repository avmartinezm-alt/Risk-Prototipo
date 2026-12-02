import React, { useState } from 'react';
import { CalendarDays, FileCheck2, FileText, ListChecks, ScanLine } from 'lucide-react';
import { Badge, Comparison, LevelBadge, PageHeading, Panel, Period, Source } from './components.jsx';
import { applicable, assessment, axes, objectiveRows, program, risks, risksById } from './model.js';

const auditSteps = [
  ['Planificar', 'Definir el programa, los objetivos, los recursos y el auditor independiente.'],
  ['Definir alcance y criterios', 'Revisar el proceso de registro, las cláusulas 4 a 10 y los controles aplicables.'],
  ['Ejecutar pruebas', 'Entrevistar, revisar documentación y probar controles por muestreo.'],
  ['Emitir hallazgos', 'Clasificar y registrar resultados en el formato FA-SGSI-05.'],
  ['Corregir desviaciones', 'Analizar la causa y aplicar acciones según PR-SGSI-06.'],
  ['Dar seguimiento y cerrar', 'Comprobar la eficacia de las acciones e informar a la dirección.'],
];

const findings = [
  ['Conforme', 'Cumplimiento verificado.', 'low'],
  ['No conformidad mayor', 'Desviación de carácter sistémico.', 'critical'],
  ['No conformidad menor', 'Desviación puntual.', 'high'],
  ['Observación', 'Punto preventivo que requiere atención.', 'medium'],
  ['Oportunidad de mejora', 'Posibilidad de mejorar el SGSI.', 'blue'],
];

export function AuditView({ navigate }) {
  return <>
    <PageHeading title="Auditoría interna" detail="Programa PA-SGSI-01 y seguimiento de hallazgos del SGSI.">
      <Badge tone="violet">Programa 2027</Badge>
    </PageHeading>
    <div className="audit-summary">
      <div><span className="metric-icon badge-blue"><CalendarDays size={20} /></span><div><strong>{program.length} auditorías</strong><p>Programadas para 2027</p></div></div>
      <div><span className="metric-icon badge-low"><ScanLine size={20} /></span><div><strong>{applicable} controles</strong><p>Aplicables en el alcance de revisión</p></div></div>
      <div><span className="metric-icon badge-violet"><FileCheck2 size={20} /></span><div><strong>Hasta 120 días</strong><p>Primer informe al concluir el plan</p></div></div>
    </div>
    <div className="audit-grid">
      <Panel title="Programa anual" description="Actividades programadas · PA-SGSI-01">
        <ol className="audit-timeline">
          {program.map(item => <li key={item.id}>
            <div><Badge tone="blue">{item.id}</Badge><Period>{item.period}</Period></div>
            <strong>{item.title}</strong>
          </li>)}
        </ol>
      </Panel>
      <Panel title="Ciclo de auditoría" description="Procedimiento PR-SGSI-04.">
        <ol className="audit-steps">
          {auditSteps.map(([label, text]) => <li key={label}><div><strong>{label}</strong><p>{text}</p></div></li>)}
        </ol>
      </Panel>
    </div>
    <div className="audit-grid">
      <Panel title="Clasificación de resultados" description="Criterios de la exposición para el informe de auditoría.">
        <ul className="findings">
          {findings.map(([label, text, tone]) => <li key={label}><Badge tone={tone}>{label}</Badge><span>{text}</span></li>)}
        </ul>
      </Panel>
      <Panel title="Informe y revisión por la dirección" description="Formato FA-SGSI-05 · Anexo F">
        <div className="audit-note">
          <FileText size={23} aria-hidden="true" />
          <div><strong>Formato pendiente de completar</strong>
            <p>El informe contiene campos para equipo auditor, evidencia revisada, clasificación, conclusión y firmas.</p></div>
        </div>
        <p className="audit-copy">La auditoría requiere independencia respecto del área auditada. La dirección revisa el SGSI al menos semestralmente y registra sus decisiones y acciones de mejora.</p>
        <button type="button" className="button button-secondary" onClick={() => navigate('evidencias')}><ListChecks size={17} />Consultar evidencias</button>
      </Panel>
    </div>
    <Source>Informe SGSI, secciones 8.2, 8.3 y 9.2, y Anexo F, pp. 114–115 del PDF · Canva, lámina 11 para el calendario</Source>
  </>;
}

export function IndicatorsView() {
  return <>
    <PageHeading title="Indicadores del SGSI" detail="Metas y frecuencia de medición según la sección 8.1 del informe." />
    <Panel title="Seguimiento del desempeño" description="Metas de los indicadores del informe.">
      <div className="table-scroll"><table>
        <thead><tr>{['Indicador', 'Meta', 'Frecuencia', 'Responsable', 'Medición'].map(title => <th scope="col" key={title}>{title}</th>)}</tr></thead>
        <tbody>{objectiveRows.map(([name, target, frequency, owner]) => <tr key={name}>
          <th scope="row">{name}</th><td><strong>{target}</strong></td><td>{frequency}</td><td>{owner}</td><td><Badge>Sin medición</Badge></td>
        </tr>)}</tbody>
      </table></div>
    </Panel>
    <Source>Informe SGSI, sección 8.1 · página 47 del PDF</Source>
  </>;
}

const examples = [
  ['Sin MFA', 'R-4', 'p', 3], ['Sin WAF', 'R-2', 'p', 4],
  ['Sin enlace secundario', 'R-5', 'p', 3], ['Mejor recuperación con respaldos', 'R-1', 'i', 2],
];

export function SimulatorView() {
  const [phase, setPhase] = useState('residual');
  const [id, setId] = useState(risks[0].id);
  const [changes, setChanges] = useState({});
  const risk = risksById[id];
  const base = risk[phase];
  const result = changes[id] || base;
  function setField(field, value) {
    setChanges(current => {
      const row = current[id] || base;
      return { ...current, [id]: assessment(field === 'p' ? value : row.p, field === 'i' ? value : row.i) };
    });
  }
  function applyExample(example) {
    const [, target, field, value] = example;
    const baseline = risksById[target].residual;
    setPhase('residual');
    setId(target);
    setChanges(current => ({
      ...(phase === 'residual' ? current : {}),
      [target]: assessment(field === 'p' ? value : baseline.p, field === 'i' ? value : baseline.i),
    }));
  }
  const values = risks.map(item => ({
    ...item, inherent: item[phase], residual: changes[item.id] || item[phase],
  }));
  return <>
    <PageHeading title="Simulador de riesgo" detail="Ejercicio didáctico de probabilidad e impacto, separado de las cifras del informe." />
    <div className="chart-grid simulator-grid">
      <Panel title="Configurar escenario" description="Los cambios se conservan durante esta sesión del simulador.">
        <div className="filters">
          <label className="select-label"><span>Base de comparación</span><select value={phase} onChange={event => { setPhase(event.target.value); setChanges({}); }}>
            <option value="residual">Residual esperado</option><option value="inherent">Inherente</option>
          </select></label>
          <label className="select-label"><span>Riesgo</span><select value={id} onChange={event => setId(event.target.value)}>
            {risks.map(item => <option key={item.id} value={item.id}>{item.id} · {item.title}</option>)}
          </select></label>
        </div>
        <div className="filters">
          {[['p', 'Probabilidad', axes.probability], ['i', 'Impacto', axes.impact]].map(([field, label, labels]) =>
            <label key={field} className="select-label"><span>{label}</span>
              <select value={result[field]} onChange={event => setField(field, Number(event.target.value))}>
                {labels.map((name, index) => <option key={name} value={index + 1}>{index + 1} · {name}</option>)}
              </select>
            </label>)}
        </div>
        <div className="score-compare">
          {[[base, 'Puntaje base'], [result, 'Puntaje simulado']].map(([value, label]) => <section key={label}>
            <span>{label}</span><div><strong>{value.score}</strong><LevelBadge value={value.score} /></div>
          </section>)}
        </div>
        <button className="button button-secondary" type="button" onClick={() => setChanges({})}>Restablecer simulación</button>
      </Panel>
      <Panel title="Comparación del escenario" description="Puntajes base y simulados para cada riesgo.">
        <Comparison risks={values} simulated />
      </Panel>
    </div>
    <Panel title="Escenarios didácticos">
      <div className="chips">{examples.map(example => <button className="chip" type="button" key={example[0]} onClick={() => applyExample(example)}>{example[0]}</button>)}</div>
    </Panel>
    <Source>Base de comparación del informe SGSI, secciones 5.1.4 y 5.2.3</Source>
  </>;
}
