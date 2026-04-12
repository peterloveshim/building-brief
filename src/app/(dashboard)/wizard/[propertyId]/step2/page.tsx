import { Step2LeaseInput } from "@/components/wizard/Step2LeaseInput";
import { getLeaseUnits, getProperty } from "@/components/property/actions";

type Props = {
  params: Promise<{ propertyId: string }>;
};

export default async function Step2Page({ params }: Props) {
  const { propertyId } = await params;

  const [leaseResult, propertyResult] = await Promise.all([
    getLeaseUnits(propertyId),
    getProperty(propertyId),
  ]);

  const leaseUnits = "data" in leaseResult ? leaseResult.data : [];
  const property = "data" in propertyResult ? propertyResult.data : null;

  const initialData =
    leaseUnits.length > 0
      ? {
          units: leaseUnits.map((u) => ({
            floor: u.floor,
            unit_number: u.unit_number,
            area: u.area,
            monthly_rent: u.monthly_rent,
            deposit: u.deposit,
            is_vacant: u.is_vacant,
          })),
        }
      : undefined;

  return (
    <Step2LeaseInput
      propertyId={propertyId}
      initialData={initialData}
      aboveGroundFloors={property?.floors ?? 0}
      undergroundFloors={property?.underground_floors ?? 0}
    />
  );
}
