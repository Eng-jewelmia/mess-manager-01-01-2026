
import { Member, FixedCosts, HistoryRecord, CalculationResult, CalculatedMember, Language } from './types';

// --- TRANSLATIONS ---
export const TRANSLATIONS = {
  en: {
    dashboard: "Dashboard",
    members: "Members",
    bazaar: "Bazaar",
    mealChart: "Meal Chart",
    report: "Report",
    login: "Login",
    logout: "Logout",
    editing: "Editing",
    locked: "Locked",
    archives: "Archives",
    current: "Current",
    adminSettings: "Admin Settings",
    tasks: "Tasks",
    live: "LIVE",
    selectMonth: "Select Month",
    searchMember: "Search members by name...",
    addMember: "Add Member",
    total: "Total",
    noMembersFound: "No members found matching",
    dailyBazaar: "Daily Bazaar",
    add: "Add",
    amount: "Amount",
    items: "Items",
    category: "Category",
    selectMember: "Select Member",
    date: "Date",
    generateReport: "Generate Report",
    fullReport: "Full Report",
    summary: "Summary",
    mealSheet: "Meal Sheet",
    bazaarList: "Bazaar List",
    assignManager: "Assign Manager",
    confirmGeneratePins: "Confirm & Generate PINs",
    newLoginPins: "New Login PINs",
    done: "Done",
    auditLog: "Audit Log",
    close: "Close",
    cancel: "Cancel",
    confirm: "Confirm",
    backupData: "Backup Data",
    restoreData: "Restore Data",
    resetMonth: "Reset for New Month",
    dangerZone: "Danger Zone",
    fixedCosts: "Fixed Costs",
    systemBranding: "System Branding",
    adminPhoto: "Admin Photo",
    adminSig: "Admin Signature",
    chiefSig: "Chief Signature",
    pendingDues: "Pending Dues",
    activeMembers: "Active Members",
    totalDeposit: "Total Deposit",
    totalMeals: "Total Meals",
    mealRate: "Meal Rate",
    costDist: "Cost Distribution",
    topMeals: "Top Meals by Member",
    noData: "No Data Available",
    addDataMsg: "Add bazaar items or meals to see analytics.",
    newTask: "New Task...",
    addTask: "Add Task",
    allMembers: "All Members",
    manager: "Manager",
    chief: "Chief",
    myBazaar: "My Bazaar",
    financialSummary: "Financial Summary",
    mealLog: "Meal Log",
    notice: "NOTICE",
    emergency: "EMERGENCY",
    news: "NEWS",
    update: "UPDATE",
    postLive: "Post Live",
    addLiveNews: "Add Live News",
    message: "Message",
    priority: "Priority"
  },
  bn: {
    dashboard: "ড্যাশবোর্ড",
    members: "সদস্য",
    bazaar: "বাজার",
    mealChart: "মিল চার্ট",
    report: "রিপোর্ট",
    login: "লগইন",
    logout: "লগআউট",
    editing: "এডিটিং",
    locked: "লকড",
    archives: "আর্কাইভ",
    current: "বর্তমান",
    adminSettings: "অ্যাডমিন সেটিংস",
    tasks: "কাজ",
    live: "লাইভ",
    selectMonth: "মাস নির্বাচন করুন",
    searchMember: "নাম দিয়ে সদস্য খুঁজুন...",
    addMember: "সদস্য যোগ করুন",
    total: "মোট",
    noMembersFound: "কোন সদস্য পাওয়া যায়নি",
    dailyBazaar: "দৈনিক বাজার",
    add: "যোগ করুন",
    amount: "টাকা",
    items: "বিবরণ",
    category: "ক্যাটাগরি",
    selectMember: "সদস্য নির্বাচন",
    date: "তারিখ",
    generateReport: "রিপোর্ট তৈরি করুন",
    fullReport: "সম্পূর্ণ রিপোর্ট",
    summary: "সামারি",
    mealSheet: "মিল শিট",
    bazaarList: "বাজার তালিকা",
    assignManager: "ম্যানেজার নিয়োগ",
    confirmGeneratePins: "নিশ্চিত করুন ও পিন তৈরি করুন",
    newLoginPins: "নতুন লগইন পিন",
    done: "সম্পন্ন",
    auditLog: "অডিট লগ",
    close: "বন্ধ করুন",
    cancel: "বাতিল",
    confirm: "নিশ্চিত",
    backupData: "ব্যাকআপ নিন",
    restoreData: "রিস্টোর করুন",
    resetMonth: "নতুন মাস শুরু করুন",
    dangerZone: "ডেঞ্জার জোন",
    fixedCosts: "ফিক্সড খরচ",
    systemBranding: "সিস্টেম ব্র্যান্ডিং",
    adminPhoto: "অ্যাডমিন ছবি",
    adminSig: "অ্যাডমিন স্বাক্ষর",
    chiefSig: "চিফ স্বাক্ষর",
    pendingDues: "বকেয়া আছে",
    activeMembers: "সক্রিয় সদস্য",
    totalDeposit: "মোট জমা",
    totalMeals: "মোট মিল",
    mealRate: "মিল রেট",
    costDist: "খরচ বন্টন",
    topMeals: "সর্বোচ্চ মিল",
    noData: "কোন তথ্য নেই",
    addDataMsg: "বাজার বা মিল এন্ট্রি দিলে এখানে দেখা যাবে।",
    newTask: "নতুন কাজ...",
    addTask: "যোগ করুন",
    allMembers: "সকল সদস্য",
    manager: "ম্যানেজার",
    chief: "চিফ",
    myBazaar: "আমার বাজার",
    financialSummary: "হিসাব সারাংশ",
    mealLog: "মিল লগ",
    notice: "নোটিশ",
    emergency: "জরুরী",
    news: "খবর",
    update: "আপডেট",
    postLive: "পোস্ট করুন",
    addLiveNews: "লাইভ খবর যোগ করুন",
    message: "বার্তা",
    priority: "গুরুত্ব"
  }
};

