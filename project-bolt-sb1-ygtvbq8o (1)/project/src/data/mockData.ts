import { Event, Region } from '../types';

export const regions: Region[] = [
  { id: 'pomurska', name: 'Pomurska', displayName: 'Pomurska', color: '#8B5CF6' },
  { id: 'podravska', name: 'Podravska', displayName: 'Podravska', color: '#06B6D4' },
  { id: 'koroska', name: 'Koroška', displayName: 'Koroška', color: '#10B981' },
  { id: 'savinjska', name: 'Savinjska', displayName: 'Savinjska', color: '#F59E0B' },
  { id: 'zasavska', name: 'Zasavska', displayName: 'Zasavska', color: '#EF4444' },
  { id: 'posavska', name: 'Posavska', displayName: 'Posavska', color: '#8B5CF6' },
  { id: 'osrednjeslovenska', name: 'Osrednjeslovenska', displayName: 'Osrednjeslovenska', color: '#06B6D4' },
  { id: 'gorenjska', name: 'Gorenjska', displayName: 'Gorenjska', color: '#10B981' },
  { id: 'primorsko-notranjska', name: 'Primorsko-notranjska', displayName: 'Primorsko-notranjska', color: '#F97316' },
  { id: 'obalno-kraska', name: 'Obalno-kraška', displayName: 'Obalno-kraška', color: '#EC4899' },
  { id: 'goriska', name: 'Goriška', displayName: 'Goriška', color: '#84CC16' },
  { id: 'jugovzhodna-slovenija', name: 'Jugovzhodna Slovenija', displayName: 'Jugovzhodna Slovenija', color: '#F97316' }
];

export const mockEvents: Event[] = [
  {
    id: '1',
    name: 'Electronic Music Festival',
    oznaka: 'festival',
    opis: 'Najboljši electronic music festival v Sloveniji z mednarodnimi DJ-ji.',
    datum: '2025-02-15',
    kraj: 'Cvetličarna Ljubljana',
    region: 'osrednjeslovenska',
    cas: '20:00',
    st_likov: 127,
    cena: '25€ - 45€',
    slika_url: 'https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg'
  },
  {
    id: '2',
    name: 'Stand-up Comedy Night',
    oznaka: 'culture',
    opis: 'Večer smeha z najboljšimi slovenskimi komiki.',
    datum: '2025-02-20',
    kraj: 'Cankarjev dom Ljubljana',
    region: 'osrednjeslovenska',
    cas: '19:30',
    st_likov: 89,
    cena: '15€ - 30€'
  },
  {
    id: '3',
    name: 'Rock Concert',
    oznaka: 'concert',
    opis: 'Energičen rock koncert s slovenskimi in tujimi bend.',
    datum: '2025-02-18',
    kraj: 'Dvorana Tabor Maribor',
    region: 'podravska',
    cas: '21:00',
    st_likov: 156,
    cena: '20€ - 40€',
    slika_url: 'https://images.pexels.com/photos/1190298/pexels-photo-1190298.jpeg'
  },
  {
    id: '4',
    name: 'Wine & Food Festival',
    oznaka: 'festival',
    opis: 'Okušanje najboljših slovenskih vin in lokalnih jedi.',
    datum: '2025-02-22',
    kraj: 'Mestni park Celje',
    region: 'savinjska',
    cas: '18:00',
    st_likov: 203,
    cena: '35€ - 60€'
  },
  {
    id: '5',
    name: 'Beach Party',
    oznaka: 'party',
    opis: 'Poletna zabava ob morju z DJ-ji in koktajli.',
    datum: '2025-02-25',
    kraj: 'Plaža Portorož',
    region: 'obalno-kraska',
    cas: '22:00',
    st_likov: 78,
    cena: '18€ - 35€',
    slika_url: 'https://images.pexels.com/photos/1540406/pexels-photo-1540406.jpeg'
  },
  {
    id: '6',
    name: 'Art Exhibition Opening',
    oznaka: 'culture',
    opis: 'Odprtje razstave sodobnih slovenskih umetnikov.',
    datum: '2025-02-28',
    kraj: 'Galerija Novo mesto',
    region: 'jugovzhodna-slovenija',
    cas: '17:00',
    st_likov: 45,
    cena: 'Brezplačno'
  }
];