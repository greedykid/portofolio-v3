/**
 * Pewarnaan kode untuk artikel. Masukannya HTML yang sudah di-escape oleh remark,
 * dan dibaca sekali jalan supaya tag yang disisipkan tidak ikut diwarnai.
 */
const STRING = String.raw`'[^'\n]*'|"[^"\n]*"|&quot;.*?&quot;|&#(?:39|x27);.*?&#(?:39|x27);`;
const words = (s: string) => String.raw`\b(?:${s})\b`;

const GRAMMAR: Record<string, { c: string; k: string; v?: string; flags?: string }> = {
  sql: {
    c: String.raw`--.*`,
    k: words('CREATE|INDEX|TABLE|DROP|ALTER|INSERT|INTO|LEFT|RIGHT|INNER|JOIN|ORDER|GROUP|BY|PRIMARY|FOREIGN|KEY|SELECT|FROM|WHERE|EXPLAIN|ON|UPDATE|SET|DELETE|LIMIT|OFFSET|AND|OR|NOT|IN|AS|DESC|ASC|SHOW'),
    flags: 'gi',
  },
  php: {
    c: String.raw`\/\/.*|\/\*[\s\S]*?\*\/`,
    k: words('class|function|public|protected|private|return|use|namespace|extends|implements|new|static|if|else|foreach|for|while|try|catch|throw'),
    v: String.raw`\$\w+`,
  },
  ts: {
    c: String.raw`\/\/.*|\/\*[\s\S]*?\*\/`,
    k: words('const|let|var|function|return|import|from|export|default|class|extends|new|if|else|for|while|async|await|type|interface|try|catch|throw'),
  },
  bash: {
    c: String.raw`Router(?:&gt;|(?:\(config(?:-[a-z]+)?\))?#)|^#.*`,
    k: words('enable|configure|terminal|interface|ip|address|no|shutdown|php|artisan|composer|npm|git|npx|cd|mkdir|systemctl|sudo'),
    v: String.raw`\b(?:\d{1,3}\.){3}\d{1,3}\b`,
  },
};
const ALIAS: Record<string, string> = { sh: 'bash', shell: 'bash', js: 'ts', javascript: 'ts', typescript: 'ts', tsx: 'ts', jsx: 'ts' };
const LABEL: Record<string, string> = { bash: 'Terminal', sh: 'Terminal', shell: 'Terminal', sql: 'SQL', php: 'PHP', js: 'JavaScript', javascript: 'JavaScript', ts: 'TypeScript', typescript: 'TypeScript', code: 'Kode' };

export function highlight(code: string, lang: string): string {
  const g = GRAMMAR[ALIAS[lang] ?? lang];
  if (!g) return code;
  const re = new RegExp(`(?<c>${g.c})|(?<s>${STRING})|(?<k>${g.k})${g.v ? `|(?<v>${g.v})` : ''}`, `${g.flags ?? 'g'}m`);
  return code.replace(re, (...args) => {
    const groups = args[args.length - 1] as Record<string, string | undefined>;
    const name = Object.keys(groups).find((n) => groups[n] !== undefined);
    return `<span class="${name}">${args[0]}</span>`;
  });
}

export function formatCode(html: string): string {
  return html.replace(/<pre><code(?:\s+class="(?:language-)?([\w-]+)")?>([\s\S]*?)<\/code><\/pre>/g, (_, raw, code) => {
    const lang = (raw ?? 'code').toLowerCase();
    return `<figure class="bl-code" data-no-flicker><figcaption><span>${LABEL[lang] ?? lang.toUpperCase()}</span><button type="button" class="bl-copy">Salin</button></figcaption><pre tabindex="0"><code>${highlight(code.trim(), lang)}</code></pre></figure>`;
  });
}

export interface Heading {
  id: string;
  text: string;
}

const ENTITIES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&#x27;': "'", '&#x26;': '&', '&#x3C;': '<' };

export function addHeadingIds(html: string): { html: string; headings: Heading[] } {
  const headings: Heading[] = [];
  const out = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, '').replace(/&[#\w]+;/g, (e) => ENTITIES[e] ?? e);
    const base = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `bagian-${headings.length + 1}`;
    let id = base;
    for (let n = 2; headings.some((h) => h.id === id); n++) id = `${base}-${n}`;
    headings.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { html: out, headings };
}
