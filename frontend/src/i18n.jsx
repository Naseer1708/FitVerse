import { createContext, useContext, useEffect, useState } from 'react'

export const UI_LANGS = [
  { code: 'en-IN', label: 'English', short: 'EN' },
  { code: 'hi-IN', label: 'हिन्दी', short: 'हि' },
  { code: 'bn-IN', label: 'বাংলা', short: 'বা' },
  { code: 'ta-IN', label: 'தமிழ்', short: 'த' },
  { code: 'te-IN', label: 'తెలుగు', short: 'తె' },
  { code: 'kn-IN', label: 'ಕನ್ನಡ', short: 'ಕ' },
  { code: 'ml-IN', label: 'മലയാളം', short: 'മ' },
  { code: 'mr-IN', label: 'मराठी', short: 'म' },
  { code: 'gu-IN', label: 'ગુજરાતી', short: 'ગુ' },
  { code: 'pa-IN', label: 'ਪੰਜਾਬੀ', short: 'ਪੰ' },
  { code: 'od-IN', label: 'ଓଡ଼ିଆ', short: 'ଓ' },
  { code: 'ur-IN', label: 'اردو', short: 'ار', rtl: true },
]

const EN = {
  enterArena: 'Enter the Arena',
  logout: 'Log out',
  back: 'Back',
  welcomeBack: 'Welcome back,',
  heroL1: 'Your body.',
  heroL2: 'Your avatar.',
  heroL3: 'Your arena.',
  heroSub: 'Train with your camera, compete in a 3D squad arena, and talk to an AI coach powered by 9 Sarvam AI products and APIs across 19 Indian languages.',
  tagline: 'Stronger starts here.',
  everythingTitle: 'Command Center',
  dailyBriefing: 'Daily AI Briefing',
  generateBriefing: 'Get AI Briefing',
  listenBriefing: 'Listen (Bulbul TTS)',
  score: 'Score',
  rank: 'Rank',
  streak: 'Streak',
  workouts: 'Workouts',
  reps: 'Reps',
  estKcal: 'Est. kcal',
  todayChallenges: "Today's Challenges",
  startWorkout: 'Start workout',
  finish: 'Finish',
  overview: 'Overview',
  arena: 'Arena',
  training: 'Training',
  personal: 'AI & Fuel',
  navWorkout: 'Workout',
  navLobby: 'Squads',
  navRun: 'Run',
  navCoach: 'AI Coach',
  navPlan: 'AI Plan',
  navChat: 'Chat',
  navEvents: 'Contests',
  navFriends: 'Friends',
  navFood: 'Nutrition',
  navStudio: 'Avatar',
  navBoard: 'Ranks',
  navSarvam: 'Sarvam AI',
  sarvamPowered: 'Powered by 9 Sarvam AI Products & APIs',
  loadingArena: 'Loading your arena…',
}

