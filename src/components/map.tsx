
"use client";

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect } from 'react';

// Fix for default icon issue with webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});


interface MapProps {
    center: [number, number];
    zoom: number;
}

const ChangeView = ({ center, zoom }: MapProps) => {
    const map = useMap();
    useEffect(() => {
        map.setView(center, zoom);
    }, [center, zoom, map]);
    return null;
}

const Map: React.FC<MapProps> = ({ center, zoom }) => {
    return (
         <MapContainer center={center} zoom={zoom} scrollWheelZoom={true} className="w-full h-full rounded-lg">
            <ChangeView center={center} zoom={zoom} />
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {/* Only show marker if a specific location is set */}
            {zoom > 2 && (
                <Marker position={center}>
                    <Popup>
                        Searched Location
                    </Popup>
                </Marker>
            )}
        </MapContainer>
    );
};

export default Map;
