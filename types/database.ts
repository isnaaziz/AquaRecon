export type Role = "admin" | "manager" | "supervisor" | "user";

export type ShipmentStatus = "sent" | "received" | "verified";

export type Profile = {
  id: string;
  full_name: string;
  role: Role;
  email: string | null;
};

export type Farm = {
  id: string;
  code: string;
  name: string;
};

export type Cage = {
  id: string;
  farm_id: string;
  code: string;
};

export type Vehicle = {
  id: string;
  code: string;
  plate_number: string;
};

export type ColdStorage = {
  id: string;
  code: string;
  name: string;
};

export type Shipment = {
  id: string;
  surat_jalan: string;
  cage_id: string;
  vehicle_id: string;
  driver_name: string;
  kenek_name: string | null;
  sent_count: number;
  sent_weight_kg: number;
  departed_at: string;
  destination_cold_storage_id: string;
  status: ShipmentStatus;
  received_count: number | null;
  received_weight_kg: number | null;
  dead_count: number | null;
  dead_weight_kg: number | null;
  received_at: string | null;
  received_by: string | null;
  reason: string | null;
  verified_by: string | null;
  verified_at: string | null;
  diff_count: number | null;
  avg_weight_gr: number | null;
  mortality_pct: number | null;
  created_by: string;
  created_at: string;
};

export type ShipmentWithRelations = Shipment & {
  cage: Cage & { farm: Farm };
  vehicle: Vehicle;
  destination_cold_storage: ColdStorage;
};

type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

type ShipmentInsert = Omit<
  Shipment,
  | "id"
  | "status"
  | "created_at"
  | "diff_count"
  | "avg_weight_gr"
  | "mortality_pct"
  | "received_count"
  | "received_weight_kg"
  | "dead_count"
  | "dead_weight_kg"
  | "received_at"
  | "received_by"
  | "reason"
  | "verified_by"
  | "verified_at"
>;

type ShipmentUpdate = Partial<Omit<Shipment, "id" | "created_at" | "diff_count" | "avg_weight_gr" | "mortality_pct">>;

export type Database = {
  public: {
    Tables: {
      profiles: Table<Profile, Profile>;
      farms: Table<Farm, Omit<Farm, "id">>;
      cages: Table<Cage, Omit<Cage, "id">>;
      vehicles: Table<Vehicle, Omit<Vehicle, "id">>;
      cold_storages: Table<ColdStorage, Omit<ColdStorage, "id">>;
      shipments: Table<Shipment, ShipmentInsert, ShipmentUpdate>;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      role: Role;
      shipment_status: ShipmentStatus;
    };
    CompositeTypes: Record<string, never>;
  };
};
