import fs from 'fs';
import { parse } from '@babel/parser';
import traverseMod from '@babel/traverse';
const traverse = traverseMod.default;
const src = fs.readFileSync('src/App.jsx', 'utf8');
const ast = parse(src, { sourceType: 'module', plugins: ['jsx'] });
const norm = s => s.replace(/\s+/g, ' ').trim();
const out = new Set();
const SKIP_ATTR = new Set(['className','style','key','color','icon','formula','d','fill','stroke','viewBox','points','type','href','src','id','transform','strokeWidth','textAnchor','fontSize','fontWeight','dominantBaseline','x','y','cx','cy','r']);
const ok = s => {
  s = norm(s);
  if (s.length < 2 || !/[A-Za-z]{2,}/.test(s)) return null;
  if (/^AIza|https?:\/\/|googleapis/.test(s)) return null;
  if (/^[a-z0-9_]+$/.test(s) && !/^[a-z]{3,}$/.test(s)) return null;
  if (/^(pilgan|multiJawab|benarSalah|model|user|smooth|happy|neutral|sad|thinking)$/.test(s)) return null;
  if (/\b(bg|text|px|py|rounded|flex|border|shadow|font|w|h|p|m|mt|mb)-/.test(s) && !/[A-Z]/.test(s.slice(0,1))) return null;
  return s;
};
traverse(ast, {
  JSXText(p) { const s = ok(p.node.value); if (s) out.add(s); },
  StringLiteral(p) {
    const par = p.parent;
    if (par.type === 'ImportDeclaration') return;
    if (par.type === 'JSXAttribute' && SKIP_ATTR.has(par.name.name)) return;
    if (par.type === 'ObjectProperty' && par.key === p.node) return;
    if (p.parentPath.parentPath?.node?.type === 'JSXAttribute' && SKIP_ATTR.has(p.parentPath.parentPath.node.name.name)) return;
    const s = ok(p.node.value); if (s) out.add(s);
  },
  TemplateElement(p) {
    const jsxAttr = p.findParent(x => x.isJSXAttribute());
    if (jsxAttr && SKIP_ATTR.has(jsxAttr.node.name.name)) return;
    const s = ok(p.node.value.cooked ?? ''); if (s) out.add(s);
  },
});
const arr = [...out];
fs.writeFileSync(process.argv[2], JSON.stringify(arr, null, 1));
console.log(arr.length, arr.reduce((a, s) => a + s.length, 0));
