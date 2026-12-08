// English / Hindi strings. Keep both dictionaries in sync (see README "Translations").

const EN = {
  // brand / nav
  splashTagline: 'Ghar Ka Swad · Hostel Tak',
  authTagline: 'Ghar Ka Khana · Hostel Tak',
  login: 'Log In', logout: 'Log Out',
  navHome: 'Home', navExplore: 'Explore', navMySubs: 'My Subs', navDashboard: 'Dashboard', navProfile: 'Profile',
  kitchenDetails: 'Kitchen',

  // auth
  createAccount: 'Create Account', signIn: 'Sign In', email: 'Email', password: 'Password', mobile: 'Mobile number',
  optional: '(optional)', required: '(required)', registerAs: 'I am registering as',
  roleStudent: 'Student', roleProvider: 'Tiffin Center',
  noAccount: 'New here?', haveAccount: 'Already have an account?',
  showPassword: 'Show password', hidePassword: 'Hide password',
  errEmail: 'Enter a valid email address.', errPasswordRequired: 'Enter your password.',
  errPasswordShort: 'Password must be at least 6 characters.', errPhone: 'Enter a valid 10-digit mobile number.',
  welcomeBack: 'Welcome back!', accountCreated: 'Account created!', loggedOut: 'You have been logged out.',
  sessionExpired: 'Your session expired. Please log in again.',
  networkError: 'Cannot reach the server. Check your connection and try again.',
  genericError: 'Something went wrong. Please try again.',

  // home
  heroBadge: 'Indore & Kota', heroTitle1: 'Ghar Ka', heroTitle2: 'Tiffin', heroTitle3: 'Hostel Tak.',
  heroSubtitle: 'Find home-style kitchens near your hostel. Build your own weekly plan and pay only for the meals you eat.',
  todaySpecial: "Today's special: {meal} at {kitchen}",
  city: 'City', allCities: 'All Cities', hostelArea: 'Hostel Area', findKitchens: 'Find Kitchens',
  forStudents: 'For Students', forStudentsDesc: "Find kitchens near your hostel, customise your meals, skip what you don't need.",
  searchKitchens: 'Search Kitchens', forProviders: 'For Tiffin Centers',
  forProvidersDesc: "List your kitchen, manage menus and subscribers, and see today's deliveries in one place.",
  registerKitchen: 'Register Kitchen', simpleProcess: 'Simple Process', threeSteps: '3 Easy Steps',
  step1Title: 'Choose Kitchen', step1Desc: 'Browse kitchens near your hostel.',
  step2Title: 'Build Your Plan', step2Desc: 'Pick exactly which meals you want each day.',
  step3Title: 'Chat & Eat', step3Desc: 'Coordinate with your kitchen on WhatsApp.',
  ctaTitle: 'Ready for Ghar Ka Khana?', getStarted: 'Get Started Free', findMyKitchen: 'Find My Kitchen',

  // explore
  searchPlaceholder: 'Search kitchens, area...', filters: 'Filters', resetAll: 'Reset All', sortBy: 'Sort by',
  sortRating: 'Top rated', sortPriceAsc: 'Price: low to high', sortPriceDesc: 'Price: high to low',
  budget: 'Budget (₹/month)', foodType: 'Food Type', allTypes: 'All Types', vegOnly: 'Veg Only', nonVeg: 'Non-Veg',
  prefBoth: 'Veg & Non-Veg', mealSlotsShort: 'Meal Slots',
  slotBreakfast: 'Breakfast', slotLunch: 'Lunch', slotDinner: 'Dinner',
  foundOne: 'Found {n} kitchen', foundMany: 'Found {n} kitchens',
  noKitchens: 'No kitchens match your filters.', retry: 'Retry', perMonth: 'month', customizePlan: 'Customize Plan',

  // detail
  chatWhatsapp: 'Chat on WhatsApp', kitchenStoryShort: 'About this kitchen', customizerTitle: 'Weekly Meal Plan',
  customizerHelp: 'Tap meals to remove or add them. Your price updates live.', summary: 'Subscription Summary',
  basePrice: 'Full plan', mealsPerWeek: 'Meals per week', youSave: 'You save', youPay: 'You Pay',
  confirmSubscribe: 'Confirm & Subscribe', loginToSubscribe: 'Log in to subscribe',
  studentsOnly: 'Only students can subscribe', kitchenNotFound: 'Kitchen not found.', menuNotSet: 'Menu coming soon',
  selectOneMeal: 'Select at least one meal.', verifySubscription: 'Confirm subscription',
  placeSubscription: 'Place Subscription', monthlyCost: 'Monthly cost', mealsPerWeekN: '{n} meals / week',
  startDate: 'Start date', deliveryAddress: 'Delivery address', addressPlaceholder: 'Hostel, block, room number…',
  payNote: 'You pay the kitchen directly for now. Online payments are coming soon.',
  errAddress: 'Enter a complete delivery address.', subscribed: 'Subscription started!',
  waGreeting: 'Hi! I found {kitchen} on TiffinFood and would like to know more.',

  // subscriptions
  studentDashboard: 'Student', mySubscriptions: 'My Subscriptions',
  fAll: 'All', fActive: 'Active', fPaused: 'Paused', fCancelled: 'Cancelled',
  status_active: 'Active', status_paused: 'Paused', status_cancelled: 'Cancelled',
  noSubs: "You don't have any subscriptions yet.", noSubsFilter: 'No subscriptions in this view.',
  browseKitchens: 'Browse kitchens', startsOn: 'Starts', address: 'Address', pause: 'Pause', resume: 'Resume',
  cancel: 'Cancel', updateAddress: 'Update delivery address', save: 'Save', addressUpdated: 'Address updated.',
  cancelTitle: 'Cancel subscription?', cancelBody: 'Your plan will stop and cannot be reactivated. You can subscribe again later.',
  yesCancel: 'Yes, cancel', keepPlan: 'Keep plan', subCancelled: 'Subscription cancelled.',
  subPaused: 'Subscription paused.', subResumed: 'Subscription resumed.',

  // kitchen setup
  kitchenSetup: 'Kitchen Setup', listYourKitchen: 'List Your Kitchen', editKitchen: 'Edit Your Kitchen',
  onboardIntro: 'Signed in as {email}. Fill in your kitchen details to go live.',
  kitchenPhoto: 'Kitchen photo', choosePhoto: 'Choose photo', kitchenName: 'Kitchen Name', locality: 'Locality / Area',
  monthlyPrice: 'Full plan price (₹/month)', priceHelp: 'Price for every meal slot, all 7 days. Students who skip meals pay proportionally less.',
  whatsappNumber: 'WhatsApp / Mobile', foodCategory: 'Food Category', optVeg: 'Pure Vegetarian', optNonVeg: 'Non-Veg', optBoth: 'Both Veg & Non-Veg',
  mealSlots: 'Available Meal Slots', kitchenStory: 'Kitchen Story & Hygiene',
  publishKitchen: 'Publish Kitchen', saveChanges: 'Save Changes', kitchenPublished: 'Your kitchen is live!', saved: 'Saved.',
  errRequired: 'This field is required.', errPrice: 'Enter a price between ₹500 and ₹20,000.',
  errMeals: 'Choose at least one meal slot.', errImageSize: 'Image must be under 3 MB.',

  // dashboard
  tabOverview: 'Overview', tabToday: 'Today', tabMenu: 'Menu', tabStudents: 'Students',
  open: 'Open', closed: 'Closed', nowOpen: 'Accepting new students.', nowClosed: 'Hidden from search.',
  addPhoneNotice: 'Add your WhatsApp number so students can contact you.', addNow: 'Add now',
  subscribers: 'Subscribers', revenue: 'Monthly revenue', deliveriesToday: 'Deliveries today', revenue6: 'Revenue — last 6 months',
  noRevenue: 'No revenue yet. It appears once students subscribe.',
  mealsToDeliver: '{n} meals to deliver', noDeliveries: 'Nothing to deliver today.',
  addMeal: 'Add / Edit Meal', day: 'Day', slot: 'Slot', mealName: 'Meal Name', sides: 'Sides / Description', meal: 'Meal',
  saveMeal: 'Save Meal', copyDay: 'Copy day to…', copyDayTitle: 'Copy {day} menu to', copy: 'Copy', pickDays: 'Pick at least one day.',
  weeklyMenu: 'Weekly Menu', noMenu: 'No meals added yet. Use the form above.', errMealName: 'Enter a meal name.',
  menuSaved: 'Menu saved.', menuDeleted: 'Meal removed.', deleteMealTitle: 'Remove this meal?',
  deleteMealBody: 'Remove {slot} on {day} from your menu?', delete: 'Delete',
  subscribersList: 'Subscribers', searchStudents: 'Search by email or address', exportCsv: 'Export CSV',
  noStudents: 'No subscribers yet.', noMatches: 'No matches.',

  // profile / misc
  changePassword: 'Change password', currentPassword: 'Current password', newPassword: 'New password',
  updatePassword: 'Update password', passwordUpdated: 'Password updated.', savePhone: 'Save number', close: 'Close',

  // weekdays
  d_Monday: 'Monday', d_Tuesday: 'Tuesday', d_Wednesday: 'Wednesday', d_Thursday: 'Thursday',
  d_Friday: 'Friday', d_Saturday: 'Saturday', d_Sunday: 'Sunday',
  ds_Monday: 'Mon', ds_Tuesday: 'Tue', ds_Wednesday: 'Wed', ds_Thursday: 'Thu', ds_Friday: 'Fri', ds_Saturday: 'Sat', ds_Sunday: 'Sun',
};

