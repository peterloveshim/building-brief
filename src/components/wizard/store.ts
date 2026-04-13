"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  WizardStep,
  Step0FormValues,
  Step1FormValues,
  Step2FormValues,
  Step3FormValues,
  Step4FormValues,
  Step5FormValues,
  AssumptionTemplate,
} from "./types";
import type { BuildingAutofillResult, NearbyTransactionResult } from "@/types";

// ═══════════════════════════════════════════════════════════
// 위저드 메인 스토어 (메모리 전용 — persist 없음)
// ═══════════════════════════════════════════════════════════

type WizardStore = {
  // 현재 단계
  currentStep: WizardStep;
  propertyId: string | null;

  // 단계별 임시 데이터
  step0Data: Step0FormValues | null;
  step1Data: Step1FormValues | null;
  step2Data: Step2FormValues | null;
  step3Data: Step3FormValues | null;
  step4Data: Step4FormValues | null;
  step5Data: Step5FormValues | null;

  // 자동 채움 캐시
  autofillData: BuildingAutofillResult | null;
  nearbyTransactions: NearbyTransactionResult | null;

  // 저장 상태
  isSaving: boolean;

  // 액션
  setStep: (step: WizardStep) => void;
  setPropertyId: (id: string) => void;
  setStep0Data: (data: Step0FormValues) => void;
  setStep1Data: (data: Step1FormValues) => void;
  setStep2Data: (data: Step2FormValues) => void;
  setStep3Data: (data: Step3FormValues) => void;
  setStep4Data: (data: Step4FormValues) => void;
  setStep5Data: (data: Step5FormValues) => void;
  setAutofillData: (data: BuildingAutofillResult) => void;
  setNearbyTransactions: (data: NearbyTransactionResult) => void;
  setSaving: (saving: boolean) => void;
  resetWizard: () => void;
};

const initialState = {
  currentStep: 0 as WizardStep,
  propertyId: null,
  step0Data: null,
  step1Data: null,
  step2Data: null,
  step3Data: null,
  step4Data: null,
  step5Data: null,
  autofillData: null,
  nearbyTransactions: null,
  isSaving: false,
};

export const useWizardStore = create<WizardStore>()((set) => ({
  ...initialState,

  setStep: (step) => set({ currentStep: step }),
  setPropertyId: (id) => set({ propertyId: id }),
  setStep0Data: (data) => set({ step0Data: data }),
  setStep1Data: (data) => set({ step1Data: data }),
  setStep2Data: (data) => set({ step2Data: data }),
  setStep3Data: (data) => set({ step3Data: data }),
  setStep4Data: (data) => set({ step4Data: data }),
  setStep5Data: (data) => set({ step5Data: data }),
  setAutofillData: (data) => set({ autofillData: data }),
  setNearbyTransactions: (data) => set({ nearbyTransactions: data }),
  setSaving: (saving) => set({ isSaving: saving }),
  resetWizard: () => set(initialState),
}));

// ═══════════════════════════════════════════════════════════
// 가정값 템플릿 스토어 (localStorage persist)
// ═══════════════════════════════════════════════════════════

type AssumptionTemplateStore = {
  templates: AssumptionTemplate[];
  saveTemplate: (name: string, data: Step5FormValues) => void;
  deleteTemplate: (id: string) => void;
  applyTemplate: (id: string) => Step5FormValues | null;
};

export const useAssumptionTemplateStore = create<AssumptionTemplateStore>()(
  persist(
    (set, get) => ({
      templates: [],

      saveTemplate: (name, data) => {
        const template: AssumptionTemplate = {
          id: crypto.randomUUID(),
          name,
          data,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ templates: [...state.templates, template] }));
      },

      deleteTemplate: (id) => {
        set((state) => ({
          templates: state.templates.filter((t) => t.id !== id),
        }));
      },

      applyTemplate: (id) => {
        const template = get().templates.find((t) => t.id === id);
        return template?.data ?? null;
      },
    }),
    { name: "bb-assumption-templates" },
  ),
);
