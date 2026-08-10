export type Candidate = {
  driver_id: string;
  driver_name: string;
  rating: number;
  acceptance_rate: number;
  completed_rides: number;
  vehicle_registration: string;
  vehicle_model: string;
  vehicle_class_id: string;
  vehicle_class: string;
  operator_id: string;
  operator_name: string;
  pickup: string;
  dropoff: string;
  is_interstate: boolean;
  route_permitted: boolean;
  vehicle_permitted: boolean;
  eligible: boolean;
  dispatch_score: number;
};

export type DispatchResponse = {
  pickup_location_id: string;
  dropoff_location_id: string;
  available_candidates: number;
  eligible_candidates: number;
  recommended_driver: Candidate | null;
  candidates: Candidate[];
};

export type LocationOption = {
  id: string;
  name: string;
  region: string;
  state: string;
};

export const LOCATIONS: LocationOption[] = [
  {
    id: "loc-kasaragod-center",
    name: "Kasaragod Central",
    region: "Kasaragod District",
    state: "Kerala",
  },
  {
    id: "loc-mangalore-center",
    name: "Mangalore Central",
    region: "Mangalore City",
    state: "Karnataka",
  },
  {
    id: "loc-kannur-center",
    name: "Kannur Central",
    region: "Kannur District",
    state: "Kerala",
  },
  {
    id: "loc-udupi-center",
    name: "Udupi Central",
    region: "Udupi District",
    state: "Karnataka",
  },
];

export const PRESET_ROUTES = [
  {
    label: "Interstate Route",
    badge: "2 States / Multi-Hop",
    pickup: "loc-kasaragod-center",
    dropoff: "loc-mangalore-center",
    desc: "Kasaragod (KL) ➔ Mangalore (KA)",
  },
  {
    label: "Kerala Local Route",
    badge: "1 State / Local Permit",
    pickup: "loc-kasaragod-center",
    dropoff: "loc-kannur-center",
    desc: "Kasaragod (KL) ➔ Kannur (KL)",
  },
  {
    label: "Karnataka Local Route",
    badge: "1 State / KA Permit",
    pickup: "loc-mangalore-center",
    dropoff: "loc-udupi-center",
    desc: "Mangalore (KA) ➔ Udupi (KA)",
  },
];
