import type { Adapter } from './types';
import { fetchForeUp } from './foreup';
import { fetchMemberSports } from './membersports';

export const adapters: Record<string, Adapter> = {
  foreup: fetchForeUp,
  membersports: fetchMemberSports,
};

export const PLATFORM_HAS_ADAPTER = (platform: string) => platform in adapters;

export * from './types';
export { fetchForeUp } from './foreup';
export { fetchMemberSports } from './membersports';
