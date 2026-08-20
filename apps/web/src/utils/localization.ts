export interface LanguageOption {
  code: string;
  label: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: "en-IN", label: "English (India)" },
  { code: "hi-IN", label: "हिन्दी" },
  { code: "bn-IN", label: "বাংলা" },
  { code: "ta-IN", label: "தமிழ்" },
  { code: "te-IN", label: "తెలుగు" },
  { code: "mr-IN", label: "मराठी" },
  { code: "gu-IN", label: "ગુજરાતી" },
  { code: "pa-IN", label: "ਪੰਜਾਬੀ" },
  { code: "kn-IN", label: "ಕನ್ನಡ" },
  { code: "ml-IN", label: "മലയാളം" },
  { code: "ur-IN", label: "اردو" }
];

export interface LocaleDictionary {
  assistantTitle: string;
  subtitle: string;
  student: string;
  parent: string;
  teacher: string;
  principal: string;
  classLabel: string;
  attendance: string;
  present: string;
  absent: string;
  totalDays: string;
  confirm: string;
  cancel: string;
  analyticsTitle: string;
  overallAttendance: string;
  callbackRequest: string;
  demoPersonas: string;
  selectActiveRole: string;
  tryPrompting: string;
  typeMessagePlaceholder: string;
  clearChat: string;
  schoolRecords: string;
  voiceOn: string;
  voiceMuted: string;
  activeSession: string;
  serverScopeEnforced: string;
  selectTargetStudent: string;
  allStudents: string;
  suggestions: {
    student: string[];
    parent: string[];
    teacher: string[];
    principal: string[];
  };
  greetings: {
    student: string;
    parent: string;
    teacher: string;
    principal: string;
  };
}

