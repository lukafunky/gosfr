export interface Event {
  id: string;
  name: string;
  oznaka: string;
  opis: string;
  datum: string;
  kraj: string;
  region: string;
  cas: string;
  st_likov: number;
  cena: string;
  slika_url?: string;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Comment {
  id: string;
  event_id: string;
  user_id: string;
  user_name: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface Region {
  id: string;
  name: string;
  displayName: string;
  color: string;
}