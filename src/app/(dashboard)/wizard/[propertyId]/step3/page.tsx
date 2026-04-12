import { Step3FinancingInput } from "@/components/wizard/Step3FinancingInput";
import { getFinancingCondition } from "@/components/property/actions";

type Props = {
  params: Promise<{ propertyId: string }>;
};

export default async function Step3Page({ params }: Props) {
  const { propertyId } = await params;

  const result = await getFinancingCondition(propertyId);
  const financing = "data" in result ? result.data : null;

  const initialData = financing
    ? {
        equity: financing.equity,
        loan_amount: financing.loan_amount,
        interest_rate: financing.interest_rate,
        loan_term_months: financing.loan_term_months,
        grace_period_months: financing.grace_period_months,
        repayment_method: financing.repayment_method,
      }
    : undefined;

  return (
    <Step3FinancingInput propertyId={propertyId} initialData={initialData} />
  );
}
