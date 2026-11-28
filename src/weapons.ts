export type WeaponRarity = 'rare' | 'epic' | 'mythic' | 'legendary' | 'ultra';

export interface WeaponDef {
  id: string;
  tier: number; // 1..100
  rarity: WeaponRarity;
  name: string;
  arabicName: string;
  category: 'modifier' | 'strike' | 'wmd';
  costCoins: number;
  costGems: number;
  bonusStartingTroops: number;
  bonusSpeedPct: number;
  bonusRegenPct: number;
  defenseArmorPct: number;
  strikeDamage: number;
  strikeRadius: number;
  isNuclearBomb?: boolean;
  summaryEn: string;
  summaryAr: string;
}

export interface RarityMeta {
  id: WeaponRarity;
  labelEn: string;
  labelAr: string;
  badgeBg: string;
  badgeText: string;
  border: string;
  cardBg: string;
  accentHex: string;
}

export const RARITY_META: Record<WeaponRarity, RarityMeta> = {
  rare: {
    id: 'rare',
    labelEn: 'Rare',
    labelAr: 'نادر',
    badgeBg: 'bg-sky-100',
    badgeText: 'text-sky-800',
    border: 'border-sky-300',
    cardBg: 'bg-sky-50/50',
    accentHex: '#0284C7',
  },
  epic: {
    id: 'epic',
    labelEn: 'Epic',
    labelAr: 'بالغ النظرة',
    badgeBg: 'bg-violet-100',
    badgeText: 'text-violet-800',
    border: 'border-violet-300',
    cardBg: 'bg-violet-50/50',
    accentHex: '#7C3AED',
  },
  mythic: {
    id: 'mythic',
    labelEn: 'Mythic',
    labelAr: 'استثنائي',
    badgeBg: 'bg-fuchsia-100',
    badgeText: 'text-fuchsia-800',
    border: 'border-fuchsia-300',
    cardBg: 'bg-fuchsia-50/50',
    accentHex: '#C026D3',
  },
  legendary: {
    id: 'legendary',
    labelEn: 'Legendary',
    labelAr: 'خرافي',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-900',
    border: 'border-amber-400',
    cardBg: 'bg-amber-50/60',
    accentHex: '#D97706',
  },
  ultra: {
    id: 'ultra',
    labelEn: 'Ultra-Legendary',
    labelAr: 'أسطوري فائق',
    badgeBg: 'bg-rose-100',
    badgeText: 'text-rose-900',
    border: 'border-rose-400',
    cardBg: 'bg-gradient-to-br from-rose-50 via-amber-50 to-orange-50',
    accentHex: '#E11D48',
  },
};

const RARE_NAMES: [string, string][] = [
  ['Field Carbine', 'بندقية ميدان'],
  ['Scout Binoculars', 'منظار استطلاع'],
  ['Sandbag Garrison', 'تحصين أكياس الرمل'],
  ['Light Mortar', 'هاون خفيف'],
  ['Tactical Boots', 'أحذية تكتيكية'],
  ['Signal Flare', 'إشارة ضوئية'],
  ['Supply Crate', 'صندوق إمداد'],
  ['Flak Jacket', 'سترة واقية'],
  ['Combat Radio', 'راديو قتالي'],
  ['Patrol Jeep', 'سيارة دورية'],
  ['Barbed Wire Kit', 'أسلاك شائكة'],
  ['Grenade Pouch', 'حقيبة قنابل'],
  ['Field Medic Pack', 'حقيبة إسعاف ميداني'],
  ['Trench Shovel', 'مجرفة خنادق'],
  ['Recon Drone S1', 'طائرة استطلاع S1'],
  ['Smoke Canister', 'قنبلة دخانية'],
  ['Bunker Door', 'باب مخبأ محصن'],
  ['Ammo Convoy', 'قافلة ذخيرة'],
  ['Sniper Optics', 'عدسة قنص'],
  ['Armored Humvee', 'مدرعة همفي'],
];

