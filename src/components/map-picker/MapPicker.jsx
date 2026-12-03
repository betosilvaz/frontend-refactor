import styles from './MapPicker.module.css'

import { MapContainer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

import MapBaseLayers from '@components/map/MapBaseLayers';
import SearchBar from '@components/search-bar/SearchBar';
import fetchThis from "@utils/fetchThis.js";

export default function MapPicker({ marker, onConfirm, onExit }) {
  const [coords, setCoords] = useState(marker);
  const [initialPosition, setInitialPosition] = useState((marker && marker?.lat !== undefined && marker?.lng !== undefined) ? marker : [-8.058211417035023, -34.871517645983225]);
  const markerRef = useRef();

  const hasValidCoords = coords && coords?.lat !== undefined && coords?.lng !== undefined;

  function handleConfirm(e) {
    e.preventDefault();
    if (!hasValidCoords) {
      toast.error("Selecione um ponto no mapa antes de confirmar");
      return;
    }
    onConfirm(coords);
  }

  function parseCoordinates(input) {
    const cleaned = input.trim().replace(/^\((.*)\)$/, '$1').trim();
    const match = cleaned.match(/^([+-]?\d+(?:\.\d+)?)\s*[,;\s]\s*([+-]?\d+(?:\.\d+)?)$/);
    if (!match) return null;

    const lat = parseFloat(match[1]);
    const lng = parseFloat(match[2]);

    if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;

    return { lat, lng };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const query = event.target.query.value.trim();
    if (!query) return;

    const parsedCoords = parseCoordinates(query);
    if (parsedCoords) {
      setCoords(parsedCoords);
      setInitialPosition([parsedCoords.lat, parsedCoords.lng]);
      toast.success(`Localização atualizada para: ${parsedCoords.lat}, ${parsedCoords.lng}`);
      return;
    }

    try {
      let url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`
      let response = await fetchThis(url, {
        headers: {
          'User-Agent': 'GreenRoofApp/1.0'
        }
      });

      if (!response.ok) {
        return toast.error("Erro ao se comunicar com o serviço de geocodificação");
      }

      let data = await response.json();

      if (data.length === 0) {
        return toast.error("Nenhum resultado encontrado para o endereço informado");
      }

      const { lat, lon, display_name } = data[0];
      const newCoords = { lat: parseFloat(lat), lng: parseFloat(lon) };

      setCoords(newCoords);
      setInitialPosition([newCoords.lat, newCoords.lng]);
      toast.success(`Localização atualizada para: ${display_name}`);
    } catch (err) {
      toast.error("Um erro inesperado aconteceu ao buscar o endereço");
    }
  }

  useEffect(() => {
    setTimeout(() => {
      markerRef.current?.openPopup();
    }, 100);
  }, [coords]);

  return (
    <>
      <SearchBar onSubmit={handleSubmit} placeholder="Pesquise por endereço ou coordenadas"/>
      <ConfirmButton onConfirm={handleConfirm}/>
      <MapContainer center={initialPosition} zoom={13} maxZoom={22} className={styles.map}>
        <ChangeView center={initialPosition} zoom={16} />

        <MapBaseLayers />
        <MapClickHandler setCoords={setCoords}/>
        {hasValidCoords && (
          <Marker ref={markerRef} position={coords}>
            <Popup>
              <div className={styles.popup}>
                <MapPin className={styles.popupIcon} aria-hidden="true" />
                <div className={styles.popupText}>
                  <span className={styles.popupTitle}>Ponto selecionado</span>
                  <span className={styles.popupCoords}>
                    {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                  </span>
                </div>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </>
  );
}

function ConfirmButton({ onConfirm }) {
  return createPortal((
    <button type="button" className={styles.confirmButton} onClick={onConfirm}>Confirmar seleção</button>
  ), document.body);
}

function MapClickHandler({ setCoords }) {
  useMapEvents({
    click(e) {
      setCoords(e.latlng);
    }
  })
  return null;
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