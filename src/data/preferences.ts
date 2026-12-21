import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_GREETINGS, GreetingSettings } from '../types';

const GREETINGS_KEY = '@kept_greetings_v1';

export async function loadGreetings(): Promise<GreetingSettings> {
  try {
    const raw = await AsyncStorage.getItem(GREETINGS_KEY);
    if (!raw) return DEFAULT_GREETINGS;
    const parsed = JSON.parse(raw) as Partial<GreetingSettings>;
    return {
      ...DEFAULT_GREETINGS,
      ...parsed,
    };
  } catch {
    return DEFAULT_GREETINGS;
  }
}

export async function saveGreetings(settings: GreetingSettings): Promise<void> {
  await AsyncStorage.setItem(GREETINGS_KEY, JSON.stringify(settings));
}

export async function resetGreetings(): Promise<GreetingSettings> {
  await AsyncStorage.removeItem(GREETINGS_KEY);
  return DEFAULT_GREETINGS;
}
