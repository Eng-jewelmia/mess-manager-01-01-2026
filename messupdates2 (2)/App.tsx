import React, { useState, useRef, useEffect } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { database } from "./firebaseConfig";
import { Member, FixedCosts, CalculationResult, CalculatedMember, UserRole, HistoryRecord, BazaarEntry, DailyMealEntry, AuditLogEntry, NewsItem, Task, Language } from './types';
import { DEFAULT_MEMBERS, DEFAULT_FIXED_COSTS, DEFAULT_ADMIN_PHOTO, ADMIN_PASSWORD, CHIEF_PASSWORD, DEFAULT_VALID_PINS, CHIEF_SIGNATURE_IMG, ADMIN_SIGNATURE_IMG, INITIAL_HISTORY, TRANSLATIONS, PLACEHOLDER_AVATAR } from './constants';
import { MemberRow } from './components/MemberRow';
import { ReportTemplate } from './components/ReportTemplate';
import { IndividualCard } from './components/IndividualCard';
import { MealDetailsCard } from './components/MealDetailsCard';
import { BazaarReportCard } from './components/BazaarReportCard';
import { Navigation } from './components/Navigation';
import { DashboardView } from './components/DashboardView';
import { DashboardSkeleton } from './components/SkeletonLoader';
import { TaskWidget } from './components/TaskWidget';
import { SummaryReportCard } from './components/SummaryReportCard';
import { MealMatrixCard } from './components/MealMatrixCard';
import { SettingsModal } from './components/SettingsModal';
import { PaidStatementCard } from './components/PaidStatementCard';
import { MemberDetailsModal } from './components/MemberDetailsModal';
import { AuditLogModal } from './components/AuditLogModal';

const STORAGE_KEY_COSTS = 'mess_manager_costs';
const STORAGE_KEY_SESSION = 'mess_manager_session'; 
const STORAGE_KEY_THEME = 'mess_manager_theme';
const STORAGE_KEY_LANGUAGE = 'mess_manager_language';
const STORAGE_KEY_MODAL_DATE = 'mess_manager_modal_chart_date';
const STORAGE_KEY_ACTIVE_TAB = 'mess_manager_active_tab';
const STORAGE_KEY_VALID_PINS = 'mess_manager_valid_pins';
const STORAGE_KEY_TASKS = 'mess_manager_tasks';

const DB_PATH = 'mess_manager_data';

