# Panel SGSI · EsSalud 2026

Dashboard académico para presentar el Sistema de Gestión de Seguridad de la Información del registro de asegurados y empleadores de EsSalud. La exposición abre con R-1, R-2 y R-3. El registro y el plan de tratamiento incluyen los seis riesgos del informe.

## Abrir en local

Requiere Node.js 20.19+ o 22.12+.

```powershell
npm ci
npm run dev
```

Abre la URL que muestra Vite. El botón **Presentar** activa el recorrido por las seis vistas principales. Usa las flechas izquierda y derecha para avanzar o retroceder y **Esc** para salir.

```powershell
npm run build
npm run preview
```

El build estático queda en `dist/`. El sitio usa rutas relativas para servirse desde una subruta. GitHub Pages publica la raíz de `main`; su entrada es el HTML autónomo `index.html`.

## Vista previa para compartir

Desde GitHub, abre [la vista previa interactiva](index.html), pulsa **Download raw file** y abre el HTML descargado en tu navegador. Incluye el dashboard completo y funciona sin servidor.

La entrada de desarrollo es `src/index.html`. Cuando cambies el código o los datos, ejecuta `npm run build` y después `node scripts/exportar-vista-previa.cjs` para actualizar el HTML de la raíz.

## Datos y trazabilidad

- `src/model.js` contiene la matriz, el plan de tratamiento, el programa anual, los indicadores y los criterios de evaluación. Riesgos y acciones proceden de las secciones 5.1.2–5.2.5. El calendario de auditoría procede de la lámina 11 de Canva.
- `src/datos/soa.json` transcribe la aplicabilidad y el estado de los 93 controles del Anexo A. La distribución verificada en el informe y el Canva es 51 aplicables y 42 no aplicables.
- `src/datos/evidencias.json` enlaza las 51 fichas del Anexo H a sus controles y consigna la página del PDF. El estado del control pertenece a la SoA y el estado de la ficha pertenece al Anexo H.
- Las fichas EV-8.31 y EV-8.32 incluyen los ejemplos simulados de las páginas 143–147. La auditoría muestra un programa y un formato pendiente. El residual es una proyección del tratamiento.

Los PDF fuente permanecen fuera del repositorio. Las referencias dentro de cada vista indican la sección, el anexo o la lámina consultada.
