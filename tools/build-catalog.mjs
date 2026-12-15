// data/ 폴더의 문제 문서 목록(data/catalog.json)을 만듭니다. GitHub Actions 배포 때 자동 실행됩니다.
// 규칙: data/<카테고리>/<파일>  또는  data/<카테고리>/<챕터>/<파일>
import { readdirSync, statSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';

const ROOT = 'data';
const EXT = /\.(xlsx|xls|xlsm|csv|pdf|txt)$/i;
const files = [];
function walk(dir){
  for(const n of readdirSync(dir).sort()){
    if(n.startsWith('.') || n.startsWith('~$')) continue;
    const p = path.join(dir, n); const st = statSync(p);
    if(st.isDirectory()){ walk(p); continue; }
    if(!EXT.test(n)) continue;
    const rel = path.relative(ROOT, p).split(path.sep).map(s => s.normalize('NFC'));
    if(rel.length < 2){ console.warn('카테고리 폴더 밖에 있어 제외:', p); continue; }
    files.push({
      path: [ROOT, ...rel].join('/'),
      category: rel[0],
      chapter: rel.length > 2 ? rel.slice(1, -1).join(' / ') : '',
      name: rel[rel.length - 1],
      size: st.size,
      sha: createHash('sha1').update(readFileSync(p)).digest('hex').slice(0, 16),
    });
  }
}
if(existsSync(ROOT)) walk(ROOT);
writeFileSync(path.join(ROOT, 'catalog.json'), JSON.stringify({ version: 1, generated: new Date().toISOString(), files }, null, 1));
console.log(`catalog.json: 문서 ${files.length}개`);
files.forEach(f => console.log(' -', f.path));
