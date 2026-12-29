import { berthType } from './coach';
import type { Ask } from './solver';

export type ScriptLanguage = 'hinglish' | 'english';

export function spokenScript(ask: Ask, language: ScriptLanguage): string {
  const offeredType = berthType(ask.offeredBerth);
  const targetType = berthType(ask.targetBerth);
  const offeredBay = Math.ceil(ask.offeredBerth / 8);
  const targetBay = Math.ceil(ask.targetBerth / 8);
  let benefitHinglish: string;
  let benefitEnglish: string;

  if (ask.kind === 'Sweet Deal') {
    benefitHinglish = `Aapko ${targetType} ki jagah ${offeredType} mil jayega — aapke liye upgrade hai.`;
    benefitEnglish = `It's an upgrade for you — ${offeredType} instead of ${targetType}.`;
  } else if (ask.kind === 'Fair Trade') {
    benefitHinglish = `Dono same comfort level ke berth hain (${offeredType} ⇄ ${targetType}).`;
    benefitEnglish = `It's an equal swap (${offeredType} ⇄ ${targetType}) with no downgrade.`;
  } else {
    benefitHinglish = 'Agar aapko convenient ho toh bahut help ho jayegi, thank you!';
    benefitEnglish = "We'd really appreciate it if it's convenient for you!";
  }

  return language === 'english'
    ? `Hi! Our family is trying to sit together in Bay ${targetBay}. Would you mind swapping your berth ${ask.targetBerth} (${targetType}) with my berth ${ask.offeredBerth} (${offeredType}, Bay ${offeredBay})? ${benefitEnglish}`
    : `Namaste ji! Humari family Bay ${targetBay} mein saath baithna chahti hai. Kya aap apna berth ${ask.targetBerth} (${targetType}) mere berth ${ask.offeredBerth} (${offeredType}, Bay ${offeredBay}) se exchange kar lenge? ${benefitHinglish}`;
}
