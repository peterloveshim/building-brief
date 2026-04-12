import { Step4SaleInput } from "@/components/wizard/Step4SaleInput";
import { getSaleAssumption } from "@/components/property/actions";

type Props = {
  params: Promise<{ propertyId: string }>;
};

export default async function Step4Page({ params }: Props) {
  const { propertyId } = await params;

  const result = await getSaleAssumption(propertyId);
  const sale = "data" in result ? result.data : null;

  const initialData = sale
    ? {
        holding_period_years: sale.holding_period_years,
        sale_price_method: sale.sale_price_method,
        annual_growth_rate: sale.annual_growth_rate || undefined,
        exit_cap_rate: sale.exit_cap_rate || undefined,
        manual_sale_price: sale.manual_sale_price || undefined,
      }
    : undefined;

  return <Step4SaleInput propertyId={propertyId} initialData={initialData} />;
}
