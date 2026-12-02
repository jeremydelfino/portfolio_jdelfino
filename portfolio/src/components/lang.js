// Renvoie 'ko' pour un texte en hangeul (prononciation correcte au lecteur d'écran), sinon undefined.
const HANGUL = /[ᄀ-ᇿ㄰-㆏가-힯]/

export const langOf = (text) => (HANGUL.test(text) ? 'ko' : undefined)
