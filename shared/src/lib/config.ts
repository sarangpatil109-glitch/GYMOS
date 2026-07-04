// Resolved per-app: `@root/*` always points at the *consuming* app's own
// root directory (master/ or customer-template/), each of which has its own
// config.json — never shared/'s, since Master and Customer configs must
// never mix.
import configData from '@root/config.json';

export interface GymConfig {
  gymName: string;
  ownerName: string;
  logo: string;
  themeColor: string;
  phone: string;
  email: string;
  address: string;
  isDemoMode: boolean;
}

/**
 * Loads the gym configuration from the root config.json file.
 * This ensures the application is completely configuration-driven.
 */
export const getGymConfig = (): GymConfig => {
  return configData as GymConfig;
};
