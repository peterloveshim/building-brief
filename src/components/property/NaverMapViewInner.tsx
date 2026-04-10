"use client";

import {
  NaverMap,
  Marker,
  NavermapsProvider,
  Container,
} from "react-naver-maps";

type MarkerData = {
  lat: number;
  lng: number;
  label: string;
  type: "building" | "transaction";
};

type NaverMapViewInnerProps = {
  center?: { lat: number; lng: number };
  markers?: MarkerData[];
};

const DEFAULT_CENTER = { lat: 37.5665, lng: 126.978 };

export default function NaverMapViewInner({
  center,
  markers = [],
}: NaverMapViewInnerProps) {
  const mapCenter = center ?? DEFAULT_CENTER;

  return (
    <NavermapsProvider
      ncpKeyId={process.env.NEXT_PUBLIC_NAVER_MAPS_CLIENT_ID ?? ""}
    >
      <Container className="h-64 w-full border border-(--color-border)">
        <NaverMap
          center={{ lat: mapCenter.lat, lng: mapCenter.lng }}
          defaultZoom={16}
        >
          {markers.map((m, i) => (
            <Marker
              key={i}
              position={{ lat: m.lat, lng: m.lng }}
              title={m.label}
            />
          ))}
        </NaverMap>
      </Container>
    </NavermapsProvider>
  );
}