const EPIC_NAMES: [string, string][] = [
  ['Turbo APC', 'ناقلة جنود سريعة'],
  ['Composite Armor', 'درع مركب'],
  ['Rapid Barracks', 'ثكنة تدريب سريعة'],
  ['Twin Autocannon', 'مدفع آلي مزدوج'],
  ['Night Vision Array', 'منظومة رؤية ليلية'],
  ['Rocket Pod M4', 'قاذف صواريخ M4'],
  ['Steel Bastion', 'حصن فولاذي'],
  ['Airborne Drop Pod', 'كبسولة إنزال جوي'],
  ['Radar Jammer', 'جهاز تشويش راداري'],
  ['Heavy Howitzer', 'مدفع هاوتزر ثقيل'],
  ['Cryo Engine Boost', 'معزز محركات فائق'],
  ['Shock Infantry Kit', 'عتاد مشاة الصدمة'],
  ['Counter-Battery Radar', 'رادار مضاد للمدفعية'],
  ['Reinforced Citadel', 'قلعة معززة'],
  ['Stealth Hovercraft', 'حوامة شبحية'],
  ['Laser Rangefinder', 'محدد مدى ليزري'],
  ['Turbo Logistics Hub', 'مركز لوجستي سريع'],
  ['Reactive Hull Plates', 'ألواح درع تفاعلي'],
  ['Tactical Transport Heli', 'مروحية نقل تكتيكي'],
  ['Vanguard Battle Tank', 'دبابة طليعة'],
];

const MYTHIC_NAMES: [string, string][] = [
  ['Cluster Bombard', 'قصف عنقودي'],
  ['EMP Pulse Mortar', 'هاون نبضة كهرومغناطيسية'],
  ['Napalm Airburst', 'ضربة نابالم جوية'],
  ['Thermobaric Shell', 'قذيفة حرارية ضغطية'],
  ['Sonic Shockwave', 'موجة صدمة صوتية'],
  ['Phantom Striker UAV', 'مسيرة ضاربة شبحية'],
  ['Bunker Buster', 'مخترق المخابئ'],
  ['Plasma Mortar X', 'هاون بلازما X'],
  ['Rail-Artillery Mk.II', 'مدفعية كهرومغناطيسية'],
  ['Acid Cloud Salvo', 'وابل سحابة حارقة'],
  ['Swarm Micro-Missiles', 'صواريخ صغيرة متشظية'],
  ['Seismic Thumper', 'مطرقة زلزالية'],
  ['Stormcaller Barrage', 'وابل عاصفة الرعد'],
  ['Mag-Lev Blitz Tank', 'دبابة مغناطيسية خاطفة'],
  ['Gauss Turret Grid', 'شبكة أبراج غاوس'],
  ['Vortex Bomb', 'قنبلة دوامية'],
  ['Precision Cruise Strike', 'ضربة كروز دقيقة'],
  ['Arc Lightning Coil', 'ملف برق قوسي'],
  ['Meteor Mortar', 'هاون النيزك'],
  ['Aegis Tactical Shield', 'درع إيجيس التكتيكي'],
];

const LEGENDARY_NAMES: [string, string][] = [
  ['Hypersonic Lance', 'رمح فرط صوتي'],
  ['Orbital Railgun', 'مدفع مداري كهرومغناطيسي'],
  ['Titan Siege Walker', 'آلي حصار تيتان'],
  ['Sunflare Beam', 'شعاع وهج الشمس'],
  ['Valhalla Bomber Wing', 'سرب قاذفات فالهالا'],
  ['Chrono Accelerator', 'مسرّع زمني للحشود'],
  ['Sky-Fortress Dreadnought', 'حصن جوي مدرع'],
  ['Dragonfire Carpet Strike', 'قصف بساط ناري'],
  ['Hyper-Velocity Swarm', 'سرب فائق السرعة'],
  ['Obsidian Citadel Core', 'نواة قلعة السبج'],
  ['Helios Ion Satellite', 'قمر هيليوس الأيوني'],
  ['Thunderhead Gunship', 'طائرة مدفعية عملاقة'],
  ['Quantum Radar Link', 'رابط رادار كمي'],
  ['Apex Warhead Salvo', 'وابل رؤوس حربية متطورة'],
  ['Starlight Laser Array', 'منظومة ليزر نجمي'],
  ['Colossus Siege Cannon', 'مدفع الحصار العملاق'],
  ['Phoenix Strike Wing', 'سرب العنقاء الضارب'],
  ['Tectonic Rift Charge', 'شحنة صدع تكتوني'],
  ['Valkyrie Overdrive', 'تعزيز فالكيري الأقصى'],
  ['Sovereign Command Core', 'نواة القيادة السيادية'],
];

