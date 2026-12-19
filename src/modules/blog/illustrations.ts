/** Isi SVG tiap tulisan, viewBox 0 0 800 320. Gambar buatan sendiri, bukan masukan pengguna. */
export const POST_ART: Record<string, string> = {
  'optimasi-query-mysql':
    '<g fill="#f6f3ec"><path d="M90 212v46a82 24 0 0 0 164 0v-46"/><ellipse cx="172" cy="212" rx="82" ry="24"/><path d="M90 150v46a82 24 0 0 0 164 0v-46"/><ellipse cx="172" cy="150" rx="82" ry="24"/><path d="M90 88v46a82 24 0 0 0 164 0V88"/><ellipse cx="172" cy="88" rx="82" ry="24"/></g><circle cx="232" cy="130" r="5" fill="#05b843"/><circle cx="232" cy="192" r="5" fill="#05b843"/><circle cx="232" cy="254" r="5" fill="#ff4420"/><g fill="#f6f3ec"><path d="M350 62H706V262H350Z"/><path d="M350 102H706M350 142H706M350 182H706M350 222H706M430 62V262" fill="none"/></g><g class="il-scan"><path d="M350 102H706V142H350Z" fill="#1236ff"/></g><path d="M368 82h40M368 122h32M368 162h40M368 202h26M368 242h36M450 82h120M450 122h190M450 162h140M450 202h210M450 242h110" fill="none" class="il-tk"/><g class="il-lens"><circle cx="628" cy="126" r="42" fill="#ffffff66"/><path d="m658 156 50 50" fill="none" style="stroke-width:9;stroke-linecap:round"/></g>',
  'dasar-it-support':
    '<path d="M92 52H342V268H92Z" fill="#cfc8bb"/><path d="M106 66H328V254H106Z" fill="#f6f3ec"/><path d="M124 84H232V190H124Z" fill="#05b843"/><path d="M142 102h42v42h-42z" fill="#f6f3ec"/><path d="M200 94v86M212 94v86M222 94v86" fill="none"/><path d="M124 206H232V242H124Z" fill="#dad3c8"/><g class="il-spin"><circle cx="282" cy="118" r="34" fill="#fff"/><path d="M282 118q-4-26 14-29M282 118q26-4 29 14M282 118q4 26-14 29M282 118q-26 4-29-14" fill="none"/></g><circle cx="282" cy="118" r="5" fill="#ff4420"/><path d="M250 176H314V240H250Z" fill="#ffb60f"/><path d="m286 184-16 26h14l-6 22 18-28h-14z" fill="#fff"/><g class="il-drv"><path d="M470 152H592V168H470Z" fill="#f6f3ec"/><path d="m470 152-14 8 14 8z" fill="#f6f3ec"/><path d="M592 138H704q14 0 14 22t-14 22H592Z" fill="#ff4420"/><path d="M606 150h92M606 170h92" fill="none"/></g><g fill="#f6f3ec"><circle cx="420" cy="160" r="15"/><path d="M410 160h20M420 150v20" fill="none"/><circle cx="470" cy="236" r="13"/><path d="m462 228 16 16" fill="none"/><circle cx="560" cy="86" r="13"/><path d="M547 86h26" fill="none"/></g>',
  'laravel-mvc-guide':
    '<path d="M400 108V66H190v62M400 108V66h210v62M256 206h288" fill="none" stroke-dasharray="6 6"/><g class="il-m1"><path d="M110 128H270V258H110Z" fill="#f6f3ec"/><path d="M110 128H270V152H110Z" fill="#1236ff"/><path d="M136 190v34a54 12 0 0 0 108 0v-34" fill="#fff"/><ellipse cx="190" cy="190" rx="54" ry="12" fill="#fff"/></g><g class="il-m2"><path d="M320 92H480V222H320Z" fill="#f6f3ec"/><path d="M320 92H480V116H320Z" fill="#ff4420"/><path d="M348 142h104M348 168h104M348 194h104" fill="none"/><circle cx="376" cy="142" r="9" fill="#ffb60f"/><circle cx="430" cy="168" r="9" fill="#05b843"/><circle cx="394" cy="194" r="9" fill="#ff9aee"/></g><g class="il-m3"><path d="M530 128H690V258H530Z" fill="#f6f3ec"/><path d="M530 128H690V152H530Z" fill="#ffb60f"/><path d="M548 168h56v72h-56z" fill="#ff9aee"/><path d="M620 174h52M620 192h52M620 210h34M620 232h44" fill="none"/></g>',
  'pengenalan-jaringan-lan-wan':
    '<path d="M196 196V250H604V196M196 250V274M604 250V274" fill="none" style="stroke-width:3"/><circle class="il-pk" cx="196" cy="250" r="9" fill="#05b843"/><g fill="#f6f3ec"><path d="M96 116 196 52 296 116V196H96Z"/><path d="M504 116 604 52 704 116V196H504Z"/></g><g fill="#1236ff"><path d="M124 130h54v38h-54zM214 130h54v38h-54z"/></g><g fill="#ff4420"><path d="M532 130h54v38h-54zM622 130h54v38h-54z"/></g><path d="M140 182h22M230 182h22M548 182h22M638 182h22" fill="none" style="stroke-width:4"/><path d="M346 222H454V276H346Z" fill="#ffb60f"/><path d="M366 222V176M434 222V176" fill="none" style="stroke-width:4"/><circle cx="366" cy="249" r="5" fill="#fff"/><circle cx="388" cy="249" r="5" fill="#fff"/><circle cx="410" cy="249" r="5" fill="#05b843"/><g class="il-wv" fill="none"><path d="M376 158q24-22 48 0M360 138q40-36 80 0M344 118q56-50 112 0"/></g>',
};

const COLORS = ['#1236ff', '#ff4420', '#ffb60f', '#05b843', '#ff9aee', '#f6f3ec'];

/** Gambar bawaan untuk tulisan baru yang belum punya ilustrasi sendiri. Selalu sama untuk slug yang sama. */
export function defaultArt(slug: string): string {
  let seed = 7;
  for (const c of slug) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  const next = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32;
  return Array.from({ length: 12 }, (_, i) => {
    const x = 160 + (i % 6) * 80;
    const y = 80 + Math.floor(i / 6) * 80;
    const fill = COLORS[Math.floor(next() * 6)];
    const shape = [
      `M${x} ${y}h80v80h-80z`,
      `M${x} ${y + 80}V${y}l80 80z`,
      `M${x} ${y + 80}v-40a40 40 0 0 1 80 0v40z`,
      `M${x} ${y + 80}V${y}a80 80 0 0 1 80 80z`,
      `M${x} ${y + 40}a40 40 0 0 1 80 0a40 40 0 0 1-80 0z`,
    ][Math.floor(next() * 5)];
    return `<path d="${shape}" fill="${fill}"/>`;
  }).join('');
}

/** Penanda dan warna latar tulisan, berputar menurut urutannya di daftar. */
export const POST_LOOK = [
  { mark: 's0', bg: '#9db0ff' },
  { mark: 's1', bg: '#ffb09f' },
  { mark: 's2', bg: '#ffd982' },
  { mark: 's4', bg: '#ffc9f6' },
] as const;
