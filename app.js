// =========================================================
// TiffinFood Client-Side Router & API Bridge
// =========================================================

// --- TRANS-LATEST SYSTEM DEFINITIONS ---
const TRANSLATIONS = {
    en: {
        appName: "TiffinFood",
        splashTagline: "Hostel Food Delivery Network",
        login: "Log In",
        navHome: "Home",
        navSearch: "Search",
        navMySubs: "My Subs",
        navDashboard: "Dashboard",
        navLogin: "Log In",
        navLogout: "Log Out",
        specialsLoading: "Loading daily menu specials...",
        heroSubtitle: "Connecting Indore & Kota coaching students with verified local tiffin centers. Custom plan menus, skip Sunday meals, and save money.",
        searchCityLabel: "Coaching City",
        allCities: "All Cities",
        hostelAreaLabel: "Your Hostel Area",
        searchQueryPlaceholder: "e.g. Vijay Nagar, Rajiv Gandhi Nagar...",
        findFoodBtn: "Find Food & Search",
        forStudents: "For Students",
        forStudentsDesc: "Find home-style kitchens around your hostel block, customize your calendar, and coordinate deliveries.",
        searchKitchens: "Search Kitchens",
        forProviders: "For Tiffin Centers",
        forProvidersDesc: "Join our aggregator network, digitize customer subscriptions, and manage daily menus easily.",
        registerKitchen: "Register Kitchen",
        statKitchensTitle: "Verified Kitchens",
        statKitchensDesc: "FSSAI certified and hygiene audited partners",
        statSavingsTitle: "Average Savings",
        statSavingsDesc: "Deducted automatically for skipped meals",
        threeEasySteps: "Three Easy Steps",
        step1Title: "Choose Center",
        step1Desc: "Select from listed kitchens delivering near your hostel.",
        step2Title: "Custom Menu",
        step2Desc: "Toggle slots you want. Skip Sundays to save money.",
        step3Title: "Chat & Eat",
        step3Desc: "Get fresh deliveries and coordinate over WhatsApp.",
        
        // Explore Page
        searchMessPlaceholder: "Search by kitchen name, area, or description...",
        filtersTitle: "Search Filters",
        prefVeg: "Veg Only",
        prefNonVeg: "Non-Veg Only",
        prefBoth: "Both Preferences",
        slotBreakfast: "Breakfast",
        slotLunch: "Lunch",
        slotDinner: "Dinner",
        priceRangeLabel: "Max Monthly Budget",
        resetFilters: "Reset",
        noKitchensFound: "No kitchens found matching your search. Try resetting filters!",
        ratingText: "Rating",
        orderBtn: "Customize Plan",
        
        // Subscription View
        mySubscriptions: "My Subscriptions",
        noSubscriptions: "You do not have any active subscriptions. Visit the Search tab to subscribe!",
        kitchenContact: "Chat with Kitchen",
        updateAddressBtn: "Update Delivery Address",
        cancelSubBtn: "Cancel Subscription",
        subPriceLabel: "Monthly Cost:",
        subStatusLabel: "Status:",
        subActive: "Active",
        subCancelled: "Cancelled",
        
        // Onboarding / Listing View
        providerPortal: "List Your Kitchen",
        onboardDesc: "Fill details to create your kitchen profile on TiffinFood.",
        kitchenNamePlaceholder: "e.g. Mom's Magic Kitchen",
        localityPlaceholder: "e.g. Bhawarkua, Indore",
        pricePlaceholder: "e.g. 3000",
        descPlaceholder: "Describe your food variety, cleanliness, delivery terms...",
        preferenceLabel: "Preference Served",
        prefVegOption: "Veg Only",
        prefBothOption: "Both Veg & Non-Veg",
        mealsLabel: "Available Meals",
        mealsBf: "Breakfast",
        mealsLunch: "Lunch",
        mealsDinner: "Dinner",
        onboardSubmit: "Save Kitchen Profile",
        
        // Provider Dashboard View
        kitchenPortal: "Kitchen Portal",
        subscribersStat: "Subscribers",
        revenueStat: "Revenue",
        dailyMealsStat: "Daily Deliveries",
        menuTitle: "Weekly Menu",
        editMenuBtn: "Add Menu Item",
        actionsLabel: "Actions",
        deleteBtn: "Delete",
        dayLabel: "Day",
        slotLabel: "Slot",
        mealTitleLabel: "Meal Title",
        mealDescLabel: "Description",
        caloriesLabel: "Calories",
        activeStudentsTitle: "Active Students List",
        studentEmailLabel: "Student Email",
        deliveryAddressLabel: "Delivery Address",
        mealsSubscribedLabel: "Meals Subscribed",
        costLabel: "Cost",
        
        // Auth View
        authTitle: "Welcome to TiffinFood",
        authSubtitle: "Choose your role and enter credentials to continue.",
        roleStudent: "I am a Student",
        roleProvider: "I am a Provider",
        emailPlaceholder: "Email address",
        passwordPlaceholder: "Password",
        loginSubmitBtn: "Log In",
        registerSubmitBtn: "Create Free Account"
    },
    hi: {
        appName: "टिफिनफूड (TiffinFood)",
        splashTagline: "छात्रावास भोजन वितरण नेटवर्क",
        login: "लॉग इन",
        navHome: "होम",
        navSearch: "खोजें",
        navMySubs: "मेरी योजनाएं",
        navDashboard: "डैशबोर्ड",
        navLogin: "लॉग इन",
        navLogout: "लॉग आउट",
        specialsLoading: "दैनिक मेनू लोड हो रहा है...",
        heroSubtitle: "इंदौर और कोटा के कोचिंग छात्रों को प्रमाणित स्थानीय टिफिन सेंटरों से जोड़ना। मनपसंद साप्ताहिक मेनू बनाएं, रविवार का भोजन छोड़ें और पैसे बचाएं।",
        searchCityLabel: "कोचिंग शहर",
        allCities: "सभी शहर",
        hostelAreaLabel: "आपका हॉस्टल क्षेत्र",
        searchQueryPlaceholder: "जैसे: विजय नगर, राजीव गांधी नगर...",
        findFoodBtn: "भोजन खोजें",
        forStudents: "छात्रों के लिए",
        forStudentsDesc: "अपने हॉस्टल ब्लॉक के पास घरेलू रसोई खोजें, कस्टमाइज़ करें और डिलीवरी शेड्यूल करें।",
        searchKitchens: "रसोई खोजें",
        forProviders: "टिफिन सेंटर्स के लिए",
        forProvidersDesc: "हमारे नेटवर्क से जुड़ें, ग्राहकों की योजनाओं को ऑनलाइन प्रबंधित करें और दैनिक मेनू आसानी से अपडेट करें।",
        registerKitchen: "रसोई पंजीकृत करें",
        statKitchensTitle: "प्रमाणित रसोई",
        statKitchensDesc: "FSSAI प्रमाणित और स्वच्छता ऑडिटेड पार्टनर्स",
        statSavingsTitle: "औसत बचत",
        statSavingsDesc: "छोड़े गए भोजन के पैसे अपने आप कट जाते हैं",
        threeEasySteps: "तीन आसान कदम",
        step1Title: "सेंटर चुनें",
        step1Desc: "अपने हॉस्टल के पास डिलीवरी करने वाली लिस्टेड रसोई चुनें।",
        step2Title: "कस्टम मेनू",
        step2Desc: "जो मील स्लॉट चाहिए उन्हें चुनें। पैसे बचाने के लिए रविवार छोड़ें।",
        step3Title: "चैट और भोजन",
        step3Desc: "ताजा खाना प्राप्त करें और व्हाट्सएप पर डिलीवरी अपडेट पाएं।",
        
        // Explore Page
        searchMessPlaceholder: "रसोई का नाम, क्षेत्र या विवरण खोजें...",
        filtersTitle: "सर्च फिल्टर्स",
        prefVeg: "केवल शाकाहारी",
        prefNonVeg: "केवल मांसाहारी",
        prefBoth: "दोनों पसंद",
        slotBreakfast: "नाश्ता",
        slotLunch: "दोपहर का भोजन",
        slotDinner: "रात का भोजन",
        priceRangeLabel: "अधिकतम मासिक बजट",
        resetFilters: "रीसेट करें",
        noKitchensFound: "आपकी खोज से मेल खाती कोई रसोई नहीं है। फिल्टर्स रीसेट करें!",
        ratingText: "रेटिंग",
        orderBtn: "योजना बनाएं",
        
        // Subscription View
        mySubscriptions: "मेरी सदस्यताएं",
        noSubscriptions: "आपकी कोई सक्रिय सदस्यता नहीं है। सदस्य बनने के लिए 'खोजें' टैब पर जाएं!",
        kitchenContact: "व्हाट्सएप चैट",
        updateAddressBtn: "डिलीवरी का पता बदलें",
        cancelSubBtn: "योजना रद्द करें",
        subPriceLabel: "मासिक लागत:",
        subStatusLabel: "स्थिति:",
        subActive: "सक्रिय",
        subCancelled: "रद्द",
        
        // Onboarding / Listing View
        providerPortal: "अपनी रसोई जोड़ें",
        onboardDesc: "TiffinFood पर अपनी रसोई प्रोफ़ाइल बनाने के लिए विवरण भरें।",
        kitchenNamePlaceholder: "जैसे: मॉम्स मैजिक किचन",
        localityPlaceholder: "जैसे: भवरकुआं, इंदौर",
        pricePlaceholder: "जैसे: 3000",
        descPlaceholder: "भोजन की गुणवत्ता, स्वच्छता, और डिलीवरी शर्तों के बारे में लिखें...",
        preferenceLabel: "भोजन का प्रकार",
        prefVegOption: "केवल शाकाहारी",
        prefBothOption: "शाकाहारी और मांसाहारी दोनों",
        mealsLabel: "उपलब्ध भोजन",
        mealsBf: "नाश्ता",
        mealsLunch: "दोपहर का भोजन",
        mealsDinner: "रात का भोजन",
        onboardSubmit: "प्रोफ़ाइल सहेजें",
        
        // Provider Dashboard View
        kitchenPortal: "रसोई पोर्टल",
        subscribersStat: "सक्रिय सदस्य",
        revenueStat: "मासिक राजस्व",
        dailyMealsStat: "दैनिक डिलीवरी",
        menuTitle: "साप्ताहिक मेनू",
        editMenuBtn: "भोजन सूची जोड़ें",
        actionsLabel: "कार्य",
        deleteBtn: "हटाएं",
        dayLabel: "दिन",
        slotLabel: "समय",
        mealTitleLabel: "भोजन का नाम",
        mealDescLabel: "विवरण",
        caloriesLabel: "कैलोरी",
        activeStudentsTitle: "सक्रिय छात्रों की सूची",
        studentEmailLabel: "छात्र का ईमेल",
        deliveryAddressLabel: "डिलीवरी का पता",
        mealsSubscribedLabel: "चुना हुआ भोजन",
        costLabel: "लागत",
        
        // Auth View
        authTitle: "TiffinFood में आपका स्वागत है",
        authSubtitle: "अपनी भूमिका चुनें और आगे बढ़ने के लिए क्रेडेंशियल दर्ज करें।",
        roleStudent: "मैं एक छात्र हूँ",
        roleProvider: "मैं एक रसोई संचालक हूँ",
        emailPlaceholder: "ईमेल पता",
        passwordPlaceholder: "पासवर्ड",
        loginSubmitBtn: "लॉग इन करें",
        registerSubmitBtn: "नया खाता बनाएं"
    }
};

