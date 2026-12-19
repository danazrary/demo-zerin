import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { RESTAURANT_COORDS } from '../data/menuData';
import './LocationMap.scss';

export default function LocationMap({ popupTitle, popupSubtitle, ariaLabel }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return undefined;

    const map = L.map(container, {
      center: RESTAURANT_COORDS,
      zoom: 16,
      scrollWheelZoom: false,
      zoomControl: true,
    });

    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 19,
        attribution: 'Esri World Imagery',
      }
    ).addTo(map);

    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 19,
        attribution: 'Esri Reference Labels',
      }
    ).addTo(map);

    const zerinIcon = L.divIcon({
      className: 'zerin-map-pin',
      html: '<span class="zerin-map-pin__ring"></span><span class="zerin-map-pin__core">Z</span>',
      iconSize: [44, 44],
      iconAnchor: [22, 22],
      popupAnchor: [0, -24],
    });

    const marker = L.marker(RESTAURANT_COORDS, { icon: zerinIcon }).addTo(map);
    mapInstanceRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const marker = markerRef.current;
    if (!marker) return;

    const popupContent = document.createElement('div');
    popupContent.className = 'zerin-map-popup';

    const titleEl = document.createElement('strong');
    titleEl.textContent = popupTitle;
    const subEl = document.createElement('span');
    subEl.textContent = popupSubtitle;

    popupContent.appendChild(titleEl);
    popupContent.appendChild(subEl);

    marker.bindPopup(popupContent);
  }, [popupTitle, popupSubtitle]);

  return (
    <div
      ref={mapContainerRef}
      className="location-map-canvas"
      role="region"
      aria-label={ariaLabel}
    />
  );
}
