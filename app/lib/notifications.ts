/**
 * Push reminders via expo-notifications — schedule when due_time is set on missions.
 */
import type { Mission } from '../types/mission';

export async function requestNotificationPermissions(): Promise<boolean> {
  return false;
}

export async function scheduleMissionReminder(_mission: Mission): Promise<string | null> {
  return null;
}

export async function cancelScheduledNotification(_id: string): Promise<void> {
  void _id;
}