const ULTRA_NAMES: [string, string][] = [
  ['Aether Storm Matrix', 'مصفوفة عاصفة الأثير'],
  ['Singularity Warhead', 'رأس ثقب أسود تكتيكي'],
  ['Celestial Strike Beam', 'شعاع ضربة سماوية'],
  ['Infinity Troop Matrix', 'مصفوفة حشد لا نهائي'],
  ['Doomsday Rail-Battery', 'بطارية يوم القيامة'],
  ['Astral Shield Dome', 'قبة درع نجمي'],
  ['Supernova Airburst', 'انفجار مستعر أعظم'],
  ['Omega Swarm Protocol', 'بروتوكول سرب أوميغا'],
  ['Hyperion Orbit Cannon', 'مدفع مداري هايبريون'],
  ['Void-Ripper Missile', 'صاروخ ممزق الفراغ'],
  ['Titan-Prime Fortress', 'حصن تيتان الأسمى'],
  ['Solaris Annihilator', 'مُبيد سولاريس الشمسي'],
  ['Chronos Surge Engine', 'محرك اندفاع الزمن'],
  ['Galactic Hammer', 'مطرقة المجرة'],
  ['Nemesis Cluster Core', 'نواة نيميسيس العنقودية'],
  ['Oblivion Shock Cannon', 'مدفع صدمة النسيان'],
  ['Starforge Reactor', 'مفاعل حدادة النجوم'],
  ['Excalibur Orbital Strike', 'ضربة إكسكاليبر المدارية'],
  ['Antimatter Tactical Core', 'نواة المادة المضادة'],
  ['Nuclear Bomb', 'قنبلة نووية'],
];

