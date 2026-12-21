import type { LanguageCode } from '../types/domain';

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  hi: 'हिन्दी',
  te: 'తెలుగు',
  ta: 'தமிழ்',
};

export const UI_COPY: Record<
  LanguageCode,
  {
    tagline: string;
    navDiscover: string;
    navSquads: string;
    navBudget: string;
    navOrders: string;
    navProfile: string;
    navResearch: string;
    demoButton: string;
    mealGapTitle: string;
    truePriceLabel: string;
    addToPersonal: string;
    addToSquad: string;
    studyModeLabel: string;
    womenSafetyLabel: string;
    scamShieldText: string;
    darkPatternBadge: string;
  }
> = {
  en: {
    tagline: 'Every rupee upfront. Live squad carts. Zone-smart delivery.',
    navDiscover: 'Discover',
    navSquads: 'Squads',
    navBudget: 'Budget',
    navOrders: 'Orders',
    navProfile: 'Profile',
    navResearch: 'Research & Pitch',
    demoButton: 'Watch 3-Min Demo',
    mealGapTitle: 'Meal Gap Rescue · Mess or Tiffin Skipped?',
    truePriceLabel: 'True Price Meter',
    addToPersonal: 'Add to Bag',
    addToSquad: 'Add to Squad',
    studyModeLabel: 'Study Mode (Hold at safe point, no repeat calls)',
    womenSafetyLabel: 'Women-Safety Mode (OTP + Gate Handoff + Share ETA)',
    scamShieldText: 'Scam Shield: SquadBite NEVER calls asking for OTP or UPI PIN.',
    darkPatternBadge: 'Zero Dark Patterns · No pre-ticked tips · No fake countdowns',
  },
  hi: {
    tagline: 'हर रुपया पहले साफ। लाइव स्क्वाड कार्ट। ज़ोन-स्मार्ट डिलीवरी।',
    navDiscover: 'खोजें',
    navSquads: 'स्क्वाड',
    navBudget: 'बजट',
    navOrders: 'ऑर्डर',
    navProfile: 'प्रोफ़ाइल',
    navResearch: 'रिसर्च व पिच',
    demoButton: '3-मिनट डेमो देखें',
    mealGapTitle: 'मील गैप रेस्क्यू · मेस या टिफिन छूटा?',
    truePriceLabel: 'सही कीमत मीटर',
    addToPersonal: 'बैग में जोड़ें',
    addToSquad: 'स्क्वाड में जोड़ें',
    studyModeLabel: 'स्टडी मोड (सुरक्षित पॉइंट पर होल्ड, बार-बार कॉल नहीं)',
    womenSafetyLabel: 'महिला सुरक्षा मोड (OTP + गेट हैंडऑफ़ + ETA शेयर)',
    scamShieldText: 'स्कैम शील्ड: SquadBite कभी भी OTP या UPI PIN नहीं माँगता।',
    darkPatternBadge: 'कोई डार्क पैटर्न नहीं · कोई प्री-टिक टिप नहीं',
  },
  te: {
    tagline: 'ప్రతి రూపాయి ముందే స్పష్టం. లైవ్ స్క్వాడ్ కార్ట్. జోన్-స్మార్ట్ డెలివరీ.',
    navDiscover: 'వెతకండి',
    navSquads: 'స్క్వాడ్స్',
    navBudget: 'బడ్జెట్',
    navOrders: 'ఆర్డర్లు',
    navProfile: 'ప్రొఫైల్',
    navResearch: 'రీసెర్చ్ & పిచ్',
    demoButton: '3-నిమిషాల డెమో',
    mealGapTitle: 'మీల్ గ్యాప్ రెస్క్యూ · మెస్ లేదా టిఫిన్ లేదా?',
    truePriceLabel: 'ట్రూ ప్రైస్ మీటర్',
    addToPersonal: 'బ్యాగ్‌లో చేర్చు',
    addToSquad: 'స్క్వాడ్‌లో చేర్చు',
    studyModeLabel: 'స్టడీ మోడ్ (సురక్షిత పాయింట్ వద్ద హోల్డ్, కాల్స్ లేవు)',
    womenSafetyLabel: 'మహిళా భద్రతా మోడ్ (OTP + గేట్ హ్యాండ్‌ఆఫ్)',
    scamShieldText: 'స్కామ్ షీల్డ్: SquadBite ఎప్పుడూ OTP లేదా UPI PIN అడగదు.',
    darkPatternBadge: 'డార్క్ ప్యాటర్న్స్ లేవు · ముందే టిక్ చేసిన టిప్స్ లేవు',
  },
  ta: {
    tagline: 'ஒவ்வொரு ரூபாயும் வெளிப்படையானது. நேரடி ஸ்குவாட் கார்ட்.',
    navDiscover: 'கண்டறி',
    navSquads: 'ஸ்குவாட்',
    navBudget: 'பட்ஜெட்',
    navOrders: 'ஆர்டர்கள்',
    navProfile: 'சுயவிவரம்',
    navResearch: 'ஆய்வு & பிட்ச்',
    demoButton: '3-நிமிட டெமோ',
    mealGapTitle: 'மீல் கேப் ரெஸ்க்யூ · மெஸ்/டிபன் இல்லையா?',
    truePriceLabel: 'உண்மை விலை மீட்டர்',
    addToPersonal: 'பையில் சேர்',
    addToSquad: 'ஸ்குவாடில் சேர்',
    studyModeLabel: 'படிப்பு முறை (பாதுகாப்பான இடத்தில் காத்திருப்பு)',
    womenSafetyLabel: 'பெண்கள் பாதுகாப்பு முறை (OTP + கேட் ஒப்படைப்பு)',
    scamShieldText: 'மோசடி பாதுகாப்பு: SquadBite ஒருபோதும் OTP அல்லது UPI PIN கேட்காது.',
    darkPatternBadge: 'டார்க் பேட்டர்ன்கள் இல்லை · முன்கூட்டிய டிப்ஸ் இல்லை',
  },
};