// --- GLOBAL STATE ---
let currentUser = null;
let currentView = "home";
let currentLang = localStorage.getItem("tiffinfood_lang") || "en";
let selectedTiffinId = "";
let selectedCalendarMeals = {};
let currentProviderTab = "overview";

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MEAL_SLOTS = ["breakfast", "lunch", "dinner"];

// --- INITIALIZATION ---
document.addEventListener("DOMContentLoaded", () => {
    initializeApp();
    setupBottomNavigation();
    setupForms();
});

async function initializeApp() {
    updateLanguageUI();
    
    // Check user session
    try {
        const response = await fetch('/api/auth/me');
        const data = await response.json();
        if (data.success && data.user) {
            currentUser = data.user;
            document.body.classList.add("logged-in");
            document.body.classList.remove("logged-out");
            
            // Adjust view classes based on role
            document.body.classList.add(`${currentUser.role}-only-active`);
            document.getElementById("navUserLabel").textContent = currentUser.email.split("@")[0];
        } else {
            currentUser = null;
            document.body.classList.remove("logged-in");
            document.body.classList.add("logged-out");
        }
    } catch (err) {
        console.error("Session verification failed", err);
    }
    
    // Remove splash screen after delay
    setTimeout(() => {
        const splash = document.getElementById("splashScreen");
        if (splash) {
            splash.style.opacity = "0";
            setTimeout(() => splash.remove(), 300);
        }
    }, 800);

    // Initial routing
    routeTo("home");
    renderLandingPageSpecials();
}

