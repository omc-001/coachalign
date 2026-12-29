import { berthType } from './coach';
import type { Ask } from './solver';
export type ScriptLanguage = 'hinglish' | 'english' | 'hindi';
const englishType=(t:string)=>({LB:'lower',MB:'middle',UB:'upper',SL:'side lower',SU:'side upper'}[t]??t);
const hindiType=(t:string)=>({LB:'लोअर',MB:'मिडिल',UB:'अपर',SL:'साइड लोअर',SU:'साइड अपर'}[t]??t);
export function spokenScript(ask:Ask,language:ScriptLanguage):string {
 const o=berthType(ask.offeredBerth),t=berthType(ask.targetBerth),b=Math.ceil(ask.offeredBerth/8), side=o==='SU';
 if(language==='english') {const O=englishType(o),T=englishType(t);let benefit=ask.kind==='Sweet Deal'?`You'd get the ${O} berth instead of the ${T} one.`:ask.kind==='Tough Ask'?"Only if it's convenient for you. Thank you!":o!==t&&[o,t].includes('SU')?`Both are upper berths; ${side?'mine':'yours'} is the side one.`:"It's the same kind of berth.";return `Hi! My family is trying to sit together. Would you swap your ${T} berth ${ask.targetBerth} for my ${O} berth ${ask.offeredBerth} (Bay ${b})? ${benefit}`}
 if(language==='hindi'){const O=hindiType(o),T=hindiType(t);let benefit=ask.kind==='Sweet Deal'?`आपको ${T} की जगह ${O} बर्थ मिल जाएगी।`:ask.kind==='Tough Ask'?'अगर आपको सुविधा हो तो बहुत मदद होगी, धन्यवाद!':o!==t&&[o,t].includes('SU')?`दोनों अपर बर्थ हैं, बस ${side?'मेरी':'आपकी'} साइड वाली है।`:'दोनों एक ही तरह की बर्थ हैं।';return `नमस्ते जी! हमारा परिवार साथ बैठना चाहता है। क्या आप अपनी ${T} बर्थ ${ask.targetBerth} के बदले मेरी ${O} बर्थ ${ask.offeredBerth} (बे ${b}) ले लेंगे? ${benefit}`}
 const O=englishType(o),T=englishType(t);let benefit=ask.kind==='Sweet Deal'?`Aapko ${T} ki jagah ${O} berth mil jayegi.`:ask.kind==='Tough Ask'?'Agar aapko convenient ho toh bahut help hogi, thank you!':o!==t&&[o,t].includes('SU')?`Dono upper berth hain, bas ${side?'meri':'aapki'} side wali hai.`:'Same type ki berth hai.';return `Namaste ji! Hum family saath baithna chahte hain. Kya aap apni ${T} berth ${ask.targetBerth} ke badle meri ${O} berth ${ask.offeredBerth} (Bay ${b}) le lenge? ${benefit}`;
}
