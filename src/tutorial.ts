import type { LangCode } from './i18n';

export type TutorialStepId =
  | 'idle'
  | 'profile_open'
  | 'profile_avatar'
  | 'profile_name'
  | 'choose_country'
  | 'start_match'
  | 'in_match_drag'
  | 'upgrades_open'
  | 'upgrades_buy'
  | 'done';

export interface TutorialPromptText {
  title: string;
  voiceText: string;
  hint: string;
}

const ARABIC_STEPS: Record<Exclude<TutorialStepId, 'idle' | 'done'>, TutorialPromptText> = {
  profile_open: {
    title: 'خطوة ١ · الملف الشخصي',
    voiceText: 'مرحباً أيها القائد! اضغط على ملفك الشخصي أولاً.',
    hint: 'اضغط على بطاقة الملف الشخصي في الأعلى',
  },
  profile_avatar: {
    title: 'خطوة ٢ · اختر الشعار',
    voiceText: 'أضف صورة للملف الشخصي',
    hint: 'اختر أي شعار ثلاثي الأبعاد يعجبك من القائمة',
  },
  profile_name: {
    title: 'خطوة ٣ · أدخل اسمك',
    voiceText: 'أضف اسماً',
    hint: 'اضغط على تعديل واكتب اسم القائد الخاص بك ثم احفظه',
  },
  choose_country: {
    title: 'خطوة ٤ · القارة والدولة',
    voiceText: 'ممتاز! اختر القارة والدولة التي تريد تحريرها الآن.',
    hint: 'اختر قارة ثم حدد الدولة من الخريطة أو الشريط',
  },
  start_match: {
    title: 'خطوة ٥ · ابدأ المعركة الأولى',
    voiceText: 'استعد! اضغط على زر اللعب لبدء جولتك الأولى.',
    hint: 'اضغط زر اللعب الأخضر للانطلاق',
  },
  in_match_drag: {
    title: 'توجيه القتال',
    voiceText: 'اسحب من إقليمك الأزرق إلى الإقليم المجاور لإرسال قواتك والسيطرة عليه!',
    hint: 'اسحب بإصبعك أو الماوس من قلعتك نحو العدو',
  },
  upgrades_open: {
    title: 'خطوة ٦ · تعزيز الجيش',
    voiceText: 'أحسنت! افتح تبويب الترقيات لتقوية جيشك.',
    hint: 'اضغط على أيقونة الترقيات في الشريط السفلي',
  },
  upgrades_buy: {
    title: 'ترقية لانهائية (+50%)',
    voiceText: 'قم بشراء أول ترقية لتزيد قوة جيشك بنسبة خمسين بالمئة!',
    hint: 'اضغط على زر الترقية بجانب أي سمة لتجربة القوة',
  },
};

const ENGLISH_STEPS: Record<Exclude<TutorialStepId, 'idle' | 'done'>, TutorialPromptText> = {
  profile_open: {
    title: 'Step 1 · Commander Profile',
    voiceText: 'Welcome, Commander! Tap your profile card at the top first.',
    hint: 'Tap your profile card in the header bar',
  },
  profile_avatar: {
    title: 'Step 2 · Pick Your Emblem',
    voiceText: 'Add a profile emblem for your commander.',
    hint: 'Choose any 3D faceless tactical crest below',
  },
  profile_name: {
    title: 'Step 3 · Commander Name',
    voiceText: 'Add a commander name.',
    hint: 'Tap Edit, enter your name, and save it',
  },
  choose_country: {
    title: 'Step 4 · Continent & Nation',
    voiceText: 'Great choice! Now select a continent and a target country.',
    hint: 'Filter by continent and tap a country card',
  },
  start_match: {
    title: 'Step 5 · Launch First Battle',
    voiceText: 'Ready for deployment! Press Play to launch your first match.',
    hint: 'Tap the green Play button below',
  },
  in_match_drag: {
    title: 'Battle Controls',
    voiceText: 'Drag from your territory to an adjacent territory to march and conquer!',
    hint: 'Drag from your highlighted base to the nearby enemy or neutral node',
  },
  upgrades_open: {
    title: 'Step 6 · Army Upgrades',
    voiceText: 'Well done! Open the Upgrades tab to boost your forces.',
    hint: 'Tap Upgrades in the bottom navigation bar',
  },
  upgrades_buy: {
    title: 'Infinite Scaling (+50%)',
    voiceText: 'Purchase your first upgrade to boost army power by fifty percent!',
    hint: 'Tap any upgrade button to power up permanently',
  },
};

export function getTutorialStepPrompt(step: TutorialStepId, lang: LangCode): TutorialPromptText | null {
  if (step === 'idle' || step === 'done') return null;
  if (lang === 'ar' || lang === 'fa') {
    return ARABIC_STEPS[step];
  }
  return ENGLISH_STEPS[step];
}

export function getNameComplimentText(lang: LangCode): string {
  if (lang === 'ar' || lang === 'fa') return 'هذا اسم رائع!';
  if (lang === 'es') return '¡Es un gran nombre!';
  if (lang === 'fr') return 'C’est un superbe nom !';
  if (lang === 'de') return 'Das ist ein großartiger Name!';
  return 'That is a great name!';
}

