import { Step1PropertyInput } from "@/components/wizard/Step1PropertyInput";
import { getProperty } from "@/components/property/actions";

type Props = {
  params: Promise<{ propertyId: string }>;
};

export default async function Step1Page({ params }: Props) {
  const { propertyId } = await params;

  // 기존 데이터 조회 (재진입 복원)
  const result = await getProperty(propertyId);
  const property = "data" in result ? result.data : null;

  const initialData = property
    ? {
        address: property.address,
        purchase_price: property.purchase_price,
        land_area: property.land_area,
        building_area: property.building_area,
        floors: property.floors,
        underground_floors: property.underground_floors ?? 0,
        building_standard_price: property.building_standard_price ?? 0,
        usage_type: property.usage_type || undefined,
        built_year: property.built_year || undefined,
        zoning: property.zoning || undefined,
        far_limit: property.far_limit || undefined,
        bcr_limit: property.bcr_limit || undefined,
        official_land_price: property.official_land_price || undefined,
      }
    : undefined;

  return (
    <Step1PropertyInput propertyId={propertyId} initialData={initialData} />
  );
}
