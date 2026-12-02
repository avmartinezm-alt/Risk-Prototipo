import React, { useState } from 'react';
import { Database, FileCheck2, FlaskConical, ShieldCheck } from 'lucide-react';
import { Badge, DetailDialog, Empty, Facts, PageHeading, Panel, SearchField, Source } from './components.jsx';
import { DomainCards, PageControls } from './register.jsx';
import { controlsById, evidenceCatalog, matches, priorityRisks, risks, statusTone, treatmentsByControl } from './model.js';

const featured = priorityRisks.flatMap(risk => [...risk.controls, ...risk.supporting]);
const sorted = [...evidenceCatalog].sort((a, b) => {
  const rank = item => featured.includes(item.control) ? featured.indexOf(item.control) : featured.length;
  return rank(a) - rank(b);
});

const samples = {
  'EV-8.31': {
    title: 'Registro de accesos por entorno', code: 'SIM-831-REG',
    note: 'Tres comprobaciones conformes en la muestra. La medición del control requiere revisar los servidores en alcance.',
    headings: ['Prueba', 'Entorno', 'Verificación simulada'],
    rows: [
      ['ENV-01', 'Desarrollo', 'Datos sintéticos y acceso a producción bloqueado.'],
      ['ENV-02', 'Pruebas', 'Conexión al padrón de producción bloqueada.'],
      ['ENV-03', 'Producción', 'Acceso por rol y copia a desarrollo o pruebas bloqueada.'],
    ],
    proof: 'Matriz de accesos versionada, inventario y resultados fechados de las pruebas.',
  },
  'EV-8.32': {
    title: 'Reporte de pases a producción', code: 'SIM-832-RPT',
    note: 'En la muestra, 2 de 2 pases ejecutados contaron con aprobación previa. El intento bloqueado se contabiliza aparte.',
    headings: ['Solicitud', 'Aprobación CAB', 'Resultado simulado'],
    rows: [
      ['SIM-CHG-101', '08:55', 'Ejecutado a las 09:20.'],
      ['SIM-CHG-102', '09:38', 'Ejecutado a las 10:05.'],
      ['SIM-CHG-103', 'Pendiente', 'Intento bloqueado a las 10:42.'],
    ],
    proof: 'Tickets de pase, aprobaciones CAB y exportación de la bitácora de eventos.',
  },
};

export function EvidenceView({ navigate }) {
  const [domain, setDomain] = useState('');
  const [risk, setRisk] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const filtered = sorted.filter(item => (!domain || item.domain === domain) &&
    (!risk || item.risks.includes(risk) || treatmentsByControl.get(item.control).includes(risk)) &&
    matches(query, item.id, item.title, item.owner, item.metric));
  return <>
    <PageHeading title="Evidencias del SGSI" detail="51 fichas del Anexo H vinculadas a los controles aplicables." />
    <Panel title="Soportes de la exposición" description="Ejemplos del informe con datos simulados.">
      <div className="sample-grid">
        {Object.entries(samples).map(([id, sample], index) => {
          const Icon = index ? FileCheck2 : Database;
          return <button type="button" key={id} className="sample-card" onClick={() => navigate('evidencias', id)}>
            <span className="metric-icon badge-blue"><Icon size={21} aria-hidden="true" /></span>
            <span><strong>{sample.title}</strong><small>{id} · {sample.code}</small></span>
            <Badge tone="violet">Simulación</Badge>
          </button>;
        })}
      </div>
    </Panel>
    <DomainCards selected={domain} onSelect={value => { setDomain(value); setPage(0); }} />
    <Panel title="Catálogo de evidencias" description={filtered.length + ' fichas · Anexo H'}>
      <div className="filters">
        <SearchField value={query} onChange={value => { setQuery(value); setPage(0); }} label="Buscar evidencias" placeholder="Buscar código, control o responsable" />
        <label className="select-label"><span>Riesgo vinculado</span><select value={risk} onChange={event => { setRisk(event.target.value); setPage(0); }}>
          <option value="">Todos los riesgos</option>{risks.map(item => <option key={item.id} value={item.id}>{item.id} · {item.title}</option>)}
        </select></label>
      </div>
      {filtered.length > 0 ? <>
        <div className="table-scroll"><table>
          <thead><tr><th scope="col">Ficha</th><th scope="col">Responsable</th><th scope="col">Estado del control (SoA)</th></tr></thead>
          <tbody>{filtered.slice(page * 12, (page + 1) * 12).map(item => <tr key={item.id}>
            <th scope="row"><button type="button" className="record-link" onClick={() => navigate('evidencias', item.id)}>
              <span className="record-id">{item.id}</span><strong>{item.title}</strong>
            </button></th>
            <td>{item.owner}</td><td><Badge tone={statusTone[item.controlStatus]}>{item.controlStatus}</Badge></td>
          </tr>)}</tbody>
        </table></div>
        <PageControls page={page} setPage={setPage} total={filtered.length} />
      </> : <Empty />}
    </Panel>
    <Source>Informe SGSI, Anexo H, pp. 117–147 del PDF · Canva, láminas 10 y 12</Source>
  </>;
}

export function EvidenceDetails({ item, dismiss, navigate }) {
  const sample = item && samples[item.id];
  const control = item && controlsById[item.control];
  const related = item ? [...new Set([...item.risks, ...treatmentsByControl.get(item.control)])].sort() : [];
  return <DetailDialog open={Boolean(item)} title={item ? item.id + ' · ' + item.title : ''} onDismiss={dismiss}>
    {item && <>
      {sample && <section className="sample-detail">
        <p className="inline-icon"><FlaskConical size={17} aria-hidden="true" />Simulación académica · {sample.code}</p>
        <h3>{sample.title}</h3>
        <p>{sample.note}</p>
        <div className="table-scroll"><table>
          <thead><tr>{sample.headings.map(heading => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
          <tbody>{sample.rows.map(([id, context, result]) => <tr key={id}><th scope="row">{id}</th><td>{context}</td><td>{result}</td></tr>)}</tbody>
        </table></div>
        <Facts entries={[[ 'Soporte real requerido', sample.proof ]]} />
        <Source>Informe SGSI, Anexo H · pp. 143–147 del PDF</Source>
      </section>}
      <Facts entries={[
        ['Responsable', item.owner], ['Estado del control (SoA)', item.controlStatus],
        ['Estado de la ficha (Anexo H)', item.status], ['Métrica y meta ISO/IEC 27004', item.metric],
        ['Evidencia esperada según la SoA', control.proof],
      ]} />
      <div className="chips">
        <button className="chip" type="button" onClick={() => navigate('controles', item.control)}><ShieldCheck size={16} /> A.{item.control}</button>
        {related.map(id => <button className="chip" type="button" key={id} onClick={() => navigate('riesgos', id)}>{id}</button>)}
      </div>
      <Source><span>Informe SGSI, Anexo H · página {item.page} del PDF</span></Source>
    </>}
  </DetailDialog>;
}
