// 이 파일은 마이그레이션 스키마 기반으로 수동 생성된 타입입니다.
// supabase CLI 사용 가능 시: supabase gen types typescript --project-id <id> > src/types/supabase.ts

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          subscription_tier: string;
          monthly_analysis_count: number;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          subscription_tier?: string;
          monthly_analysis_count?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          subscription_tier?: string;
          monthly_analysis_count?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      properties: {
        Row: {
          id: string;
          user_id: string;
          address: string;
          purchase_price: number;
          land_area: number;
          building_area: number;
          floors: number;
          underground_floors: number;
          building_standard_price: number;
          usage_type: string | null;
          built_year: number | null;
          zoning: string | null;
          far_limit: number | null;
          bcr_limit: number | null;
          official_land_price: number | null;
          is_favorite: boolean;
          tags: string[];
          owner_type: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          address: string;
          purchase_price?: number;
          land_area?: number;
          building_area?: number;
          floors?: number;
          underground_floors?: number;
          building_standard_price?: number;
          usage_type?: string | null;
          built_year?: number | null;
          zoning?: string | null;
          far_limit?: number | null;
          bcr_limit?: number | null;
          official_land_price?: number | null;
          is_favorite?: boolean;
          tags?: string[];
          owner_type?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          address?: string;
          purchase_price?: number;
          land_area?: number;
          building_area?: number;
          floors?: number;
          underground_floors?: number;
          building_standard_price?: number;
          usage_type?: string | null;
          built_year?: number | null;
          zoning?: string | null;
          far_limit?: number | null;
          bcr_limit?: number | null;
          official_land_price?: number | null;
          is_favorite?: boolean;
          tags?: string[];
          owner_type?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "properties_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      lease_units: {
        Row: {
          id: string;
          property_id: string;
          floor: number;
          unit_number: string;
          area: number;
          monthly_rent: number;
          deposit: number;
          is_vacant: boolean;
        };
        Insert: {
          id?: string;
          property_id: string;
          floor: number;
          unit_number: string;
          area?: number;
          monthly_rent?: number;
          deposit?: number;
          is_vacant?: boolean;
        };
        Update: {
          id?: string;
          property_id?: string;
          floor?: number;
          unit_number?: string;
          area?: number;
          monthly_rent?: number;
          deposit?: number;
          is_vacant?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "lease_units_property_id_fkey";
            columns: ["property_id"];
            isOneToOne: false;
            referencedRelation: "properties";
            referencedColumns: ["id"];
          },
        ];
      };
      financing_conditions: {
        Row: {
          id: string;
          property_id: string;
          equity: number;
          loan_amount: number;
          interest_rate: number;
          loan_term_months: number;
          grace_period_months: number;
          repayment_method: Database["public"]["Enums"]["repayment_method"];
        };
        Insert: {
          id?: string;
          property_id: string;
          equity?: number;
          loan_amount?: number;
          interest_rate?: number;
          loan_term_months?: number;
          grace_period_months?: number;
          repayment_method?: Database["public"]["Enums"]["repayment_method"];
        };
        Update: {
          id?: string;
          property_id?: string;
          equity?: number;
          loan_amount?: number;
          interest_rate?: number;
          loan_term_months?: number;
          grace_period_months?: number;
          repayment_method?: Database["public"]["Enums"]["repayment_method"];
        };
        Relationships: [
          {
            foreignKeyName: "financing_conditions_property_id_fkey";
            columns: ["property_id"];
            isOneToOne: false;
            referencedRelation: "properties";
            referencedColumns: ["id"];
          },
        ];
      };
      sale_assumptions: {
        Row: {
          id: string;
          property_id: string;
          holding_period_years: number;
          sale_price_method: Database["public"]["Enums"]["sale_price_method"];
          annual_growth_rate: number;
          exit_cap_rate: number;
          manual_sale_price: number;
        };
        Insert: {
          id?: string;
          property_id: string;
          holding_period_years?: number;
          sale_price_method?: Database["public"]["Enums"]["sale_price_method"];
          annual_growth_rate?: number;
          exit_cap_rate?: number;
          manual_sale_price?: number;
        };
        Update: {
          id?: string;
          property_id?: string;
          holding_period_years?: number;
          sale_price_method?: Database["public"]["Enums"]["sale_price_method"];
          annual_growth_rate?: number;
          exit_cap_rate?: number;
          manual_sale_price?: number;
        };
        Relationships: [
          {
            foreignKeyName: "sale_assumptions_property_id_fkey";
            columns: ["property_id"];
            isOneToOne: false;
            referencedRelation: "properties";
            referencedColumns: ["id"];
          },
        ];
      };
      analysis_results: {
        Row: {
          id: string;
          property_id: string;
          cap_rate: number;
          cash_on_cash_return: number;
          irr: number;
          npv: number;
          monthly_cash_flow: number;
          dscr: number;
          annual_cash_flows: Json;
          tax_details: Json;
          calculated_at: string;
        };
        Insert: {
          id?: string;
          property_id: string;
          cap_rate?: number;
          cash_on_cash_return?: number;
          irr?: number;
          npv?: number;
          monthly_cash_flow?: number;
          dscr?: number;
          annual_cash_flows?: Json;
          tax_details?: Json;
          calculated_at?: string;
        };
        Update: {
          id?: string;
          property_id?: string;
          cap_rate?: number;
          cash_on_cash_return?: number;
          irr?: number;
          npv?: number;
          monthly_cash_flow?: number;
          dscr?: number;
          annual_cash_flows?: Json;
          tax_details?: Json;
          calculated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "analysis_results_property_id_fkey";
            columns: ["property_id"];
            isOneToOne: false;
            referencedRelation: "properties";
            referencedColumns: ["id"];
          },
        ];
      };
      public_data_cache: {
        Row: {
          id: string;
          api_name: string;
          request_key: string;
          response_data: Json;
          cached_at: string;
          expires_at: string;
        };
        Insert: {
          id?: string;
          api_name: string;
          request_key: string;
          response_data: Json;
          cached_at?: string;
          expires_at: string;
        };
        Update: {
          id?: string;
          api_name?: string;
          request_key?: string;
          response_data?: Json;
          cached_at?: string;
          expires_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      repayment_method: "equal_principal" | "equal_payment" | "bullet";
      sale_price_method: "annual_growth_rate" | "exit_cap_rate" | "manual";
    };
    CompositeTypes: Record<string, never>;
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];

export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];

export type TablesUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];

export type Enums<T extends keyof Database["public"]["Enums"]> =
  Database["public"]["Enums"][T];
