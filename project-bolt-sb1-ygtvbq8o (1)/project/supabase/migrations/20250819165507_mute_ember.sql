/*
  # Populate Events Table with Initial Data

  1. Data Population
    - Insert all existing mock events into the events table
    - Includes all event details: name, category, description, date, location, etc.
    - Sets realistic like counts and pricing information
    - Includes image URLs where available

  2. Data Structure
    - 6 initial events covering different categories and regions
    - Events distributed across Ljubljana, Maribor, Celje, Koper, and Novo mesto
    - Mix of festivals, concerts, parties, and cultural events
*/

-- Insert initial events data
INSERT INTO events (name, oznaka, opis, datum, kraj, regija, cas, st_likov, cena, slika_url) VALUES
(
  'Electronic Music Festival',
  'festival',
  'Najboljši electronic music festival v Sloveniji z mednarodnimi DJ-ji.',
  '2025-02-15',
  'Cvetličarna Ljubljana',
  'ljubljana',
  '20:00',
  127,
  '25€ - 45€',
  'https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg'
),
(
  'Stand-up Comedy Night',
  'culture',
  'Večer smeha z najboljšimi slovenskimi komiki.',
  '2025-02-20',
  'Cankarjev dom Ljubljana',
  'ljubljana',
  '19:30',
  89,
  '15€ - 30€',
  NULL
),
(
  'Rock Concert',
  'concert',
  'Energičen rock koncert s slovenskimi in tujimi bendi.',
  '2025-02-18',
  'Dvorana Tabor Maribor',
  'maribor',
  '21:00',
  156,
  '20€ - 40€',
  'https://images.pexels.com/photos/1190298/pexels-photo-1190298.jpeg'
),
(
  'Wine & Food Festival',
  'festival',
  'Okušanje najboljših slovenskih vin in lokalnih jedi.',
  '2025-02-22',
  'Mestni park Celje',
  'celje',
  '18:00',
  203,
  '35€ - 60€',
  NULL
),
(
  'Beach Party',
  'party',
  'Poletna zabava ob morju z DJ-ji in koktajli.',
  '2025-02-25',
  'Plaža Portorož',
  'koper',
  '22:00',
  78,
  '18€ - 35€',
  'https://images.pexels.com/photos/1540406/pexels-photo-1540406.jpeg'
),
(
  'Art Exhibition Opening',
  'culture',
  'Odprtje razstave sodobnih slovenskih umetnikov.',
  '2025-02-28',
  'Galerija Novo mesto',
  'novo-mesto',
  '17:00',
  45,
  'Brezplačno',
  NULL
);