// --- MULTI-LANGUAGE ENGINE ---
function updateLanguageUI() {
    const dict = TRANSLATIONS[currentLang];

    // Static text translations
    document.querySelectorAll("[data-i18n]").forEach(elem => {
        const key = elem.getAttribute("data-i18n");
        if (dict[key]) {
            elem.innerHTML = dict[key];
        }
    });

    // Input placeholder translations
    document.querySelectorAll("[data-i18n-placeholder]").forEach(elem => {
        const key = elem.getAttribute("data-i18n-placeholder");
        if (dict[key]) {
            elem.placeholder = dict[key];
        }
    });

    // Language button label update
    const btn = document.getElementById("langToggleBtn");
    if (btn) {
        btn.textContent = currentLang === "en" ? "HI" : "EN";
    }
}

function toggleLanguage() {
    currentLang = currentLang === "en" ? "hi" : "en";
    localStorage.setItem("tiffinfood_lang", currentLang);
    updateLanguageUI();
    
    // Re-render active dynamic views to reflect language changes
    if (currentView === "home") {
        renderLandingPageSpecials();
    } else if (currentView === "explore") {
        renderExploreGrid();
    } else if (currentView === "subscriptions") {
        renderStudentSubscriptions();
    } else if (currentView === "provider") {
        renderProviderDashboard();
    }
}

