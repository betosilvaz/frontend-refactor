import styles from './Map.module.css'

import L from 'leaflet'
import { MapContainer, Marker, Popup, useMap } from 'react-leaflet'
import MarkerClusterGroup from 'react-leaflet-cluster'
import { GeoJSON } from 'react-leaflet'
import { useEffect, useState } from 'react'

import MapBaseLayers from '@components/map/MapBaseLayers'
import MapPopup from '@components/map-popup/MapPopup'

import geoData from '@assets/limites_recife.json';

export default function Map({ className, zoom = 16, markers = [], initialPosition = [-8.058211417035023, -34.871517645983225], simpleMarker = false }) {
  const [showLimits, setShowLimits] = useState(false);

  const sudoeste = L.latLng(-8.200, -35.092);
  const nordeste = L.latLng(-7.890, -34.721);
  const limitesRecife = L.latLngBounds(sudoeste, nordeste);

  const estiloLimite = {
    color: "#2ecc71",      
    weight: 3,             
    fillColor: "#2ecc71",  
    fillOpacity: 0.1,      
    dashArray: "5, 5"      
  };
  
  return (
    <>  
      {!simpleMarker && (
        <div className={styles.toggleContainer}>
          <span className={styles.toggleLabel}>Limites do Recife</span>
          <label className={styles.switch}>
            <input 
              type="checkbox" 
              checked={showLimits}
              onChange={() => setShowLimits(!showLimits)}
            />
            <span className={`${styles.slider} ${styles.round}`}></span>
          </label>
        </div>
      )}

      <MapContainer center={initialPosition} zoom={13} minZoom={12} maxZoom={22} maxBounds={limitesRecife} maxBoundsViscosity={1} className={`${styles.map} ${className || ''}`}>
        <ChangeView center={initialPosition} zoom={zoom} />
        
        {showLimits && <GeoJSON data={geoData} style={estiloLimite}/>}

        <MapBaseLayers />
        
        <MarkerClusterGroup chunkLoading showCoverageOnHover={false} maxClusterRadius={50}>
          {markers.map((marker, index) => (
            <Marker key={index} position={[marker.latitude, marker.longitude]}>
              {!simpleMarker && (
                <Popup>
                  <MapPopup data={marker}/>
                </Popup>
              )}
            </Marker>
          ))}
        </MarkerClusterGroup>
      </MapContainer>
    </>
  );
}

function ChangeView({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, zoom, {
        duration: 3,
        easeLinearity: 0.1
      });
    }
  }, [center, zoom, map]);

  return null;
}