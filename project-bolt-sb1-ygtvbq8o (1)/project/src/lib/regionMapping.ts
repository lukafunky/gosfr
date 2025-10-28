export const regionMapping: { [key: string]: string } = {
  'Pomurje': 'pomurska',
  'pomurska': 'pomurska',
  'Podravska': 'podravska',
  'podravska': 'podravska',
  'koroska': 'koroska',
  'Koroška': 'koroska',
  'Savinjska': 'savinjska',
  'savinjska': 'savinjska',
  'Zasavje': 'zasavska',
  'zasavska': 'zasavska',
  'Posavje': 'posavska',
  'posavska': 'posavska',
  'Dolenjska': 'jugovzhodna-slovenija',
  'jugovzhodna-slovenija': 'jugovzhodna-slovenija',
  'Osrednjeslovenska': 'osrednjeslovenska',
  'osrednjeslovenska': 'osrednjeslovenska',
  'Gorenjska': 'gorenjska',
  'gorenjska': 'gorenjska',
  'Goriška': 'goriska',
  'goriska': 'goriska',
  'Obalno-kraška': 'obalno-kraska',
  'obalno-kraska': 'obalno-kraska',
  'Primorsko-notranjska': 'primorsko-notranjska',
  'primorsko-notranjska': 'primorsko-notranjska'
};

export const mapRegionToDatabase = (displayName: string): string => {
  return regionMapping[displayName] || displayName.toLowerCase();
};

export const allRegionIds = [
  'pomurska',
  'podravska',
  'koroska',
  'savinjska',
  'zasavska',
  'posavska',
  'jugovzhodna-slovenija',
  'osrednjeslovenska',
  'gorenjska',
  'goriska',
  'obalno-kraska',
  'primorsko-notranjska'
];
