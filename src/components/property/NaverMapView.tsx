import dynamic from "next/dynamic";

type MarkerData = {
  lat: number;
  lng: number;
  label: string;
  type: "building" | "transaction";
};

export type NaverMapViewProps = {
  center?: { lat: number; lng: number };
  markers?: MarkerData[];
};

export const NaverMapView = dynamic(() => import("./NaverMapViewInner"), {
  ssr: false,
  loading: () => (
    <div
      className="h-64 w-full animate-pulse bg-(--color-surface)"
      aria-label="지도 로딩 중"
    />
  ),
});