function buildWeaponCatalog(): WeaponDef[] {
  const list: WeaponDef[] = [];

  // 1-20: Rare (نادر)
  RARE_NAMES.forEach(([en, ar], i) => {
    const tier = i + 1;
    const bonusStartingTroops = 1 + Math.floor(i / 4);
    const bonusSpeedPct = 2 + Math.floor(i / 3);
    const bonusRegenPct = 2 + Math.floor(i / 4);
    const defenseArmorPct = 2 + Math.floor(i / 5);
    list.push({
      id: `weapon_${tier}`,
      tier,
      rarity: 'rare',
      name: en,
      arabicName: ar,
      category: 'modifier',
      costCoins: 80 + i * 35,
      costGems: 3 + Math.floor(i / 4),
      bonusStartingTroops,
      bonusSpeedPct,
      bonusRegenPct,
      defenseArmorPct,
      strikeDamage: 0,
      strikeRadius: 0,
      summaryEn: `+${bonusStartingTroops} Start Troops · +${bonusSpeedPct}% Speed · +${defenseArmorPct}% Defense`,
      summaryAr: `+${bonusStartingTroops} جنود بداية · +${bonusSpeedPct}% سرعة · +${defenseArmorPct}% دفاع`,
    });
  });

  // 21-40: Epic (بالغ النظرة)
  EPIC_NAMES.forEach(([en, ar], i) => {
    const tier = 21 + i;
    const bonusStartingTroops = 5 + Math.floor(i / 3);
    const bonusSpeedPct = 10 + Math.floor(i * 0.7);
    const bonusRegenPct = 8 + Math.floor(i * 0.65);
    const defenseArmorPct = 8 + Math.floor(i * 0.55);
    list.push({
      id: `weapon_${tier}`,
      tier,
      rarity: 'epic',
      name: en,
      arabicName: ar,
      category: 'modifier',
      costCoins: 820 + i * 95,
      costGems: 10 + Math.floor(i / 2),
      bonusStartingTroops,
      bonusSpeedPct,
      bonusRegenPct,
      defenseArmorPct,
      strikeDamage: 0,
      strikeRadius: 0,
      summaryEn: `+${bonusStartingTroops} Troops · +${bonusSpeedPct}% Speed · +${bonusRegenPct}% Regen · +${defenseArmorPct}% Armor`,
      summaryAr: `+${bonusStartingTroops} جنود · +${bonusSpeedPct}% سرعة · +${bonusRegenPct}% تدريب · +${defenseArmorPct}% درع`,
    });
  });

  // 41-60: Mythic (استثنائي) - Area-of-Effect Tactical Strikes!
  MYTHIC_NAMES.forEach(([en, ar], i) => {
    const tier = 41 + i;
    const bonusStartingTroops = 9 + Math.floor(i / 3);
    const bonusSpeedPct = 20 + Math.floor(i * 0.6);
    const bonusRegenPct = 18 + Math.floor(i * 0.6);
    const defenseArmorPct = 15 + Math.floor(i * 0.5);
    const strikeDamage = 12 + Math.floor(i * 0.9);
    const strikeRadius = 150 + i * 4;
    list.push({
      id: `weapon_${tier}`,
      tier,
      rarity: 'mythic',
      name: en,
      arabicName: ar,
      category: 'strike',
      costCoins: 2800 + i * 190,
      costGems: 22 + i,
      bonusStartingTroops,
      bonusSpeedPct,
      bonusRegenPct,
      defenseArmorPct,
      strikeDamage,
      strikeRadius,
      summaryEn: `AoE Strike (${strikeDamage} DMG) · +${bonusSpeedPct}% Speed · +${bonusStartingTroops} Troops`,
      summaryAr: `ضربة منطقة (${strikeDamage} ضرر) · +${bonusSpeedPct}% سرعة · +${bonusStartingTroops} جنود`,
    });
  });

  // 61-80: Legendary (خرافي) - High-Damage Tactical Advantages!
  LEGENDARY_NAMES.forEach(([en, ar], i) => {
    const tier = 61 + i;
    const bonusStartingTroops = 14 + Math.floor(i / 2);
    const bonusSpeedPct = 32 + Math.floor(i * 0.8);
    const bonusRegenPct = 28 + Math.floor(i * 0.8);
    const defenseArmorPct = 24 + Math.floor(i * 0.6);
    const strikeDamage = 28 + Math.floor(i * 1.4);
    const strikeRadius = 215 + i * 4;
    list.push({
      id: `weapon_${tier}`,
      tier,
      rarity: 'legendary',
      name: en,
      arabicName: ar,
      category: 'strike',
      costCoins: 6800 + i * 320,
      costGems: 45 + Math.floor(i * 1.5),
      bonusStartingTroops,
      bonusSpeedPct,
      bonusRegenPct,
      defenseArmorPct,
      strikeDamage,
      strikeRadius,
      summaryEn: `Heavy Strike (${strikeDamage} DMG) · +${bonusSpeedPct}% Speed · +${defenseArmorPct}% Armor`,
      summaryAr: `ضربة مدمرة (${strikeDamage} ضرر) · +${bonusSpeedPct}% سرعة · +${defenseArmorPct}% درع`,
    });
  });

  // 81-100: Ultra-Legendary (أسطوري فائق) — Tier 100 is Ultimate WMD: Nuclear Bomb!
  ULTRA_NAMES.forEach(([en, ar], i) => {
    const tier = 81 + i;
    const isNuke = tier === 100;
    if (isNuke) {
      list.push({
        id: 'weapon_100',
        tier: 100,
        rarity: 'ultra',
        name: 'Nuclear Bomb',
        arabicName: 'قنبلة نووية',
        category: 'wmd',
        costCoins: 25000,
        costGems: 150,
        bonusStartingTroops: 30,
        bonusSpeedPct: 60,
        bonusRegenPct: 55,
        defenseArmorPct: 45,
        strikeDamage: 9999,
        strikeRadius: 1200,
        isNuclearBomb: true,
        summaryEn: 'ULTIMATE WMD: Mushroom-cloud detonation wipes all enemies & wins level instantly!',
        summaryAr: 'سلاح الدمار الشامل: سحابة نووية تمحو الأعداء وتحسم المرحلة فوراً!',
      });
    } else {
      const bonusStartingTroops = 20 + Math.floor(i / 2);
      const bonusSpeedPct = 44 + i;
      const bonusRegenPct = 40 + i;
      const defenseArmorPct = 32 + Math.floor(i * 0.7);
      const strikeDamage = 52 + i * 2;
      const strikeRadius = 285 + i * 5;
      list.push({
        id: `weapon_${tier}`,
        tier,
        rarity: 'ultra',
        name: en,
        arabicName: ar,
        category: 'strike',
        costCoins: 12500 + i * 520,
        costGems: 75 + i * 2,
        bonusStartingTroops,
        bonusSpeedPct,
        bonusRegenPct,
        defenseArmorPct,
        strikeDamage,
        strikeRadius,
        summaryEn: `Cataclysm Strike (${strikeDamage} DMG) · +${bonusSpeedPct}% Speed · +${bonusStartingTroops} Troops`,
        summaryAr: `ضربة كارثية (${strikeDamage} ضرر) · +${bonusSpeedPct}% سرعة · +${bonusStartingTroops} جنود`,
      });
    }
  });

  return list;
}

export const WEAPON_CATALOG: WeaponDef[] = buildWeaponCatalog();
export const NUCLEAR_BOMB_WEAPON: WeaponDef = WEAPON_CATALOG[WEAPON_CATALOG.length - 1];