// --- ROUTER SYSTEM ---
function routeTo(view) {
    currentView = view;

    // Toggle view active classes in DOM
    const views = ["homeView", "authView", "exploreView", "detailView", "subscriptionsView", "providerOnboardView", "providerView"];
    views.forEach(v => {
        const elem = document.getElementById(v);
        if (elem) elem.classList.remove("active");
    });

    const activeViewId = view === "home" ? "homeView" :
                         view === "auth" ? "authView" :
                         view === "explore" ? "exploreView" :
                         view === "detail" ? "detailView" :
                         view === "subscriptions" ? "subscriptionsView" :
                         view === "onboard" ? "providerOnboardView" :
                         view === "provider" ? "providerView" : "";
    
    const activeElem = document.getElementById(activeViewId);
    if (activeElem) activeElem.classList.add("active");

    // Rerender active viewport layouts
    if (view === "home") {
        renderLandingPageSpecials();
    } else if (view === "explore") {
        renderExploreGrid();
    } else if (view === "subscriptions") {
        renderStudentSubscriptions();
    } else if (view === "provider") {
        checkProviderStatus();
    } else if (view === "onboard") {
        renderOnboardingPage();
    } else if (view === "auth") {
        renderAuthPage();
    }

    // Update bottom nav bar highlights
    document.querySelectorAll(".bottom-nav-item").forEach(item => {
        item.classList.remove("active");
        if (item.getAttribute("data-view") === view) {
            item.classList.add("active");
        }
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function setupBottomNavigation() {
    document.querySelectorAll(".bottom-nav-item").forEach(item => {
        item.addEventListener("click", () => {
            const targetView = item.getAttribute("data-view");
            if (targetView) {
                routeTo(targetView);
            }
        });
    });
}

// --- DYNAMIC HOME SPECIALS BANNER ---
async function renderLandingPageSpecials() {
    const textElem = document.getElementById("dynamicSpecialsText");
    if (!textElem) return;

    try {
        const res = await fetch('/api/services');
        const services = await res.json();
        if (services.length > 0) {
            // Select Mom's Magic Kitchen as default or first
            const MMK = services.find(s => s.name.includes("Mom")) || services[0];
            const currentDayName = DAYS_OF_WEEK[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
            const weeklyMenu = MMK.weekly_menu || MMK.weeklyMenu || {};
            const dayMenu = weeklyMenu[currentDayName] || {};
            const specialMeal = dayMenu.lunch?.title || dayMenu.dinner?.title || "Home Cooked Thali";
            
            const dict = TRANSLATIONS[currentLang];
            if (currentLang === "hi") {
                textElem.innerHTML = `आज की स्पेशल: ${MMK.name} से <strong>${specialMeal}</strong>!`;
            } else {
                textElem.innerHTML = `Today's Special: <strong>${specialMeal}</strong> from ${MMK.name}!`;
            }
        } else {
            textElem.textContent = TRANSLATIONS[currentLang].specialsLoading;
        }
    } catch (e) {
        textElem.textContent = "Welcome to TiffinFood!";
    }
}

// --- EXPLORE / SEARCH PANEL ---
async function renderExploreGrid() {
    const grid = document.getElementById("exploreGrid");
    if (!grid) return;

    // Read filters
    const searchVal = document.getElementById("searchQueryMess")?.value || "";
    const cityVal = document.getElementById("searchCityFilters")?.value || "";
    const maxPrice = document.getElementById("prefPriceRange")?.value || "4000";
    
    let preference = "";
    if (document.getElementById("prefVeg")?.checked) preference = "veg";
    else if (document.getElementById("prefNonVeg")?.checked) preference = "nonveg";
    else if (document.getElementById("prefBoth")?.checked) preference = "both";

    let mealPref = "";
    if (document.getElementById("mealBf")?.checked) mealPref = "Breakfast";
    else if (document.getElementById("mealLunch")?.checked) mealPref = "Lunch";
    else if (document.getElementById("mealDinner")?.checked) mealPref = "Dinner";

    // Build URL query params
    const params = new URLSearchParams();
    if (searchVal) params.append("search", searchVal);
    if (cityVal) params.append("locality", cityVal);
    if (maxPrice) params.append("max_price", maxPrice);
    if (preference) params.append("preference", preference);
    if (mealPref) params.append("meal_pref", mealPref);

    try {
        const res = await fetch(`/api/services?${params.toString()}`);
        const services = await res.json();

        // Update count text
        const countSpan = document.getElementById("resultsCountDisplay");
        if (countSpan) {
            countSpan.innerHTML = `Found <span>${services.length}</span> ${services.length === 1 ? 'kitchen' : 'kitchens'}`;
        }

        if (services.length === 0) {
            grid.innerHTML = `
                <div class="glass-panel" style="text-align: center; padding: 2.5rem 1rem; width: 100%;">
                    <p style="color: var(--text-secondary); font-size: 0.9rem;">${TRANSLATIONS[currentLang].noKitchensFound}</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = services.map(s => {
            const desc = s.description.length > 85 ? s.description.substring(0, 85) + "..." : s.description;
            
            // Format preference text
            let prefLabel = s.preference.toUpperCase();
            if (currentLang === "hi") {
                prefLabel = s.preference === "veg" ? "शाकाहारी" : s.preference === "nonveg" ? "मांसाहारी" : "दोनों उपलब्ध";
            }

            return `
                <div class="tiffin-card" onclick="viewKitchenDetails(${s.id})">
                    <div class="tiffin-img-container">
                        <img src="${s.image || 'assets/homestyle_tiffin.jpg'}" alt="${s.name}" class="tiffin-image">
                        <span class="tiffin-pref-badge pref-${s.preference}">${prefLabel}</span>
                        <div class="tiffin-rating-badge">★ ${s.rating}</div>
                        <div class="tiffin-img-overlay"></div>
                    </div>
                    <div class="tiffin-info">
                        <h3 class="tiffin-name">${s.name}</h3>
                        <span class="tiffin-locality"><i class="fa-solid fa-location-dot"></i> ${s.locality.split("(")[0]}</span>
                        <p style="font-size: 0.75rem; color: var(--text-secondary); line-height: 1.4; margin: 0.2rem 0 0.5rem;">${desc}</p>
                        
                        <div class="tiffin-tags">
                            ${s.meals_list.split(",").map(m => `<span class="tiffin-tag">${m.trim()}</span>`).join("")}
                        </div>

                        <div class="tiffin-meta">
                            <div class="tiffin-price">
                                ₹${s.price}<small>/month</small>
                            </div>
                            <div class="tiffin-price-action">
                                <button class="btn-primary" style="padding: 0.4rem 0.9rem; font-size: 0.75rem;">
                                    ${TRANSLATIONS[currentLang].orderBtn} <i class="fa-solid fa-arrow-right"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join("");
    } catch (e) {
        console.error("Failed to load services", e);
    }
}

// --- KITCHEN PROFILE DETAILS VIEW ---
async function viewKitchenDetails(serviceId) {
    selectedTiffinId = serviceId;
    selectedCalendarMeals = {}; // Reset selections
    
    try {
        const res = await fetch(`/api/services/${serviceId}`);
        const service = await res.json();

        // Inject HTML strings
        document.getElementById("detailName").textContent = service.name;
        document.getElementById("detailLocality").innerHTML = `<i class="fa-solid fa-location-dot"></i> ${service.locality}`;
        document.getElementById("detailRating").textContent = `★ ${service.rating}`;
        document.getElementById("detailDesc").textContent = service.description;

        // Set food category tag dynamically
        const prefBadge = document.getElementById("detailPrefBadge");
        if (prefBadge) {
            let prefLabel = service.preference.toUpperCase();
            if (currentLang === "hi") {
                prefLabel = service.preference === "veg" ? "शाकाहारी" : service.preference === "nonveg" ? "मांसाहारी" : "दोनों";
            }
            prefBadge.textContent = prefLabel;
            prefBadge.className = `badge-tag pref-${service.preference}`;
        }

        // Base price
        document.getElementById("summaryBasePrice").textContent = service.price;
        document.getElementById("summaryTotalPrice").textContent = service.price;

        // WhatsApp Chat redirect button
        document.getElementById("contactWhatsappBtn").onclick = () => {
            const encodedMsg = encodeURIComponent(
                `Hi! I am custom planning my meal package on TiffinFood and would like to coordinate delivery details with your kitchen!`
            );
            window.open(`https://wa.me/919999999999?text=${encodedMsg}`, "_blank");
        };

        // Render Menu Grid
        renderWeeklyCustomizer(service);
        routeTo("detail");
    } catch (e) {
        showToast("Error retrieving kitchen details.");
    }
}

function renderWeeklyCustomizer(service) {
    const container = document.getElementById("weeklyMenuCustomizerContainer");
    if (!container) return;

    // Check which meal slots are served
    const slots = service.meals_list.toLowerCase();
    const servesBf = slots.includes("breakfast");
    const servesLunch = slots.includes("lunch");
    const servesDinner = slots.includes("dinner");

    // Reset default selections: select all available meals for all 7 days
    DAYS_OF_WEEK.forEach(day => {
        selectedCalendarMeals[day] = {
            breakfast: servesBf,
            lunch: servesLunch,
            dinner: servesDinner
        };
    });

    calculateCustomSubscriptionPrice(service.price);

    // Render HTML tabs & calendar grid
    let customizerHtml = `
        <div class="menu-tabs">
            ${DAYS_OF_WEEK.map((day, idx) => `
                <div class="menu-tab ${idx === 0 ? 'active' : ''}" data-day="${day}" onclick="switchCustomizerDay(this)">
                    ${day.substring(0, 3)}
                </div>
            `).join("")}
        </div>
    `;

    DAYS_OF_WEEK.forEach((day, idx) => {
        const weeklyMenu = service.weekly_menu || service.weeklyMenu || {};
        const dayMenu = weeklyMenu[day] || {};
        
        customizerHtml += `
            <div id="customizerDay-${day}" class="customizer-day-panel ${idx === 0 ? 'active' : ''}">
                ${servesBf ? renderMealCustomizerSlot(day, "breakfast", dayMenu.breakfast, service.price) : ""}
                ${servesLunch ? renderMealCustomizerSlot(day, "lunch", dayMenu.lunch, service.price) : ""}
                ${servesDinner ? renderMealCustomizerSlot(day, "dinner", dayMenu.dinner, service.price) : ""}
            </div>
        `;
    });

    container.innerHTML = customizerHtml;
}

function renderMealCustomizerSlot(day, slot, meal = {}, basePrice) {
    const isSelected = selectedCalendarMeals[day]?.[slot] || false;
    const title = meal.title || "Standard Healthy Meal";
    const desc = meal.desc || "Home-style cooked fresh recipe";
    const calories = meal.calories || 450;
    
    const icon = slot === "breakfast" ? "fa-mug-hot" : slot === "lunch" ? "fa-utensils" : "fa-moon";
    const slotLabel = TRANSLATIONS[currentLang][`slot${slot.charAt(0).toUpperCase() + slot.slice(1)}`] || slot;
    const tagClass = slot === "breakfast" ? "slot-tag-bf" : slot === "lunch" ? "slot-tag-lunch" : "slot-tag-dinner";

    return `
        <div class="meal-slot ${isSelected ? 'checked' : ''}" onclick="toggleMealSlotSelection('${day}', '${slot}', ${basePrice}, this)">
            <div class="meal-slot-icon">
                <i class="fa-solid ${icon}"></i>
            </div>
            <div class="meal-slot-info">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem;">
                    <span class="meal-slot-tag ${tagClass}">${slotLabel}</span>
                    <span style="font-size: 0.65rem; color: var(--text-light);"><i class="fa-solid fa-fire"></i> ${calories} kcal</span>
                </div>
                <h4 class="meal-slot-title" style="margin-top: 0.25rem;">${title}</h4>
                <p class="meal-slot-desc">${desc}</p>
            </div>
            <div class="meal-checkbox-wrapper">
                <div class="meal-checkbox-box"></div>
            </div>
        </div>
    `;
}

function switchCustomizerDay(tab) {
    const day = tab.getAttribute("data-day");
    
    // Toggle active tab
    tab.parentNode.querySelectorAll(".menu-tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");

    // Toggle active panels
    const container = tab.closest("#weeklyMenuCustomizerContainer");
    container.querySelectorAll(".customizer-day-panel").forEach(p => p.classList.remove("active"));
    
    const targetPanel = container.querySelector(`#customizerDay-${day}`);
    if (targetPanel) targetPanel.classList.add("active");
}

function toggleMealSlotSelection(day, slot, basePrice, element) {
    selectedCalendarMeals[day][slot] = !selectedCalendarMeals[day][slot];

    // Toggle UI styles
    element.classList.toggle("checked");

    calculateCustomSubscriptionPrice(basePrice);
}

function calculateCustomSubscriptionPrice(basePrice) {
    // 21 meals per week total (3 meals * 7 days).
    // Price per meal is basePrice / 30 days. But let's keep it simple:
    // Count selected meals out of 21 max. Deduct skipped meals at ₹50 per meal.
    let totalPossible = 0;
    let selectedCount = 0;
    
    DAYS_OF_WEEK.forEach(day => {
        const dayMeals = selectedCalendarMeals[day] || {};
        Object.keys(dayMeals).forEach(slot => {
            totalPossible++;
            if (dayMeals[slot]) {
                selectedCount++;
            }
        });
    });

    const skippedCount = totalPossible - selectedCount;
    // Deduct ₹150 per weekly skipped meal slot from monthly rate (estimate 4 weeks per month)
    const deduction = skippedCount * 130;
    const finalPrice = Math.max(1200, basePrice - deduction); // Cap minimum cost

    document.getElementById("summarySkippedSlotsCount").textContent = skippedCount;
    document.getElementById("summaryDeductionsPrice").textContent = deduction;
    document.getElementById("summaryTotalPrice").textContent = finalPrice;
}

// --- STUDENT SUBSCRIPTIONS BOARD ---
async function renderStudentSubscriptions() {
    const list = document.getElementById("subsList");
    if (!list) return;

    try {
        const res = await fetch('/api/subscriptions');
        const subscriptions = await res.json();

        if (subscriptions.length === 0) {
            list.innerHTML = `
                <div class="glass-panel" style="text-align: center; padding: 3rem 1rem;">
                    <i class="fa-solid fa-bowl-food" style="font-size: 3rem; color: var(--text-light); margin-bottom: 0.75rem;"></i>
                    <p style="color: var(--text-secondary); font-size: 0.9rem;">${TRANSLATIONS[currentLang].noSubscriptions}</p>
                </div>
            `;
            return;
        }

        list.innerHTML = subscriptions.map(sub => {
            // Count active weekly slots
            let activeCount = 0;
            Object.keys(sub.meals).forEach(day => {
                Object.keys(sub.meals[day]).forEach(slot => {
                    if (sub.meals[day][slot]) activeCount++;
                });
            });

            const statusClass = sub.status === "active" ? "active" : "cancelled";
            const statusLabel = sub.status === "active" ? TRANSLATIONS[currentLang].subActive : TRANSLATIONS[currentLang].subCancelled;

            const chatText = encodeURIComponent(`Hi! I am custom planning my meal package on TiffinFood and would like to coordinate delivery details with your kitchen!`);

            return `
                <div class="glass-panel sub-card">
                    <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.5rem;">
                        <div>
                            <h3 style="font-size: 1.1rem; color: var(--primary-color);">${sub.kitchen_name}</h3>
                            <p style="font-size: 0.7rem; color: var(--text-secondary);"><i class="fa-solid fa-location-dot"></i> ${sub.kitchen_locality}</p>
                        </div>
                        <span class="sub-status-badge ${statusClass}">${statusLabel}</span>
                    </div>

                    <div style="font-size: 0.75rem; margin: 0.5rem 0;">
                        <strong>${TRANSLATIONS[currentLang].mealsSubscribedLabel}:</strong> ${activeCount} meal slots per week
                    </div>

                    <div style="font-size: 0.75rem; color: var(--text-secondary); margin-bottom: 0.75rem;">
                        <strong>Address:</strong> ${sub.address}
                    </div>

                    <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-light); padding-top: 0.75rem; margin-top: 0.75rem;">
                        <div>
                            <div style="font-size: 0.65rem; color: var(--text-light);">${TRANSLATIONS[currentLang].subPriceLabel}</div>
                            <div style="font-size: 1.1rem; font-weight: 800; color: var(--text-primary);">₹${sub.price}/mo</div>
                        </div>
                        
                        <div style="display: flex; gap: 0.35rem;">
                            <button class="btn-secondary" style="padding: 0.4rem 0.60rem; font-size: 0.7rem; background: #25D366; color: white; border: none;" onclick="window.open('https://wa.me/919999999999?text=${chatText}', '_blank')">
                                <i class="fa-brands fa-whatsapp"></i> Chat
                            </button>
                            ${sub.status === 'active' ? `
                                <button class="btn-secondary" style="padding: 0.4rem 0.6rem; font-size: 0.7rem;" onclick="promptUpdateAddress(${sub.id}, '${sub.address}')">
                                    <i class="fa-solid fa-pencil"></i>
                                </button>
                                <button class="btn-secondary" style="padding: 0.4rem 0.6rem; font-size: 0.7rem; color: #ef4444; border-color: #fca5a5;" onclick="confirmCancelSubscription(${sub.id})">
                                    Cancel
                                </button>
                            ` : ""}
                        </div>
                    </div>
                </div>
            `;
        }).join("");
    } catch (e) {
        showToast("Error retrieving student subscriptions.");
    }
}

// --- PROVIDER DASHBOARD CORE ---
async function checkProviderStatus() {
    try {
        const res = await fetch('/api/subscriptions');
        // If not listed / error, go to onboarding, else render dashboard
        if (res.status === 401) {
            routeTo("auth");
            return;
        }
        
        // Fetch service profile to see if onboarded
        const serviceRes = await fetch('/api/services');
        const services = await serviceRes.json();
        const myService = services.find(s => s.provider_email === currentUser.email);

        if (myService) {
            // Directly activate the provider view without calling routeTo("provider")
            // to avoid infinite recursion (routeTo("provider") calls checkProviderStatus again)
            currentView = "provider";
            const views = ["homeView", "authView", "exploreView", "detailView", "subscriptionsView", "providerOnboardView", "providerView"];
            views.forEach(v => {
                const elem = document.getElementById(v);
                if (elem) elem.classList.remove("active");
            });
            const providerViewElem = document.getElementById("providerView");
            if (providerViewElem) providerViewElem.classList.add("active");
            document.querySelectorAll(".bottom-nav-item").forEach(item => {
                item.classList.remove("active");
                if (item.getAttribute("data-view") === "provider") item.classList.add("active");
            });
            window.scrollTo({ top: 0, behavior: "smooth" });
            renderProviderDashboard(myService);
        } else {
            routeTo("onboard");
        }
    } catch (e) {
        routeTo("onboard");
    }
}

async function renderProviderDashboard(kitchen) {
    if (!kitchen) {
        try {
            const res = await fetch('/api/services');
            const services = await res.json();
            kitchen = services.find(s => s.provider_email === currentUser.email);
        } catch (e) {
            showToast("Failed to fetch dashboard data.");
            return;
        }
    }

    if (!kitchen) {
        routeTo("onboard");
        return;
    }

    document.getElementById("providerKitchenName").textContent = kitchen.name;
    document.getElementById("providerKitchenAddress").innerHTML = `<i class="fa-solid fa-location-dot"></i> ${kitchen.locality}`;

    try {
        // Fetch kitchen subscriptions
        const res = await fetch('/api/subscriptions');
        const subs = await res.json();

        // Calculate statistics
        const activeSubs = subs.filter(s => s.status === 'active');
        const monthlyRev = activeSubs.reduce((sum, s) => sum + s.price, 0);
        
        // Calculate daily meals delivery count
        let dailyDeliveries = 0;
        const currentDayName = DAYS_OF_WEEK[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
        activeSubs.forEach(s => {
            const mealsToday = s.meals[currentDayName] || {};
            Object.values(mealsToday).forEach(val => {
                if (val) dailyDeliveries++;
            });
        });

        // Set metrics
        document.getElementById("statMonthlySubscribers").textContent = activeSubs.length;
        document.getElementById("statMonthlyRevenue").textContent = `₹${monthlyRev}`;
        document.getElementById("statDailyMealsCount").textContent = dailyDeliveries;

        // Render Chart
        if (window.initRevenueChart) {
            const historicalData = [
                Math.round(monthlyRev * 0.55),
                Math.round(monthlyRev * 0.70),
                Math.round(monthlyRev * 0.65),
                Math.round(monthlyRev * 0.85),
                Math.round(monthlyRev * 0.80),
                monthlyRev
            ];
            window.initRevenueChart(historicalData);
        }

        // Render Menu table
        renderProviderMenuTable(kitchen);
        
        // Render Active Subscribers list
        renderProviderStudentsList(activeSubs);
    } catch (e) {
        showToast("Error updating dashboard statistics.");
    }
}

function renderProviderMenuTable(kitchen) {
    const tbody = document.getElementById("providerMenuTableBody");
    if (!tbody) return;

    const mealRows = [];
    DAYS_OF_WEEK.forEach(day => {
        const weeklyMenuData = kitchen.weekly_menu || kitchen.weeklyMenu || {};
        const dayMenu = weeklyMenuData[day] || {};
        MEAL_SLOTS.forEach(slot => {
            const meal = dayMenu[slot];
            if (meal && meal.title) {
                mealRows.push({
                    day: day,
                    slot: slot,
                    title: meal.title,
                    desc: meal.desc,
                    calories: meal.calories
                });
            }
        });
    });

    if (mealRows.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; color: var(--text-light); padding: 2rem 0;">No menu items added. Use the form above to add meals!</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = mealRows.map(row => `
        <tr>
            <td style="font-weight: 600;">${row.day}</td>
            <td><span class="meal-time-badge ${row.slot}">${row.slot}</span></td>
            <td><strong>${row.title}</strong></td>
            <td><span style="font-size: 0.7rem; color: var(--text-secondary);">${row.desc}</span></td>
            <td>${row.calories}</td>
            <td>
                <button class="btn-secondary" style="padding: 0.2rem 0.4rem; color: #ef4444;" onclick="deleteProviderMealItem('${row.day}', '${row.slot}')">
                    <i class="fa-regular fa-trash-can"></i>
                </button>
            </td>
        </tr>
    `).join("");
}

function renderProviderStudentsList(activeSubs) {
    const list = document.getElementById("providerSubscribersList");
    if (!list) return;

    if (activeSubs.length === 0) {
        list.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                No active students subscribed to your kitchen yet.
            </div>
        `;
        return;
    }

    list.innerHTML = activeSubs.map(s => {
        let weeklyMealsStr = [];
        DAYS_OF_WEEK.forEach(day => {
            let dayMeals = [];
            if (s.meals[day]?.breakfast) dayMeals.push("Bf");
            if (s.meals[day]?.lunch) dayMeals.push("Ln");
            if (s.meals[day]?.dinner) dayMeals.push("Dn");
            if (dayMeals.length > 0) {
                weeklyMealsStr.push(`${day.substring(0,3)}: (${dayMeals.join(",")})`);
            }
        });

        const initial = s.student_email.charAt(0).toUpperCase();

        return `
            <div class="subscriber-item">
                <div class="subscriber-avatar">${initial}</div>
                <div class="subscriber-info">
                    <div class="subscriber-email">${s.student_email}</div>
                    <div class="subscriber-address"><strong>Loc:</strong> ${s.address}</div>
                    <div style="font-size: 0.68rem; color: var(--text-light); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                        ${weeklyMealsStr.join(" | ")}
                    </div>
                </div>
                <div class="subscriber-price">₹${s.price}</div>
            </div>
        `;
    }).join("");
}

// --- PORTAL SUBMISSIONS & UPDATES ---
async function deleteProviderMealItem(day, slot) {
    try {
        const profileRes = await fetch('/api/services');
        const services = await profileRes.json();
        const kitchen = services.find(s => s.provider_email === currentUser.email);

        if (kitchen) {
            // Normalize weekly_menu key
            const wm = kitchen.weekly_menu || kitchen.weeklyMenu || {};
            kitchen.weekly_menu = wm;
            if (wm[day]?.[slot]) {
                delete wm[day][slot];

                const res = await fetch('/api/services/menu', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ weekly_menu: wm })
                });

                if (res.ok) {
                    showToast("Menu item deleted.");
                    renderProviderDashboard(kitchen);
                }
            }
        }
    } catch (e) {
        showToast("Error deleting item.");
    }
}

// --- AUTH PAGES & FORMS SETUP ---
function renderAuthPage() {
    // Reset inputs safely
    const loginEmail = document.getElementById("loginEmail");
    const loginPassword = document.getElementById("loginPassword");
    const registerEmail = document.getElementById("registerEmail");
    const registerPassword = document.getElementById("registerPassword");
    if (loginEmail) loginEmail.value = "";
    if (loginPassword) loginPassword.value = "";
    if (registerEmail) registerEmail.value = "";
    if (registerPassword) registerPassword.value = "";
}

function renderOnboardingPage() {
    if (!currentUser) {
        routeTo("auth");
        return;
    }
    document.getElementById("obEmailDisplay").textContent = currentUser.email;
}

function setupForms() {
    // Auth Tab Switcher
    const tabLogin = document.getElementById("tabLogin");
    const tabRegister = document.getElementById("tabRegister");
    const formLogin = document.getElementById("loginFormContainer");
    const formRegister = document.getElementById("registerFormContainer");

    if (tabLogin && tabRegister) {
        tabLogin.addEventListener("click", () => {
            tabLogin.classList.add("active");
            tabRegister.classList.remove("active");
            formLogin.style.display = "block";
            formRegister.style.display = "none";
        });
        tabRegister.addEventListener("click", () => {
            tabRegister.classList.add("active");
            tabLogin.classList.remove("active");
            formLogin.style.display = "none";
            formRegister.style.display = "block";
        });
    }

    // Role Buttons Selector
    const roleBtns = document.querySelectorAll(".role-btn");
    roleBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            roleBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
        });
    });

    // Login Form Submit
    document.getElementById("loginForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("loginEmail").value;
        const password = document.getElementById("loginPassword").value;

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();

            if (data.success) {
                currentUser = data.user;
                document.body.classList.add("logged-in");
                document.body.classList.remove("logged-out");
                document.body.classList.add(`${currentUser.role}-only-active`);
                document.getElementById("navUserLabel").textContent = currentUser.email.split("@")[0];
                showToast("Login Successful!");

                if (currentUser.role === "student") {
                    routeTo("explore");
                } else {
                    checkProviderStatus();
                }
            } else {
                showToast(data.message || "Invalid credentials.");
            }
        } catch (err) {
            showToast("Login request failed.");
        }
    });

    // Register Form Submit
    document.getElementById("registerForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("registerEmail").value;
        const password = document.getElementById("registerPassword").value;
        
        let role = "student";
        if (document.getElementById("roleProviderBtn")?.classList.contains("active")) {
            role = "provider";
        }

        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, role })
            });
            const data = await res.json();

            if (data.success) {
                currentUser = data.user;
                document.body.classList.add("logged-in");
                document.body.classList.remove("logged-out");
                document.body.classList.add(`${currentUser.role}-only-active`);
                document.getElementById("navUserLabel").textContent = currentUser.email.split("@")[0];
                showToast("Account Created!");

                if (currentUser.role === "student") {
                    routeTo("explore");
                } else {
                    routeTo("onboard");
                }
            } else {
                showToast(data.message || "Registration failed.");
            }
        } catch (err) {
            showToast("Registration request failed.");
        }
    });

    // Onboarding Listing Submit
    document.getElementById("onboardForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = document.getElementById("obKitchenName").value;
        const locality = document.getElementById("obLocality").value;
        const price = document.getElementById("obPrice").value;
        const description = document.getElementById("obDesc").value;

        // Read preference from dropdown (obPrefSelect) or fallback to checkbox
        let preference = "both";
        const prefSelect = document.getElementById("obPrefSelect");
        if (prefSelect) {
            preference = prefSelect.value;
        } else if (document.getElementById("obPrefVeg")?.checked) {
            preference = "veg";
        }

        // Available slots list csv
        let mealsList = [];
        if (document.getElementById("obMealBf")?.checked) mealsList.push("Breakfast");
        if (document.getElementById("obMealLunch")?.checked) mealsList.push("Lunch");
        if (document.getElementById("obMealDinner")?.checked) mealsList.push("Dinner");

        if (mealsList.length === 0) {
            showToast("Please choose at least one available meal slot.");
            return;
        }

        try {
            const res = await fetch('/api/onboard', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    locality,
                    price,
                    description,
                    preference,
                    meals_list: mealsList.join(", ")
                })
            });
            const data = await res.json();

            if (data.success) {
                showToast("Kitchen Registered Successfully!");
                checkProviderStatus();
            } else {
                showToast(data.message || "Registration failed.");
            }
        } catch (err) {
            showToast("Onboarding request failed.");
        }
    });

    // Hero Search Button Trigger
    document.getElementById("heroSearchBtn")?.addEventListener("click", () => {
        const city = document.getElementById("searchCity").value;
        const query = document.getElementById("searchQuery").value;
        
        routeTo("explore");
        
        // Inject search panel inputs
        setTimeout(() => {
            const cityFilter = document.getElementById("searchCityFilters");
            if (cityFilter) cityFilter.value = city;
            
            const searchInput = document.getElementById("searchQueryMess");
            if (searchInput) searchInput.value = query;
            
            renderExploreGrid();
        }, 100);
    });

    // Explore Search Inputs triggers
    document.getElementById("searchQueryMess")?.addEventListener("input", renderExploreGrid);
    document.getElementById("searchCityFilters")?.addEventListener("change", renderExploreGrid);
    document.getElementById("prefPriceRange")?.addEventListener("input", (e) => {
        const val = e.target.value;
        const span = document.getElementById("priceRangeValue");
        if (span) span.textContent = val;
        renderExploreGrid();
    });

    // Checkbox and Radio Filter triggers
    const filterControls = [
        "prefAll", "prefVeg", "prefNonVeg", "prefBoth",
        "mealBf", "mealLunch", "mealDinner"
    ];
    filterControls.forEach(ctrl => {
        document.getElementById(ctrl)?.addEventListener("change", renderExploreGrid);
    });

    // Reset filters trigger
    document.getElementById("clearFiltersBtn")?.addEventListener("click", () => {
        const textInput = document.getElementById("searchQueryMess");
        if (textInput) textInput.value = "";
        
        const citySelect = document.getElementById("searchCityFilters");
        if (citySelect) citySelect.value = "";

        const range = document.getElementById("prefPriceRange");
        if (range) {
            range.value = "4000";
            const valSpan = document.getElementById("priceRangeValue");
            if (valSpan) valSpan.textContent = "4000";
        }

        const prefAll = document.getElementById("prefAll");
        if (prefAll) prefAll.checked = true;

        ["mealBf", "mealLunch", "mealDinner"].forEach(m => {
            const check = document.getElementById(m);
            if (check) check.checked = false;
        });

        renderExploreGrid();
    });

    // Customize Subscription Details Form Confirm button
    document.getElementById("confirmSubscriptionBtn")?.addEventListener("click", () => {
        if (!currentUser) {
            routeTo("auth");
            return;
        }
        
        // Ensure at least one meal is selected
        let activeMealsCount = 0;
        DAYS_OF_WEEK.forEach(day => {
            const dayMeals = selectedCalendarMeals[day] || {};
            Object.values(dayMeals).forEach(val => {
                if (val) activeMealsCount++;
            });
        });

        if (activeMealsCount === 0) {
            showMockModal("No Meals Selected", "Please select at least one active meal slot in the weekly customizer grid.");
            return;
        }

        const price = parseInt(document.getElementById("summaryTotalPrice").textContent);
        const name = document.getElementById("detailName").textContent;

        const subHtml = `
            <div style="font-size: 0.85rem; line-height: 1.5; color: var(--text-primary); display: flex; flex-direction: column; gap: 0.5rem;">
                <p>You are initiating a subscription request for <strong>${name}</strong>.</p>
                <div style="background: var(--bg-body); border: 1px solid var(--border-light); border-radius: var(--radius-sm); padding: 0.75rem; display: flex; flex-direction: column; gap: 0.3rem;">
                    <div><strong>Monthly Cost:</strong> ₹${price}/mo</div>
                    <div><strong>Weekly Meals:</strong> ${activeMealsCount} slots selected</div>
                </div>
                <div class="form-group" style="margin-top: 0.5rem;">
                    <label>Enter Delivery Address Details</label>
                    <input type="text" id="subAddressInput" class="form-control" placeholder="e.g. Allen hostel Block A, Room 302..." required>
                </div>
            </div>
        `;

        showComplexModal("Verify Food Subscription", subHtml, "Cancel", "Place Subscription", async () => {
            const address = document.getElementById("subAddressInput").value.trim();
            if (!address) {
                showToast("Delivery address is required to process the subscription.");
                return false;
            }

            try {
                const res = await fetch('/api/subscriptions', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        service_id: selectedTiffinId,
                        price: price,
                        meals: selectedCalendarMeals,
                        address: address
                    })
                });

                if (res.ok) {
                    showToast("Subscription Activated!");
                    routeTo("subscriptions");
                    return true;
                }
            } catch (err) {
                showToast("Request failed.");
            }
            return false;
        });
    });

    // Provider menu form submit listener
    document.getElementById("providerAddMealForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        
        const day = document.getElementById("menuDaySelect").value;
        const slot = document.getElementById("menuSlotSelect").value;
        const title = document.getElementById("menuItemTitle").value.trim();
        const desc = document.getElementById("menuItemDesc").value.trim();
        const calories = parseInt(document.getElementById("menuItemCalories").value) || 450;

        if (!title) return;

        try {
            const profileRes = await fetch('/api/services');
            const services = await profileRes.json();
            const kitchen = services.find(s => s.provider_email === currentUser.email);

            if (kitchen) {
                // Normalize weekly_menu key
                const wm = kitchen.weekly_menu || kitchen.weeklyMenu || {};
                kitchen.weekly_menu = wm;
                if (!wm[day]) wm[day] = {};
                wm[day][slot] = { title, desc, calories };

                const res = await fetch('/api/services/menu', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ weekly_menu: wm })
                });

                if (res.ok) {
                    showToast("Menu item updated.");
                    // Reset inputs
                    document.getElementById("menuItemTitle").value = "";
                    document.getElementById("menuItemDesc").value = "";
                    document.getElementById("menuItemCalories").value = "450";
                    renderProviderDashboard(kitchen);
                }
            }
        } catch (err) {
            showToast("Failed to save menu item.");
        }
    });
}

