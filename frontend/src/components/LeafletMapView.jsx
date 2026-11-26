import { useEffect } from 'react';
import {
  MapContainer,
  TileLayer,
  Polyline,
  Marker,
  Popup,
  CircleMarker,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Fix default Leaflet marker asset URLs for Vite bundler
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

function FitMapBounds({ points }) {
  const map = useMap();

  useEffect(() => {
    if (!points || points.length === 0) return;
    if (points.length === 1) {
      map.setView(points[0], 14, { animate: true });
      return;
    }
    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 });
  }, [map, points]);

  return null;
}

export default function LeafletMapView({
  center = [28.6315, 77.2167],
  zoom = 13,
  routes = [],
  selectedRouteId = null,
  onSelectRoute = null,
  startPoint = null,
  endPoint = null,
  userLocation = null,
  heightClass = 'h-[420px]',
}) {
  const selectedRoute = routes.find((r) => r.route_id === selectedRouteId) || routes[0] || null;

  const allBoundsPoints = [];
  routes.forEach((route) => {
    if (Array.isArray(route.coordinates)) {
      route.coordinates.forEach((coord) => allBoundsPoints.push(coord));
    }
  });
  if (startPoint) allBoundsPoints.push([startPoint.lat, startPoint.lng]);
  if (endPoint) allBoundsPoints.push([endPoint.lat, endPoint.lng]);
  if (userLocation && allBoundsPoints.length === 0) {
    allBoundsPoints.push([userLocation.lat, userLocation.lng]);
  }

  return (
    <div className={`w-full ${heightClass} rounded-2xl overflow-hidden border border-purple-100 shadow-card relative`}>
      <MapContainer center={center} zoom={zoom} className="w-full h-full" scrollWheelZoom>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {allBoundsPoints.length > 0 && <FitMapBounds points={allBoundsPoints} />}

        {routes.map((route) => {
          const isSelected = selectedRoute && route.route_id === selectedRoute.route_id;
          return (
            <Polyline
              key={route.route_id}
              positions={route.coordinates || []}
              pathOptions={{
                color: route.color || '#54216D',
                weight: isSelected ? 7 : 4,
                opacity: isSelected ? 0.95 : 0.45,
                dashArray: isSelected ? undefined : '6 6',
              }}
              eventHandlers={{
                click: () => {
                  if (onSelectRoute) onSelectRoute(route.route_id);
                },
              }}
            >
              <Popup>
                <div className="text-xs space-y-1">
                  <p className="font-bold text-brand-purple">{route.route_name}</p>
                  <p>
                    {route.distance_km} km • {route.estimated_time_min} min
                  </p>
                  <p>Indicative Score: {route.indicative_safety_score}/100</p>
                </div>
              </Popup>
            </Polyline>
          );
        })}

        {startPoint && (
          <Marker position={[startPoint.lat, startPoint.lng]}>
            <Popup>
              <span className="font-semibold text-brand-purple">Start:</span> {startPoint.label || 'Origin'}
            </Popup>
          </Marker>
        )}

        {endPoint && (
          <Marker position={[endPoint.lat, endPoint.lng]}>
            <Popup>
              <span className="font-semibold text-brand-pink">Destination:</span> {endPoint.label || 'Target'}
            </Popup>
          </Marker>
        )}

        {userLocation && (
          <CircleMarker
            center={[userLocation.lat, userLocation.lng]}
            radius={9}
            pathOptions={{ color: '#FFFFFF', fillColor: '#E94B91', fillOpacity: 1, weight: 3 }}
          >
            <Popup>
              <div className="text-xs">
                <p className="font-semibold text-brand-purple">Your Current Location</p>
                <p>
                  {userLocation.lat}, {userLocation.lng}
                </p>
              </div>
            </Popup>
          </CircleMarker>
        )}

        {selectedRoute?.landmarks?.map((lm, index) => (
          <CircleMarker
            key={`${lm.type}-${index}`}
            center={lm.position}
            radius={7}
            pathOptions={{
              color: '#FFFFFF',
              weight: 2,
              fillColor:
                lm.type === 'police' ? '#2563EB' : lm.type === 'hospital' ? '#DC2626' : '#0D9488',
              fillOpacity: 0.9,
            }}
          >
            <Popup>
              <span className="text-xs font-medium">{lm.label}</span>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