// --- NOVEMBER 2025 ARCHIVE DATA ---
const NOVEMBER_2025_COSTS: FixedCosts = {
  rent: 21812,
  maid: 5000,
  gas: 1200,
  wifi: 600,
  masala: 500,
  utility: 250,
  totalMealCost: 24078,
};

// Reordered: Jewel (1st), Riyad (2nd), then others
const NOVEMBER_2025_MEMBERS: Member[] = [
  { id: '7', name: "জুয়েল", phone: "01402284322", meal: 35, deposit: 1000, isManager: false, isChief: false, photo: "https://i.postimg.cc/Hncwxf9n/unnamed-1-1-removebg-300x300.jpg", isPaid: false },
  { id: '12', name: "রিয়াদ", phone: "01517828522", meal: 80, deposit: 2420, isManager: true, isChief: true, photo: "https://i.postimg.cc/R0BzdzNH/468894957-3992400661030802-7430163695726023066-n.jpg", isPaid: false },
  { id: '1', name: "হিমেল", phone: "01571115418", meal: 51, deposit: 4030, isManager: false, isChief: false, photo: "https://i.postimg.cc/Sx8bnq0L/473347970-1785536442223932-2357774209378627042-n.jpg", isPaid: false },
  { id: '2', name: "ফিরোজ", phone: "01722222222", meal: 35, deposit: 0, isManager: false, isChief: false, photo: "https://i.postimg.cc/6pB0fjB4/586037491-1415462800084555-6446711487242018560-n.jpg", isPaid: false },
  { id: '3', name: "তানভীর", phone: "01516396790", meal: 62.5, deposit: 1700, isManager: false, isChief: false, photo: "https://i.postimg.cc/g097pqp3/119724336-1787930981369685-1966478322746674835-n.jpg", isPaid: false },
  { id: '4', name: "কাওসার", phone: "01576451270", meal: 56.5, deposit: 2000, isManager: false, isChief: false, photo: "https://i.postimg.cc/PfK0DwWK/564631570-2048081639300006-1851822423679707525-n.jpg", isPaid: false },
  { id: '5', name: "ওবায়দুল", phone: "01567964655", meal: 45, deposit: 2000, isManager: false, isChief: false, photo: "https://i.postimg.cc/pXJQrfK5/468960466-598352652869774-7154824259655382127-n.jpg", isPaid: false },
  { id: '6', name: "মিজান", phone: "01521444922", meal: 35, deposit: 1600, isManager: false, isChief: false, photo: "https://i.postimg.cc/5tRTGdtk/Gemini-Generated-Image-u419x5u419x5u419.png", isPaid: false },
  { id: '8', name: "শাওন", phone: "01952159950", meal: 72.5, deposit: 2120, isManager: false, isChief: false, photo: "https://i.postimg.cc/jq8k2rKV/480847245-1813760049410617-6184291518018678331-n.jpg", isPaid: false },
  { id: '9', name: "আরিফ", phone: "01789567228", meal: 48, deposit: 1560, isManager: false, isChief: false, photo: "https://i.postimg.cc/50yLkTrY/474678383-2473615112973929-3088371030219807819-n.jpg", isPaid: false },
  { id: '10', name: "রাব্বি", phone: "01517828522", meal: 42, deposit: 1800, isManager: false, isChief: false, photo: "https://i.postimg.cc/MTSg703h/571028864-1991535908335572-8524728919934888509-n.jpg", isPaid: false },
  { id: '11', name: "আপন", phone: "", meal: 40.5, deposit: 1898, isManager: false, isChief: false, photo: "https://i.postimg.cc/bJ2khMx2/537559060-122146566716832982-1706412437184071873-n.jpg", isPaid: false },
  { id: '13', name: "আজাহার", phone: "01518996377", meal: 74, deposit: 2000, isManager: false, isChief: false, photo: "https://i.postimg.cc/x8q5McQR/Whats-App-Image-2025-10-26-at-3-25-29-PM.jpg", isPaid: false }
];

