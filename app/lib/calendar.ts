/**
 * Calendar integration (expo-calendar + .ics) — wire when Supabase missions are live.
 * - createMissionEvent / deleteMissionEvent: native calendar + store ID in missions.calendar_event_id
 * - generateICS + share: fallback when calendar API unavailable
 */
import type { Mission } from '../types/mission';

export async function requestCalendarPermissions(): Promise<boolean> {
  return false;
}

export async function createMissionEvent(_mission: Mission): Promise<string | null> {
  return null;
}

export async function deleteMissionEvent(_eventId: string): Promise<void> {}

export function generateICS(_mission: Mission): string {
  return '';
}
