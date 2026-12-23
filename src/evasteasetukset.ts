import type { Evasteasetukset } from './shared/evasteet/asetukset';

/** Sivuston laplandnature.com evästeasetukset. Kaikki muu evästelipusta on verkoston yhteistä (src/shared/evasteet). */
export const EVASTEET: Evasteasetukset = {
  avain: 'laplandnature_cookie_consent',
  ryhmat: [{ tunnus: 'analytics' }, { tunnus: 'marketing' }],
  kaytanto: '/cookie-policy',
  domain: 'laplandnature.com',
  palvelut: {
    googleAnalytics: 'G-6MF4NX4PYJ',
    getYourGuide: 'VRMKD7N',
  },
};