export const LOCALIZATION: Record<string, LocaleDictionary> = {
  "en-IN": {
    assistantTitle: "XYZ AI School Assistant",
    subtitle: "Human-Like Multilingual AI School Assistant",
    student: "Student",
    parent: "Parent",
    teacher: "Teacher",
    principal: "Principal",
    classLabel: "Class",
    attendance: "Attendance",
    present: "Present",
    absent: "Absent",
    totalDays: "Total Days",
    confirm: "Confirm Request",
    cancel: "Cancel",
    analyticsTitle: "School Attendance Overview",
    overallAttendance: "Overall Attendance",
    callbackRequest: "Callback Request",
    demoPersonas: "Demo Personas",
    selectActiveRole: "Select Active Role",
    tryPrompting: "Try Prompting",
    typeMessagePlaceholder: "Type a message...",
    clearChat: "Clear Chat",
    schoolRecords: "School Records",
    voiceOn: "Voice On",
    voiceMuted: "Muted",
    activeSession: "Active Session",
    serverScopeEnforced: "Server Scope Enforced",
    selectTargetStudent: "Select Target Student Context",
    allStudents: "All Students / Class Roster",
    suggestions: {
      student: ["What is my attendance?", "How many classes did I miss?", "Show my attendance details"],
      parent: ["How much attendance does my child have?", "Show my child's recent attendance", "I need to talk to school management"],
      teacher: ["Mark Rahul absent today", "Mark Rahul present today", "Show attendance for my class"],
      principal: ["What is the overall attendance?", "Which class has the lowest attendance?", "Show school attendance summary"]
    },
    greetings: {
      student: "Hello! I am your XYZ AI Learning Assistant. How can I help you check your attendance or classes today?",
      parent: "Hello! I am your XYZ AI Parent Support Assistant. How can I assist you with student attendance today?",
      teacher: "Hello! I am your XYZ AI Professional Teaching Assistant. How may I assist with class attendance or records?",
      principal: "Hello! I am your XYZ AI Executive School Head Assistant. How can I help with school analytics today?"
    }
  },
  "hi-IN": {
    assistantTitle: "एक्सवाईजेड एआई स्कूल सहायक",
    subtitle: "मानव-समान बहुभाषी एआई स्कूल सहायक",
    student: "विद्यार्थी",
    parent: "अभिभावक",
    teacher: "शिक्षक",
    principal: "प्राचार्य",
    classLabel: "कक्षा",
    attendance: "उपस्थिति",
    present: "उपस्थित",
    absent: "अनुपस्थित",
    totalDays: "कुल दिन",
    confirm: "अनुरोध की पुष्टि करें",
    cancel: "रद्द करें",
    analyticsTitle: "स्कूल उपस्थिति सारांश",
    overallAttendance: "कुल उपस्थिति",
    callbackRequest: "कॉलबैक अनुरोध",
    demoPersonas: "डेमो भूमिकाएं",
    selectActiveRole: "सक्रिय भूमिका चुनें",
    tryPrompting: "सुझाव वाक्य",
    typeMessagePlaceholder: "संदेश लिखें...",
    clearChat: "चैट साफ करें",
    schoolRecords: "स्कूल रिकॉर्ड्स",
    voiceOn: "आवाज़ चालू",
    voiceMuted: "मौन",
    activeSession: "सक्रिय सत्र",
    serverScopeEnforced: "सर्वर सुरक्षा लागू",
    selectTargetStudent: "विद्यार्थी संदर्भ चुनें",
    allStudents: "सभी विद्यार्थी / कक्षा रोस्टर",
    suggestions: {
      student: ["मेरी उपस्थिति क्या है?", "मैंने कितनी कक्षाएं छोड़ी हैं?", "मेरी उपस्थिति का विवरण दिखाएं"],
      parent: ["मेरे बच्चे की उपस्थिति कितनी है?", "मेरे बच्चे की हाल की उपस्थिति दिखाएं", "मुझे स्कूल प्रबंधन से बात करनी है"],
      teacher: ["राहुल को आज अनुपस्थित मार्क करें", "आरव को आज उपस्थित मार्क करें", "मेरी कक्षा की उपस्थिति दिखाएं"],
      principal: ["कुल उपस्थिति क्या है?", "किस कक्षा की उपस्थिति सबसे कम है?", "स्कूल उपस्थिति सारांश दिखाएं"]
    },
    greetings: {
      student: "नमस्ते! मैं आपका एक्सवाईजेड एआई शिक्षण सहायक हूँ। आज मैं आपकी उपस्थिति या कक्षाओं की जाँच में कैसे मदद कर सकता हूँ?",
      parent: "नमस्ते! मैं आपका एक्सवाईजेड एआई अभिभावक सहायता सहायक हूँ। आज मैं छात्र उपस्थिति में आपकी क्या सहायता कर सकता हूँ?",
      teacher: "नमस्ते! मैं आपका एक्सवाईजेड एआई शिक्षक सहायक हूँ। आज मैं कक्षा उपस्थिति या रिकॉर्ड्स में आपकी क्या सहायता करूँ?",
      principal: "नमस्ते! मैं आपका एक्सवाईजेड एआई कार्यकारी प्रबंधन सहायक हूँ। आज मैं स्कूल के आंकड़ों में आपकी क्या मदद कर सकता हूँ?"
    }
  },
  "bn-IN": {
    assistantTitle: "এক্সওয়াইজেড এআই স্কুল সহকারী",
    subtitle: "মানুষের মতো বহুভাষিক এআই স্কুল সহকারী",
    student: "ছাত্র/ছাত্রী",
    parent: "অভিভাবক",
    teacher: "শিক্ষক",
    principal: "অধ্যক্ষ",
    classLabel: "শ্রেণী",
    attendance: "উপস্থিতি",
    present: "উপস্থিত",
    absent: "অনুপস্থিত",
    totalDays: "মোট দিন",
    confirm: "অনুরোধ নিশ্চিত করুন",
    cancel: "বাতিল করুন",
    analyticsTitle: "স্কুল উপস্থিতি সারাংশ",
    overallAttendance: "মোট উপস্থিতি",
    callbackRequest: "কলব্যাক অনুরোধ",
    demoPersonas: "ডেমো ভূমিকা",
    selectActiveRole: "সক্রিয় ভূমিকা নির্বাচন করুন",
    tryPrompting: "পরামর্শ বাক্যাংশ",
    typeMessagePlaceholder: "বার্তা লিখুন...",
    clearChat: "চ্যাট পরিষ্কার করুন",
    schoolRecords: "স্কুল রেকর্ডস",
    voiceOn: "ভয়েস চালু",
    voiceMuted: "নীরব",
    activeSession: "সক্রিয় সেশন",
    serverScopeEnforced: "সার্ভার নিরাপত্তা প্রয়োগ করা হয়েছে",
    selectTargetStudent: "ছাত্র নির্বাচন করুন",
    allStudents: "সকল ছাত্র / ক্লাস রোস্টার",
    suggestions: {
      student: ["আমার উপস্থিতি কত?", "আমি কয়টি ক্লাস মিস করেছি?", "আমার উপস্থিতির বিবরণ দেখান"],
      parent: ["আমার সন্তানের উপস্থিতি কত?", "আমার সন্তানের সাম্প্রতিক উপস্থিতি দেখান", "আমি স্কুল কর্তৃপক্ষের সাথে কথা বলতে চাই"],
      teacher: ["রাহুলকে আজ অনুপস্থিত চিহ্নিত করুন", "আরভকে আজ উপস্থিত চিহ্নিত করুন", "আমার ক্লাসের উপস্থিতি দেখান"],
      principal: ["সামগ্রিক উপস্থিতি কত?", "কোন ক্লাসের উপস্থিতি সবচেয়ে কম?", "স্কুল উপস্থিতির সারাংশ দেখান"]
    },
    greetings: {
      student: "হ্যালো! আমি আপনার এক্সওয়াইজেড এআই লার্নিং অ্যাসিস্ট্যান্ট। আজ কীভাবে সাহায্য করতে পারি?",
      parent: "হ্যালো! আমি আপনার এক্সওয়াইজেড এআই প্যারেন্ট সাপোর্ট অ্যাসিস্ট্যান্ট। আজ কীভাবে সাহায্য করতে পারি?",
      teacher: "হ্যালো! আমি আপনার এক্সওয়াইজেড এআই টিচিং অ্যাসিস্ট্যান্ট। ক্লাস উপস্থিতিতে কীভাবে সাহায্য করব?",
      principal: "হ্যালো! আমি আপনার এক্সওয়াইজেড এআই এক্সিকিউটিভ অ্যাসিস্ট্যান্ট। আজ কীভাবে সাহায্য করতে পারি?"
    }
  },
  "ta-IN": {
    assistantTitle: "XYZ AI பள்ளி உதவியாளர்",
    subtitle: "மனிதன் போன்ற பலமொழி AI பள்ளி உதவியாளர்",
    student: "மாணவர்",
    parent: "பெற்றோர்",
    teacher: "ஆசிரியர்",
    principal: "முதல்வர்",
    classLabel: "வகுப்பு",
    attendance: "வருகைப் பதிவு",
    present: "வந்த நாட்கள்",
    absent: "வராத நாட்கள்",
    totalDays: "மொத்த நாட்கள்",
    confirm: "உறுதிப்படுத்தவும்",
    cancel: "ரத்து செய்",
    analyticsTitle: "பள்ளி வருகை சுருக்கம்",
    overallAttendance: "மொத்த வருகை",
    callbackRequest: "அழைப்பு கோரிக்கை",
    demoPersonas: "டெமோ பாத்திரங்கள்",
    selectActiveRole: "செயலில் உள்ள பாத்திரத்தைத் தேர்ந்தெடுக்கவும்",
    tryPrompting: "பரிந்துரை கேள்விகள்",
    typeMessagePlaceholder: "செய்தியைத் தட்டச்சு செய்க...",
    clearChat: "உரையாடலை அழிக்கவும்",
    schoolRecords: "பள்ளி பதிவுகள்",
    voiceOn: "குரல் இயங்கியது",
    voiceMuted: "மௌனம்",
    activeSession: "செயலில் உள்ள அமர்வு",
    serverScopeEnforced: "சர்வர் பாதுகாப்பு அமலில் உள்ளது",
    selectTargetStudent: "மாணவரைத் தேர்ந்தெடுக்கவும்",
    allStudents: "அனைத்து மாணவர்கள்",
    suggestions: {
      student: ["எனது வருகைப் பதிவு என்ன?", "நான் எத்தனை வகுப்புகளை தவறவிட்டேன்?", "எனது வருகை விவரங்களைக் காட்டு"],
      parent: ["எனது குழந்தையின் வருகைப் பதிவு எவ்வளவு?", "எனது குழந்தையின் சமீபத்திய வருகையைக் காட்டு", "பள்ளி நிர்வாகத்திடம் பேச வேண்டும்"],
      teacher: ["ராகுலை இன்று வராதவராகப் பதிவு செய்", "ஆரவை இன்று வந்தவராகப் பதிவு செய்", "எனது வகுப்பின் வருகையைக் காட்டு"],
      principal: ["ஒட்டுமொத்த வருகைப் பதிவு என்ன?", "எந்த வகுப்பில் குறைந்த வருகை உள்ளது?", "பள்ளி வருகைச் சுருக்கத்தைக் காட்டு"]
    },
    greetings: {
      student: "வணக்கம்! நான் உங்கள் XYZ AI கல்வி உதவியாளர். இன்று உங்களுக்கு எவ்வாறு உதவ முடியும்?",
      parent: "வணக்கம்! நான் உங்கள் XYZ AI பெற்றோர் உதவி உதவியாளர். இன்று எவ்வாறு உதவ முடியும்?",
      teacher: "வணக்கம்! நான் உங்கள் XYZ AI ஆசிரியர் உதவியாளர். இன்று எவ்வாறு உதவ முடியும்?",
      principal: "வணக்கம்! நான் உங்கள் XYZ AI நிர்வாக உதவியாளர். இன்று எவ்வாறு உதவ முடியும்?"
    }
  },
  "te-IN": {
    assistantTitle: "XYZ AI పాఠశాల సహాయకుడు",
    subtitle: "మానవ తరహా బహుభాషా AI పాఠశాల సహాయకుడు",
    student: "విద్యార్థి",
    parent: "తల్లిదండ్రులు",
    teacher: "ఉపాధ్యాయుడు",
    principal: "ప్రిన్సిపాల్",
    classLabel: "తరగతి",
    attendance: "హాజరు",
    present: "హాజరు",
    absent: "గైర్హాజరు",
    totalDays: "మొత్తం రోజులు",
    confirm: "ధృవీకరించండి",
    cancel: "రద్దు చేయి",
    analyticsTitle: "పాఠశాల హాజరు సారాంశం",
    overallAttendance: "మొత్తం హాజరు",
    callbackRequest: "కాల్‌బ్యాక్ అభ్యర్థన",
    demoPersonas: "డెమో పాత్రలు",
    selectActiveRole: "సక్రియ పాత్రను ఎంచుకోండి",
    tryPrompting: "సూచన వాక్యాలు",
    typeMessagePlaceholder: "సందేశాన్ని టైప్ చేయండి...",
    clearChat: "చాట్ క్లియర్ చేయండి",
    schoolRecords: "పాఠశాల రికార్డులు",
    voiceOn: "వాయిస్ ఆన్",
    voiceMuted: "మ్యూట్",
    activeSession: "సక్రియ సెషన్",
    serverScopeEnforced: "సర్వర్ రక్షణ అమలులో ఉంది",
    selectTargetStudent: "విద్యార్థిని ఎంచుకోండి",
    allStudents: "అందరి విద్యార్థులు",
    suggestions: {
      student: ["నా హాజరు ఎంత?", "నేను ఎన్ని తరగతులు మిస్ అయ్యాను?", "నా హాజరు వివరాలు చూపించు"],
      parent: ["నా బిడ్డ హాజరు ఎంత ఉంది?", "నా బిడ్డ ఇటీవలి హాజరు చూపించు", "నేను పాఠశాల యాజమాన్యంతో మాట్లాడాలి"],
      teacher: ["రాహుల్‌ను ఈరోజు ఆబ్‌సెంట్‌గా మార్క్ చేయండి", "ఆరవ్‌ను ఈరోజు ప్రెసెంట్‌గా మార్క్ చేయండి", "నా తరగతి హాజరు చూపించు"],
      principal: ["మొత్తం హాజరు శాతం ఎంత?", "ఏ తరగతిలో హాజరు తక్కువగా ఉంది?", "పాఠశాల హాజరు సారాంశం చూపించు"]
    },
    greetings: {
      student: "నమస్తే! నేను మీ XYZ AI విద్యా సహాయకుడిని. ఈరోజు మీకు ఎలా సహాయపడగలను?",
      parent: "నమస్తే! నేను మీ XYZ AI సహాయకుడిని. ఈరోజు మీకు ఎలా సహాయపడగలను?",
      teacher: "నమస్తే! నేను మీ XYZ AI బోధనా సహాయకుడిని. ఈరోజు తరగతి హాజరులో ఎలా సహాయపడగలను?",
      principal: "నమస్తే! నేను మీ XYZ AI పాఠశాల సలహాదారుడిని. ఈరోజు మీకు ఎలా సహాయపడగలను?"
    }
  },
  "mr-IN": {
    assistantTitle: "एक्सवायझेड एआय शाळा सहाय्यक",
    subtitle: "मानवासारखा बहुभाषिक एआय शाळा सहाय्यक",
    student: "विद्यार्थी",
    parent: "पालक",
    teacher: "शिक्षक",
    principal: "प्राचार्य",
    classLabel: "इयत्ता",
    attendance: "उपस्थिती",
    present: "हजर",
    absent: "गैरहजर",
    totalDays: "एकूण दिवस",
    confirm: "खात्री करा",
    cancel: "रद्द करा",
    analyticsTitle: "शाळा उपस्थिती आढावा",
    overallAttendance: "एकूण उपस्थिती",
    callbackRequest: "कॉलबॅक विनंती",
    demoPersonas: "डेमो भूमिका",
    selectActiveRole: "सक्रिय भूमिका निवडा",
    tryPrompting: "सुचवलेले प्रश्न",
    typeMessagePlaceholder: "संदेश टाका...",
    clearChat: "चॅट साफ करा",
    schoolRecords: "शाळा नोंदी",
    voiceOn: "आवाज सुरू",
    voiceMuted: "मूक",
    activeSession: "सक्रिय सत्र",
    serverScopeEnforced: "सर्व्हर सुरक्षा लागू",
    selectTargetStudent: "विद्यार्थी निवडा",
    allStudents: "सर्व विद्यार्थी",
    suggestions: {
      student: ["माझी उपस्थिती किती आहे?", "मी किती वर्ग चुकवले आहेत?", "माझी उपस्थिती माहिती दाखवा"],
      parent: ["माझ्या पाल्याची उपस्थिती किती आहे?", "माझ्या पाल्याची अलीकडील उपस्थिती दाखवा", "मला शाळा व्यवस्थापनाशी बोलायचे आहे"],
      teacher: ["राहुलला आज गैरहजर नोंदवा", "आरवला आज हजर नोंदवा", "माझ्या वर्गाची उपस्थिती दाखवा"],
      principal: ["एकूण उपस्थिती किती आहे?", "कोणत्या वर्गाची उपस्थिती सर्वात कमी आहे?", "शाळा उपस्थिती सारांश दाखवा"]
    },
    greetings: {
      student: "नमस्कार! मी तुमचा एक्सवायझेड एआय शिक्षण सहाय्यक आहे. आज मी तुम्हाला कशी मदत करू शकेन?",
      parent: "नमस्कार! मी तुमचा एक्सवायझेड एआय पालक सहाय्यक आहे. आज कशी मदत करू शकेन?",
      teacher: "नमस्कार! मी तुमचा एक्सवायझेड एआय शिक्षक सहाय्यक आहे. आज वर्गाच्या उपस्थितीत कशी मदत करू शकेन?",
      principal: "नमस्कार! मी तुमचा एक्सवायझेड एआय मुख्य सहाय्यक आहे. आज शाळेच्या आकडेवारीत कशी मदत करू शकेन?"
    }
  },
  "gu-IN": {
    assistantTitle: "XYZ AI શાળા સહાયક",
    subtitle: "માનવ જેવો બહુભાષી AI શાળા સહાયક",
    student: "વિદ્યાર્થી",
    parent: "વાલી",
    teacher: "શિક્ષક",
    principal: "આચાર્ય",
    classLabel: "ધોરણ",
    attendance: "હાજરી",
    present: "હાજર",
    absent: "ગેરહાજર",
    totalDays: "કુલ દિવસો",
    confirm: "પુષ્ટિ કરો",
    cancel: "રદ કરો",
    analyticsTitle: "શાળા હાજરી સમીક્ષા",
    overallAttendance: "કુલ હાજરી",
    callbackRequest: "કોલબેક વિનંતી",
    demoPersonas: "ડેમો ભૂમિકાઓ",
    selectActiveRole: "સક્રિય ભૂમિકા પસંદ કરો",
    tryPrompting: "સૂચવેલા વાક્યો",
    typeMessagePlaceholder: "સંદેશ ટાઇપ કરો...",
    clearChat: "ચેટ સાફ કરો",
    schoolRecords: "શાળા રેકોર્ડ્સ",
    voiceOn: "અવાજ ચાલુ",
    voiceMuted: "શાંત",
    activeSession: "સક્રિય સત્ર",
    serverScopeEnforced: "સર્વર સુરક્ષા લાગુ",
    selectTargetStudent: "વિદ્યાર્થી પસંદ કરો",
    allStudents: "તમામ વિદ્યાર્થીઓ",
    suggestions: {
      student: ["મારી હાજરી કેટલી છે?", "મેં કેટલા વર્ગો ચૂક્યા છે?", "મારી હાજરીની વિગતો બતાવો"],
      parent: ["મારા બાળકની હાજરી કેટલી છે?", "મારા બાળકની તાજેતરની હાજરી બતાવો", "મારે શાળા સંચાલન સાથે વાત કરવી છે"],
      teacher: ["રાહુલને આજે ગેરહાજર માર્ક કરો", "આરવને આજે હાજર માર્ક કરો", "મારા વર્ગની હાજરી બતાવો"],
      principal: ["કુલ હાજરી કેટલી છે?", "કયા વર્ગની હાજરી સૌથી ઓછી છે?", "શાળા હાજરીનો સારાંશ બતાવો"]
    },
    greetings: {
      student: "નમસ્તે! હું તમારો XYZ AI શિક્ષણ સહાયક છું. આજે હું તમને કેવી રીતે મદદ કરી શકું?",
      parent: "નમસ્તે! હું તમારો XYZ AI વાલી સહાયક છું. આજે હું કેવી રીતે મદદ કરી શકું?",
      teacher: "નમસ્તે! હું તમારો XYZ AI શિક્ષક સહાયક છું. આજે કેવી રીતે મદદ કરી શકું?",
      principal: "નમસ્તે! હું તમારો XYZ AI મુખ્ય સહાયક છું. આજે કેવી રીતે મદદ કરી શકું?"
    }
  },
  "pa-IN": {
    assistantTitle: "ਐਕਸ ਵਾਈ ਜੈੱਡ ਏਆਈ ਸਕੂਲ ਸਹਾਇਕ",
    subtitle: "ਮਨੁੱਖ ਵਰਗਾ ਬਹੁ-ਭਾਸ਼ਾਈ ਏਆਈ ਸਕੂਲ ਸਹਾਇਕ",
    student: "ਵਿਦਿਆਰਥੀ",
    parent: "ਮਾਪੇ",
    teacher: "ਅਧਿਆਪਕ",
    principal: "ਪ੍ਰਿੰਸੀਪਲ",
    classLabel: "ਜਮਾਤ",
    attendance: "ਹਾਜ਼ਰੀ",
    present: "ਹਾਜ਼ਰ",
    absent: "ਗੈਰ-ਹਾਜ਼ਰ",
    totalDays: "ਕੁੱਲ ਦਿਨ",
    confirm: "ਪੁਸ਼ਟੀ ਕਰੋ",
    cancel: "ਰੱਦ ਕਰੋ",
    analyticsTitle: "ਸਕੂਲ ਹਾਜ਼ਰੀ ਸਾਰੰਸ਼",
    overallAttendance: "ਕੁੱਲ ਹਾਜ਼ਰੀ",
    callbackRequest: "ਕਾਲਬੈਕ ਬੇਨਤੀ",
    demoPersonas: "ਡੇਮੋ ਭੂਮਿਕਾਵਾਂ",
    selectActiveRole: "ਸਰਗਰਮ ਭੂਮਿਕਾ ਚੁਣੋ",
    tryPrompting: "ਸੁਝਾਅ ਪ੍ਰਸ਼ਨ",
    typeMessagePlaceholder: "ਸੁਨੇਹਾ ਟਾਈਪ ਕਰੋ...",
    clearChat: "ਚੈਟ ਸਾਫ਼ ਕਰੋ",
    schoolRecords: "ਸਕੂਲ ਰਿਕਾਰਡ",
    voiceOn: "ਆਵਾਜ਼ ਚਾਲੂ",
    voiceMuted: "ਚੁੱਪ",
    activeSession: "ਸਰਗਰਮ ਸੈਸ਼ਨ",
    serverScopeEnforced: "ਸਰਵਰ ਸੁਰੱਖਿਆ ਲਾਗੂ",
    selectTargetStudent: "ਵਿਦਿਆਰਥੀ ਚੁਣੋ",
    allStudents: "ਸਾਰੇ ਵਿਦਿਆਰਥੀ",
    suggestions: {
      student: ["ਮੇਰੀ ਹਾਜ਼ਰੀ ਕਿੰਨੀ ਹੈ?", "ਮੈਂ ਕਿੰਨੀਆਂ ਜਮਾਤਾਂ ਛੱਡੀਆਂ ਹਨ?", "ਮੇਰੀ ਹਾਜ਼ਰੀ ਦੇ ਵੇਰਵੇ ਦਿਖਾਓ"],
      parent: ["ਮੇਰੇ ਬੱਚੇ ਦੀ ਹਾਜ਼ਰੀ ਕਿੰਨੀ ਹੈ?", "ਮੇਰੇ ਬੱਚੇ ਦੀ ਤਾਜ਼ਾ ਹਾਜ਼ਰੀ ਦਿਖਾਓ", "ਮੈਂ ਸਕੂਲ ਪ੍ਰਬੰਧਕਾਂ ਨਾਲ ਗੱਲ ਕਰਨੀ ਹੈ"],
      teacher: ["ਰਾਹੁਲ ਨੂੰ ਅੱਜ ਗੈਰ-ਹਾਜ਼ਰ ਮਾਰਕ ਕਰੋ", "ਆਰਵ ਨੂੰ ਅੱਜ ਹਾਜ਼ਰ ਮਾਰਕ ਕਰੋ", "ਮੇਰੀ ਜਮਾਤ ਦੀ ਹਾਜ਼ਰੀ ਦਿਖਾਓ"],
      principal: ["ਕੁੱਲ ਹਾਜ਼ਰੀ ਕਿੰਨੀ ਹੈ?", "ਕਿਸ ਜਮਾਤ ਦੀ ਹਾਜ਼ਰੀ ਸਭ ਤੋਂ ਘੱਟ ਹੈ?", "ਸਕੂਲ ਹਾਜ਼ਰੀ ਸਾਰੰਸ਼ ਦਿਖਾਓ"]
    },
    greetings: {
      student: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ ਸਕੂਲ ਸਹਾਇਕ ਹਾਂ। ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਹਾਜ਼ਰੀ ਦੇਖਣ ਵਿੱਚ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?",
      parent: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ ਮਾਪੇ ਸਹਾਇਕ ਹਾਂ। ਅੱਜ ਮੈਂ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?",
      teacher: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ ਅਧਿਆਪਕ ਸਹਾਇਕ ਹਾਂ। ਅੱਜ ਜਮਾਤ ਹਾਜ਼ਰੀ ਵਿੱਚ ਕਿਵੇਂ ਮਦਦ ਕਰਾਂ?",
      principal: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ ਮੁੱਖ ਸਹਾਇਕ ਹਾਂ। ਅੱਜ ਸਕੂਲ ਅੰਕੜਿਆਂ ਵਿੱਚ ਕਿਵੇਂ ਮਦਦ ਕਰਾਂ?"
    }
  },
  "kn-IN": {
    assistantTitle: "XYZ AI ಶಾಲಾ ಸಹಾಯಕ",
    subtitle: "ಮಾನವ ಮಾದರಿಯ ಬಹುಭಾಷಾ AI ಶಾಲಾ ಸಹಾಯಕ",
    student: "ವಿದ್ಯಾರ್ಥಿ",
    parent: "ಪೋಷಕರು",
    teacher: "ಶಿಕ್ಷಕರು",
    principal: "ಪ್ರಾಂಶುಪಾಲರು",
    classLabel: "ತರಗತಿ",
    attendance: "ಹಾಜರಾತಿ",
    present: "ಹಾಜರು",
    absent: "ಗೈರುಹಾಜರು",
    totalDays: "ಒಟ್ಟು ದಿನಗಳು",
    confirm: "ಖಚಿತಪಡಿಸಿ",
    cancel: "ರದ್ದುಮಾಡಿ",
    analyticsTitle: "ಶಾಲಾ ಹಾಜರಾತಿ ಸಾರಾಂಶ",
    overallAttendance: "ಒಟ್ಟು ಹಾಜರಾತಿ",
    callbackRequest: "ಕಾಲ್‌ಬ್ಯಾಕ್ ವಿನಂತಿ",
    demoPersonas: "ಡೆಮೊ ಪಾತ್ರಗಳು",
    selectActiveRole: "ಸಕ್ರಿಯ ಪಾತ್ರ ಆಯ್ಕೆಮಾಡಿ",
    tryPrompting: "ಸೂಚನಾ ಪ್ರಶ್ನೆಗಳು",
    typeMessagePlaceholder: "ಸಂದೇಶ ಟೈಪ್ ಮಾಡಿ...",
    clearChat: "ಚಾಟ್ ಅಳಿಸಿ",
    schoolRecords: "ಶಾಲಾ ದಾಖಲೆಗಳು",
    voiceOn: "ಧ್ವನಿ ಆನ್",
    voiceMuted: "ಮೌನ",
    activeSession: "ಸಕ್ರಿಯ ಅವಧಿ",
    serverScopeEnforced: "ಸರ್ವರ್ ಭದ್ರತೆ ಜಾರಿಯಲ್ಲಿದೆ",
    selectTargetStudent: "ವಿದ್ಯಾರ್ಥಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    allStudents: "ಎಲ್ಲಾ ವಿದ್ಯಾರ್ಥಿಗಳು",
    suggestions: {
      student: ["ನನ್ನ ಹಾಜರಾತಿ ಎಷ್ಟು?", "ನಾನು ಎಷ್ಟು ತರಗತಿಗಳನ್ನು ಮಿಸ್ ಮಾಡಿದ್ದೇನೆ?", "ನನ್ನ ಹಾಜರಾತಿ ವಿವರಗಳನ್ನು ತೋರಿಸಿ"],
      parent: ["ನನ್ನ ಮಗುವಿನ ಹಾಜರಾತಿ ಎಷ್ಟಿದೆ?", "ನನ್ನ ಮಗುವಿನ ಇತ್ತೀಚಿನ ಹಾಜರಾತಿ ತೋರಿಸಿ", "ನಾನು ಶಾಲಾ ಆಡಳಿತ ಮಂಡಳಿಯೊಂದಿಗೆ ಮಾತನಾಡಬೇಕು"],
      teacher: ["ರಾಹುಲ್ ಅವರನ್ನು ಇಂದು ಗೈರುಹಾಜರೆಂದು ಗುರುತಿಸಿ", "ಆರವ್ ಅವರನ್ನು ಇಂದು ಹಾಜರೆಂದು ಗುರುತಿಸಿ", "ನನ್ನ ತರಗತಿಯ ಹಾಜರಾತಿ ತೋರಿಸಿ"],
      principal: ["ಒಟ್ಟು ಹಾజರಾತಿ ಪ್ರಮಾಣ ಎಷ್ಟು?", "ಯಾವ ತರಗತಿಯ ಹಾಜರಾತಿ ಅತ್ಯಂತ ಕಡಿಮೆಯಾಗಿದೆ?", "ಶಾಲಾ ಹಾಜರಾತಿ ಸಾರಾಂಶ ತೋರಿಸಿ"]
    },
    greetings: {
      student: "ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ XYZ AI ಶಾಲಾ ಸಹಾಯಕ. ಇಂದು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?",
      parent: "ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ XYZ AI ಪೋಷಕ ಸಹಾಯಕ. ಇಂದು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?",
      teacher: "ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ XYZ AI ಶಿಕ್ಷಕ ಸಹಾಯಕ. ಇಂದು ತರಗತಿ ಹಾಜರಾತಿಯಲ್ಲಿ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?",
      principal: "ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ XYZ AI ಮುಖ್ಯ ಸಹಾಯಕ. ಇಂದು ಶಾಲಾ ಅಂಕಿಅಂಶಗಳಲ್ಲಿ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?"
    }
  },
  "ml-IN": {
    assistantTitle: "XYZ AI സ്കൂൾ അസിസ്റ്റന്റ്",
    subtitle: "മനുഷ്യതുല്യമായ ബഹുഭാഷാ AI സ്കൂൾ അസിസ്റ്റന്റ്",
    student: "വിദ്യാർത്ഥി",
    parent: "രക്ഷിതാവ്",
    teacher: "അധ്യാപകൻ",
    principal: "പ്രിൻസിപ്പൽ",
    classLabel: "ക്ലാസ്",
    attendance: "ഹാജർ",
    present: "ഹാജർ",
    absent: "ആബ്സന്റ്",
    totalDays: "ആകെ ദിനങ്ങൾ",
    confirm: "ഉറപ്പാക്കുക",
    cancel: "റദ്ദാക്കുക",
    analyticsTitle: "സ്കൂൾ ഹാജർ അവലോകനം",
    overallAttendance: "ആകെ ഹാജർ",
    callbackRequest: "കോൾബാക്ക് അപേക്ഷ",
    demoPersonas: "ഡെമോ റോളുകൾ",
    selectActiveRole: "റോൾ തിരഞ്ഞെടുക്കുക",
    tryPrompting: "നിർദ്ദേശിച്ച ചോദ്യങ്ങൾ",
    typeMessagePlaceholder: "സന്ദേശം ടൈപ്പ് ചെയ്യുക...",
    clearChat: "ചാറ്റ് നീക്കം ചെയ്യുക",
    schoolRecords: "സ്കൂൾ റെക്കോർഡുകൾ",
    voiceOn: "ശബ്ദം ഓൺ",
    voiceMuted: "മൗനം",
    activeSession: "ആക്റ്റീവ് സെഷൻ",
    serverScopeEnforced: "സെർവർ സുരക്ഷ നടപ്പിലാക്കി",
    selectTargetStudent: "വിദ്യാർത്ഥിയെ തിരഞ്ഞെടുക്കുക",
    allStudents: "എല്ലാ വിദ്യാർത്ഥികളും",
    suggestions: {
      student: ["എന്റെ ഹാജർ എത്രയാണ്?", "ഞാൻ എത്ര ക്ലാസുകൾ നഷ്ടപ്പെടുത്തി?", "എന്റെ ഹാജർ വിവരങ്ങൾ കാണിക്കുക"],
      parent: ["എന്റെ കുട്ടിയുടെ ഹാജർ എത്രയാണ്?", "എന്റെ കുട്ടിയുടെ സമീപകാല ഹാജർ കാണിക്കുക", "എനിക്ക് സ്കൂൾ മാനേജ്‌മെന്റുമായി സംസാരിക്കണം"],
      teacher: ["രാഹുലിനെ ഇന്ന് ആബ്സന്റായി മാർക്ക് ചെയ്യുക", "ആരവിനെ ഇന്ന് പ്രസന്റായി മാർക്ക് ചെയ്യുക", "എന്റെ ക്ലാസിന്റെ ഹാജർ കാണിക്കുക"],
      principal: ["മൊത്തത്തിലുള്ള ഹാജർ എത്രയാണ്?", "ഏത് ക്ലാസിലാണ് ഏറ്റവും കുറഞ്ഞ ഹാജർ?", "സ്കൂൾ ഹാജർ അവലോകനം കാണിക്കുക"]
    },
    greetings: {
      student: "നമസ്കാരം! ഞാൻ നിങ്ങളുടെ XYZ AI സ്കൂൾ അസിസ്റ്റന്റാണ്. ഇന്ന് എങ്ങനെ സഹായിക്കണം?",
      parent: "നമസ്കാരം! ഞാൻ നിങ്ങളുടെ XYZ AI രക്ഷിതാവ് അസിസ്റ്റന്റാണ്. ഇന്ന് എങ്ങനെ സഹായിക്കണം?",
      teacher: "നമസ്കാരം! ഞാൻ നിങ്ങളുടെ XYZ AI അധ്യാപക അസിസ്റ്റന്റാണ്. എങ്ങനെ സഹായിക്കണം?",
      principal: "നമസ്കാരം! ഞാൻ നിങ്ങളുടെ XYZ AI പ്രിൻസിപ്പൽ അസിസ്റ്റന്റാണ്. എങ്ങനെ സഹായിക്കണം?"
    }
  },
  "ur-IN": {
    assistantTitle: "ایکس وائی زیڈ اے آئی اسکول اسسٹنٹ",
    subtitle: "انسان نما کثیر لسانی اے آئی اسکول اسسٹنٹ",
    student: "طالب علم",
    parent: "والدین",
    teacher: "استاد",
    principal: "پرنسپل",
    classLabel: "جماعت",
    attendance: "حاضری",
    present: "حاضر",
    absent: "غیر حاضر",
    totalDays: "کل ایام",
    confirm: "تصدیق کریں",
    cancel: "منسوخ کریں",
    analyticsTitle: "اسکول حاضری کا خلاصہ",
    overallAttendance: "مجموعی حاضری",
    callbackRequest: "کال بیک کی درخواست",
    demoPersonas: "ڈیمو کردار",
    selectActiveRole: "فعال کردار منتخب کریں",
    tryPrompting: "تجویز کردہ جملے",
    typeMessagePlaceholder: "پیغام ٹائپ کریں...",
    clearChat: "چیٹ صاف کریں",
    schoolRecords: "اسکول کے ریکارڈ",
    voiceOn: "آواز آن",
    voiceMuted: "خاموش",
    activeSession: "فعال سیشن",
    serverScopeEnforced: "سرور سیکیورٹی نافذ ہے",
    selectTargetStudent: "طالب علم منتخب کریں",
    allStudents: "تمام طلباء",
    suggestions: {
      student: ["میری حاضری کتنی ہے؟", "میں نے کتنے کلاسز چھوڑے ہیں؟", "میری حاضری کی تفصیلات دکھائیں"],
      parent: ["میرے بچے کی حاضری کتنی ہے؟", "میرے بچے کی حالیہ حاضری دکھائیں", "مجھے اسکول انتظامیہ سے بات کرنی ہے"],
      teacher: ["راہول کو آج غیر حاضر نشان زد کریں", "آرو کو آج حاضر نشان زد کریں", "میری جماعت کی حاضری دکھائیں"],
      principal: ["مجموعی حاضری کتنی ہے؟", "کس جماعت کی حاضری سب سے کم ہے؟", "اسکول حاضری کا خلاصہ دکھائیں"]
    },
    greetings: {
      student: "سلام! میں آپ کا ایکس وائی زیڈ اے آئی اسسٹنٹ ہوں۔ آج میں آپ کی حاضری کی جانچ میں کیسے مدد کر سکتا ہوں؟",
      parent: "سلام! میں آپ کا ایکس وائی زیڈ اے آئی پیرنٹ اسسٹنٹ ہوں۔ آج میں کیسے مدد کر سکتا ہوں؟",
      teacher: "سلام! میں آپ کا ایکس وائی زیڈ اے آئی ٹیچنگ اسسٹنٹ ہوں۔ آج جماعت کی حاضری میں کیسے مدد کروں؟",
      principal: "سلام! میں آپ کا ایکس وائی زیڈ اے آئی چیف اسسٹنٹ ہوں۔ آج اسکول اعداد و شمار میں کیسے مدد کروں؟"
    }
  }
};

export function getLocalization(langCode: string): LocaleDictionary {
  return LOCALIZATION[langCode] || LOCALIZATION["en-IN"];
}