// --- LOGOUT USER SYSTEM ---
async function logoutUser() {
    try {
        const res = await fetch('/api/auth/logout', { method: 'POST' });
        if (res.ok) {
            currentUser = null;
            document.body.classList.remove("logged-in");
            document.body.classList.add("logged-out");
            document.body.classList.remove("student-only-active", "provider-only-active");
            document.getElementById("navUserLabel").textContent = "";
            showToast("Logged out successfully.");
            routeTo("home");
        }
    } catch (e) {
        showToast("Logout failed.");
    }
}

// --- MODALS & TOAST UI GENERATORS ---
function showMockModal(title, bodyText) {
    const overlay = document.getElementById("modalOverlay");
    if (!overlay) return;

    overlay.querySelector(".modal-title").innerHTML = title;
    overlay.querySelector(".modal-body").innerHTML = bodyText;
    overlay.querySelector(".modal-footer").innerHTML = `
        <button class="btn-primary w-full flex-center" onclick="closeModal()">Close</button>
    `;
    overlay.classList.add("open");
}

function showComplexModal(title, innerHtml, cancelBtnText, confirmBtnText, onConfirmCallback) {
    const overlay = document.getElementById("modalOverlay");
    if (!overlay) return;

    overlay.querySelector(".modal-title").innerHTML = title;
    overlay.querySelector(".modal-body").innerHTML = innerHtml;
    overlay.querySelector(".modal-footer").innerHTML = `
        <button class="btn-secondary" onclick="closeModal()">${cancelBtnText}</button>
        <button class="btn-primary" id="modalConfirmBtn" style="flex: 1; justify-content: center;">${confirmBtnText}</button>
    `;

    const confirmBtn = document.getElementById("modalConfirmBtn");
    confirmBtn.onclick = async () => {
        const success = await onConfirmCallback();
        if (success !== false) {
            closeModal();
        }
    };

    overlay.classList.add("open");
}

