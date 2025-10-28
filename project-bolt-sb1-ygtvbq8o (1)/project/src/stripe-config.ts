export interface StripeProduct {
  id: string;
  priceId: string;
  name: string;
  description: string;
  mode: 'payment' | 'subscription';
  price?: string;
}

export const stripeProducts: StripeProduct[] = [
  {
    id: 'prod_Suh2FGxsniM6AZ',
    priceId: 'price_1Ryre9KI8GuMZbrSWBHzhkiV',
    name: 'Gos Premium',
    description: 'Z GOS Premium dobiš več kot samo dostop – dobiš prednost. Kot premium uporabnik lahko kreiraš lastne skupine, objavljaš premium dogodke z večjo vidnostjo, dodajaš slike in videe ter uživaš v ekskluzivnih funkcijah, ki naredijo tvojo izkušnjo še boljšo. Tvoj profil je bolj izpostavljen, tvoje objave imajo večji doseg, ti pa več kontrole nad tem, kako se povezuješ z drugimi.',
    mode: 'subscription',
    price: '2.99 €'
  },
  {
    id: 'prod_Suh1vit7olPKsE',
    priceId: 'price_1RyrdWKI8GuMZbrSySSf2Wiv',
    name: 'Premium dogodek',
    description: 'Premium objava dogodka ti prinaša večjo vidnost in ekskluzivne možnosti. Dogodek bo izpostavljen na vrhu med objavami, dodati boš lahko slike, videe ter pridobil večjo promocijo znotraj aplikacije. Idealno za organizatorje, ki želijo doseči večjo publiko in poskrbeti, da njihov dogodek res izstopa.',
    mode: 'payment',
    price: '75.50 €'
  },
  {
    id: 'prod_Suh0GzvBpDtRUm',
    priceId: 'price_1RyrcyKI8GuMZbrSI9eSpxig',
    name: 'Standardni dogodek',
    description: 'Objava standardnega dogodka ti omogoča, da ga vidi celotna skupnost uporabnikov. Dodaj osnovne informacije, datum, uro in lokacijo – popolnoma brezplačno. Namenjen je vsem, ki želijo preprosto deliti svoj dogodek in povabiti ljudi brez dodatnih funkcij.',
    mode: 'payment',
    price: '39.99 €'
  },
  {
    id: 'prod_SugzOeLQt0pRa2',
    priceId: 'price_1RyrbkKI8GuMZbrSht3kmh9s',
    name: 'Mesečna naročnina za Vozniški račun',
    description: 'Z mesečno naročnino dobiš neomejen dostop do vseh funkcij aplikacije, ki ti olajšajo delo voznika. Hitreje najdeš potnike, objavljaš vožnje brez omejitev, prejemaš prioritetna obvestila in imaš večjo vidnost med uporabniki. Enostavno, pregledno in brez skritih stroškov – ena naročnina, vse kar potrebuješ za boljšo izkušnjo vožnje.',
    mode: 'subscription',
    price: '5.99 €'
  }
];

export const getProductByPriceId = (priceId: string): StripeProduct | undefined => {
  return stripeProducts.find(product => product.priceId === priceId);
};

export const getProductById = (id: string): StripeProduct | undefined => {
  return stripeProducts.find(product => product.id === id);
};