// Calculation Logic Reuse for History
const totalMeals = NOVEMBER_2025_MEMBERS.reduce((sum, m) => sum + m.meal, 0); // 677
const totalFixed = 29362;
const mealRate = 24078 / totalMeals; // 35.5657
const fixedPerMember = totalFixed / 13; // 2258.615

const NOVEMBER_CALCULATED_MEMBERS: CalculatedMember[] = NOVEMBER_2025_MEMBERS.map(m => {
    const mealCost = m.meal * mealRate;
    const totalCost = mealCost + fixedPerMember;
    const balance = m.deposit - totalCost;
    return { 
        ...m, 
        mealCost, 
        fixedCostShare: fixedPerMember, 
        totalCost, 
        balance,
        actualMeals: m.meal,
        penaltyMeals: 0,
        billedMeals: m.meal
    };
});

const NOVEMBER_RESULT: CalculationResult = {
    members: NOVEMBER_CALCULATED_MEMBERS,
    stats: {
        totalMeals: totalMeals,
        totalMealCost: 24078,
        totalFixedCost: totalFixed,
        grandTotalCost: 24078 + totalFixed,
        totalDeposit: NOVEMBER_2025_MEMBERS.reduce((sum, m) => sum + m.deposit, 0),
        mealRate: mealRate,
        fixedPerMember: fixedPerMember,
        managerName: "রিয়াদ"
    },
    generatedAt: "2 December 2025",
    reportMonth: "November 2025",
    lastUpdated: "2 December 2025, 11:59:00 PM",
    updatedBy: "ADMIN"
};

const NOVEMBER_HISTORY_RECORD: HistoryRecord = {
    id: "hist_nov_2025_auto",
    monthYear: "November 2025",
    archivedAt: "2/12/2025, 12:00:00 pm",
    data: {
        members: NOVEMBER_2025_MEMBERS,
        fixedCosts: NOVEMBER_2025_COSTS,
        adminPhoto: "https://i.postimg.cc/Hncwxf9n/unnamed-1-1-removebg-300x300.jpg",
        result: NOVEMBER_RESULT,
        bazaarList: [],
        dailyMeals: [],
        verifications: { admin: true, chief: true, manager: true },
        chiefSignature: "https://i.postimg.cc/4xpMgNfG/Chat-GPT-Image-Dec-2-2025-03-41-44-PM.png",
        signature: "" 
    }
};

export const INITIAL_HISTORY: HistoryRecord[] = [NOVEMBER_HISTORY_RECORD];

// --- DEFAULT DATA FOR NEW MONTH (DECEMBER) ---

export const DEFAULT_FIXED_COSTS: FixedCosts = {
  rent: 0,
  maid: 0,
  gas: 0,
  wifi: 0,
  masala: 0,
  utility: 0,
  totalMealCost: 0,
};

