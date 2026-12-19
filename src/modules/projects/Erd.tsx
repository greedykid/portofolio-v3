const BOXES = [
  [16, 30, 'Users', '#1236ff'],
  [124, 30, 'Orders', '#ffb60f'],
  [124, 128, 'Order Items', '#ffb60f'],
  [228, 128, 'Products', '#05b843'],
  [228, 30, 'Categories', '#ff9aee'],
] as const;

export default function Erd({ label }: { label: string }) {
  return (
    <svg className="pj-erd" viewBox="0 0 320 200" role="img" aria-label={label}>
      <path d="M92 46H124M160 62V128M196 144H228M264 128V62" fill="none" stroke="#0f0f11" />
      {BOXES.map(([x, y, name, color], i) => (
        <g key={name}>
          <rect x={x} y={y} width="76" height="32" fill={color} />
          <text x={x + 38} y={y + 20} textAnchor="middle" fontSize="11.5" fill={i ? '#0f0f11' : '#fff'}>
            {name}
          </text>
        </g>
      ))}
    </svg>
  );
}
