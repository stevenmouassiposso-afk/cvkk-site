import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, LayerGroup } from "leaflet";
import { Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MapLoading } from "@/components/map-loading";
import { StatusBadge } from "@/components/institutional-sections";
import { priorities } from "@/lib/site-content";
import type { Database } from "@/integrations/supabase/types";
import "leaflet/dist/leaflet.css";
type RecordRow = Database["public"]["Tables"]["institutional_content"]["Row"];
export default function CorridorMap({
  records = [],
  initialPriority = "",
}: {
  records?: RecordRow[];
  initialPriority?: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const groups = useRef<Record<string, LayerGroup>>({});
  const [ready, setReady] = useState(false);
  const [layers, setLayers] = useState({ river: true, road: true, cities: true });
  const [priority, setPriority] = useState(initialPriority);
  const [territory, setTerritory] = useState("");
  const [selected, setSelected] = useState<RecordRow | null>(null);
  const filtered = records.filter(
    (r) => (!priority || r.priority === priority) && (!territory || r.territory === territory),
  );
  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((L) => {
      if (cancelled || !container.current || map.current) return;
      const instance = L.map(container.current).setView([-1.3, 23], 5);
      map.current = instance;
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap",
        maxZoom: 18,
      }).addTo(instance);
      const river = L.layerGroup().addTo(instance);
      L.polyline(
        [
          [-4.32, 15.31],
          [-2.7, 16.4],
          [0.06, 18.26],
          [0.49, 25.2],
        ],
        { className: "map-route-river", weight: 6, opacity: 0.85 },
      ).addTo(river);
      const road = L.layerGroup().addTo(instance);
      L.polyline(
        [
          [0.49, 25.2],
          [1.36, 29.06],
          [0.49, 29.47],
        ],
        { className: "map-route-road", weight: 5, opacity: 0.9 },
      ).addTo(road);
      const cities = L.layerGroup().addTo(instance);
      for (const [name, lat, lng] of [
        ["Kinshasa", -4.32, 15.31],
        ["Mbandaka", 0.06, 18.26],
        ["Kisangani", 0.49, 25.2],
        ["Beni", 0.49, 29.47],
      ] as const) {
        L.circleMarker([lat, lng], {
          className: "city-marker",
          radius: 6,
          weight: 2,
          fillOpacity: 1,
        })
          .bindTooltip(name, { permanent: true, direction: "top" })
          .addTo(cities);
      }
      const projects = L.layerGroup().addTo(instance);
      groups.current = { river, road, cities, projects };
      setReady(true);
    });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    import("leaflet").then((L) => {
      if (cancelled) return;
      const group = groups.current["projects"];
      if (!group) return;
      group.clearLayers();
      for (const r of filtered) {
        if (r.latitude === null || r.longitude === null) continue;
        const label = document.createElement("span");
        label.textContent = r.title;
        L.circleMarker([r.latitude, r.longitude], {
          className: "park-marker",
          radius: 9,
          weight: 2,
          fillOpacity: 0.8,
        })
          .bindTooltip(label)
          .on("click", () => setSelected(r))
          .addTo(group);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [records, priority, territory, ready]);
  function toggle(key: keyof typeof layers) {
    const group = groups.current[key];
    const current = map.current;
    if (group && current) {
      if (layers[key]) current.removeLayer(group);
      else current.addLayer(group);
    }
    setLayers((previous) => ({ ...previous, [key]: !previous[key] }));
  }
  return (
    <>
      <div className="filter-row">
        <label className="field">
          Priorité stratégique
          <select value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="">Toutes les priorités</option>
            {priorities.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.title}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Province / territoire / ETD
          <select value={territory} onChange={(e) => setTerritory(e.target.value)}>
            <option value="">Tous les territoires</option>
            {Array.from(new Set(records.map((r) => r.territory).filter(Boolean))).map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="map-toolbar">
        <div className="map-legend">
          {(
            [
              ["river", "Axe fluvial · fleuve Congo"],
              ["road", "Axe routier · RN4"],
              ["cities", "Villes repères"],
            ] as const
          ).map(([key, label]) => (
            <label key={key}>
              <input type="checkbox" checked={layers[key]} onChange={() => toggle(key)} />
              {label}
            </label>
          ))}
        </div>
        <Button variant="outline" onClick={() => container.current?.requestFullscreen()}>
          <Maximize2 />
          Plein écran
        </Button>
      </div>
      <div className="map-stage">
        <div
          ref={container}
          className="map-panel"
          aria-label="Carte interactive des territoires du Couloir Vert"
        />
        {!ready && <MapLoading />}
      </div>
      <div className="territory-list">
        {filtered.map((r) => (
          <Button variant="outline" key={r.id} onClick={() => setSelected(r)}>
            {r.territory || r.title}
          </Button>
        ))}
      </div>
      {selected && (
        <aside className="map-sidebar">
          <StatusBadge status={selected.project_status} />
          <h3>{selected.title}</h3>
          <p>{selected.territory}</p>
          <p>{selected.body}</p>
          <small>{selected.source}</small>
        </aside>
      )}
    </>
  );
}
