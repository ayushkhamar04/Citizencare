import { MapContainer, TileLayer, CircleMarker, Popup, useMap, useMapEvents } from 'react-leaflet';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';

const STATUS_COLOR = {
  Pending: '#d97706',
  Assigned: '#1c3e68',
  'In Progress': '#0d9488',
  Resolved: '#16a34a',
  Rejected: '#94a3b8',
};

const POPUP_BADGE_CLASS = {
  Pending: 'border-amber-200 bg-amber-50 text-amber-800',
  Assigned: 'border-navy-200 bg-navy-50 text-navy-800',
  'In Progress': 'border-teal-200 bg-teal-50 text-teal-800',
  Resolved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Rejected: 'border-slate-200 bg-slate-100 text-slate-600',
};

function FitBounds({ points }) {
  const map = useMap();
  useEffect(() => {
    if (!points || points.length === 0) return;
    const validPoints = points.filter((p) => p.location?.coordinates?.length === 2);
    if (validPoints.length === 0) return;

    const bounds = validPoints.map((p) => [p.location.coordinates[1], p.location.coordinates[0]]);
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 15 });
  }, [points, map]);
  return null;
}

function RecenterMap({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center.length === 2) {
      map.setView(center, map.getZoom(), { animate: true });
    }
  }, [center?.[0], center?.[1], map]);
  return null;
}

function LocationPicker({ onSelectLocation }) {
  useMapEvents({
    click(e) {
      if (onSelectLocation) {
        onSelectLocation({ lat: e.latlng.lat, lng: e.latlng.lng });
      }
    },
  });
  return null;
}

export default function MapView({
  points = [],
  center = [23.0225, 72.5714],
  zoom = 12,
  linkToDetails = true,
  interactive = false,
  selectedLocation = null,
  onSelectLocation = null,
}) {
  const tileUrl = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

  return (
    <div className="relative h-full w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
      <MapContainer center={center} zoom={zoom} style={{ height: '100%', minHeight: '300px', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a> &amp; OpenStreetMap'
          url={tileUrl}
        />

        {points.length > 0 && <FitBounds points={points} />}
        {interactive && selectedLocation && <RecenterMap center={[selectedLocation.lat, selectedLocation.lng]} />}
        {interactive && <LocationPicker onSelectLocation={onSelectLocation} />}

        {selectedLocation && (
          <CircleMarker
            center={[selectedLocation.lat, selectedLocation.lng]}
            radius={10}
            pathOptions={{
              color: '#ffffff',
              fillColor: '#0d9488',
              fillOpacity: 0.95,
              weight: 3,
            }}
          >
            <Popup>
              <div className="bg-white p-3 text-center text-slate-900">
                <p className="text-xs font-bold text-navy-900">Selected Incident Location</p>
                <p className="mt-0.5 font-mono text-[11px] text-slate-600">
                  {selectedLocation.lat.toFixed(5)}, {selectedLocation.lng.toFixed(5)}
                </p>
              </div>
            </Popup>
          </CircleMarker>
        )}

        {points.map((p) => {
          if (!p.location?.coordinates || p.location.coordinates.length < 2) return null;
          const lat = p.location.coordinates[1];
          const lng = p.location.coordinates[0];

          return (
            <CircleMarker
              key={p._id || p.id || `${lat}-${lng}`}
              center={[lat, lng]}
              radius={8}
              pathOptions={{
                color: '#ffffff',
                fillColor: STATUS_COLOR[p.status] || '#1c3e68',
                fillOpacity: 0.92,
                weight: 2,
              }}
            >
              <Popup>
                <div className="w-56 bg-white p-3.5 text-slate-900">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold text-navy-900">{p.trackingId}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        POPUP_BADGE_CLASS[p.status] || POPUP_BADGE_CLASS.Rejected
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                  <h4 className="line-clamp-2 text-sm font-bold leading-snug text-navy-900">
                    {p.title || p.category}
                  </h4>
                  <p className="mt-1 text-xs text-slate-600">
                    Category: <span className="font-semibold text-navy-900">{p.category}</span>
                  </p>

                  {linkToDetails && (p._id || p.id) && (
                    <Link
                      to={`/complaints/${p._id || p.id}`}
                      className="mt-3 flex items-center justify-center gap-1.5 rounded-md bg-teal-600 py-1.5 text-center text-xs font-semibold text-white hover:bg-teal-700 transition-colors"
                    >
                      <span>View Details</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