function closeModal() {
    const overlay = document.getElementById("modalOverlay");
    if (overlay) {
        overlay.classList.remove("open");
    }
}

function showToast(message) {
    const toast = document.getElementById("toastNotification");
    if (!toast) return;

    toast.querySelector("span").textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

// --- STUDENT ACTIONS TRIGGER DIALOGS ---
function promptUpdateAddress(subId, currentAddress) {
    const promptHtml = `
        <div style="font-size: 0.85rem; line-height: 1.5; color: var(--text-primary);">
            <p>Update your delivery details for this subscription:</p>
            <div class="form-group" style="margin-top: 0.5rem;">
                <input type="text" id="updateAddressInput" class="form-control" value="${currentAddress}" required>
            </div>
        </div>
    `;

    showComplexModal("Update Delivery Address", promptHtml, "Cancel", "Save Address", async () => {
        const address = document.getElementById("updateAddressInput").value.trim();
        if (!address) return false;

        try {
            const res = await fetch('/api/subscriptions/update-address', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sub_id: subId, address: address })
            });

            if (res.ok) {
                showToast("Address updated successfully.");
                renderStudentSubscriptions();
                return true;
            }
        } catch (e) {
            showToast("Update address failed.");
        }
        return false;
    });
}

function confirmCancelSubscription(subId) {
    const confirmHtml = `
        <p style="font-size: 0.85rem; color: var(--text-primary); line-height: 1.5;">
            Are you sure you want to cancel your food subscription? You can re-subscribe later, but your current weekly meal slots schedule will be terminated.
        </p>
    `;

    showComplexModal(
        "Cancel Subscription?",
        confirmHtml,
        "Keep Plan",
        "Yes, Cancel",
        async () => {
            try {
                const res = await fetch('/api/subscriptions/cancel', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ sub_id: subId })
                });

                if (res.ok) {
                    showToast("Subscription cancelled.");
                    renderStudentSubscriptions();
                    return true;
                }
            } catch (err) {
                showToast("Cancellation failed.");
            }
            return false;
        }
    );
}