// Reordered Default Members
export const DEFAULT_MEMBERS: Member[] = [
  { id: '7', name: "জুয়েল", phone: "01402284322", meal: 0, deposit: 0, isManager: false, isChief: false, photo: "https://i.postimg.cc/Hncwxf9n/unnamed-1-1-removebg-300x300.jpg", isPaid: false },
  { id: '12', name: "রিয়াদ", phone: "01517828522", meal: 0, deposit: 0, isManager: true, isChief: true, photo: "https://i.postimg.cc/R0BzdzNH/468894957-3992400661030802-7430163695726023066-n.jpg", isPaid: false },
  { id: '1', name: "হিমেল", phone: "01571115418", meal: 0, deposit: 0, isManager: false, isChief: false, photo: "https://i.postimg.cc/Sx8bnq0L/473347970-1785536442223932-2357774209378627042-n.jpg", isPaid: false },
  { id: '2', name: "ফিরোজ", phone: "01722222222", meal: 0, deposit: 0, isManager: false, isChief: false, photo: "https://i.postimg.cc/6pB0fjB4/586037491-1415462800084555-6446711487242018560-n.jpg", isPaid: false },
  { id: '3', name: "তানভীর", phone: "01516396790", meal: 0, deposit: 0, isManager: false, isChief: false, photo: "https://i.postimg.cc/g097pqp3/119724336-1787930981369685-1966478322746674835-n.jpg", isPaid: false },
  { id: '4', name: "কাওসার", phone: "01576451270", meal: 0, deposit: 0, isManager: false, isChief: false, photo: "https://i.postimg.cc/PfK0DwWK/564631570-2048081639300006-1851822423679707525-n.jpg", isPaid: false },
  { id: '5', name: "ওবায়দুল", phone: "01567964655", meal: 0, deposit: 0, isManager: false, isChief: false, photo: "https://i.postimg.cc/pXJQrfK5/468960466-598352652869774-7154824259655382127-n.jpg", isPaid: false },
  { id: '6', name: "মিজান", phone: "01521444922", meal: 0, deposit: 0, isManager: false, isChief: false, photo: "https://i.postimg.cc/5tRTGdtk/Gemini-Generated-Image-u419x5u419x5u419.png", isPaid: false },
  { id: '8', name: "শাওন", phone: "01952159950", meal: 0, deposit: 0, isManager: false, isChief: false, photo: "https://i.postimg.cc/jq8k2rKV/480847245-1813760049410617-6184291518018678331-n.jpg", isPaid: false },
  { id: '9', name: "আরিফ", phone: "01789567228", meal: 0, deposit: 0, isManager: false, isChief: false, photo: "https://i.postimg.cc/50yLkTrY/474678383-2473615112973929-3088371030219807819-n.jpg", isPaid: false },
  { id: '10', name: "রাব্বি", phone: "01517828522", meal: 0, deposit: 0, isManager: false, isChief: false, photo: "https://i.postimg.cc/MTSg703h/571028864-1991535908335572-8524728919934888509-n.jpg", isPaid: false },
  { id: '11', name: "আপন", phone: "", meal: 0, deposit: 0, isManager: false, isChief: false, photo: "https://i.postimg.cc/bJ2khMx2/537559060-122146566716832982-1706412437184071873-n.jpg", isPaid: false },
  { id: '13', name: "আজাহার", phone: "01518996377", meal: 0, deposit: 0, isManager: false, isChief: false, photo: "https://i.postimg.cc/x8q5McQR/Whats-App-Image-2025-10-26-at-3-25-29-PM.jpg", isPaid: false }
];

export const PLACEHOLDER_AVATAR = "https://cdn-icons-png.flaticon.com/512/847/847969.png";
export const DEFAULT_ADMIN_PHOTO = "https://i.postimg.cc/Hncwxf9n/unnamed-1-1-removebg-300x300.jpg";
export const ADMIN_SIGNATURE_IMG = "https://i.postimg.cc/zv1ZN0t6/rsz-assistant-a-background-white-mor-(1).jpg";
export const CHIEF_SIGNATURE_IMG = "https://i.postimg.cc/4xpMgNfG/Chat-GPT-Image-Dec-2-2025-03-41-44-PM.png";

export const DEFAULT_VALID_PINS = [
  "4831", "9075", "1268", "5402", "7819", 
  "3347", "6590", "2184", "9053", "4478", 
  "1629", "7034", "8921", "5708", "2147", 
  "3685", "9406", "8512", "4790", "6023"
];

export const ADMIN_PASSWORD = "Jewel0099";
export const CHIEF_PASSWORD = "Happyfamily";
