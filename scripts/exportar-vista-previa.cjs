const { mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const output = path.join(root, 'vista-previa');
const input = readFileSync(path.join(dist, 'index.html'), 'utf8');
let scripts = 0;
let styles = 0;

const html = input
  .replace(/<script\b[^>]*src="(\.\/assets\/[\w.-]+\.js)"[^>]*><\/script>/g, (_, file) => {
    scripts++;
    const content = readFileSync(path.join(dist, file), 'utf8').replace(/<\/script/gi, '<\\/script');
    return '<script type="module">' + content + '</script>';
  })
  .replace(/<link\b[^>]*href="(\.\/assets\/[\w.-]+\.css)"[^>]*>/g, (_, file) => {
    styles++;
    return '<style>' + readFileSync(path.join(dist, file), 'utf8') + '</style>';
  });

if (scripts !== 1 || styles !== 1) {
  throw new Error('La vista previa requiere un archivo JavaScript y una hoja de estilos del build.');
}

mkdirSync(output, { recursive: true });
const target = path.join(output, 'Panel-SGSI-EsSalud-2026.html');
writeFileSync(target, html, 'utf8');
console.log('Vista previa interactiva generada en ' + path.relative(root, target));