const HI = {
  splashTagline: 'घर का स्वाद · हॉस्टल तक',
  authTagline: 'घर का खाना · हॉस्टल तक',
  login: 'लॉग इन', logout: 'लॉग आउट',
  navHome: 'होम', navExplore: 'खोजें', navMySubs: 'मेरी योजनाएं', navDashboard: 'डैशबोर्ड', navProfile: 'प्रोफ़ाइल',
  kitchenDetails: 'रसोई',

  createAccount: 'खाता बनाएं', signIn: 'साइन इन', email: 'ईमेल', password: 'पासवर्ड', mobile: 'मोबाइल नंबर',
  optional: '(वैकल्पिक)', required: '(ज़रूरी)', registerAs: 'मैं रजिस्टर कर रहा/रही हूँ',
  roleStudent: 'छात्र', roleProvider: 'टिफ़िन सेंटर',
  noAccount: 'नए हैं?', haveAccount: 'पहले से खाता है?',
  showPassword: 'पासवर्ड दिखाएं', hidePassword: 'पासवर्ड छिपाएं',
  errEmail: 'सही ईमेल पता दर्ज करें।', errPasswordRequired: 'अपना पासवर्ड दर्ज करें।',
  errPasswordShort: 'पासवर्ड कम से कम 6 अक्षर का होना चाहिए।', errPhone: 'सही 10 अंकों का मोबाइल नंबर दर्ज करें।',
  welcomeBack: 'वापस स्वागत है!', accountCreated: 'खाता बन गया!', loggedOut: 'आप लॉग आउट हो गए हैं।',
  sessionExpired: 'आपका सेशन समाप्त हो गया। कृपया दोबारा लॉग इन करें।',
  networkError: 'सर्वर से संपर्क नहीं हो पा रहा। इंटरनेट जाँचें और दोबारा कोशिश करें।',
  genericError: 'कुछ गड़बड़ हो गई। कृपया दोबारा कोशिश करें।',

  heroBadge: 'इंदौर और कोटा', heroTitle1: 'घर का', heroTitle2: 'टिफ़िन', heroTitle3: 'हॉस्टल तक।',
  heroSubtitle: 'अपने हॉस्टल के पास घरेलू रसोई खोजें। अपनी साप्ताहिक योजना बनाएं और सिर्फ़ उतने ही भोजन का भुगतान करें जितना खाएं।',
  todaySpecial: 'आज की स्पेशल: {kitchen} में {meal}',
  city: 'शहर', allCities: 'सभी शहर', hostelArea: 'हॉस्टल क्षेत्र', findKitchens: 'रसोई खोजें',
  forStudents: 'छात्रों के लिए', forStudentsDesc: 'हॉस्टल के पास रसोई खोजें, अपना भोजन चुनें, जो नहीं चाहिए उसे छोड़ दें।',
  searchKitchens: 'रसोई खोजें', forProviders: 'टिफ़िन सेंटर के लिए',
  forProvidersDesc: 'अपनी रसोई जोड़ें, मेनू और सदस्य संभालें, और आज की डिलीवरी एक जगह देखें।',
  registerKitchen: 'रसोई रजिस्टर करें', simpleProcess: 'आसान प्रक्रिया', threeSteps: '3 आसान कदम',
  step1Title: 'रसोई चुनें', step1Desc: 'अपने हॉस्टल के पास की रसोई देखें।',
  step2Title: 'अपनी योजना बनाएं', step2Desc: 'हर दिन के लिए ठीक वही भोजन चुनें जो चाहिए।',
  step3Title: 'चैट करें और खाएं', step3Desc: 'व्हाट्सएप पर अपनी रसोई से बात करें।',
  ctaTitle: 'घर के खाने के लिए तैयार?', getStarted: 'मुफ़्त शुरू करें', findMyKitchen: 'मेरी रसोई खोजें',

  searchPlaceholder: 'रसोई, क्षेत्र खोजें...', filters: 'फ़िल्टर', resetAll: 'सब रीसेट करें', sortBy: 'क्रमबद्ध करें',
  sortRating: 'सबसे अच्छी रेटिंग', sortPriceAsc: 'कीमत: कम से ज़्यादा', sortPriceDesc: 'कीमत: ज़्यादा से कम',
  budget: 'बजट (₹/माह)', foodType: 'भोजन का प्रकार', allTypes: 'सभी', vegOnly: 'केवल शाकाहारी', nonVeg: 'मांसाहारी',
  prefBoth: 'शाकाहारी और मांसाहारी', mealSlotsShort: 'भोजन का समय',
  slotBreakfast: 'नाश्ता', slotLunch: 'दोपहर का खाना', slotDinner: 'रात का खाना',
  foundOne: '{n} रसोई मिली', foundMany: '{n} रसोई मिलीं',
  noKitchens: 'आपके फ़िल्टर से कोई रसोई नहीं मिली।', retry: 'दोबारा कोशिश करें', perMonth: 'माह', customizePlan: 'योजना बनाएं',

  chatWhatsapp: 'व्हाट्सएप पर चैट करें', kitchenStoryShort: 'इस रसोई के बारे में', customizerTitle: 'साप्ताहिक भोजन योजना',
  customizerHelp: 'भोजन जोड़ने या हटाने के लिए टैप करें। कीमत तुरंत बदलती है।', summary: 'सदस्यता सारांश',
  basePrice: 'पूरी योजना', mealsPerWeek: 'प्रति सप्ताह भोजन', youSave: 'आपकी बचत', youPay: 'आप देंगे',
  confirmSubscribe: 'पुष्टि करें और सब्सक्राइब करें', loginToSubscribe: 'सब्सक्राइब करने के लिए लॉग इन करें',
  studentsOnly: 'केवल छात्र सब्सक्राइब कर सकते हैं', kitchenNotFound: 'रसोई नहीं मिली।', menuNotSet: 'मेनू जल्द आएगा',
  selectOneMeal: 'कम से कम एक भोजन चुनें।', verifySubscription: 'सदस्यता की पुष्टि करें',
  placeSubscription: 'सदस्यता शुरू करें', monthlyCost: 'मासिक लागत', mealsPerWeekN: '{n} भोजन / सप्ताह',
  startDate: 'शुरू होने की तारीख', deliveryAddress: 'डिलीवरी का पता', addressPlaceholder: 'हॉस्टल, ब्लॉक, कमरा नंबर…',
  payNote: 'अभी आप रसोई को सीधे भुगतान करते हैं। ऑनलाइन भुगतान जल्द आ रहा है।',
  errAddress: 'पूरा डिलीवरी पता दर्ज करें।', subscribed: 'सदस्यता शुरू हो गई!',
  waGreeting: 'नमस्ते! मुझे TiffinFood पर {kitchen} मिली, मुझे और जानकारी चाहिए।',

  studentDashboard: 'छात्र', mySubscriptions: 'मेरी सदस्यताएं',
  fAll: 'सभी', fActive: 'सक्रिय', fPaused: 'रुकी हुई', fCancelled: 'रद्द',
  status_active: 'सक्रिय', status_paused: 'रुकी हुई', status_cancelled: 'रद्द',
  noSubs: 'अभी आपकी कोई सदस्यता नहीं है।', noSubsFilter: 'इस सूची में कोई सदस्यता नहीं है।',
  browseKitchens: 'रसोई देखें', startsOn: 'शुरू', address: 'पता', pause: 'रोकें', resume: 'फिर शुरू करें',
  cancel: 'रद्द करें', updateAddress: 'डिलीवरी का पता बदलें', save: 'सहेजें', addressUpdated: 'पता बदल दिया गया।',
  cancelTitle: 'सदस्यता रद्द करें?', cancelBody: 'आपकी योजना बंद हो जाएगी और दोबारा चालू नहीं हो सकेगी। आप बाद में फिर से सब्सक्राइब कर सकते हैं।',
  yesCancel: 'हाँ, रद्द करें', keepPlan: 'योजना रखें', subCancelled: 'सदस्यता रद्द हो गई।',
  subPaused: 'सदस्यता रोक दी गई।', subResumed: 'सदस्यता फिर शुरू हो गई।',

  kitchenSetup: 'रसोई सेटअप', listYourKitchen: 'अपनी रसोई जोड़ें', editKitchen: 'अपनी रसोई बदलें',
  onboardIntro: '{email} के रूप में साइन इन हैं। लाइव होने के लिए रसोई का विवरण भरें।',
  kitchenPhoto: 'रसोई की फ़ोटो', choosePhoto: 'फ़ोटो चुनें', kitchenName: 'रसोई का नाम', locality: 'क्षेत्र / इलाका',
  monthlyPrice: 'पूरी योजना की कीमत (₹/माह)', priceHelp: 'सभी भोजन और पूरे 7 दिनों की कीमत। जो छात्र भोजन छोड़ते हैं वे अनुपात में कम देते हैं।',
  whatsappNumber: 'व्हाट्सएप / मोबाइल', foodCategory: 'भोजन का प्रकार', optVeg: 'शुद्ध शाकाहारी', optNonVeg: 'मांसाहारी', optBoth: 'शाकाहारी और मांसाहारी दोनों',
  mealSlots: 'उपलब्ध भोजन', kitchenStory: 'रसोई की कहानी और स्वच्छता',
  publishKitchen: 'रसोई प्रकाशित करें', saveChanges: 'बदलाव सहेजें', kitchenPublished: 'आपकी रसोई लाइव हो गई!', saved: 'सहेजा गया।',
  errRequired: 'यह जानकारी ज़रूरी है।', errPrice: '₹500 से ₹20,000 के बीच कीमत दर्ज करें।',
  errMeals: 'कम से कम एक भोजन समय चुनें।', errImageSize: 'फ़ोटो 3 MB से कम होनी चाहिए।',

  tabOverview: 'सारांश', tabToday: 'आज', tabMenu: 'मेनू', tabStudents: 'छात्र',
  open: 'खुला', closed: 'बंद', nowOpen: 'नए छात्र जुड़ सकते हैं।', nowClosed: 'खोज से छिपा दिया गया।',
  addPhoneNotice: 'अपना व्हाट्सएप नंबर जोड़ें ताकि छात्र आपसे संपर्क कर सकें।', addNow: 'अभी जोड़ें',
  subscribers: 'सदस्य', revenue: 'मासिक आय', deliveriesToday: 'आज की डिलीवरी', revenue6: 'आय — पिछले 6 महीने',
  noRevenue: 'अभी कोई आय नहीं। छात्रों के सब्सक्राइब करने पर यह दिखेगी।',
  mealsToDeliver: '{n} भोजन पहुँचाने हैं', noDeliveries: 'आज कोई डिलीवरी नहीं है।',
  addMeal: 'भोजन जोड़ें / बदलें', day: 'दिन', slot: 'समय', mealName: 'भोजन का नाम', sides: 'साथ में / विवरण', meal: 'भोजन',
  saveMeal: 'भोजन सहेजें', copyDay: 'इस दिन को कॉपी करें…', copyDayTitle: '{day} का मेनू कॉपी करें', copy: 'कॉपी करें', pickDays: 'कम से कम एक दिन चुनें।',
  weeklyMenu: 'साप्ताहिक मेनू', noMenu: 'अभी कोई भोजन नहीं जुड़ा। ऊपर का फ़ॉर्म इस्तेमाल करें।', errMealName: 'भोजन का नाम दर्ज करें।',
  menuSaved: 'मेनू सहेजा गया।', menuDeleted: 'भोजन हटा दिया गया।', deleteMealTitle: 'यह भोजन हटाएं?',
  deleteMealBody: '{day} का {slot} मेनू से हटाएं?', delete: 'हटाएं',
  subscribersList: 'सदस्य', searchStudents: 'ईमेल या पते से खोजें', exportCsv: 'CSV डाउनलोड करें',
  noStudents: 'अभी कोई सदस्य नहीं है।', noMatches: 'कोई मिलान नहीं मिला।',

  changePassword: 'पासवर्ड बदलें', currentPassword: 'मौजूदा पासवर्ड', newPassword: 'नया पासवर्ड',
  updatePassword: 'पासवर्ड अपडेट करें', passwordUpdated: 'पासवर्ड बदल दिया गया।', savePhone: 'नंबर सहेजें', close: 'बंद करें',

  d_Monday: 'सोमवार', d_Tuesday: 'मंगलवार', d_Wednesday: 'बुधवार', d_Thursday: 'गुरुवार',
  d_Friday: 'शुक्रवार', d_Saturday: 'शनिवार', d_Sunday: 'रविवार',
  ds_Monday: 'सोम', ds_Tuesday: 'मंगल', ds_Wednesday: 'बुध', ds_Thursday: 'गुरु', ds_Friday: 'शुक्र', ds_Saturday: 'शनि', ds_Sunday: 'रवि',
};

const DICTS = { en: EN, hi: HI };
const STORE_KEY = 'tiffinfood_lang';

function readLang() {
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (saved === 'en' || saved === 'hi') return saved;
  } catch { /* storage unavailable */ }
  return 'en';
}

let lang = readLang();

export const getLang = () => lang;

/** Translate a key, filling {placeholders}. Falls back to English, then the key. */
export function t(key, vars = {}) {
  const text = DICTS[lang][key] ?? EN[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name) => (vars[name] ?? `{${name}}`));
}

/** Apply translations to all [data-i18n] / [data-i18n-placeholder] elements. */
export function applyI18n(root = document) {
  document.documentElement.lang = lang;
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  const btn = document.getElementById('langToggleBtn');
  if (btn) btn.textContent = lang === 'en' ? 'हिं' : 'EN';
}

export function toggleLang() {
  lang = lang === 'en' ? 'hi' : 'en';
  try { localStorage.setItem(STORE_KEY, lang); } catch { /* ignore */ }
  applyI18n();
}
