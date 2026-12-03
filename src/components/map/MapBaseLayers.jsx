import { createElementObject, createLayerComponent, withPane } from '@react-leaflet/core';
import { maplibreGL } from '@maplibre/maplibre-gl-leaflet';
import { setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { LayersControl, TileLayer } from 'react-leaflet';

setWorkerUrl(workerUrl);

const { BaseLayer } = LayersControl;

const OPENFREEMAP_LAYERS = [
  {
    name: 'Mapa Colorido (Liberty)',
    style: 'https://tiles.openfreemap.org/styles/liberty',
    checked: true,
  },
  {
    name: 'Mapa Escuro',
    style: 'https://tiles.openfreemap.org/styles/dark',
    checked: false,
  },
  {
    name: 'Mapa Claro',
    style: 'https://tiles.openfreemap.org/styles/positron',
    checked: false,
  },
];

/**
 * React-Leaflet wrapper around @maplibre/maplibre-gl-leaflet so vector tile
 * styles from OpenFreeMap integrate natively with LayersControl.
 */
const MapLibreLayer = createLayerComponent(
  function createMapLibreLayer({ style, ...options }, context) {
    const layer = maplibreGL({
      style,
      ...withPane(options, context),
    });
    return createElementObject(layer, context);
  },
  function updateMapLibreLayer(layer, props, prevProps) {
    if (props.style !== prevProps.style) {
      const glMap = layer.getMaplibreMap();
      if (glMap) {
        glMap.setStyle(props.style);
      }
    }
  }
);

/**
 * Shared base map layers using OpenFreeMap vector styles and Esri satellite imagery.
 */
export default function MapBaseLayers() {
  return (
    <LayersControl position="topright">
      {OPENFREEMAP_LAYERS.map(({ name, style, checked }) => (
        <BaseLayer key={name} checked={checked} name={name}>
          <MapLibreLayer style={style} />
        </BaseLayer>
      ))}

      <BaseLayer name="Satélite">
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          attribution="Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community"
          maxNativeZoom={19}
          maxZoom={22}
          keepBuffer={8}
        />
      </BaseLayer>
    </LayersControl>
  );
}
