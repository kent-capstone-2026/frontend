/**
 * Font loading for the Bookbinding UI library.
 *
 * The design system ships no licensed font files, so it uses Google Fonts substitutes:
 * Young Serif (display), Bricolage Grotesque (body/UI) and IBM Plex Mono (eyebrows, numerals).
 * Call `useBookbindingFonts()` once in the root layout and keep the splash screen up until it returns true.
 * When licensed brand fonts arrive, swap the entries here and the family names in `theme/typography.ts`.
 */
import { useFonts } from 'expo-font';
import { YoungSerif_400Regular } from '@expo-google-fonts/young-serif';
import {
  BricolageGrotesque_300Light,
  BricolageGrotesque_400Regular,
  BricolageGrotesque_500Medium,
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
} from '@expo-google-fonts/bricolage-grotesque';
import { IBMPlexMono_400Regular, IBMPlexMono_500Medium, IBMPlexMono_600SemiBold } from '@expo-google-fonts/ibm-plex-mono';

/** Family name → asset. Keys must match `fontNames` in theme/typography.ts. */
export const fontAssets = {
  YoungSerif_400Regular,
  BricolageGrotesque_300Light,
  BricolageGrotesque_400Regular,
  BricolageGrotesque_500Medium,
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
  IBMPlexMono_400Regular,
  IBMPlexMono_500Medium,
  IBMPlexMono_600SemiBold,
};

/** Returns `[loaded, error]` like expo-font's `useFonts`. */
export function useBookbindingFonts() {
  return useFonts(fontAssets);
}
