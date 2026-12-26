import type { CountryCode } from "@/data";

function star(cx: number, cy: number, r: number, rot = -90) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = ((rot + i * 36) * Math.PI) / 180;
    const rr = i % 2 === 0 ? r : r * 0.4;
    pts.push(`${(cx + rr * Math.cos(rad)).toFixed(2)},${(cy + rr * Math.sin(rad)).toFixed(2)}`);
  }
  return pts.join(" ");
}

function Art({ code }: { code: CountryCode }) {
  switch (code) {
    case "fj":
      return (
        <>
          <rect width="30" height="20" fill="#68BFE6" />
          <clipPath id="fjc"><rect width="15" height="10" /></clipPath>
          <g clipPath="url(#fjc)">
            <rect width="15" height="10" fill="#012169" />
            <path d="M0 0L15 10M15 0L0 10" stroke="#fff" strokeWidth="2" />
            <path d="M0 0L15 10M15 0L0 10" stroke="#C8102E" strokeWidth="0.7" />
            <path d="M7.5 0V10M0 5H15" stroke="#fff" strokeWidth="3.2" />
            <path d="M7.5 0V10M0 5H15" stroke="#C8102E" strokeWidth="1.8" />
          </g>
          <path d="M21 4h6.5v12H21z" fill="#fff" />
          <path d="M24.25 4v12M21 10h6.5" stroke="#C8102E" strokeWidth="1.1" />
        </>
      );
    case "nz":
      return (
        <>
          <rect width="30" height="20" fill="#012169" />
          <clipPath id="nzc"><rect width="15" height="10" /></clipPath>
          <g clipPath="url(#nzc)">
            <path d="M0 0L15 10M15 0L0 10" stroke="#fff" strokeWidth="2" />
            <path d="M0 0L15 10M15 0L0 10" stroke="#C8102E" strokeWidth="0.7" />
            <path d="M7.5 0V10M0 5H15" stroke="#fff" strokeWidth="3.2" />
            <path d="M7.5 0V10M0 5H15" stroke="#C8102E" strokeWidth="1.8" />
          </g>
          {[[23,4],[26.5,8.5],[21.5,12],[24.5,16.5]].map(([x,y],i)=>(
            <g key={i}>
              <polygon points={star(x,y,1.9)} fill="#fff" />
              <polygon points={star(x,y,1.15)} fill="#C8102E" />
            </g>
          ))}
        </>
      );
    case "au":
      return (
        <>
          <rect width="30" height="20" fill="#012169" />
          <clipPath id="auc">
            <rect width="15" height="10" />
          </clipPath>
          <g clipPath="url(#auc)">
            <path d="M0 0L15 10M15 0L0 10" stroke="#fff" strokeWidth="2" />
            <path d="M0 0L15 10M15 0L0 10" stroke="#C8102E" strokeWidth="0.7" />
            <path d="M7.5 0V10M0 5H15" stroke="#fff" strokeWidth="3.2" />
            <path d="M7.5 0V10M0 5H15" stroke="#C8102E" strokeWidth="1.8" />
          </g>
          <polygon points={star(7.5, 15, 3.2)} fill="#fff" />
          <polygon points={star(22.5, 3.5, 1.7)} fill="#fff" />
          <polygon points={star(26.5, 8, 1.7)} fill="#fff" />
          <polygon points={star(22.5, 15, 1.7)} fill="#fff" />
          <polygon points={star(18.5, 8.5, 1.7)} fill="#fff" />
          <polygon points={star(24, 10, 1)} fill="#fff" />
        </>
      );
    case "rs":
      return (
        <>
          <rect width="30" height="20" fill="#fff" />
          <rect width="30" height="6.67" fill="#C6363C" />
          <rect y="6.67" width="30" height="6.67" fill="#0C4076" />
          <rect x="7" y="5" width="5.5" height="8" rx="2" fill="#C6363C" opacity=".9" />
        </>
      );
    case "ru":
      return (
        <>
          <rect width="30" height="20" fill="#fff" />
          <rect y="6.67" width="30" height="6.67" fill="#0039A6" />
          <rect y="13.33" width="30" height="6.67" fill="#D52B1E" />
        </>
      );
    case "tr":
      return (
        <>
          <rect width="30" height="20" fill="#E30A17" />
          <circle cx="11" cy="10" r="5" fill="#fff" />
          <circle cx="12.5" cy="10" r="4" fill="#E30A17" />
          <polygon points={star(17, 10, 2.6, -70)} fill="#fff" />
        </>
      );
    case "sg":
      return (
        <>
          <rect width="30" height="20" fill="#fff" />
          <rect width="30" height="10" fill="#EF3340" />
          <circle cx="7" cy="5" r="3.3" fill="#fff" />
          <circle cx="8.5" cy="5" r="3" fill="#EF3340" />
          {[0, 1, 2, 3, 4].map((i) => {
            const a = ((-90 + i * 72) * Math.PI) / 180;
            return <polygon key={i} points={star(13 + 2.4 * Math.cos(a), 5 + 2.4 * Math.sin(a), 0.95)} fill="#fff" />;
          })}
        </>
      );
    case "my":
      return (
        <>
          <rect width="30" height="20" fill="#fff" />
          {Array.from({ length: 7 }).map((_, i) => (
            <rect key={i} y={i * 2.857 * 1} width="30" height="1.43" fill="#CC0001" transform={`translate(0 ${i * 0})`} />
          ))}
          {Array.from({ length: 7 }).map((_, i) => (
            <rect key={"b" + i} y={i * 2.857 + 1.43} width="30" height="1.43" fill="#fff" />
          ))}
          <rect width="15" height="10.8" fill="#010066" />
          <circle cx="6" cy="5.4" r="3.2" fill="#FC0" />
          <circle cx="7" cy="5.4" r="2.7" fill="#010066" />
          <polygon points={star(10.5, 5.4, 2.4)} fill="#FC0" />
        </>
      );
    case "sa":
      return (
        <>
          <rect width="30" height="20" fill="#006C35" />
          <rect x="8" y="5.5" width="14" height="1.6" rx=".8" fill="#fff" opacity=".95" />
          <rect x="10" y="8.2" width="10" height="1.2" rx=".6" fill="#fff" opacity=".9" />
          <rect x="8" y="13.4" width="14" height="1" rx=".5" fill="#fff" />
          <rect x="8" y="12.6" width="2.6" height="2.6" rx=".6" fill="#fff" />
        </>
      );
    case "bh":
      return (
        <>
          <rect width="30" height="20" fill="#CE1126" />
          <polygon points="0,0 9,0 12,2 9,4 12,6 9,8 12,10 9,12 12,14 9,16 12,18 9,20 0,20" fill="#fff" />
        </>
      );
  }
}

export function Flag({ code, w = 36, className = "" }: { code: CountryCode; w?: number; className?: string }) {
  return (
    <span
      className={`inline-block shrink-0 overflow-hidden ${className}`}
      style={{ width: w, height: (w * 2) / 3, borderRadius: Math.max(3, w / 9), boxShadow: "0 0 0 0.5px rgba(0,0,0,.18), 0 2px 5px rgba(20,50,110,.18)" }}
    >
      <svg viewBox="0 0 30 20" width="100%" height="100%" preserveAspectRatio="none" style={{ display: "block" }}>
        <Art code={code} />
      </svg>
    </span>
  );
}
