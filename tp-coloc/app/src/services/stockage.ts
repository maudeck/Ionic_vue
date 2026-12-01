import { Preferences } from '@capacitor/preferences';

/**
 * Écrit une valeur dans le stockage.
 * La valeur est convertie en JSON avant d'être stockée.
 */
export async function ecrire<T>(cle: string, valeur: T): Promise<void> {
  await Preferences.set({ key: cle, value: JSON.stringify(valeur) });
}

/**
 * Lit une valeur depuis le stockage.
 * - Si rien n'est enregistré, renvoie `defaut`.
 * - Sinon, parse le JSON dans une variable `unknown` et la valide avec `valide`.
 * - En cas d'erreur de parsing ou de donnée invalide, renvoie `defaut`.
 */
export async function lire<T>(
  cle: string,
  defaut: T,
  valide: (x: unknown) => x is T
): Promise<T> {
  const { value } = await Preferences.get({ key: cle });
  if (value === null) return defaut;

  let parse: unknown;
  try {
    parse = JSON.parse(value);
  } catch {
    return defaut;
  }

  if (valide(parse)) return parse;
  return defaut;
}