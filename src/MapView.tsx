import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export type MapStop = { coord: [number, number]; name: string; label: string; custom?: boolean };

function numIcon(label: string, custom?: boolean) {
  const bg = custom ? '#c8973f' : '#1b6f8c';
  return L.divIcon({
    className: 'numpin',
    html: `<div style="background:${bg};color:#fff;width:26px;height:26px;border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;
      box-shadow:0 2px 6px rgba(0,0,0,.4);border:2px solid #fff;">
      <span style="transform:rotate(45deg);font:700 12px Inter,sans-serif;">${label}</span></div>`,
    iconSize: [26, 26], iconAnchor: [13, 26], popupAnchor: [0, -24],
  });
}

function Fit({ stops }: { stops: MapStop[] }) {
  const map = useMap();
  useEffect(() => {
    if (!stops.length) return;
    if (stops.length === 1) { map.setView(stops[0].coord, 12); return; }
    const b = L.latLngBounds(stops.map((s) => s.coord));
    map.fitBounds(b, { padding: [40, 40], maxZoom: 13 });
  }, [stops, map]);
  return null;
}

export default function MapView({ stops, mode }: { stops: MapStop[]; mode: string }) {
  const [route, setRoute] = useState<[number, number][]>([]);
  const drivable = mode === 'car' || mode === 'mixed';

  useEffect(() => {
    let cancel = false;
    setRoute([]);
    if (stops.length < 2 || !drivable) return;
    const coords = stops.map((s) => `${s.coord[1]},${s.coord[0]}`).join(';');
    fetch(`https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`)
      .then((r) => r.json())
      .then((j) => {
        if (cancel || !j.routes?.[0]) return;
        setRoute(j.routes[0].geometry.coordinates.map((c: number[]) => [c[1], c[0]]));
      })
      .catch(() => { /* fall back to straight line */ });
    return () => { cancel = true; };
  }, [stops, drivable]);

  const center = stops[0]?.coord ?? [44.3, 9.3];
  const line = route.length ? route : stops.map((s) => s.coord);
  const dashed = !drivable || route.length === 0;

  return (
    <MapContainer center={center} zoom={9} style={{ height: '100%', width: '100%' }} scrollWheelZoom>
      <TileLayer
        attribution='&copy; OpenStreetMap'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Fit stops={stops} />
      {stops.length > 1 && (
        <Polyline positions={line} pathOptions={{ color: '#1b6f8c', weight: 4, opacity: 0.85, dashArray: dashed ? '8 8' : undefined }} />
      )}
      {stops.map((s, i) => (
        <Marker key={i} position={s.coord} icon={numIcon(s.label, s.custom)}>
          <Popup>{s.name}{s.custom ? ' (your pin)' : ''}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
