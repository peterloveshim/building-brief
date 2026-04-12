import { describe, it, expect, beforeEach } from "vitest";
import {
  useWizardStore,
  useAssumptionTemplateStore,
} from "@/components/wizard/store";
import type {
  Step1FormValues,
  Step2FormValues,
  Step3FormValues,
  Step4FormValues,
  Step5FormValues,
} from "@/components/wizard/types";
import { DEFAULT_ASSUMPTIONS } from "@/components/wizard/schemas";

// ── 픽스처 ─────────────────────────────────────────────────

const step1Fixture: Step1FormValues = {
  address: "서울시 강남구 역삼동 123",
  purchase_price: 3_000_000_000,
  land_area: 100,
  building_area: 300,
  floors: 5,
};

const step2Fixture: Step2FormValues = {
  units: [
    {
      floor: 1,
      unit_number: "101",
      area: 50,
      monthly_rent: 1_500_000,
      deposit: 10_000_000,
      is_vacant: false,
    },
    {
      floor: 2,
      unit_number: "201",
      area: 50,
      monthly_rent: 1_500_000,
      deposit: 10_000_000,
      is_vacant: false,
    },
  ],
};

const step3Fixture: Step3FormValues = {
  equity: 1_500_000_000,
  loan_amount: 1_500_000_000,
  interest_rate: 0.045,
  loan_term_months: 240,
  grace_period_months: 0,
  repayment_method: "equal_payment",
};

const step4Fixture: Step4FormValues = {
  holding_period_years: 5,
  sale_price_method: "annual_growth_rate",
  annual_growth_rate: 0.03,
};

const step5Fixture: Step5FormValues = {
  ...DEFAULT_ASSUMPTIONS,
  opexRatio: 0.3,
};

// ── 위저드 스토어 테스트 ────────────────────────────────────

describe("useWizardStore — 상태 전환", () => {
  beforeEach(() => {
    useWizardStore.getState().resetWizard();
  });

  it("초기 상태: currentStep=1, 모든 데이터 null, isSaving=false", () => {
    const state = useWizardStore.getState();
    expect(state.currentStep).toBe(1);
    expect(state.propertyId).toBeNull();
    expect(state.step1Data).toBeNull();
    expect(state.step2Data).toBeNull();
    expect(state.step3Data).toBeNull();
    expect(state.step4Data).toBeNull();
    expect(state.step5Data).toBeNull();
    expect(state.isSaving).toBe(false);
  });

  it("setStep: 단계 이동 (1→3→5)", () => {
    const { setStep } = useWizardStore.getState();
    setStep(3);
    expect(useWizardStore.getState().currentStep).toBe(3);
    setStep(5);
    expect(useWizardStore.getState().currentStep).toBe(5);
  });

  it("setPropertyId: propertyId 저장", () => {
    useWizardStore.getState().setPropertyId("abc-123");
    expect(useWizardStore.getState().propertyId).toBe("abc-123");
  });

  it("setStep1Data: step1 데이터 저장 후 다른 step 데이터는 영향 없음", () => {
    useWizardStore.getState().setStep1Data(step1Fixture);
    const state = useWizardStore.getState();
    expect(state.step1Data).toEqual(step1Fixture);
    expect(state.step2Data).toBeNull();
  });

  it("setStep2Data: step2 데이터 저장, step1 데이터 보존", () => {
    useWizardStore.getState().setStep1Data(step1Fixture);
    useWizardStore.getState().setStep2Data(step2Fixture);
    const state = useWizardStore.getState();
    expect(state.step1Data).toEqual(step1Fixture);
    expect(state.step2Data).toEqual(step2Fixture);
  });

  it("Step1~5 순차 저장 — 모든 데이터 보존", () => {
    const s = useWizardStore.getState();
    s.setStep1Data(step1Fixture);
    s.setStep2Data(step2Fixture);
    s.setStep3Data(step3Fixture);
    s.setStep4Data(step4Fixture);
    s.setStep5Data(step5Fixture);

    const state = useWizardStore.getState();
    expect(state.step1Data).toEqual(step1Fixture);
    expect(state.step2Data).toEqual(step2Fixture);
    expect(state.step3Data).toEqual(step3Fixture);
    expect(state.step4Data).toEqual(step4Fixture);
    expect(state.step5Data).toEqual(step5Fixture);
  });

  it("setSaving: isSaving 토글", () => {
    useWizardStore.getState().setSaving(true);
    expect(useWizardStore.getState().isSaving).toBe(true);
    useWizardStore.getState().setSaving(false);
    expect(useWizardStore.getState().isSaving).toBe(false);
  });

  it("resetWizard: 모든 상태 초기값으로 복원", () => {
    const s = useWizardStore.getState();
    s.setStep(4);
    s.setPropertyId("xyz");
    s.setStep1Data(step1Fixture);
    s.setStep3Data(step3Fixture);
    s.setSaving(true);

    s.resetWizard();

    const state = useWizardStore.getState();
    expect(state.currentStep).toBe(1);
    expect(state.propertyId).toBeNull();
    expect(state.step1Data).toBeNull();
    expect(state.step3Data).toBeNull();
    expect(state.isSaving).toBe(false);
  });
});

// ── 가정값 템플릿 스토어 테스트 ────────────────────────────

describe("useAssumptionTemplateStore — 템플릿 CRUD", () => {
  beforeEach(() => {
    // 매 테스트 전 템플릿 목록 초기화
    useAssumptionTemplateStore.setState({ templates: [] });
  });

  it("saveTemplate: 템플릿 저장 후 목록에 추가", () => {
    useAssumptionTemplateStore
      .getState()
      .saveTemplate("내 기본 설정", step5Fixture);
    const { templates } = useAssumptionTemplateStore.getState();
    expect(templates).toHaveLength(1);
    expect(templates[0].name).toBe("내 기본 설정");
    expect(templates[0].data).toEqual(step5Fixture);
    expect(templates[0].id).toBeTruthy();
  });

  it("saveTemplate: 여러 템플릿 저장 — 모두 유지", () => {
    const s = useAssumptionTemplateStore.getState();
    s.saveTemplate("A", step5Fixture);
    s.saveTemplate("B", { ...DEFAULT_ASSUMPTIONS, opexRatio: 0.2 });
    expect(useAssumptionTemplateStore.getState().templates).toHaveLength(2);
  });

  it("deleteTemplate: id로 삭제 후 나머지 보존", () => {
    const s = useAssumptionTemplateStore.getState();
    s.saveTemplate("A", step5Fixture);
    s.saveTemplate("B", step5Fixture);
    const idToDelete = useAssumptionTemplateStore.getState().templates[0].id;

    useAssumptionTemplateStore.getState().deleteTemplate(idToDelete);

    const { templates } = useAssumptionTemplateStore.getState();
    expect(templates).toHaveLength(1);
    expect(templates[0].name).toBe("B");
  });

  it("applyTemplate: id로 데이터 반환", () => {
    useAssumptionTemplateStore.getState().saveTemplate("test", step5Fixture);
    const id = useAssumptionTemplateStore.getState().templates[0].id;

    const result = useAssumptionTemplateStore.getState().applyTemplate(id);
    expect(result).toEqual(step5Fixture);
  });

  it("applyTemplate: 존재하지 않는 id → null 반환", () => {
    const result = useAssumptionTemplateStore
      .getState()
      .applyTemplate("non-existent");
    expect(result).toBeNull();
  });
});
