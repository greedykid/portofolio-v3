import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addHeadingIds, formatCode, highlight } from './highlight.ts';

const bare = (html: string) => html.replace(/<[^>]+>/g, '');

test('pewarnaan tidak pernah mengubah isi kode', () => {
  const samples: [string, string][] = [
    ['php', "class A { public function b() { return new C('class 1', $x); } } // class"],
    ['sql', '-- pilih 5 class\nSELECT * FROM products WHERE id = 5;'],
    ['bash', 'Router&gt; enable\nRouter(config)# ip address 192.168.1.1 255.255.255.0'],
    ['ts', 'const a = "b"; // c'],
    ['apa-saja', 'a &lt; b &amp;&amp; c'],
  ];
  for (const [lang, code] of samples) assert.equal(bare(highlight(code, lang)), code);
});

test('kata kunci, teks, variabel, dan komentar dapat warnanya', () => {
  const out = highlight("return $x; // return\n'return'", 'php');
  assert.equal(out, '<span class="k">return</span> <span class="v">$x</span>; <span class="c">// return</span>\n<span class="s">\'return\'</span>');
  assert.match(highlight('select id from t', 'sql'), /<span class="k">select<\/span> id/);
});

test('blok kode jadi figure dengan tombol salin', () => {
  const out = formatCode('<p>x</p><pre><code class="language-sql">SELECT 1;\n</code></pre>');
  assert.match(out, /<figcaption><span>SQL<\/span><button type="button" class="bl-copy">Salin<\/button>/);
  assert.match(out, /<pre tabindex="0"><code><span class="k">SELECT<\/span> 1;<\/code><\/pre>/);
});

test('setiap judul bagian punya id yang tidak kembar', () => {
  const { html, headings } = addHeadingIds('<h2>Gunakan Index</h2><h2>Gunakan <code>Index</code></h2><h2>???</h2>');
  assert.deepEqual(headings, [
    { id: 'gunakan-index', text: 'Gunakan Index' },
    { id: 'gunakan-index-2', text: 'Gunakan Index' },
    { id: 'bagian-3', text: '???' },
  ]);
  assert.match(html, /^<h2 id="gunakan-index">/);
});