const T = {
  'en-IN': EN,
  'hi-IN': {
    ...EN,
    enterArena: 'अखाड़े में प्रवेश करें', logout: 'लॉग आउट', back: 'वापस', welcomeBack: 'वापस स्वागत है,',
    heroL1: 'आपका शरीर।', heroL2: 'आपका अवतार।', heroL3: 'आपका अखाड़ा।',
    heroSub: 'कैमरे से रिप्स गिनें, 3D स्क्वॉड में मुकाबला करें और 19 भारतीय भाषाओं में Sarvam AI कोच से बात करें।',
    tagline: 'ताकत की शुरुआत यहीं से।', everythingTitle: 'कमांड सेंटर', dailyBriefing: 'दैनिक AI ब्रीफिंग',
    generateBriefing: 'AI ब्रीफिंग लें', listenBriefing: 'सुनें (Bulbul TTS)', score: 'स्कोर', rank: 'रैंक',
    streak: 'स्ट्रीक', workouts: 'वर्कआउट', reps: 'रिप्स', estKcal: 'कैलोरी', todayChallenges: 'आज की चुनौतियाँ',
    startWorkout: 'वर्कआउट शुरू करें', finish: 'समाप्त', overview: 'सारांश', arena: 'अखाड़ा', training: 'प्रशिक्षण', personal: 'AI और पोषण',
    navWorkout: 'वर्कआउट', navLobby: 'स्क्वॉड', navRun: 'दौड़', navCoach: 'AI कोच', navPlan: 'AI प्लान', navChat: 'चैट',
    navEvents: 'प्रतियोगिता', navFriends: 'दोस्त', navFood: 'पोषण', navStudio: 'अवतार', navBoard: 'रैंक',
  },
  'bn-IN': {
    ...EN,
    enterArena: 'অ্যারেনায় প্রবেশ করুন', logout: 'লগ আউট', back: 'ফিরুন', welcomeBack: 'স্বাগতম,',
    heroL1: 'আপনার শরীর।', heroL2: 'আপনার অবতার।', heroL3: 'আপনার অ্যারেনা।',
    tagline: 'শক্তির শুরু এখানেই।', everythingTitle: 'কমান্ড সেন্টার', dailyBriefing: 'দৈনিক AI ব্রিফিং',
    generateBriefing: 'AI ব্রিফিং নিন', listenBriefing: 'শুনুন (Bulbul TTS)', score: 'স্কোর', rank: 'র‍্যাঙ্ক',
    streak: 'স্ট্রিক', workouts: 'ওয়ার্কআউট', reps: 'রেপস', estKcal: 'ক্যালোরি', todayChallenges: 'আজকের চ্যালেঞ্জ',
    startWorkout: 'ওয়ার্কআউট শুরু', finish: 'শেষ', navWorkout: 'ওয়ার্কআউট', navCoach: 'AI কোচ', navPlan: 'AI প্ল্যান', navChat: 'চ্যাট', navFood: 'পুষ্টি',
  },
  'ta-IN': {
    ...EN,
    enterArena: 'அரங்கிற்குள் செல்லவும்', logout: 'வெளியேறு', back: 'பின்', welcomeBack: 'மீண்டும் வருக,',
    heroL1: 'உங்கள் உடல்.', heroL2: 'உங்கள் அவதார்.', heroL3: 'உங்கள் அரங்கம்.',
    tagline: 'வலிமை இங்கிருந்து தொடங்கும்.', everythingTitle: 'கட்டளை மையம்', dailyBriefing: 'தினசரி AI குறிப்பு',
    generateBriefing: 'AI குறிப்பு பெறுக', listenBriefing: 'கேட்கவும்', score: 'மதிப்பெண்', rank: 'தரவரிசை',
    streak: 'தொடர்', workouts: 'பயிற்சிகள்', reps: 'ரெப்ஸ்', estKcal: 'கலோரி', todayChallenges: 'இன்றைய சவால்கள்',
    startWorkout: 'பயிற்சி தொடங்கு', finish: 'முடி', navWorkout: 'பயிற்சி', navCoach: 'AI பயிற்சியாளர்', navPlan: 'AI திட்டம்', navChat: 'அரட்டை', navFood: 'உணவு',
  },
  'te-IN': {
    ...EN,
    enterArena: 'అరీనాలోకి ప్రవేశించండి', logout: 'లాగ్ అవుట్', back: 'వెనుకకు', welcomeBack: 'తిరిగి స్వాగతం,',
    heroL1: 'మీ శరీరం.', heroL2: 'మీ అవతార్.', heroL3: 'మీ అరీనా.',
    tagline: 'బలం ఇక్కడే మొదలవుతుంది.', everythingTitle: 'కమాండ్ సెంటర్', dailyBriefing: 'రోజువారీ AI బ్రీఫింగ్',
    generateBriefing: 'AI బ్రీఫింగ్ పొందండి', listenBriefing: 'వినండి', score: 'స్కోర్', rank: 'ర్యాంక్',
    streak: 'స్ట్రీక్', workouts: 'వర్కౌట్లు', reps: 'రెప్స్', estKcal: 'కేలరీలు', todayChallenges: 'నేటి సవాళ్లు',
    startWorkout: 'వర్కౌట్ ప్రారంభించు', finish: 'ముగించు', navWorkout: 'వర్కౌట్', navCoach: 'AI కోచ్', navPlan: 'AI ప్లాన్', navChat: 'చాట్', navFood: 'పోషణ',
  },
  'kn-IN': {
    ...EN,
    enterArena: 'ಅರೇನಾಗೆ ಪ್ರವೇಶಿಸಿ', logout: 'ಲಾಗ್ ಔಟ್', back: 'ಹಿಂದೆ', welcomeBack: 'ಮರಳಿ ಸ್ವಾಗತ,',
    heroL1: 'ನಿಮ್ಮ ದೇಹ.', heroL2: 'ನಿಮ್ಮ ಅವತಾರ.', heroL3: 'ನಿಮ್ಮ ಅರೇನಾ.',
    tagline: 'ಶಕ್ತಿ ಇಲ್ಲಿಂದ ಆರಂಭ.', everythingTitle: 'ಕಮಾಂಡ್ ಸೆಂಟರ್', dailyBriefing: 'ದೈನಂದಿನ AI ಮಾಹಿತಿ',
    generateBriefing: 'AI ಮಾಹಿತಿ ಪಡೆಯಿರಿ', score: 'ಸ್ಕೋರ್', rank: 'ರ‍್ಯಾಂಕ್', streak: 'ಸ್ಟ್ರೀಕ್',
    workouts: 'ವ್ಯಾಯಾಮ', reps: 'ರೆಪ್ಸ್', estKcal: 'ಕ್ಯಾಲೋರಿ', todayChallenges: 'ಇಂದಿನ ಸವಾಲುಗಳು',
    startWorkout: 'ಪ್ರಾರಂಭಿಸಿ', finish: 'ಮುಗಿಸಿ', navCoach: 'AI ಕೋಚ್', navPlan: 'AI ಯೋಜನೆ',
  },
  'ml-IN': {
    ...EN,
    enterArena: 'അരീനയിൽ പ്രവേശിക്കുക', logout: 'ലോഗ് ഔട്ട്', back: 'പിന്നിലേക്ക്', welcomeBack: 'സ്വാഗതം,',
    heroL1: 'നിങ്ങളുടെ ശരീരം.', heroL2: 'നിങ്ങളുടെ അവതാർ.', heroL3: 'നിങ്ങളുടെ അരീന.',
    tagline: 'കരുത്ത് ഇവിടെ തുടങ്ങുന്നു.', everythingTitle: 'കമാൻഡ് സെന്റർ', dailyBriefing: 'ദൈനംദിന AI വിവരം',
    score: 'സ്കോർ', rank: 'റാങ്ക്', streak: 'സ്ട്രീക്ക്', workouts: 'വ്യായാമം', reps: 'റെപ്സ്',
    todayChallenges: 'ഇന്നത്തെ വെല്ലുവിളികൾ', startWorkout: 'തുടങ്ങുക', finish: 'പൂർത്തിയാക്കുക', navCoach: 'AI കോച്ച്', navPlan: 'AI പ്ലാൻ',
  },
  'mr-IN': {
    ...EN,
    enterArena: 'अखाड्यात प्रवेश करा', logout: 'लॉग आउट', back: 'मागे', welcomeBack: 'पुन्हा स्वागत आहे,',
    heroL1: 'तुमचे शरीर.', heroL2: 'तुमचा अवतार.', heroL3: 'तुमचे मैदान.',
    tagline: 'ताकदीची सुरुवात इथून.', everythingTitle: 'कमांड सेंटर', dailyBriefing: 'दैनिक AI ब्रीफिंग',
    generateBriefing: 'AI ब्रीफिंग घ्या', score: 'स्कोअर', rank: 'रँक', streak: 'स्ट्रीक', workouts: 'वर्कआउट',
    reps: 'रिप्स', estKcal: 'कॅलरीज', todayChallenges: 'आजची आव्हाने', startWorkout: 'सुरू करा', finish: 'संपवा', navCoach: 'AI कोच', navPlan: 'AI प्लॅन',
  },
  'gu-IN': {
    ...EN,
    enterArena: 'અરેનામાં પ્રવેશ કરો', logout: 'લોગ આઉટ', back: 'પાછળ', welcomeBack: 'ફરી સ્વાગત છે,',
    heroL1: 'તમારું શરીર.', heroL2: 'તમારો અવતાર.', heroL3: 'તમારું અરેના.',
    tagline: 'શક્તિની શરૂઆત અહીંથી.', everythingTitle: 'કમાન્ડ સેન્ટર', dailyBriefing: 'દૈનિક AI બ્રીફિંગ',
    score: 'સ્કોર', rank: 'રેન્ક', streak: 'સ્ટ્રીક', workouts: 'વર્કઆઉટ', reps: 'રેપ્સ',
    todayChallenges: 'આજના પડકારો', startWorkout: 'શરૂ કરો', finish: 'પૂર્ણ', navCoach: 'AI કોચ', navPlan: 'AI પ્લાન',
  },
  'pa-IN': {
    ...EN,
    enterArena: 'ਅਖਾੜੇ ਵਿੱਚ ਦਾਖ਼ਲ ਹੋਵੋ', logout: 'ਲੌਗ ਆਊਟ', back: 'ਪਿੱਛੇ', welcomeBack: 'ਜੀ ਆਇਆਂ ਨੂੰ,',
    heroL1: 'ਤੁਹਾਡਾ ਸਰੀਰ।', heroL2: 'ਤੁਹਾਡਾ ਅਵਤਾਰ।', heroL3: 'ਤੁਹਾਡਾ ਅਖਾੜਾ।',
    tagline: 'ਤਾਕਤ ਦੀ ਸ਼ੁਰੂਆਤ ਇੱਥੋਂ।', everythingTitle: 'ਕਮਾਂਡ ਸੈਂਟਰ', dailyBriefing: 'ਰੋਜ਼ਾਨਾ AI ਜਾਣਕਾਰੀ',
    score: 'ਸਕੋਰ', rank: 'ਰੈਂਕ', streak: 'ਸਟ੍ਰੀਕ', workouts: 'ਵਰਕਆਊਟ', reps: 'ਰੈਪਸ',
    todayChallenges: 'ਅੱਜ ਦੀਆਂ ਚੁਣੌਤੀਆਂ', startWorkout: 'ਸ਼ੁਰੂ ਕਰੋ', finish: 'ਖ਼ਤਮ', navCoach: 'AI ਕੋਚ', navPlan: 'AI ਪਲੈਨ',
  },
  'od-IN': {
    ...EN,
    enterArena: 'ଆରେନାରେ ପ୍ରବେଶ କରନ୍ତୁ', logout: 'ଲଗ୍ ଆଉଟ୍', back: 'ପଛକୁ', welcomeBack: 'ସ୍ୱାଗତ,',
    heroL1: 'ଆପଣଙ୍କ ଶରୀର।', heroL2: 'ଆପଣଙ୍କ ଅବତାର।', heroL3: 'ଆପଣଙ୍କ ଆରେନା।',
    tagline: 'ଶକ୍ତିର ଆରମ୍ଭ ଏଠାରୁ।', everythingTitle: 'କମାଣ୍ଡ ସେଣ୍ଟର', dailyBriefing: 'ଦୈନିକ AI ସୂଚନା',
    score: 'ସ୍କୋର', rank: 'ର‍୍ୟାଙ୍କ', streak: 'ଷ୍ଟ୍ରିକ୍', workouts: 'ବ୍ୟାୟାମ', reps: 'ରେପ୍ସ',
    todayChallenges: 'ଆଜିର ଚ୍ୟାଲେଞ୍ଜ', startWorkout: 'ଆରମ୍ଭ କରନ୍ତୁ', finish: 'ସମାପ୍ତ', navCoach: 'AI କୋଚ୍', navPlan: 'AI ପ୍ଲାନ୍',
  },
  'ur-IN': {
    ...EN,
    enterArena: 'ارینا میں داخل ہوں', logout: 'لاگ آؤٹ', back: 'واپس', welcomeBack: 'خوش آمدید،',
    heroL1: 'آپ کا جسم۔', heroL2: 'آپ کا اوتار۔', heroL3: 'آپ کا ارینا۔',
    tagline: 'طاقت کا آغاز یہاں سے۔', everythingTitle: 'کمانڈ سینٹر', dailyBriefing: 'روزانہ AI بریفنگ',
    score: 'اسکور', rank: 'رینک', streak: 'اسٹریک', workouts: 'ورک آؤٹ', reps: 'ریپس',
    todayChallenges: 'آج کے چیلنجز', startWorkout: 'شروع کریں', finish: 'مکمل', navCoach: 'AI کوچ', navPlan: 'AI پلان',
  },
}

const I18nCtx = createContext({ lang: 'en-IN', setLang: () => {}, t: k => EN[k] || k })

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try { return localStorage.getItem('fitverse_lang') || 'en-IN' } catch { return 'en-IN' }
  })
  const setLang = code => {
    setLangState(code)
    try { localStorage.setItem('fitverse_lang', code) } catch {}
  }
  useEffect(() => {
    const info = UI_LANGS.find(l => l.code === lang)
    document.documentElement.lang = lang.split('-')[0]
    document.documentElement.dir = info?.rtl ? 'rtl' : 'ltr'
  }, [lang])
  const dict = T[lang] || EN
  const t = k => dict[k] || EN[k] || k
  return <I18nCtx.Provider value={{ lang, setLang, t }}>{children}</I18nCtx.Provider>
}

export const useI18n = () => useContext(I18nCtx)

export function LangSwitcher({ className = '' }) {
  const { lang, setLang } = useI18n()
  return (
    <select
      aria-label="App Language"
      className={`lang-select ${className}`}
      value={lang}
      onChange={e => setLang(e.target.value)}
    >
      {UI_LANGS.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
    </select>
  )
}
