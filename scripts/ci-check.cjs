'use strict';
// Check the actual classic-script load order from index.html without running game code.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [], files = new Set();
for (const [,attrs,body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
  const src = attrs.match(/\bsrc\s*=\s*['"]([^'"]+)['"]/i)?.[1];
  if (src && /^https?:\/\//i.test(src)) {
    throw Error('Script de outro site, o jogo precisa abrir sem internet: '+src);
  }
  const name = src?.split('?')[0];
  const file = name && path.resolve(root, name);
  if (file && !file.startsWith(root+path.sep)) throw Error('Script fora do checkout: '+src);
  if (name && files.has(name)) throw Error('Script carregado duas vezes: '+name);
  if (name) files.add(name);
  const code = name ? fs.readFileSync(file,'utf8') : body;
  new vm.Script(code, {filename: name || 'index inline'});
  scripts.push(code);
}
if (!files.has('js/main.js')) throw Error('main.js não carregado pelo index');
new vm.Script(scripts.join('\n;\n'), {filename:'index classic scripts combined'});
// Includes optional scripts loaded dynamically by the actual game.
const all = fs.readdirSync(path.join(root,'js')).filter(f=>f.endsWith('.js'));
for (const f of all) new vm.Script(fs.readFileSync(path.join(root,'js',f),'utf8'),{filename:'js/'+f});
// Carimbo de cache: sai do conteúdo, então ninguém precisa lembrar de trocar.
if (require('./montar.cjs').carimbar(html) !== html) throw Error('index.html com carimbo velho. Rode: npm run carimbar');
// Regra "Não empilhe funções" (AGENTS.md): o que já existe sai aos poucos, e nada novo entra.
const LIMITE_EMPILHADAS = 155;
const empilhadas = all.flatMap(f=>[...fs.readFileSync(path.join(root,'js',f),'utf8').matchAll(/(?:const|let) \w+ ?= ?(\w+);\s*\1 ?= ?function/g)].map(m=>f+': '+m[1]));
if (empilhadas.length > LIMITE_EMPILHADAS) throw Error('Função empilhada nova ('+empilhadas.length+', limite '+LIMITE_EMPILHADAS+'). Registre em js/sistemas.js ou altere a original.\n'+empilhadas.join('\n'));
if (empilhadas.length < LIMITE_EMPILHADAS) throw Error('Boa, há menos funções empilhadas. Baixe LIMITE_EMPILHADAS para '+empilhadas.length+' em scripts/ci-check.cjs.');
console.log('PASS sintaxe', {index:files.size, inline:scripts.length-files.size, js:all.length});