const App: React.FC = () => {
  // --- Global UI State ---
  const [activeTab, setActiveTab] = useState(() => localStorage.getItem(STORAGE_KEY_ACTIVE_TAB) || 'dashboard');
  const [isLoading, setIsLoading] = useState(true);

  // --- Auth State (Persistent Login Fix) ---
  // Initialize directly from LocalStorage to prevent logout on refresh
  const [role, setRole] = useState<UserRole>(() => {
      try {
          const stored = localStorage.getItem(STORAGE_KEY_SESSION);
          return stored ? JSON.parse(stored) : 'viewer';
      } catch { return 'viewer'; }
  });

  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginInput, setLoginInput] = useState("");
  const [loginError, setLoginError] = useState("");
  
  // Dynamic Pins State
  const [validPins, setValidPins] = useState<string[]>(() => {
      try {
          const saved = localStorage.getItem(STORAGE_KEY_VALID_PINS);
          return saved ? JSON.parse(saved) : DEFAULT_VALID_PINS;
      } catch { return DEFAULT_VALID_PINS; }
  });

  // --- Theme & Language State ---
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_THEME);
      return saved ? JSON.parse(saved) : false;
    } catch (e) { return false; }
  });

  const [language, setLanguage] = useState<Language>(() => {
      try {
          return (localStorage.getItem(STORAGE_KEY_LANGUAGE) as Language) || 'en';
      } catch { return 'en'; }
  });

  // Helper for Translation
  const t = (key: keyof typeof TRANSLATIONS.en) => TRANSLATIONS[language][key] || key;

  // --- Edit Mode State ---
  // If role is not viewer on load, enable edit mode by default
  const [isEditMode, setIsEditMode] = useState(() => role !== 'viewer');

  // --- Feature Flags & New Data State ---
  const [isMealChartEnabled, setIsMealChartEnabled] = useState(false);
  const [bazaarList, setBazaarList] = useState<BazaarEntry[]>([]);
  const [dailyMeals, setDailyMeals] = useState<DailyMealEntry[]>([]);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>([]);
  const [loadingMeal, setLoadingMeal] = useState<string | null>(null);
  
  // Tasks with Persistence
  const [tasks, setTasks] = useState<Task[]>(() => {
      try {
          const saved = localStorage.getItem(STORAGE_KEY_TASKS);
          return saved ? JSON.parse(saved) : [];
      } catch { return []; }
  });

  // Search State
  const [memberSearchQuery, setMemberSearchQuery] = useState("");

  // History Dropdown State
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // --- Modals State ---
  const [showAssignManagerModal, setShowAssignManagerModal] = useState(false);
  const [generatedPins, setGeneratedPins] = useState<string[]>([]);
  const [selectedMemberIdForManager, setSelectedMemberIdForManager] = useState<string>("");
  const [managerSignatureFile, setManagerSignatureFile] = useState<File | null>(null);
  
  const [showNewsModal, setShowNewsModal] = useState(false);
  const [showAuditLogModal, setShowAuditLogModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  
  // NEW: Member Details Modal
  const [showAllMembersModal, setShowAllMembersModal] = useState(false);

  // --- News State ---
  const [newsTicker, setNewsTicker] = useState<NewsItem[]>([
      { id: '1', category: 'NOTICE', text: 'আগামী ১০ তারিখের মধ্যে সকল সদস্যকে তাদের বকেয়া টাকা পরিশোধ করার জন্য বিশেষভাবে অনুরোধ করা হলো।', priority: 'urgent', addedBy: 'Authority', timestamp: new Date().toISOString() }
  ]);
  // News Form State
  const [newsForm, setNewsForm] = useState<Partial<NewsItem>>({ 
      category: 'NOTICE', 
      text: '', 
      mediaUrl: '',
      priority: 'info' 
  });

  const [reportNotice, setReportNotice] = useState<string>("আগামী ১০ তারিখের মধ্যে সকল সদস্যকে তাদের বকেয়া টাকা পরিশোধ করার জন্য বিশেষভাবে অনুরোধ করা হলো।");
  const [wifiDetails, setWifiDetails] = useState({ ssid: 'Happy_Family_5G', password: 'Ask_Manager_For_Password' });
  const [toast, setToast] = useState<{msg: string, type: 'success' | 'error'} | null>(null);

  // --- Main Data State ---
  const [members, setMembers] = useState<Member[]>(DEFAULT_MEMBERS);
  const [fixedCosts, setFixedCosts] = useState<FixedCosts>(() => {
      try {
          const saved = localStorage.getItem(STORAGE_KEY_COSTS);
          return saved ? JSON.parse(saved) : DEFAULT_FIXED_COSTS;
      } catch { return DEFAULT_FIXED_COSTS; }
  });
  
  const [history, setHistory] = useState<HistoryRecord[]>(INITIAL_HISTORY);
  const [reportMonth, setReportMonth] = useState<string>("December 2025");
  
  // -- Admin Images State --
  const [adminPhoto, setAdminPhoto] = useState<string>(DEFAULT_ADMIN_PHOTO);
  const [signature, setSignature] = useState<string>(""); // Manager Sig
  const [chiefSignature, setChiefSignature] = useState<string>(CHIEF_SIGNATURE_IMG); 
  const [adminSignature, setAdminSignature] = useState<string>(ADMIN_SIGNATURE_IMG);
  
  const [verifications, setVerifications] = useState({ admin: false, chief: false, manager: false });
  const [calculationResult, setCalculationResult] = useState<CalculationResult | null>(null);
  
  // PDF Temp States
  const [tempMemberForPdf, setTempMemberForPdf] = useState<CalculatedMember | null>(null);
  const [tempMemberForMealPdf, setTempMemberForMealPdf] = useState<CalculatedMember | null>(null);
  const [tempMemberForPaidPdf, setTempMemberForPaidPdf] = useState<CalculatedMember | null>(null);
  const [tempPaidMonth, setTempPaidMonth] = useState<string>("");

  // --- History View State ---
  const [viewingHistoryId, setViewingHistoryId] = useState<string | null>(null);

  // --- Refs for PDF ---
  const reportRef = useRef<HTMLDivElement>(null);
  const individualCardRef = useRef<HTMLDivElement>(null);
  const mealDetailsCardRef = useRef<HTMLDivElement>(null);
  const bazaarCardRef = useRef<HTMLDivElement>(null);
  const summaryCardRef = useRef<HTMLDivElement>(null);
  const mealMatrixCardRef = useRef<HTMLDivElement>(null);
  const paidStatementRef = useRef<HTMLDivElement>(null);
  
  const isRemoteUpdate = useRef(false);

  // --- Derived State for View (Live vs History) ---
  const activeHistoryRecord = viewingHistoryId ? history.find(h => h.id === viewingHistoryId) : null;
  
  const displayedMembers = activeHistoryRecord ? activeHistoryRecord.data.members : members;
  const displayedCosts = activeHistoryRecord ? activeHistoryRecord.data.fixedCosts : fixedCosts;
  const displayedBazaar = activeHistoryRecord ? (activeHistoryRecord.data.bazaarList || []) : bazaarList;
  const displayedMeals = activeHistoryRecord ? (activeHistoryRecord.data.dailyMeals || []) : dailyMeals;
  const displayedResult = activeHistoryRecord ? activeHistoryRecord.data.result : calculationResult;
  const displayedMonth = activeHistoryRecord ? activeHistoryRecord.monthYear : reportMonth;
  const displayedSignature = activeHistoryRecord ? (activeHistoryRecord.data.signature || "") : signature;
  const displayedChiefSignature = activeHistoryRecord ? (activeHistoryRecord.data.chiefSignature || CHIEF_SIGNATURE_IMG) : chiefSignature;
  
  // Updated: Pull admin signature from history if available, else use current
  const displayedAdminSignature = activeHistoryRecord ? (activeHistoryRecord.data.adminSignature || adminSignature) : adminSignature; 

  const displayedVerifications = activeHistoryRecord ? (activeHistoryRecord.data.verifications || { admin:true, chief:true, manager:true }) : verifications;

  const isHistoryView = !!viewingHistoryId;
  const isReadOnly = role === 'viewer' || (!isEditMode && !showLoginModal); // History is now interactable for Admins
  const isReportInteractive = (isEditMode || (role !== 'viewer'));

  const isAdmin = role === 'admin';
  const isChief = role === 'chief';
  const isManager = role === 'manager';
  
  const canEditStructure = isAdmin && isEditMode && !isHistoryView; 
  // Update: Both Admin AND Chief can assign manager
  const canAssignManager = (isAdmin || isChief) && isEditMode && !isHistoryView;
  const canAssignChief = isAdmin && isEditMode && !isHistoryView; 

  const canEditValues = (isAdmin || isChief || isManager) && isEditMode && !isHistoryView;

  // --- Audit Log Helper ---
  const addAuditLog = (action: string, details: string) => {
      const newLog: AuditLogEntry = {
          id: Date.now().toString() + Math.random(),
          timestamp: new Date().toLocaleString(),
          user: role.toUpperCase(),
          role: role,
          action,
          details
      };
      setAuditLog(prev => [newLog, ...prev]);
  };

  // ... (Data Export/Import, Image Updates, Month Reset Logic skipped for brevity as no changes needed there) ...
  const handleExportData = () => {
      const dataToExport = { members, fixedCosts, bazaarList, dailyMeals, reportMonth, history, newsTicker, tasks, validPins, verifications, signature, chiefSignature, adminSignature, adminPhoto, reportNotice };
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dataToExport));
      const downloadAnchorNode = document.createElement('a'); downloadAnchorNode.setAttribute("href", dataStr); downloadAnchorNode.setAttribute("download", `mess_manager_backup_${new Date().toISOString().split('T')[0]}.json`); document.body.appendChild(downloadAnchorNode); downloadAnchorNode.click(); downloadAnchorNode.remove();
      showToast("Backup downloaded successfully!"); addAuditLog("Data Backup", "System data exported to JSON");
  };

  // UPDATED: Fully Robust Import Logic
  const handleImportData = (file: File) => { 
      const reader = new FileReader(); 
      reader.onload = (event) => { 
          try { 
              const data = JSON.parse(event.target?.result as string); 
              
              // Standard Data
              if (data.members) setMembers(data.members); 
              if (data.fixedCosts) setFixedCosts(data.fixedCosts); 
              if (data.bazaarList) setBazaarList(data.bazaarList); 
              if (data.dailyMeals) setDailyMeals(data.dailyMeals); 
              if (data.reportMonth) setReportMonth(data.reportMonth); 
              if (data.history) setHistory(data.history); 
              
              // App State / Config
              if (data.newsTicker) setNewsTicker(data.newsTicker); 
              if (data.tasks) setTasks(data.tasks); 
              if (data.validPins) setValidPins(data.validPins); 
              if (data.wifiDetails) setWifiDetails(data.wifiDetails);
              if (data.auditLog) setAuditLog(data.auditLog);
              
              // Signatures & Images & Texts (Ensure Full Restore)
              if (data.adminSignature) setAdminSignature(data.adminSignature); 
              if (data.adminPhoto) setAdminPhoto(data.adminPhoto); 
              if (data.chiefSignature) setChiefSignature(data.chiefSignature); 
              if (data.signature) setSignature(data.signature);
              if (data.verifications) setVerifications(data.verifications);
              if (data.reportNotice) setReportNotice(data.reportNotice);

              showToast("Data Restored Fully!"); 
              addAuditLog("Data Restore", "System data fully restored from backup file"); 
              setShowSettingsModal(false); 
          } catch (e) { 
              showToast("Invalid Backup File", "error"); 
          } 
      }; 
      reader.readAsText(file); 
  };
  
  // UPDATED: Handle System Image Update (Includes 'managerSig')
  const handleUpdateSystemImage = (type: 'adminPhoto' | 'adminSig' | 'chiefSig' | 'managerSig', file: File) => { 
      const r = new FileReader(); 
      r.onload = (e) => { 
          const res = e.target?.result as string; 
          if (type === 'adminPhoto') setAdminPhoto(res); 
          if (type === 'adminSig') setAdminSignature(res); 
          if (type === 'chiefSig') setChiefSignature(res); 
          if (type === 'managerSig') setSignature(res); // Allow explicit update of manager sig
          addAuditLog("Sys Config", `Updated ${type} image`); 
          showToast(`${type} Updated Successfully`); 
      }; 
      r.readAsDataURL(file); 
  };
  
  // UPDATED: Fully Automated Month Reset Logic
  const handleResetMonth = () => { 
      // 1. Calculate Next Month Automatically
      const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      const parts = reportMonth.split(' '); // e.g., "November 2025"
      let currentMonthIndex = months.indexOf(parts[0]);
      let currentYear = parseInt(parts[1]);
      
      let nextMonthIndex = currentMonthIndex + 1;
      let nextYear = currentYear;
      
      if (nextMonthIndex > 11) {
          nextMonthIndex = 0;
          nextYear += 1;
      }
      
      const nextMonthName = `${months[nextMonthIndex]} ${nextYear}`;

      // 2. Confirmation with Details
      if (confirm(`⚠️ END OF MONTH PROTOCOL\n\nCurrent Month: ${reportMonth}\nNew Month: ${nextMonthName}\n\nAction:\n1. Archive ${reportMonth} data (Exact Snapshot).\n2. Clear Daily Meals & Bazaar.\n3. Reset Verification Status.\n4. Start ${nextMonthName}.\n\nAre you sure you want to proceed?`)) { 
          const finalResult = getCalculationResult(members, fixedCosts, bazaarList); 
          
          // 3. Create Accurate Archive Record
          const newRecord: HistoryRecord = { 
              id: `archive_${Date.now()}`, 
              monthYear: reportMonth, 
              archivedAt: new Date().toLocaleString(), 
              data: { 
                  members: JSON.parse(JSON.stringify(members)), // Deep copy member state 
                  fixedCosts: {...fixedCosts}, 
                  adminPhoto, 
                  result: finalResult, 
                  bazaarList: [...bazaarList], 
                  dailyMeals: [...dailyMeals], 
                  verifications: {...verifications}, 
                  chiefSignature: chiefSignature, 
                  adminSignature: adminSignature, // Snapshot current Admin Sig
                  signature: signature, // Snapshot current Manager Sig
                  newsTicker: [...newsTicker] 
              } 
          }; 
          
          // 4. Update System State
          setHistory(prev => [newRecord, ...prev]); 
          setReportMonth(nextMonthName); 
          setDailyMeals([]); 
          setBazaarList([]); 
          setFixedCosts(prev => ({ ...prev, totalMealCost: 0 })); 
          setCalculationResult(null); 
          setVerifications({ admin: false, chief: false, manager: false }); 
          // Reset meal count, keep deposit (assuming deposits carry over unless manually removed)
          setMembers(prev => prev.map(m => ({ ...m, meal: 0, isPaid: false }))); 
          
          showToast(`Welcome to ${nextMonthName}! Previous month archived.`); 
          addAuditLog("Month Reset", `Archived ${reportMonth}, Started ${nextMonthName}`); 
          setShowSettingsModal(false); 
      } 
  };

  // ... (News & Task Logic unchanged) ...
  const handleAddNews = () => { if (!newsForm.text) return; const newItem: NewsItem = { id: Date.now().toString(), category: newsForm.category as any || 'NOTICE', text: newsForm.text, priority: newsForm.priority as any || 'info', mediaUrl: newsForm.mediaUrl || '', addedBy: role, timestamp: new Date().toISOString() }; setNewsTicker(prev => [newItem, ...prev]); setShowNewsModal(false); setNewsForm({ category: 'NOTICE', text: '', mediaUrl: '', priority: 'info' }); addAuditLog("News Added", `Category: ${newItem.category}, Text: ${newItem.text.substring(0,20)}...`); };
  const removeNews = (id: string) => { setNewsTicker(prev => prev.filter(n => n.id !== id)); };
  const getAllowedCategories = () => { if (isAdmin) return ['NOTICE', 'EMERGENCY', 'NEWS', 'UPDATE']; if (isChief) return ['NOTICE', 'EMERGENCY']; return ['NOTICE']; };
  
  // UPDATED: Handle Add Task with Image
  const handleAddTask = (text: string, assignedTo: string, image?: string) => { 
      const newTask: Task = { 
          id: Date.now().toString(), 
          text, 
          assignedTo, 
          isCompleted: false, 
          addedBy: role,
          image // Attach Base64 image
      }; 
      setTasks(prev => [newTask, ...prev]); 
      addAuditLog("Task Added", `Task: ${text}, Assigned: ${assignedTo}`); 
  };
  
  const handleToggleTask = (id: string) => { setTasks(prev => prev.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t)); };
  const handleDeleteTask = (id: string) => { setTasks(prev => prev.filter(t => t.id !== id)); };

  // ... (Effects for Theme, Language, Persistence unchanged) ...
  useEffect(() => { localStorage.setItem(STORAGE_KEY_THEME, JSON.stringify(darkMode)); if (darkMode) { document.documentElement.classList.add('dark'); } else { document.documentElement.classList.remove('dark'); } }, [darkMode]);
  const toggleTheme = () => { setDarkMode(!darkMode); };
  const toggleLanguage = () => { const newLang = language === 'en' ? 'bn' : 'en'; setLanguage(newLang); localStorage.setItem(STORAGE_KEY_LANGUAGE, newLang); };
  useEffect(() => { localStorage.setItem(STORAGE_KEY_ACTIVE_TAB, activeTab); }, [activeTab]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_COSTS, JSON.stringify(fixedCosts)); }, [fixedCosts]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_TASKS, JSON.stringify(tasks)); }, [tasks]);

  // NEW: Effect to persist login session role
  useEffect(() => {
      if (role !== 'viewer') {
          localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(role));
      } else {
          localStorage.removeItem(STORAGE_KEY_SESSION);
      }
  }, [role]);

  useEffect(() => {
    const dbRef = database.ref(DB_PATH);
    const handleData = (snapshot: any) => {
      const data = snapshot.val();
      if (data) {
        isRemoteUpdate.current = true;
        
        // --- SAFE STATE UPDATES WITH DEEP COMPARISON ---
        // This prevents infinite loops where Firebase sends back the same data (as a new object)
        // triggering effects that write back to Firebase.

        if (data.members) {
            setMembers(prev => JSON.stringify(prev) !== JSON.stringify(data.members) ? data.members : prev);
        }
        if (data.fixedCosts) {
            setFixedCosts(prev => JSON.stringify(prev) !== JSON.stringify(data.fixedCosts) ? data.fixedCosts : prev);
        }
        if (data.dailyMeals) {
            setDailyMeals(prev => JSON.stringify(prev) !== JSON.stringify(data.dailyMeals) ? data.dailyMeals : prev);
        }
        if (data.bazaarList) {
            setBazaarList(prev => JSON.stringify(prev) !== JSON.stringify(data.bazaarList) ? data.bazaarList : prev);
        }
        
        // Update other simple states
        if (data.adminPhoto) setAdminPhoto(data.adminPhoto);
        if (data.adminSignature) setAdminSignature(data.adminSignature);
        if (data.history) setHistory(data.history);
        if (data.verifications) setVerifications(data.verifications);
        if (data.chiefSignature) setChiefSignature(data.chiefSignature);
        else setChiefSignature(CHIEF_SIGNATURE_IMG);
        if (data.signature) setSignature(data.signature);
        if (data.newsTicker) setNewsTicker(data.newsTicker);
        if (data.reportNotice) setReportNotice(data.reportNotice);
        if (data.reportMonth) setReportMonth(data.reportMonth);
        if (data.wifiDetails) setWifiDetails(data.wifiDetails);
        if (data.isMealChartEnabled !== undefined) setIsMealChartEnabled(data.isMealChartEnabled);
        if (data.auditLog) setAuditLog(data.auditLog);
        if (data.validPins) setValidPins(data.validPins);
        if (data.tasks) setTasks(data.tasks);
        
        setIsLoading(false);
      } else { setIsLoading(false); }
    };
    dbRef.on('value', handleData);
    
    // Legacy session loading logic removed from here as it's now handled in state initializer
    // We just set loading to false after a timeout to ensure everything looks ready
    setTimeout(() => setIsLoading(false), 2000);
    return () => { dbRef.off('value', handleData); };
  }, []);

  useEffect(() => {
    if (isRemoteUpdate.current) { isRemoteUpdate.current = false; } else {
        database.ref(DB_PATH).set({ members, fixedCosts, adminPhoto, adminSignature, history, verifications, chiefSignature, signature, newsTicker, reportNotice, reportMonth, wifiDetails, bazaarList, dailyMeals, isMealChartEnabled, auditLog, validPins, tasks }).catch((err: any) => console.error("Firebase write error:", err));
    }
  }, [members, fixedCosts, adminPhoto, adminSignature, history, verifications, chiefSignature, signature, newsTicker, reportNotice, role, reportMonth, wifiDetails, bazaarList, dailyMeals, isMealChartEnabled, auditLog, validPins, tasks]);

  useEffect(() => {
    if (isMealChartEnabled && isEditMode && !isHistoryView) {
        setMembers(prevMembers => {
            let changed = false;
            const updated = prevMembers.map(m => { 
                const memberEntries = dailyMeals.filter(entry => entry.memberId === m.id); 
                const calculatedMealCount = memberEntries.reduce((sum, entry) => { 
                    return sum + (entry.breakfast ? 0.5 : 0) + (entry.lunch ? 1 : 0) + (entry.dinner ? 1 : 0); 
                }, 0); 
                
                // Only update if value actually changed to avoid unnecessary re-renders
                if (m.meal !== calculatedMealCount) { 
                    changed = true;
                    return { ...m, meal: calculatedMealCount }; 
                } 
                return m; 
            });
            return changed ? updated : prevMembers;
        });
    }
    if (bazaarList.length > 0 && isEditMode && !isHistoryView) { 
        const totalBazaar = bazaarList.reduce((sum, item) => sum + item.amount, 0); 
        if (fixedCosts.totalMealCost !== totalBazaar) { 
            setFixedCosts(prev => ({ ...prev, totalMealCost: totalBazaar })); 
        } 
    }
  }, [dailyMeals, bazaarList, isMealChartEnabled, isEditMode, isHistoryView]);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const [newBazaarItem, setNewBazaarItem] = useState({ amount: '', items: '', memberId: '', category: 'Market' });
  const addBazaarEntry = (data: { amount: string, items: string, memberId: string, date?: string, category?: string }) => { if (!data.amount || !data.memberId || isHistoryView) return; const member = members.find(m => m.id === data.memberId); const amount = parseFloat(data.amount); const entry: BazaarEntry = { id: Date.now().toString(), date: data.date ? new Date(data.date).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB'), memberId: data.memberId, memberName: member ? member.name : 'Unknown', amount: amount, items: data.items || t('dailyBazaar'), category: (data.category as any) || 'Market', addedBy: role, timestamp: new Date().toLocaleString() }; setBazaarList(prev => [...prev, entry]); addAuditLog("Added Bazaar", `Amount: ${amount} Tk, Member: ${member?.name}, Items: ${data.items}`); showToast("Bazaar added successfully!"); };
  const handleAddBazaar = () => { addBazaarEntry(newBazaarItem); setNewBazaarItem({ amount: '', items: '', memberId: '', category: 'Market' }); };
  const handleRemoveBazaar = (id: string) => { if (!isEditMode || isHistoryView) return; const entry = bazaarList.find(b => b.id === id); setBazaarList(prev => prev.filter(b => b.id !== id)); if (entry) addAuditLog("Removed Bazaar", `Date: ${entry.date}, Amount: ${entry.amount}, Member: ${entry.memberName}`); };

  const [selectedChartDate, setSelectedChartDate] = useState(() => localStorage.getItem(STORAGE_KEY_MODAL_DATE) || new Date().toISOString().split('T')[0]);
  useEffect(() => { localStorage.setItem(STORAGE_KEY_MODAL_DATE, selectedChartDate); }, [selectedChartDate]);
  
  // UPDATED: Async toggle with Loading State
  const toggleDailyMeal = async (date: string, memberId: string, type: 'breakfast' | 'lunch' | 'dinner') => { 
      if (!canEditValues) return; 
      
      const key = `${date}-${memberId}-${type}`;
      setLoadingMeal(key);
      
      // Simulate processing time for better visual feedback
      await new Promise(resolve => setTimeout(resolve, 400));

      const entryId = `${date}_${memberId}`; 
      setDailyMeals(prev => { 
          const idx = prev.findIndex(e => e.id === entryId); 
          let updated = [...prev]; 
          if (idx > -1) updated[idx] = { ...updated[idx], [type]: !updated[idx][type] }; 
          else updated.push({ id: entryId, date, memberId, breakfast: false, lunch: false, dinner: false, [type]: true }); 
          return updated; 
      }); 
      
      setLoadingMeal(null);
  };

  const handleLogin = () => { let newRole: UserRole = 'viewer'; if (loginInput === ADMIN_PASSWORD) newRole = 'admin'; else if (loginInput === CHIEF_PASSWORD) newRole = 'chief'; else if (validPins.includes(loginInput)) newRole = 'manager'; if (newRole !== 'viewer') { setRole(newRole); setIsEditMode(true); setShowLoginModal(false); setLoginInput(""); showToast(t('login')); addAuditLog("Login", `User logged in as ${newRole.toUpperCase()}`); } else { setLoginError("Invalid"); } };
  const handleLogout = () => { addAuditLog("Logout", `User ${role.toUpperCase()} logged out`); setRole('viewer'); setIsEditMode(false); setCalculationResult(null); localStorage.removeItem(STORAGE_KEY_SESSION); showToast(t('logout')); };
  const toggleEditMode = () => { setIsEditMode(!isEditMode); showToast(isEditMode ? t('locked') : t('editing')); };
  
  const updateMember = (id: string, field: keyof Member, value: any) => { if ((!isEditMode && role === 'viewer') || isHistoryView) return; const member = members.find(m => m.id === id); if (field === 'isManager') addAuditLog("Role Change", `${member?.name} Manager status changed to: ${value}`); if (field === 'isChief') addAuditLog("Role Change", `${member?.name} CHIEF status changed to: ${value}`); setMembers(prev => prev.map(m => m.id === id ? { ...m, [field]: value } : m)); };
  
  const addMember = () => { if(canEditStructure) { const newMember = { id: Date.now().toString(), name: "", phone: "", meal: 0, deposit: 0, isManager: false, isChief: false, photo: "", isPaid: false }; setMembers([...members, newMember]); addAuditLog("Member Added", "Created new blank member"); } };
  
  const removeMember = (id: string) => { if(canEditStructure && confirm("Remove?")) { const member = members.find(m => m.id === id); setMembers(prev => prev.filter(m => m.id !== id)); addAuditLog("Member Removed", `Removed member: ${member?.name || id}`); } };
  const handleMemberImageUpload = (id: string, file: File) => { if (isHistoryView) return; const r = new FileReader(); r.onload = (e) => updateMember(id, 'photo', e.target?.result as string); r.readAsDataURL(file); };
  
  // --- PAID STATEMENT DOWNLOAD LOGIC ---
  const handleDownloadPaidStatement = (member: CalculatedMember, month: string) => { setTempMemberForPaidPdf(member); setTempPaidMonth(month); setTimeout(() => { generatePDF(paidStatementRef, `Receipt_${member.name}_${month}`); setTempMemberForPaidPdf(null); }, 500); };

  const togglePaidStatus = (id: string) => { if (!isEditMode && role === 'viewer') return; if (isHistoryView && viewingHistoryId) { setHistory(prevHistory => prevHistory.map(record => { if (record.id === viewingHistoryId) { const targetMember = record.data.members.find(m => m.id === id); const isNowPaid = !targetMember?.isPaid; const updatedMembers = record.data.members.map(m => m.id === id ? { ...m, isPaid: isNowPaid } : m); const updatedResultMembers = record.data.result?.members.map(m => m.id === id ? { ...m, isPaid: isNowPaid } : m) || []; if (isNowPaid && record.data.result) { const calcMember = updatedResultMembers.find(m => m.id === id); if (calcMember) handleDownloadPaidStatement(calcMember, record.monthYear); } return { ...record, data: { ...record.data, members: updatedMembers, result: record.data.result ? { ...record.data.result, members: updatedResultMembers } : null } }; } return record; })); addAuditLog("History Update", `Updated payment status in ${displayedMonth} archive`); } else { const member = members.find(m => m.id === id); const isNowPaid = !member?.isPaid; setMembers(prev => prev.map(m => m.id === id ? { ...m, isPaid: isNowPaid } : m)); addAuditLog("Payment Status", `${member?.name} status changed to ${isNowPaid ? 'PAID' : 'UNPAID'}`); if (calculationResult) { setCalculationResult(prev => { if(!prev) return null; const updatedMembers = prev.members.map(m => m.id === id ? { ...m, isPaid: isNowPaid } : m); const calcMember = updatedMembers.find(m => m.id === id); if (isNowPaid && calcMember) { handleDownloadPaidStatement(calcMember, reportMonth); } return {...prev, members: updatedMembers}; }); } } };

  const handleFixedCostUpdate = (key: keyof FixedCosts, value: number) => { setFixedCosts(prev => ({ ...prev, [key]: value })); };

  // --- MANAGER ASSIGNMENT LOGIC ---
  const handleOpenAssignManager = (id: string) => {
      setSelectedMemberIdForManager(id);
      setGeneratedPins([]); 
      setManagerSignatureFile(null); // Reset file
      setShowAssignManagerModal(true);
  };

  // Helper to generate text signature
  const generateSignature = (name: string): string => {
      const canvas = document.createElement('canvas'); 
      canvas.width = 400; 
      canvas.height = 150; 
      const ctx = canvas.getContext('2d'); 
      if (ctx) { 
          ctx.clearRect(0, 0, canvas.width, canvas.height); 
          // Using standard system fonts if 'Great Vibes' isn't available to canvas immediately, but mostly it works if loaded in DOM
          ctx.font = "italic 60px 'Great Vibes', cursive"; 
          ctx.fillStyle = "black"; 
          ctx.textAlign = "center"; 
          ctx.textBaseline = "middle"; 
          ctx.fillText(name, canvas.width / 2, canvas.height / 2); 
          return canvas.toDataURL('image/png'); 
      } 
      return "";
  };

  const handleConfirmAssignManager = () => {
      // Generate two random 4-digit PINs
      const pin1 = Math.floor(1000 + Math.random() * 9000).toString();
      const pin2 = Math.floor(1000 + Math.random() * 9000).toString();
      const newPins = [pin1, pin2];
      
      setGeneratedPins(newPins);
      setValidPins(prev => [...prev, ...newPins]);
      setMembers(prev => prev.map(m => ({ ...m, isManager: m.id === selectedMemberIdForManager })));
      
      const member = members.find(m => m.id === selectedMemberIdForManager);

      // --- SMART SIGNATURE LOGIC ---
      if (managerSignatureFile) {
          // Priority 1: User uploaded a specific file in the modal
          const r = new FileReader();
          r.onload = (e) => {
              setSignature(e.target?.result as string);
          };
          r.readAsDataURL(managerSignatureFile);
      } else if (member) {
          const nameLower = member.name.toLowerCase().trim();
          const isJewel = nameLower.includes('jewel') || nameLower.includes('জুয়েল');
          const isRiyad = nameLower.includes('riyad') || nameLower.includes('রিয়াদ');

          if (isJewel) {
              // Priority 2: Admin (Jewel) is Manager -> Use Admin Signature automatically
              setSignature(adminSignature); 
              addAuditLog("Auto-Signature", "Applied Admin Signature for Jewel as Manager");
          } else if (isRiyad) {
              // Priority 3: Chief (Riyad) is Manager -> Use Chief Signature automatically
              setSignature(chiefSignature || CHIEF_SIGNATURE_IMG); 
              addAuditLog("Auto-Signature", "Applied Chief Signature for Riyad as Manager");
          } else {
              // Priority 4: Standard Member -> Generate Stylish Handwriting Signature
              const autoSig = generateSignature(member.name);
              setSignature(autoSig);
              addAuditLog("Auto-Signature", `Generated handwriting signature for ${member.name}`);
          }
      }

      addAuditLog("Manager Assigned", `Assigned ${member?.name} as Manager by ${role.toUpperCase()}.`);
      showToast(`${member?.name} is now the Manager!`);
  };

  const getCalculationResult = (currentMembers: Member[], currentCosts: FixedCosts, currentBazaar: BazaarEntry[]): CalculationResult | null => {
    const MIN_MEALS = 35;
    
    // Dynamic Total Meal Cost Calculation
    // Use bazaar list sum if available to ensure accuracy, otherwise fallback to stored cost
    const totalMealCostRaw = currentBazaar && currentBazaar.length > 0 
        ? currentBazaar.reduce((acc, item) => acc + item.amount, 0) 
        : currentCosts.totalMealCost;

    const totalBilledMeals = currentMembers.reduce((sum, m) => sum + Math.max(m.meal, MIN_MEALS), 0);
    const totalActualMeals = currentMembers.reduce((sum, m) => sum + m.meal, 0);
    
    // Meal Rate Calculation
    const mealRate = totalBilledMeals > 0 ? totalMealCostRaw / totalBilledMeals : 0;
    
    const fixedPerMember = (currentCosts.rent + currentCosts.maid + currentCosts.gas + currentCosts.wifi + currentCosts.masala + currentCosts.utility) / currentMembers.length;
    
    const activeManager = currentMembers.find(m => m.isManager);
    const managerName = activeManager ? activeManager.name : "Manager";

    let grandTotal = 0;
    
    const calculatedMembers: CalculatedMember[] = currentMembers.map(m => {
        const billed = Math.max(m.meal, MIN_MEALS);
        const mc = billed * mealRate;
        const tc = mc + fixedPerMember;
        grandTotal += tc;
        return { 
            ...m, 
            mealCost: mc, 
            fixedCostShare: fixedPerMember, 
            totalCost: tc, 
            balance: m.deposit - tc, 
            actualMeals: m.meal, 
            penaltyMeals: billed - m.meal, 
            billedMeals: billed 
        };
    });

    return { 
        members: calculatedMembers, 
        stats: { 
            totalMeals: totalActualMeals, 
            totalMealCost: totalMealCostRaw, 
            totalFixedCost: fixedPerMember * currentMembers.length, 
            grandTotalCost: grandTotal, 
            totalDeposit: currentMembers.reduce((s,m)=>s+m.deposit,0), 
            mealRate, 
            fixedPerMember, 
            managerName 
        }, 
        generatedAt: new Date().toLocaleDateString(), 
        reportMonth: activeHistoryRecord ? activeHistoryRecord.monthYear : reportMonth, 
        lastUpdated: new Date().toLocaleString(), 
        updatedBy: role.toUpperCase() 
    };
  };

  const calculate = () => {
      const res = getCalculationResult(displayedMembers, displayedCosts, displayedBazaar);
      if(res) setCalculationResult(res);
  };
  
  // --- PDF GENERATION LOGIC ---
  const generatePDF = async (ref: React.RefObject<HTMLDivElement>, filename: string) => { if (ref.current) { try { const canvas = await html2canvas(ref.current, { scale: 1.5, useCORS: true, logging: false }); const imgData = canvas.toDataURL('image/jpeg', 0.60); const pdf = new jsPDF('p', 'mm', 'a4'); const pdfWidth = pdf.internal.pageSize.getWidth(); const pdfHeight = pdf.internal.pageSize.getHeight(); const imgWidth = canvas.width; const imgHeight = canvas.height; const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight); const imgX = (pdfWidth - imgWidth * ratio) / 2; const imgY = 10; pdf.addImage(imgData, 'JPEG', imgX, imgY, imgWidth * ratio, imgHeight * ratio); pdf.save(`${filename}.pdf`); showToast("PDF Downloaded!"); } catch (e) { console.error(e); showToast("Error creating PDF", "error"); } } };

  const handleDownloadPage1 = () => generatePDF(summaryCardRef, `1_Summary_${displayedMonth}`);
  const handleDownloadPage2 = () => generatePDF(mealMatrixCardRef, `2_Meal_Sheet_${displayedMonth}`);
  const handleDownloadPage4 = () => generatePDF(bazaarCardRef, `4_Bazaar_List_${displayedMonth}`);
  const handleSummaryDownload = (m: CalculatedMember) => { setTempMemberForPdf(m); setTimeout(() => generatePDF(individualCardRef, `Statement_${m.name}_${displayedMonth}`), 500); };
  const handleMealLogDownload = (m: CalculatedMember) => { setTempMemberForMealPdf(m); setTimeout(() => generatePDF(mealDetailsCardRef, `MealLog_${m.name}_${displayedMonth}`), 500); };
  const handleFullPDFDownload = () => { showToast("Downloading Full Report...", "success"); handleDownloadPage1(); setTimeout(handleDownloadPage2, 1500); setTimeout(handleDownloadPage4, 3000); };

  useEffect(() => { if (displayedMembers.length > 0) calculate(); }, [displayedMembers, displayedCosts, displayedBazaar, viewingHistoryId]);

  // ... (Render Content Logic & View Switches same as before, simplified for brevity where safe) ...
  const renderContent = () => {
    if (isLoading) return <DashboardSkeleton />;
    const effectiveResult = displayedResult || getCalculationResult(displayedMembers, displayedCosts, displayedBazaar);
    const pendingDuesValue = effectiveResult ? effectiveResult.members.filter(m => m.balance < -1 && !m.isPaid).length : 0;

    switch (activeTab) {
      case 'dashboard':
        return (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fade-in-up">
                <div className="lg:col-span-3">
                    {isAdmin && isEditMode && !isHistoryView && (
                        <div onClick={() => setShowSettingsModal(true)} className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-6 shadow-lg border border-slate-700 mb-6 cursor-pointer group hover:scale-[1.01] transition-transform flex items-center justify-between">
                            <div className="flex items-center gap-4"><div className="bg-blue-600 p-3 rounded-lg group-hover:rotate-90 transition-transform duration-500"><i className="fas fa-cogs text-white text-xl"></i></div><div><h3 className="text-lg font-bold text-white group-hover:text-blue-200 transition-colors">{t('adminSettings')}</h3><p className="text-xs text-slate-400">Manage Fixed Costs, Backup Data, System Images or Start New Month</p></div></div><i className="fas fa-chevron-right text-slate-500 group-hover:text-white transition-colors"></i>
                        </div>
                    )}
                    <DashboardView 
                        result={effectiveResult} 
                        members={displayedMembers} 
                        fixedCosts={displayedCosts} 
                        bazaarTotal={displayedBazaar.reduce((acc, b) => acc + b.amount, 0)} 
                        pendingDues={pendingDuesValue} 
                        onCardClick={() => setShowAllMembersModal(true)}
                    />
                </div>
                <div className="lg:col-span-1 h-96 lg:h-auto">
                    <TaskWidget 
                        tasks={tasks} 
                        isAdmin={isAdmin || isChief || isManager} 
                        onAddTask={handleAddTask} 
                        onDeleteTask={handleDeleteTask} 
                        onToggleTask={handleToggleTask} 
                    />
                </div>
            </div>
        );
      
      case 'members':
        return (
          <div className="bg-white dark:bg-slate-700 rounded-lg p-4 md:p-6 shadow-sm border border-gray-200 dark:border-slate-600 mb-20 md:mb-0 animate-fade-in-up">
              <div className="flex justify-between items-center mb-5">
                <div className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-lg"><i className="fas fa-users text-primary"></i> {t('members')} {isHistoryView && `(${t('archives')})`}</div>
                <div className="flex items-center gap-2">
                    {canEditStructure && <button onClick={addMember} className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded shadow flex items-center gap-1 transition-transform hover:scale-105"><i className="fas fa-plus"></i> <span className="hidden sm:inline">{t('addMember')}</span></button>}
                    <div className="text-xs bg-blue-50 dark:bg-blue-900/30 text-primary dark:text-blue-300 px-3 py-1 rounded-full font-bold">{t('total')}: {displayedMembers.length}</div>
                </div>
              </div>
              <div className="mb-4 relative"><div className="relative"><input type="text" placeholder={t('searchMember')} value={memberSearchQuery} onChange={(e) => setMemberSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2 text-sm border rounded-lg dark:bg-slate-800 dark:border-slate-600 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder-slate-400"/><i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>{memberSearchQuery && <button onClick={() => setMemberSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><i className="fas fa-times"></i></button>}</div></div>
              <div className="space-y-2">{displayedMembers.filter(m => m.name.toLowerCase().includes(memberSearchQuery.toLowerCase())).map((member, index) => (
                  <MemberRow key={member.id} member={member} index={index} isReadOnly={isReadOnly} canEditStructure={canEditStructure} onUpdate={updateMember} onRemove={removeMember} onImageUpload={handleMemberImageUpload} isAdmin={isAdmin} canAssignManager={canAssignManager} canAssignChief={canAssignChief} onAssignManager={handleOpenAssignManager} />
              ))}{displayedMembers.filter(m => m.name.toLowerCase().includes(memberSearchQuery.toLowerCase())).length === 0 && <div className="text-center py-8 text-slate-400 italic text-sm bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-dashed border-slate-200 dark:border-slate-600">{t('noMembersFound')} "{memberSearchQuery}"</div>}</div>
              {canEditStructure && <button onClick={addMember} className="w-full mt-5 py-3 border border-dashed border-slate-300 rounded-lg text-slate-500 font-semibold hover:bg-slate-50">+ {t('addMember')}</button>}
          </div>
        );

      // ... (Rest of tabs: bazaar, mealchart, report are standard) ...
      case 'bazaar': return (<div className="bg-white dark:bg-slate-700 rounded-lg p-4 md:p-6 shadow-sm border border-gray-200 dark:border-slate-600 mb-20 md:mb-0 animate-fade-in-up"><div className="flex justify-between items-center mb-5"><h2 className="text-lg font-bold text-slate-800 dark:text-slate-100"><i className="fas fa-shopping-basket text-emerald-500 mr-2"></i> {t('dailyBazaar')} {isHistoryView && `(${t('archives')})`}</h2><div className="text-emerald-600 font-black text-lg">{displayedBazaar.reduce((acc,b)=>acc+b.amount,0)} Tk</div></div>{isEditMode && !isHistoryView && (<div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg mb-4 flex flex-wrap gap-2 items-center"><select value={newBazaarItem.memberId} onChange={(e) => setNewBazaarItem({...newBazaarItem, memberId: e.target.value})} className="p-2 text-sm border rounded min-w-[150px]"><option value="">{t('selectMember')}</option>{members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select><select value={newBazaarItem.category} onChange={(e) => setNewBazaarItem({...newBazaarItem, category: e.target.value})} className="p-2 text-sm border rounded"><option value="Market">Market</option><option value="Grocery">Grocery</option><option value="Utility">Utility</option><option value="Other">Other</option></select><input type="number" placeholder={t('amount')} value={newBazaarItem.amount} onChange={(e) => setNewBazaarItem({...newBazaarItem, amount: e.target.value})} className="p-2 text-sm border rounded w-24" /><input type="text" placeholder={t('items')} value={newBazaarItem.items} onChange={(e) => setNewBazaarItem({...newBazaarItem, items: e.target.value})} className="p-2 text-sm border rounded flex-1" /><button onClick={handleAddBazaar} className="bg-emerald-500 text-white font-bold py-2 px-4 rounded shadow hover:bg-emerald-600">{t('add')}</button></div>)}<div className="overflow-y-auto max-h-[60vh]"><table className="w-full text-sm text-left"><thead className="bg-slate-100 dark:bg-slate-900 text-xs uppercase text-slate-500 font-bold sticky top-0"><tr><th className="p-2">{t('date')}</th><th className="p-2">{t('members')}</th><th className="p-2 text-right">{t('amount')}</th>{!isHistoryView && isEditMode && <th className="p-2"></th>}</tr></thead><tbody className="divide-y divide-slate-100 dark:divide-slate-600">{displayedBazaar.slice().reverse().map(b => (<tr key={b.id}><td className="p-2 text-xs text-slate-500">{b.date.slice(0,5)}</td><td className="p-2 font-bold text-slate-700 dark:text-slate-200">{b.memberName}<div className="text-[10px] font-normal text-slate-400 flex items-center gap-1"><span className="bg-slate-200 dark:bg-slate-600 px-1 rounded text-[9px]">{b.category || 'Market'}</span>{b.items}</div></td><td className="p-2 text-right font-bold text-emerald-600">{b.amount}</td>{!isHistoryView && isEditMode && <td className="p-2 text-center"><button onClick={()=>handleRemoveBazaar(b.id)} className="text-red-400 hover:text-red-600"><i className="fas fa-times"></i></button></td>}</tr>))}</tbody></table></div></div>);
      case 'mealchart': return (<div className="bg-white dark:bg-slate-700 rounded-lg p-4 md:p-6 shadow-sm border border-gray-200 dark:border-slate-600 mb-20 md:mb-0 animate-fade-in-up h-full flex flex-col"><div className="flex justify-between items-center mb-4"><h2 className="text-lg font-bold text-slate-800 dark:text-slate-100"><i className="fas fa-calendar-alt text-amber-500 mr-2"></i> {t('mealChart')} {isHistoryView && `(${t('archives')})`}</h2><input type="date" value={selectedChartDate} onChange={(e) => setSelectedChartDate(e.target.value)} className="text-xs p-1.5 border rounded font-bold" /></div><div className="flex-1 overflow-auto"><div className="grid grid-cols-1 gap-2">{displayedMembers.map(m => { 
          const entry = displayedMeals.find(d => d.id === `${selectedChartDate}_${m.id}`) || { breakfast: false, lunch: false, dinner: false }; 
          const total = (entry.breakfast ? 0.5 : 0) + (entry.lunch ? 1 : 0) + (entry.dinner ? 1 : 0); 
          
          const bKey = `${selectedChartDate}-${m.id}-breakfast`;
          const lKey = `${selectedChartDate}-${m.id}-lunch`;
          const dKey = `${selectedChartDate}-${m.id}-dinner`;

          return (
            <div key={m.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded border border-slate-100 dark:border-slate-600">
                <span className="font-bold text-sm w-24 truncate">{m.name}</span>
                <div className="flex gap-2">
                    <button onClick={()=>toggleDailyMeal(selectedChartDate,m.id,'breakfast')} disabled={isHistoryView || loadingMeal === bKey} className={`w-8 h-8 rounded font-bold text-xs flex items-center justify-center transition-all ${entry.breakfast ? 'bg-blue-500 text-white' : 'bg-white border text-slate-300'} ${loadingMeal === bKey ? 'opacity-80' : ''}`}>
                        {loadingMeal === bKey ? <i className="fas fa-circle-notch fa-spin"></i> : "B"}
                    </button>
                    <button onClick={()=>toggleDailyMeal(selectedChartDate,m.id,'lunch')} disabled={isHistoryView || loadingMeal === lKey} className={`w-8 h-8 rounded font-bold text-xs flex items-center justify-center transition-all ${entry.lunch ? 'bg-amber-500 text-white' : 'bg-white border text-slate-300'} ${loadingMeal === lKey ? 'opacity-80' : ''}`}>
                        {loadingMeal === lKey ? <i className="fas fa-circle-notch fa-spin"></i> : "L"}
                    </button>
                    <button onClick={()=>toggleDailyMeal(selectedChartDate,m.id,'dinner')} disabled={isHistoryView || loadingMeal === dKey} className={`w-8 h-8 rounded font-bold text-xs flex items-center justify-center transition-all ${entry.dinner ? 'bg-purple-500 text-white' : 'bg-white border text-slate-300'} ${loadingMeal === dKey ? 'opacity-80' : ''}`}>
                        {loadingMeal === dKey ? <i className="fas fa-circle-notch fa-spin"></i> : "D"}
                    </button>
                </div>
                <span className="font-black w-6 text-center">{total}</span>
            </div>
          ) 
      })}</div></div></div>);
      case 'report': return (<div className="animate-fade-in-up pb-20">{!calculationResult && <button onClick={calculate} className="w-full py-4 bg-primary text-white font-bold rounded-lg mb-4">{t('generateReport')}</button>}{calculationResult && (<><ReportTemplate ref={reportRef} result={calculationResult} adminPhoto={adminPhoto} signature={displayedSignature} chiefSignature={displayedChiefSignature} adminSignature={displayedAdminSignature} fixedCosts={displayedCosts} onIndividualDownload={handleSummaryDownload} onMealDetailsDownload={handleMealLogDownload} onTogglePaid={togglePaidStatus} isReadOnly={!isReportInteractive} verifications={displayedVerifications} onToggleVerification={(t) => !isHistoryView && setVerifications(prev=>({...prev, [t]: !prev[t]}))} currentUserRole={role} reportNotice={reportNotice} onUpdateReportNotice={setReportNotice} bazaarList={displayedBazaar} dailyMeals={displayedMeals} isMealChartEnabled={isMealChartEnabled} onAddBazaar={addBazaarEntry} onRemoveBazaar={handleRemoveBazaar} onToggleDailyMeal={toggleDailyMeal} members={displayedMembers} onDownloadBazaarPDF={handleDownloadPage4} onDownloadPaidStatement={(m) => handleDownloadPaidStatement(m, displayedMonth)} loadingMeal={loadingMeal} /><div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 max-w-[800px] mx-auto"><button onClick={handleDownloadPage1} className="flex items-center justify-center gap-2 bg-slate-800 text-white px-3 py-3 rounded-lg text-xs font-bold hover:bg-black transition-all hover:scale-105 shadow-md group"><div className="w-6 h-6 rounded bg-white text-slate-900 flex items-center justify-center font-black text-[10px] group-hover:rotate-12 transition-transform">S</div><span>{t('summary')}</span></button><button onClick={handleDownloadPage2} className="flex items-center justify-center gap-2 bg-slate-800 text-white px-3 py-3 rounded-lg text-xs font-bold hover:bg-black transition-all hover:scale-105 shadow-md group"><div className="w-6 h-6 rounded bg-white text-slate-900 flex items-center justify-center font-black text-[10px] group-hover:rotate-12 transition-transform">M</div><span>{t('mealSheet')}</span></button><button onClick={handleDownloadPage4} className="flex items-center justify-center gap-2 bg-slate-800 text-white px-3 py-3 rounded-lg text-xs font-bold hover:bg-black transition-all hover:scale-105 shadow-md group"><div className="w-6 h-6 rounded bg-white text-slate-900 flex items-center justify-center font-black text-[10px] group-hover:rotate-12 transition-transform">B</div><span>{t('bazaarList')}</span></button><button onClick={handleFullPDFDownload} className="flex items-center justify-center gap-2 bg-emerald-600 text-white px-3 py-3 rounded-lg text-xs font-bold hover:bg-emerald-700 shadow-lg transition-all hover:scale-105 group"><div className="w-6 h-6 rounded bg-white text-emerald-600 flex items-center justify-center font-black text-[10px] group-hover:animate-spin-slow"><i className="fas fa-file-pdf"></i></div><span>{t('fullReport')}</span></button></div></>)}</div>);
      default: return <DashboardSkeleton />;
    }
  };

  const pendingDues = members.filter(m => { const costs = getCalculationResult(members, fixedCosts, bazaarList)?.members.find(cm => cm.id === m.id)?.balance || 0; return costs < -1 && !m.isPaid; }).length;

  return (
    <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-900 font-sans text-slate-900 dark:text-slate-100 overflow-hidden relative transition-colors duration-300">
      
      {toast && <div className={`fixed top-5 left-1/2 transform -translate-x-1/2 z-[200] px-6 py-3 rounded-full shadow-2xl font-bold text-white flex items-center gap-3 ${toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'}`}><i className={`fas ${toast.type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle'}`}></i>{toast.msg}</div>}
      
      <SettingsModal 
        isOpen={showSettingsModal} 
        onClose={() => setShowSettingsModal(false)} 
        fixedCosts={fixedCosts} 
        onUpdateFixedCost={handleFixedCostUpdate} 
        onExportData={handleExportData} 
        onImportData={handleImportData} 
        onResetMonth={handleResetMonth} 
        isAdmin={isAdmin} 
        onUpdateSystemImage={handleUpdateSystemImage}
        onOpenAuditLog={() => { setShowSettingsModal(false); setShowAuditLogModal(true); }}
      />
      
      <MemberDetailsModal 
          isOpen={showAllMembersModal} 
          onClose={() => setShowAllMembersModal(false)} 
          result={displayedResult || getCalculationResult(displayedMembers, displayedCosts, displayedBazaar)}
          members={displayedMembers}
      />

      <AuditLogModal 
          isOpen={showAuditLogModal} 
          onClose={() => setShowAuditLogModal(false)} 
          auditLog={auditLog} 
      />

      {/* --- PROFESSIONAL MANAGER ASSIGNMENT MODAL (Digital ID Card Style) --- */}
      {showAssignManagerModal && (
        <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-md z-[250] flex justify-center items-center p-4">
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl overflow-hidden w-full max-w-lg border border-slate-200 dark:border-slate-700 animate-fade-in-up relative">
                
                {/* Background Decoration */}
                <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-blue-600 to-cyan-500"></div>
                <div className="absolute top-4 left-4 text-white/20 text-6xl"><i className="fas fa-id-card"></i></div>
                
                <button onClick={() => setShowAssignManagerModal(false)} className="absolute top-4 right-4 text-white hover:text-white/80 z-20"><i className="fas fa-times text-xl"></i></button>

                <div className="relative pt-12 px-8 pb-8 flex flex-col items-center">
                    
                    {/* Member Photo ID */}
                    <div className="relative mb-4 group">
                        <div className="w-28 h-28 rounded-full border-4 border-white dark:border-slate-800 shadow-xl overflow-hidden relative z-10 bg-white">
                            <img src={members.find(m => m.id === selectedMemberIdForManager)?.photo || PLACEHOLDER_AVATAR} className="w-full h-full object-cover" />
                        </div>
                        {generatedPins.length > 0 && <div className="absolute bottom-1 right-1 bg-cyan-500 text-white w-8 h-8 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-800 shadow-md z-20 animate-bounce"><i className="fas fa-check"></i></div>}
                    </div>

                    <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-1 uppercase tracking-wide text-center">
                        {members.find(m => m.id === selectedMemberIdForManager)?.name}
                    </h2>
                    <p className="text-cyan-600 dark:text-cyan-400 font-bold text-xs uppercase tracking-[0.2em] mb-6">Manager Access Verification</p>

                    {generatedPins.length === 0 ? (
                        /* --- Step 1: Input & Confirm --- */
                        <div className="w-full space-y-5 animate-fade-in-up">
                            <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 text-center hover:border-cyan-400 transition-colors relative group">
                                <input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" onChange={(e) => e.target.files && setManagerSignatureFile(e.target.files[0])} />
                                <div className="text-slate-400 dark:text-slate-400 group-hover:text-cyan-600 transition-colors">
                                    <i className="fas fa-file-signature text-2xl mb-2"></i>
                                    <p className="text-xs font-bold uppercase">{managerSignatureFile ? managerSignatureFile.name : "Upload Digital Signature"}</p>
                                    <p className="text-[9px] mt-1 text-slate-500 italic">Optional: Auto-generated if skipped</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg text-xs text-blue-800 dark:text-blue-300 border border-blue-100 dark:border-blue-800/50">
                                <i className="fas fa-shield-alt text-lg"></i>
                                <span>Assigning Manager role grants full access to edit meals, bazaar lists, and manage members.</span>
                            </div>

                            <button onClick={handleConfirmAssignManager} className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-black uppercase tracking-widest rounded-xl shadow-lg transform active:scale-95 transition-all flex items-center justify-center gap-2">
                                <i className="fas fa-fingerprint"></i> Grant Authorization
                            </button>
                        </div>
                    ) : (
                        /* --- Step 2: Success & Credentials --- */
                        <div className="w-full animate-fade-in-up text-center">
                            <div className="bg-slate-100 dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 mb-6 relative group cursor-pointer hover:shadow-lg transition-all" onClick={() => {navigator.clipboard.writeText(generatedPins[0]); showToast("PIN Copied to Clipboard!");}}>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">System Access PIN</p>
                                <div className="text-5xl font-mono font-black text-slate-800 dark:text-cyan-400 tracking-[0.5em] pl-4 select-all">
                                    {generatedPins[0]}
                                </div>
                                <div className="absolute top-3 right-3 text-slate-400 opacity-50 group-hover:opacity-100 transition-opacity">
                                    <i className="fas fa-copy"></i>
                                </div>
                            </div>
                            
                            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 px-4">
                                <i className="fas fa-lock mr-1"></i> Please share this PIN securely with the member. It is required for Manager login access.
                            </p>

                            <button onClick={() => setShowAssignManagerModal(false)} className="w-full py-3 bg-slate-800 text-white font-bold rounded-xl hover:bg-black transition-colors shadow-lg">
                                Complete Process
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
      )}

      {showNewsModal && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-[250] flex justify-center items-center p-4">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl p-6 w-full max-w-md animate-fade-in-up">
                  <h2 className="text-xl font-bold mb-4 dark:text-white"><i className="fas fa-newspaper text-red-500 mr-2"></i>{t('addLiveNews')}</h2>
                  <div className="space-y-3">
                      <div><label className="block text-xs font-bold text-slate-500 mb-1">{t('category')}</label><select value={newsForm.category} onChange={e => setNewsForm({...newsForm, category: e.target.value as any})} className="w-full p-2 border rounded text-sm">{getAllowedCategories().map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                      <div><label className="block text-xs font-bold text-slate-500 mb-1">{t('message')}</label><textarea value={newsForm.text} onChange={e => setNewsForm({...newsForm, text: e.target.value})} className="w-full p-2 border rounded text-sm" rows={3} placeholder="Type update here..."></textarea></div>
                      {isAdmin && (<div><label className="block text-xs font-bold text-slate-500 mb-1">Media URL (Image/GIF)</label><input type="text" value={newsForm.mediaUrl} onChange={e => setNewsForm({...newsForm, mediaUrl: e.target.value})} className="w-full p-2 border rounded text-sm" placeholder="https://..." /></div>)}
                      <div><label className="block text-xs font-bold text-slate-500 mb-1">{t('priority')}</label><select value={newsForm.priority} onChange={e => setNewsForm({...newsForm, priority: e.target.value as any})} className="w-full p-2 border rounded text-sm"><option value="info">Normal</option><option value="urgent">Urgent</option><option value="success">Success</option></select></div>
                  </div>
                  <div className="flex gap-2 mt-6"><button onClick={() => setShowNewsModal(false)} className="flex-1 py-2 bg-slate-200 rounded font-bold text-slate-600">{t('cancel')}</button><button onClick={handleAddNews} className="flex-1 py-2 bg-red-600 text-white rounded font-bold hover:bg-red-700">{t('postLive')}</button></div>
              </div>
          </div>
      )}

      {showLoginModal && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-[200] flex justify-center items-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl p-8 w-full max-w-sm">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 text-center mb-6">{t('login')}</h2>
            <input type="password" autoFocus className="w-full text-center text-2xl tracking-widest p-3 border-2 border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg mb-4" placeholder="****" value={loginInput} onChange={(e)=>setLoginInput(e.target.value)} onKeyDown={(e)=>e.key==='Enter'&&handleLogin()}/>
            {loginError && <div className="text-red-500 text-center mb-4">{loginError}</div>}
            <div className="flex gap-2"><button onClick={()=>setShowLoginModal(false)} className="flex-1 py-3 text-slate-500 font-bold hover:bg-slate-100 rounded-lg">{t('cancel')}</button><button onClick={handleLogin} className="flex-1 py-3 bg-primary text-white font-bold rounded-lg shadow-lg">{t('login')}</button></div>
          </div>
        </div>
      )}

      {/* ... Header, History Dropdown, Theme Toggle, Login Button logic ... */}
      <div className="bg-white dark:bg-slate-800 px-4 md:px-6 py-3 flex justify-between items-center border-b border-gray-200 dark:border-slate-700 shadow-sm z-50 flex-shrink-0 sticky top-0">
        <div className="text-xl font-extrabold text-primary flex items-center gap-2">
          <span>Mess Manager</span> <span className="text-slate-400 font-light">Pro</span>
        </div>
        <Navigation activeTab={activeTab} setActiveTab={setActiveTab} notifications={{ members: pendingDues }} language={language} />
        <div className="flex items-center gap-2">
            <div className="relative">
                <button onClick={() => setIsHistoryOpen(!isHistoryOpen)} className="flex items-center gap-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"><i className="fas fa-history text-blue-500"></i><span className="hidden md:inline">{viewingHistoryId ? t('archives') : t('current')}</span><i className={`fas fa-chevron-down text-[9px] ml-1 transition-transform ${isHistoryOpen ? 'rotate-180' : ''}`}></i></button>
                {isHistoryOpen && (<><div className="fixed inset-0 z-[190]" onClick={() => setIsHistoryOpen(false)}></div><div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg shadow-xl overflow-hidden z-[200] animate-fade-in-up"><div className="p-2 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('selectMonth')}</div><button onClick={() => { setViewingHistoryId(null); setActiveTab('dashboard'); setIsHistoryOpen(false); }} className={`w-full text-left px-4 py-2 text-xs font-bold flex justify-between items-center ${!viewingHistoryId ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}><span>{reportMonth}</span>{!viewingHistoryId && <i className="fas fa-check"></i>}</button>{history.map(h => (<button key={h.id} onClick={() => { setViewingHistoryId(h.id); setActiveTab('report'); setIsHistoryOpen(false); }} className={`w-full text-left px-4 py-2 text-xs font-bold flex justify-between items-center ${viewingHistoryId === h.id ? 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}><span>{h.monthYear}</span>{viewingHistoryId === h.id && <i className="fas fa-check"></i>}</button>))}</div></>)}
            </div>
            {(isAdmin || isChief) && (<button onClick={() => setShowAuditLogModal(true)} className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-500 transition-colors" title="Audit Log"><i className="fas fa-history"></i></button>)}
            <button onClick={toggleLanguage} className="flex items-center bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-full px-2 py-1 gap-1 border border-slate-200 dark:border-slate-600 hover:border-slate-400 transition-all shadow-sm" title="Switch Language"><span className={`text-[10px] font-black px-1 rounded ${language === 'en' ? 'text-blue-600' : 'text-slate-400'}`}>EN</span><span className="text-slate-300 text-[10px]">|</span><span className={`text-[10px] font-black px-1 rounded ${language === 'bn' ? 'text-green-600' : 'text-slate-400'}`}>BN</span></button>
            <button onClick={toggleTheme} className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300"><i className={`fas ${darkMode ? 'fa-sun text-yellow-400' : 'fa-moon'}`}></i></button>
            {role === 'viewer' ? (<button onClick={() => setShowLoginModal(true)} className="bg-slate-900 text-white px-4 py-1.5 rounded-lg text-xs font-bold shadow hover:bg-black">{t('login')}</button>) : (<div className="flex items-center gap-2"><span className="text-xs font-bold uppercase hidden md:inline">{role}</span>{isAdmin && !isHistoryView && <button onClick={toggleEditMode} className={`px-3 py-1 rounded text-xs font-bold border ${isEditMode ? 'bg-red-50 text-red-600 border-red-200' : 'bg-emerald-50 text-emerald-600 border-emerald-200'}`}>{isEditMode ? t('editing') : t('locked')}</button>}<button onClick={handleLogout} className="text-red-500 hover:text-red-700 ml-2"><i className="fas fa-sign-out-alt"></i></button></div>)}
        </div>
      </div>

      {isHistoryView && (<div className="bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 text-center py-1 text-xs font-bold border-b border-amber-200 dark:border-amber-800"><i className="fas fa-archive mr-2"></i> Viewing Archive: {displayedMonth}</div>)}

      <div className="flex-1 overflow-y-auto p-4 md:p-8 relative bg-slate-50 dark:bg-slate-900"><div className="max-w-6xl mx-auto h-full">{renderContent()}</div></div>

      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} notifications={{ members: pendingDues }} language={language} />

      {/* UPDATED NEWS TICKER - BIGGER & SMOOTHER */}
      <div className="hidden md:flex bg-slate-900 border-t-4 border-red-600 text-white flex-shrink-0 relative overflow-hidden h-16 z-40 items-center shadow-2xl">
            <div className="bg-red-600 h-full flex items-center px-8 font-black uppercase text-2xl tracking-widest z-20 shadow-lg relative clip-path-slant shadow-black/50">
                {t('live')} <span className="animate-pulse ml-2 text-white text-3xl">●</span>
            </div>
            {isEditMode && !isHistoryView && (<button onClick={() => setShowNewsModal(true)} className="absolute right-0 top-0 bottom-0 bg-slate-800 hover:bg-slate-700 px-6 z-30 flex items-center justify-center border-l border-slate-700 transition-colors" title="Add Live Update"><i className="fas fa-plus text-white text-lg"></i></button>)}
            <div className="animate-marquee whitespace-nowrap flex items-center gap-20 pl-10 text-xl font-bold tracking-wide leading-none w-full">
                {newsTicker.map(n => (
                    <span key={n.id} className="flex items-center gap-4">
                        {n.mediaUrl && <img src={n.mediaUrl} className="h-10 w-auto rounded border-2 border-white/20 shadow-sm" alt="" />}
                        <span className={`px-3 py-1 rounded text-sm font-black uppercase shadow-md ${n.category === 'EMERGENCY' ? 'bg-red-500 text-white' : n.category === 'NOTICE' ? 'bg-amber-400 text-black' : 'bg-blue-500 text-white'}`}>{n.category}</span>
                        <span className="text-slate-100 drop-shadow-md">{n.text}</span>
                        {isEditMode && isAdmin && !isHistoryView && (<button onClick={() => removeNews(n.id)} className="text-red-400 hover:text-red-500 text-sm ml-2 bg-white/10 w-6 h-6 rounded-full flex items-center justify-center"><i className="fas fa-times"></i></button>)}
                    </span>
                ))}
            </div>
      </div>
      
      <SummaryReportCard ref={summaryCardRef} result={displayedResult} adminPhoto={adminPhoto} signature={displayedSignature} chiefSignature={displayedChiefSignature} adminSignature={displayedAdminSignature} verifications={displayedVerifications} />
      <MealMatrixCard ref={mealMatrixCardRef} members={displayedMembers} dailyMeals={displayedMeals} monthYear={displayedMonth} adminPhoto={adminPhoto} signature={displayedSignature} chiefSignature={displayedChiefSignature} adminSignature={displayedAdminSignature} verifications={displayedVerifications} />
      <MealDetailsCard ref={mealDetailsCardRef} member={tempMemberForMealPdf} dailyMeals={displayedMeals} bazaarList={displayedBazaar} monthYear={displayedMonth} adminPhoto={adminPhoto} signature={displayedSignature} chiefSignature={displayedChiefSignature} adminSignature={displayedAdminSignature} verifications={displayedVerifications} />
      <IndividualCard ref={individualCardRef} member={tempMemberForPdf} result={displayedResult} adminPhoto={adminPhoto} signature={displayedSignature} chiefSignature={displayedChiefSignature} adminSignature={displayedAdminSignature} fixedCosts={displayedCosts} verifications={displayedVerifications}/>
      <BazaarReportCard ref={bazaarCardRef} bazaarList={displayedBazaar} members={displayedMembers} monthYear={displayedMonth} totalAmount={displayedBazaar.reduce((a,b)=>a+b.amount,0)} adminPhoto={adminPhoto} signature={displayedSignature} chiefSignature={displayedChiefSignature} adminSignature={displayedAdminSignature} verifications={displayedVerifications} />
      <PaidStatementCard ref={paidStatementRef} member={tempMemberForPaidPdf} monthYear={tempPaidMonth} adminPhoto={adminPhoto} adminSignature={displayedAdminSignature} managerSignature={displayedSignature || displayedChiefSignature} fixedCosts={displayedCosts}/>
    </div>
  );
};

export default App;