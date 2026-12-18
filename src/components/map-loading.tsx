export function MapLoading() {
  return (
    <div className="map-panel map-loading" role="status" aria-label="Chargement de la carte">
      <svg viewBox="0 0 260 130" aria-hidden="true">
        <path d="M30 100 L48 76 L77 63 L86 38 L132 20 L193 27 L225 45 L228 82 L195 99 L161 111 L95 106 Z" />
        <path className="flow-route" pathLength="1" d="M215 50 Q160 38 128 65 T42 95" />
        <text x="12" y="125">
          Ouest · Kinshasa
        </text>
        <text x="160" y="16">
          Est · Kivu
        </text>
      </svg>
      <p>Chargement de la carte…</p>
    </div>
  );
}
