import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import {
  Store,
  MapPin,
  Clock,
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
  Save,
  Send,
  ArrowRight,
  ArrowLeft,
  LogOut,
  Sparkles,
  Phone,
  Mail,
  DollarSign,
  ShieldCheck,
  Check,
  Eye,
  Trash2,
  Plus,
  X,
  UtensilsCrossed,
  ChevronDown,
  Search
} from 'lucide-react';

export const SYSTEM_MENU_CATEGORIES = [
  'Biryani',
  'Dosas',
  'Burgers',
  'Pizza',
  'Pastas',
  'Breakfast',
  'Starters',
  'Main Course',
  'Desserts',
  'Ice Cream',
  'Sundaes',
  'Shakes',
  'Chaats',
  'Sweets',
  'Breads',
  'Rice',
  'Snacks',
  'Sides',
  'Salads',
  'Soups',
  'Tandoori',
  'Wraps',
  'Wings',
  'Bakery',
  'Coffee',
  'Beverages',
  'Thalis',
  'Street Food',
  'Fast Food',
  'Chinese',
  'Continental',
  'North Indian',
  'South Indian'
];

const CUISINE_OPTIONS = SYSTEM_MENU_CATEGORIES;

const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function RestaurantOnboarding() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [activeStep, setActiveStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [savingDraft, setSavingDraft] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Resolve initial phone and email from user, location state, or remembered registration
  const initialPhone =
    user?.phone ||
    location.state?.phone ||
    (() => {
      try {
        return localStorage.getItem('foodiego_last_registered_phone') || '';
      } catch (e) {
        return '';
      }
    })();

  const initialEmail =
    user?.email ||
    location.state?.email ||
    (() => {
      try {
        return localStorage.getItem('foodiego_last_registered_email') || '';
      } catch (e) {
        return '';
      }
    })();

  // Form Data State
  const [form, setForm] = useState({
    name: '',
    description: '',
    phone: initialPhone,
    email: initialEmail,
    address: '',
    city: 'Bengaluru',
    cuisineTypes: [],
    openingTime: '',
    closingTime: '',
    operatingDays: [],
    prepTimeMin: '',
    bannerImageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=200&q=80',
    fssaiNumber: '',
    fssaiDocUrl: '',
    gstNumber: '',
    gstDocUrl: '',
    panNumber: '',
    panDocUrl: '',
    businessDocUrl: '',
    bankAccountName: '',
    bankAccountNumber: '',
    ifscCode: '',
    upiId: ''
  });

  const [fileNames, setFileNames] = useState({
    fssaiDoc: '',
    gstDoc: '',
    panDoc: ''
  });

  const [availableCuisines, setAvailableCuisines] = useState(CUISINE_OPTIONS);
  const [customCuisine, setCustomCuisine] = useState('');

  // Menu Categories State for Onboarding Step 2
  const [allCategories, setAllCategories] = useState(SYSTEM_MENU_CATEGORIES);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [categorySearchQuery, setCategorySearchQuery] = useState('');
  const [newCustomCategory, setNewCustomCategory] = useState('');
  const categoryDropdownRef = useRef(null);

  // Synchronize registered user's contact phone and email whenever user or location.state loads
  useEffect(() => {
    const resolvedPhone =
      user?.phone ||
      location.state?.phone ||
      (() => {
        try {
          return localStorage.getItem('foodiego_last_registered_phone') || '';
        } catch (e) {
          return '';
        }
      })();

    const resolvedEmail =
      user?.email ||
      location.state?.email ||
      (() => {
        try {
          return localStorage.getItem('foodiego_last_registered_email') || '';
        } catch (e) {
          return '';
        }
      })();

    if (resolvedPhone || resolvedEmail) {
      setForm((prev) => ({
        ...prev,
        phone: prev.phone || resolvedPhone || '',
        email: prev.email || resolvedEmail || ''
      }));
    }
  }, [user, location.state]);

  // Fetch available dish types / categories already present in the application
  useEffect(() => {
    let isMounted = true;
    const fetchCategories = async () => {
      try {
        const res = await api.get('/restaurants/categories');
        if (Array.isArray(res.data) && res.data.length > 0 && isMounted) {
          const fetchedNames = res.data
            .map((item) => {
              if (typeof item === 'string') return item.trim();
              if (item && typeof item === 'object') return (item.name || item.categoryKey || '').trim();
              return '';
            })
            .filter((name) => name.length > 0);
          setAllCategories((prev) => {
            const existing = prev.map((c) => (typeof c === 'string' ? c : c?.name || '')).filter(Boolean);
            return Array.from(new Set([...existing, ...fetchedNames]));
          });
        }
      } catch (err) {
        // Keep SYSTEM_MENU_CATEGORIES
      }
    };
    fetchCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  // Close category dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(e.target)) {
        setIsCategoryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAddNewCategory = (catName) => {
    const rawVal = typeof catName === 'string' ? catName : newCustomCategory;
    const trimmed = (rawVal || '').trim();
    if (!trimmed) return;
    const lowerTrimmed = trimmed.toLowerCase();
    if (
      !allCategories.some((c) => {
        const str = typeof c === 'string' ? c : c?.name || '';
        return str.toLowerCase() === lowerTrimmed;
      })
    ) {
      setAllCategories((prev) => [...prev, trimmed]);
    }
    setDishForm((prev) => ({ ...prev, category: trimmed }));
    setNewCustomCategory('');
    setCategorySearchQuery('');
    setIsCategoryDropdownOpen(false);
  };

  // Menu Items State for Onboarding Step 2
  const [menuItems, setMenuItems] = useState([]);
  const [dishForm, setDishForm] = useState({
    name: '',
    category: '',
    price: '',
    description: '',
    isVeg: true,
    imageUrl: ''
  });
  const [dishImageName, setDishImageName] = useState('');
  const [dishError, setDishError] = useState('');

  const [adminFeedback, setAdminFeedback] = useState(location.state?.feedback || user?.adminFeedback || '');
  const [isChangesRequired, setIsChangesRequired] = useState(
    Boolean(location.state?.changesRequired || user?.applicationStatus === 'CHANGES_REQUIRED')
  );
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  // Helper to remove any old simulated sample URLs
  const cleanDocUrl = (url) => {
    if (!url) return '';
    if (typeof url === 'string' && url.includes('storage.foodwala.com/docs/rest-')) return '';
    return url;
  };

  // Cleaners to prevent seeded default mock data from pre-filling fields
  const cleanRestaurantName = (name, userName) => {
    if (!name) return '';
    const trimmed = String(name).trim();
    if (
      trimmed === `${userName}'s Kitchen` ||
      trimmed === `${userName}’s Kitchen` ||
      trimmed === "Partner's Kitchen" ||
      trimmed.endsWith("'s Kitchen") ||
      trimmed.endsWith("’s Kitchen")
    ) {
      return '';
    }
    return name;
  };

  const cleanDescription = (desc) => {
    if (!desc) return '';
    const trimmed = String(desc).trim();
    if (trimmed.startsWith('Fresh authentic cuisine and chef specialities')) {
      return '';
    }
    return desc;
  };

  const cleanAddress = (addr) => {
    if (!addr) return '';
    const trimmed = String(addr).trim();
    if (trimmed === 'Bengaluru, Karnataka' || trimmed === 'Bengaluru') {
      return '';
    }
    return addr;
  };

  const cleanCuisines = (cuisines) => {
    if (!Array.isArray(cuisines) || cuisines.length === 0) return [];
    const seeded1 = ['South Indian', 'North Indian', 'Fast Food'];
    const seeded2 = ['South Indian', 'North Indian'];
    if (
      (cuisines.length === 3 && seeded1.every((c) => cuisines.includes(c))) ||
      (cuisines.length === 2 && seeded2.every((c) => cuisines.includes(c)))
    ) {
      return [];
    }
    return cuisines;
  };

  const cleanOperatingDays = (days) => {
    if (!Array.isArray(days) || days.length === 0) return [];
    if (days.length === 7 && WEEK_DAYS.every((d) => days.includes(d))) {
      return [];
    }
    return days;
  };

  const cleanTiming = (time, defaultTime) => {
    if (!time || String(time).trim() === defaultTime) return '';
    return time;
  };

  const cleanPrepTime = (prepTime) => {
    if (prepTime === 20 || prepTime === '20') return '';
    return prepTime ?? '';
  };

  // Load existing draft or restaurant profile
  useEffect(() => {
    let isMounted = true;
    const fetchDraft = async () => {
      setLoading(true);
      try {
        const res = await api.get('/partner/restaurants/my-restaurant');
        if (res.data && isMounted) {
          const r = res.data;
          const cleanFssai = cleanDocUrl(r.fssaiDocUrl);
          const cleanGst = cleanDocUrl(r.gstDocUrl);
          const cleanPan = cleanDocUrl(r.panDocUrl);
          const loadedCuisines = cleanCuisines(r.cuisineTypes);

          if (loadedCuisines && loadedCuisines.length > 0) {
            setAvailableCuisines((prev) => Array.from(new Set([...prev, ...loadedCuisines])));
          }

          setForm((prev) => ({
            ...prev,
            name: cleanRestaurantName(r.name, user?.name),
            description: cleanDescription(r.description),
            phone: user?.phone || r.phone || location.state?.phone || initialPhone || prev.phone || '',
            email: user?.email || r.email || location.state?.email || initialEmail || prev.email || '',
            address: cleanAddress(r.address),
            city: r.city || prev.city,
            cuisineTypes: loadedCuisines,
            openingTime: cleanTiming(r.openingTime, '09:00 AM'),
            closingTime: cleanTiming(r.closingTime, '11:00 PM'),
            operatingDays: cleanOperatingDays(r.operatingDays),
            prepTimeMin: cleanPrepTime(r.prepTimeMin),
            bannerImageUrl: r.bannerImageUrl || prev.bannerImageUrl,
            logoUrl: r.logoUrl || prev.logoUrl,
            fssaiNumber: r.fssaiNumber || '',
            fssaiDocUrl: cleanFssai,
            gstNumber: r.gstNumber || '',
            gstDocUrl: cleanGst,
            panNumber: r.panNumber || '',
            panDocUrl: cleanPan,
            businessDocUrl: r.businessDocUrl || '',
            bankAccountName: r.bankAccountName || '',
            bankAccountNumber: r.bankAccountNumber || '',
            ifscCode: r.ifscCode || '',
            upiId: r.upiId || ''
          }));

          if (cleanFssai) {
            setFileNames((prev) => ({
              ...prev,
              fssaiDoc: cleanFssai.startsWith('data:') ? 'fssai-license-document.pdf' : (cleanFssai.split('/').pop() || 'fssai-license-document.pdf')
            }));
          }
          if (cleanGst) {
            setFileNames((prev) => ({
              ...prev,
              gstDoc: cleanGst.startsWith('data:') ? 'gst-certificate.pdf' : (cleanGst.split('/').pop() || 'gst-certificate.pdf')
            }));
          }
          if (cleanPan) {
            setFileNames((prev) => ({
              ...prev,
              panDoc: cleanPan.startsWith('data:') ? 'pan-card-document.pdf' : (cleanPan.split('/').pop() || 'pan-card-document.pdf')
            }));
          }

          // Fetch any existing menu items saved for this restaurant
          if (r.id) {
            try {
              const menuRes = await api.get(`/partner/restaurants/${r.id}/menu`);
              if (menuRes.data && Array.isArray(menuRes.data) && menuRes.data.length > 0) {
                setMenuItems(menuRes.data);
              }
            } catch (err) {
              console.warn('Could not fetch existing menu items', err);
            }
          }

          if (r.adminFeedback) {
            setAdminFeedback(r.adminFeedback);
            setIsChangesRequired(true);
          } else if (r.verificationStatus === 'CHANGES_REQUIRED') {
            setIsChangesRequired(true);
          }

          // If already approved, route straight to dashboard
          if (r.verificationStatus === 'VERIFIED' || r.approvalStatus === 'APPROVED') {
            navigate('/restaurant/dashboard', { replace: true });
          }
        }
      } catch (err) {
        // Fallback to logged-in user profile defaults or remembered registration
        if (isMounted) {
          setForm((prev) => ({
            ...prev,
            name: prev.name || '',
            email: prev.email || user?.email || location.state?.email || initialEmail || '',
            phone: prev.phone || user?.phone || location.state?.phone || initialPhone || '',
            address: prev.address || '',
            cuisineTypes: prev.cuisineTypes || [],
            openingTime: prev.openingTime || '',
            closingTime: prev.closingTime || '',
            operatingDays: prev.operatingDays || [],
            prepTimeMin: prev.prepTimeMin || ''
          }));
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchDraft();
    return () => {
      isMounted = false;
    };
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleCuisine = (cuisine) => {
    setForm((prev) => {
      const exists = prev.cuisineTypes.some((c) => String(c || '').toLowerCase() === String(cuisine || '').toLowerCase());
      const updated = exists
        ? prev.cuisineTypes.filter((c) => String(c || '').toLowerCase() !== String(cuisine || '').toLowerCase())
        : [...prev.cuisineTypes, cuisine];
      return { ...prev, cuisineTypes: updated };
    });
  };

  const handleAddCustomCuisine = (e) => {
    if (e) e.preventDefault();
    const trimmed = customCuisine.trim();
    if (!trimmed) return;

    if (!availableCuisines.some((c) => String(c || '').toLowerCase() === trimmed.toLowerCase())) {
      setAvailableCuisines((prev) => [...prev, trimmed]);
    }
    if (!form.cuisineTypes.some((c) => String(c || '').toLowerCase() === trimmed.toLowerCase())) {
      setForm((prev) => ({
        ...prev,
        cuisineTypes: [...prev.cuisineTypes, trimmed]
      }));
    }
    setCustomCuisine('');
  };

  const handleRemoveCustomCuisine = (cuisineToRemove, e) => {
    if (e) e.stopPropagation();
    setAvailableCuisines((prev) => prev.filter((c) => String(c || '').toLowerCase() !== String(cuisineToRemove || '').toLowerCase()));
    setForm((prev) => ({
      ...prev,
      cuisineTypes: prev.cuisineTypes.filter((c) => String(c || '').toLowerCase() !== String(cuisineToRemove || '').toLowerCase())
    }));
  };

  const isDaySelected = (day) => {
    const dayStr = String(day || '').toLowerCase();
    return Array.isArray(form.operatingDays) && form.operatingDays.some((d) => {
      const dStr = String(d || '').toLowerCase();
      return d === day || dStr.startsWith(dayStr.slice(0, 3)) || dayStr.startsWith(dStr.slice(0, 3));
    });
  };

  const toggleDay = (day) => {
    const dayStr = String(day || '').toLowerCase();
    setForm((prev) => {
      const match = prev.operatingDays.find((d) => {
        const dStr = String(d || '').toLowerCase();
        return d === day || dStr.startsWith(dayStr.slice(0, 3)) || dayStr.startsWith(dStr.slice(0, 3));
      });
      const updated = match
        ? prev.operatingDays.filter((d) => d !== match)
        : [...prev.operatingDays, day];
      return { ...prev, operatingDays: updated };
    });
  };

  // Browse and upload document file from PC
  const handleFileUpload = (e, fieldKey, nameKey) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        [fieldKey]: reader.result
      }));
      setFileNames((prev) => ({
        ...prev,
        [nameKey]: file.name
      }));
      setFeedbackMsg(`${file.name} selected from your device.`);
      setTimeout(() => setFeedbackMsg(''), 3000);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemoveDoc = (fieldKey, nameKey) => {
    setForm((prev) => ({
      ...prev,
      [fieldKey]: ''
    }));
    setFileNames((prev) => ({
      ...prev,
      [nameKey]: ''
    }));
  };

  // Dish Handlers for Onboarding Step 2
  const handleDishChange = (e) => {
    const { name, value, type, checked } = e.target;
    setDishForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleDishImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setDishForm((prev) => ({
        ...prev,
        imageUrl: reader.result
      }));
      setDishImageName(file.name);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddDish = (e) => {
    if (e) e.preventDefault();
    setDishError('');
    if (!dishForm.name.trim()) {
      setDishError('Please enter a dish name.');
      return;
    }
    if (!dishForm.price || isNaN(dishForm.price) || Number(dishForm.price) <= 0) {
      setDishError('Please enter a valid price in ₹.');
      return;
    }

    const assignedCategory = dishForm.category.trim() || 'Main Course';

    const newItem = {
      name: dishForm.name.trim(),
      itemName: dishForm.name.trim(),
      category: assignedCategory,
      price: parseFloat(dishForm.price),
      description: dishForm.description.trim(),
      isVeg: Boolean(dishForm.isVeg),
      imageUrl: dishForm.imageUrl.trim() || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80',
      foodType: dishForm.isVeg ? 'VEG' : 'NON_VEG',
      isAvailable: true
    };

    setMenuItems((prev) => {
      const nextItems = [...prev, newItem];
      const derivedCuisines = Array.from(new Set(nextItems.map((m) => m.category).filter(Boolean)));
      setForm((f) => ({ ...f, cuisineTypes: derivedCuisines }));
      return nextItems;
    });

    setDishForm({
      name: '',
      category: '',
      price: '',
      description: '',
      isVeg: true,
      imageUrl: ''
    });
    setDishImageName('');
    setFeedbackMsg(`"${newItem.name}" added to menu!`);
    setTimeout(() => setFeedbackMsg(''), 2500);
  };

  const handleRemoveDish = (index) => {
    setMenuItems((prev) => {
      const nextItems = prev.filter((_, i) => i !== index);
      const derivedCuisines = Array.from(new Set(nextItems.map((m) => m.category).filter(Boolean)));
      setForm((f) => ({ ...f, cuisineTypes: derivedCuisines }));
      return nextItems;
    });
  };

  // Save Draft action
  const handleSaveDraft = async () => {
    setSavingDraft(true);
    setFeedbackMsg('');
    setErrorMsg('');
    try {
      const derivedCuisines = Array.from(new Set(menuItems.map((m) => m.category).filter(Boolean)));
      const payload = {
        ...form,
        cuisineTypes: derivedCuisines.length > 0 ? derivedCuisines : form.cuisineTypes
      };
      const res = await api.put('/partner/restaurants/onboarding/draft', payload);
      const restId = res.data?.id;
      if (restId && menuItems.length > 0) {
        await api.post(`/partner/restaurants/${restId}/menu/batch`, menuItems);
      }
      setFeedbackMsg('Your progress and menu items have been saved as a draft. You can continue anytime.');
      setTimeout(() => setFeedbackMsg(''), 4000);
    } catch (err) {
      setErrorMsg('Failed to save draft. Please check your connection.');
    } finally {
      setSavingDraft(false);
    }
  };

  // Submit Application action
  const handleSubmitApplication = async () => {
    setErrorMsg('');
    setFeedbackMsg('');

    // Validations
    if (!form.name.trim()) {
      setActiveStep(1);
      setErrorMsg('Please enter your restaurant name.');
      return;
    }
    if (!form.address.trim()) {
      setActiveStep(1);
      setErrorMsg('Please enter your restaurant address.');
      return;
    }
    if (menuItems.length === 0) {
      setActiveStep(2);
      setErrorMsg('Please add at least one dish / menu item to your restaurant menu.');
      return;
    }
    if (!form.fssaiNumber.trim()) {
      setActiveStep(3);
      setErrorMsg('Please enter your 14-digit FSSAI Food License Number.');
      return;
    }
    if (!form.panNumber.trim()) {
      setActiveStep(3);
      setErrorMsg('Please enter your 10-digit Permanent Account Number (PAN).');
      return;
    }

    setSubmitting(true);
    try {
      const derivedCuisines = Array.from(new Set(menuItems.map((m) => m.category).filter(Boolean)));
      const payload = {
        ...form,
        cuisineTypes: derivedCuisines.length > 0 ? derivedCuisines : form.cuisineTypes
      };

      // 1. Save draft / details (supports PUT and POST)
      let restId = form.id;
      try {
        const draftRes = await api.put('/partner/restaurants/onboarding/draft', payload);
        if (draftRes.data?.id) restId = draftRes.data.id;
      } catch (dErr) {
        try {
          const draftRes2 = await api.post('/partner/restaurants/onboarding/draft', payload);
          if (draftRes2.data?.id) restId = draftRes2.data.id;
        } catch (dErr2) {
          if (restId) {
            await api.put(`/partner/restaurants/${restId}`, payload).catch(() => {});
          }
        }
      }

      // 2. Save menu items
      if (menuItems.length > 0) {
        let menuSaved = false;
        if (restId) {
          try {
            await api.post(`/partner/restaurants/${restId}/menu/batch`, menuItems);
            menuSaved = true;
          } catch (mErr) {
            try {
              await api.post('/partner/restaurants/onboarding/menu/batch', menuItems);
              menuSaved = true;
            } catch (mErr2) {
              console.warn('Batch menu save fallback:', mErr2);
            }
          }

          if (!menuSaved) {
            for (const item of menuItems) {
              try {
                await api.post(`/partner/restaurants/${restId}/menu`, item);
              } catch (singleErr) {
                console.warn('Single menu item save error:', singleErr);
              }
            }
          }
        }
      }

      // 3. Submit application
      let res = null;
      try {
        res = await api.post('/partner/restaurants/onboarding/submit', form);
      } catch (subErr) {
        try {
          res = await api.put('/partner/restaurants/onboarding/submit', form);
        } catch (subErr2) {
          if (restId) {
            res = await api.post(`/partner/restaurants/${restId}/submit-verification`, form);
          } else {
            throw subErr;
          }
        }
      }

      const updatedStatus = res?.data?.status || (isChangesRequired ? 'RESUBMITTED' : 'PENDING');

      // Update AuthContext user state
      if (updateUser) {
        updateUser({
          applicationStatus: updatedStatus,
          status: 'PENDING_VERIFICATION',
          businessName: form.name
        });
      }

      // Update localStorage cached user
      try {
        const rawUser = localStorage.getItem('foodiego_user');
        if (rawUser) {
          const parsed = JSON.parse(rawUser);
          parsed.applicationStatus = updatedStatus;
          parsed.businessName = form.name;
          localStorage.setItem('foodiego_user', JSON.stringify(parsed));
        }
      } catch (storageErr) {
        console.warn('Failed to update local storage user', storageErr);
      }

      setSubmittedData({
        status: updatedStatus,
        restaurantName: form.name,
        menuCount: menuItems.length,
        submittedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      setSubmittedSuccess(true);
      setSubmitting(false);

    } catch (err) {
      console.error('Submission error:', err);
      setErrorMsg(err.response?.data?.message || 'Failed to submit application. Please review your fields.');
      setSubmitting(false);
    }
  };

  const handleSignOut = () => {
    logout();
    navigate('/login', { replace: true });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0B0B] text-white flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-2 border-[#D6A34A] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-zinc-400">Loading your restaurant onboarding details...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white flex flex-col">
      {/* Main Container with generous spacing below fixed navbar */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-24 pb-12 sm:pt-28 sm:pb-16 flex-1 w-full space-y-6">
        {/* Admin Changes Required Feedback Alert */}
        {isChangesRequired && adminFeedback && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 sm:p-5 rounded-2xl bg-amber-950/60 border border-amber-500/40 text-amber-200 shadow-xl relative overflow-hidden"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-amber-500/20 text-[#D6A34A] flex-shrink-0 mt-0.5">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-amber-300">
                  Changes Requested by Platform Administrator
                </h3>
                <p className="text-xs text-zinc-200 leading-relaxed font-medium">
                  {adminFeedback}
                </p>
                <p className="text-[11px] text-amber-400/80 pt-1">
                  Please revise the requested fields or re-upload your document, then click <strong>Resubmit Application</strong> below.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Global Feedback & Error Toasts */}
        {feedbackMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{feedbackMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Multi-Step Progress Tracker */}
        <div className="p-4 rounded-2xl bg-[#141417] border border-white/10 shadow-lg">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
            <button
              type="button"
              onClick={() => setActiveStep(1)}
              className={`p-2.5 rounded-xl font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                activeStep === 1
                  ? 'bg-gradient-to-r from-[#F47B20] to-[#D6A34A] text-black shadow-md'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Store className="w-4 h-4" />
              <span>1. Restaurant Info</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveStep(2)}
              className={`p-2.5 rounded-xl font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                activeStep === 2
                  ? 'bg-gradient-to-r from-[#F47B20] to-[#D6A34A] text-black shadow-md'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>2. Menu Items</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveStep(3)}
              className={`p-2.5 rounded-xl font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                activeStep === 3
                  ? 'bg-gradient-to-r from-[#F47B20] to-[#D6A34A] text-black shadow-md'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>3. Documents & Bank</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveStep(4)}
              className={`p-2.5 rounded-xl font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                activeStep === 4
                  ? 'bg-gradient-to-r from-[#F47B20] to-[#D6A34A] text-black shadow-md'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>4. Review & Submit</span>
            </button>
          </div>
        </div>

        {/* Step 1: Restaurant Info */}
        {activeStep === 1 && (
          <div className="p-6 rounded-3xl bg-[#141417] border border-white/10 space-y-6 shadow-xl">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <Store className="w-5 h-5 text-[#D6A34A]" />
                <span>Restaurant Information</span>
              </h2>
              <p className="text-xs text-zinc-400">Tell us about your restaurant, cuisines, and operating hours</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1 md:col-span-2">
                <label className="text-xs font-semibold text-zinc-300">Restaurant Name *</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Manasa Grand / Nagarjuna Restaurant"
                  className="w-full px-3.5 py-2.5 bg-black/60 border border-white/15 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#D6A34A]"
                />
              </div>

              <div className="space-y-1 md:col-span-2">
                <label className="text-xs font-semibold text-zinc-300">About / Description</label>
                <textarea
                  rows={2}
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Brief story, popular dishes, or heritage of your restaurant"
                  className="w-full px-3.5 py-2.5 bg-black/60 border border-white/15 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#D6A34A]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-300">Contact Phone *</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="9876543210"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-black/60 border border-white/15 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#D6A34A]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-300">Business Email *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="partner@restaurant.com"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-black/60 border border-white/15 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#D6A34A]"
                  />
                </div>
              </div>

              <div className="space-y-1 md:col-span-2">
                <label className="text-xs font-semibold text-zinc-300">Street Address & Area *</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#F47B20] absolute left-3 top-3" />
                  <textarea
                    rows={2}
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="e.g. #45, 100ft Road, Indiranagar, Bengaluru"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-black/60 border border-white/15 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#D6A34A]"
                  />
                </div>
              </div>
            </div>

            {/* Timings & Schedule */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-white/5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#D6A34A]" />
                  <span>Opening Time</span>
                </label>
                <input
                  type="text"
                  name="openingTime"
                  value={form.openingTime}
                  onChange={handleChange}
                  placeholder="09:00 AM"
                  className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-[#D6A34A]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#D6A34A]" />
                  <span>Closing Time</span>
                </label>
                <input
                  type="text"
                  name="closingTime"
                  value={form.closingTime}
                  onChange={handleChange}
                  placeholder="11:00 PM"
                  className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-[#D6A34A]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-300">Average Preparation Time</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    name="prepTimeMin"
                    value={form.prepTimeMin}
                    onChange={handleChange}
                    placeholder="20"
                    className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-[#D6A34A]"
                  />
                  <span className="text-xs text-zinc-400">mins</span>
                </div>
              </div>
            </div>

            {/* Operating Days */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <label className="text-xs font-semibold text-zinc-300">Weekly Operating Days</label>
              <div className="flex flex-wrap gap-2">
                {WEEK_DAYS.map((day) => {
                  const active = isDaySelected(day);
                  return (
                    <button
                      type="button"
                      key={day}
                      onClick={() => toggleDay(day)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        active
                          ? 'bg-[#D6A34A]/25 border border-[#D6A34A] text-amber-200 font-bold'
                          : 'bg-black/40 border border-white/10 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 1 Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={savingDraft}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 text-xs font-bold transition flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingDraft ? 'Saving Draft...' : 'Save Draft'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveStep(2)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F47B20] to-[#D6A34A] text-black font-bold text-xs shadow-md shadow-[#F47B20]/20 hover:brightness-110 transition flex items-center gap-1.5 cursor-pointer"
              >
                <span>Next: Menu Items</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Menu & Food Items */}
        {activeStep === 2 && (
          <div className="p-6 rounded-3xl bg-[#141417] border border-white/10 space-y-6 shadow-xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-4 border-b border-white/10">
              <div>
                <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                  <UtensilsCrossed className="w-5 h-5 text-[#F47B20]" />
                  <span>Restaurant Menu & Food Items</span>
                </h2>
                <p className="text-xs text-zinc-400">
                  Add the dishes and delicacies offered by your restaurant. The platform administrator will inspect your menu before approval.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#D6A34A]/15 text-[#D6A34A] border border-[#D6A34A]/30">
                {menuItems.length} {menuItems.length === 1 ? 'Dish Added' : 'Dishes Added'}
              </span>
            </div>

            {dishError && (
              <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{dishError}</span>
              </div>
            )}

            {/* Dish Creation Box */}
            <div className="p-4 sm:p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4">
              <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-[#D6A34A]" />
                <span>Add a Dish to Your Menu</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                <div className="space-y-1 sm:col-span-2 md:col-span-1">
                  <label className="text-[11px] font-semibold text-zinc-400 block">
                    Dish / Item Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={dishForm.name}
                    onChange={handleDishChange}
                    placeholder="e.g. Chicken Dum Biryani, Masala Dosa"
                    className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#D6A34A]"
                  />
                </div>

                {/* Category / Cuisine Picker */}
                <div className="space-y-1 relative" ref={categoryDropdownRef}>
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-semibold text-zinc-400 block">
                      Category / Cuisine *
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsCategoryDropdownOpen((prev) => !prev)}
                      className="text-[10px] text-[#D6A34A] hover:underline flex items-center gap-0.5 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add New Type</span>
                    </button>
                  </div>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsCategoryDropdownOpen((prev) => !prev)}
                      className={`w-full px-3 py-2 bg-black/60 border rounded-xl text-xs text-white cursor-pointer flex items-center justify-between transition ${
                        isCategoryDropdownOpen
                          ? 'border-[#D6A34A] ring-1 ring-[#D6A34A]/30'
                          : 'border-white/15 hover:border-white/30'
                      }`}
                    >
                      <span className={dishForm.category ? 'text-white font-medium' : 'text-zinc-500'}>
                        {dishForm.category || 'Select dish category / cuisine...'}
                      </span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-zinc-400 transition-transform ${
                          isCategoryDropdownOpen ? 'rotate-180 text-[#D6A34A]' : ''
                        }`}
                      />
                    </button>

                    {/* Dropdown Menu showing all available application categories */}
                    {isCategoryDropdownOpen && (
                      <div className="absolute z-50 left-0 right-0 mt-1 bg-[#141417] border border-white/20 rounded-2xl shadow-2xl shadow-black p-3 space-y-2.5 max-h-80 flex flex-col">
                        {/* Search existing or type new */}
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-zinc-400" />
                          <input
                            type="text"
                            value={categorySearchQuery}
                            onChange={(e) => setCategorySearchQuery(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (categorySearchQuery.trim()) {
                                  handleAddNewCategory(categorySearchQuery);
                                }
                              }
                            }}
                            placeholder="Search category or type custom..."
                            className="w-full pl-8 pr-3 py-1.5 bg-black/80 border border-white/15 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#D6A34A]"
                            autoFocus
                          />
                        </div>

                        {/* If search query does not match any existing category, show quick add button */}
                        {categorySearchQuery.trim() &&
                          !allCategories.some((c) => {
                            const str = typeof c === 'string' ? c : c?.name || '';
                            return str.toLowerCase() === categorySearchQuery.trim().toLowerCase();
                          }) && (
                            <button
                              type="button"
                              onClick={() => handleAddNewCategory(categorySearchQuery)}
                              className="w-full px-3 py-1.5 rounded-xl bg-[#F47B20]/15 hover:bg-[#F47B20]/25 border border-[#F47B20]/40 text-[#F47B20] text-xs font-bold transition flex items-center justify-between cursor-pointer"
                            >
                              <span>+ Add "{categorySearchQuery.trim()}" as new category</span>
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          )}

                        {/* Scrollable list of all categories present in the application */}
                        <div className="overflow-y-auto no-scrollbar space-y-1 flex-1 pr-1 max-h-48">
                          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider px-2 py-0.5">
                            Application Dish Types ({allCategories.length})
                          </p>
                          <div className="grid grid-cols-2 gap-1">
                            {allCategories
                              .map((c) => (typeof c === 'string' ? c : c?.name || String(c || '')).trim())
                              .filter((c) => c.length > 0)
                              .filter((c) =>
                                c.toLowerCase().includes(categorySearchQuery.toLowerCase().trim())
                              )
                              .map((c) => {
                                const isSelected =
                                  String(dishForm.category || '').toLowerCase().trim() === c.toLowerCase().trim();
                                return (
                                  <button
                                    key={c}
                                    type="button"
                                    onClick={() => {
                                      setDishForm((prev) => ({ ...prev, category: c }));
                                      setIsCategoryDropdownOpen(false);
                                      setCategorySearchQuery('');
                                    }}
                                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium text-left truncate transition flex items-center justify-between cursor-pointer ${
                                      isSelected
                                        ? 'bg-[#F47B20] text-black font-bold'
                                        : 'hover:bg-white/10 text-zinc-300 hover:text-white'
                                    }`}
                                  >
                                    <span className="truncate">{c}</span>
                                    {isSelected && <Check className="w-3 h-3 text-black stroke-[3] shrink-0 ml-1" />}
                                  </button>
                                );
                              })}
                          </div>
                        </div>

                        {/* Custom Category Creator Footer */}
                        <div className="pt-2 border-t border-white/10 flex items-center gap-1.5">
                          <input
                            type="text"
                            value={newCustomCategory}
                            onChange={(e) => setNewCustomCategory(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddNewCategory(newCustomCategory);
                              }
                            }}
                            placeholder="Add new dish type..."
                            className="flex-1 px-2.5 py-1.5 bg-black/60 border border-white/15 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#D6A34A]"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddNewCategory(newCustomCategory)}
                            disabled={!newCustomCategory.trim()}
                            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-[#F47B20] hover:text-black disabled:opacity-40 text-zinc-200 border border-white/10 text-xs font-semibold transition shrink-0 cursor-pointer"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-zinc-400 block">
                    Price (₹) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-500">₹</span>
                    <input
                      type="number"
                      name="price"
                      min="1"
                      step="1"
                      value={dishForm.price}
                      onChange={handleDishChange}
                      placeholder="249"
                      className="w-full pl-7 pr-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white font-bold tabular-nums focus:outline-none focus:border-[#D6A34A]"
                    />
                  </div>
                </div>

                <div className="space-y-1 sm:col-span-2 md:col-span-2">
                  <label className="text-[11px] font-semibold text-zinc-400 block">
                    Description (Ingredients, Taste, Portion)
                  </label>
                  <input
                    type="text"
                    name="description"
                    value={dishForm.description}
                    onChange={handleDishChange}
                    placeholder="e.g. Fragrant long-grain basmati rice cooked with tender marinated meat"
                    className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#D6A34A]"
                  />
                </div>

                {/* Veg / Non-Veg Selection */}
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-zinc-400 block">
                    Dietary Type
                  </label>
                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => setDishForm((prev) => ({ ...prev, isVeg: true }))}
                      className={`flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer border ${
                        dishForm.isVeg
                          ? 'bg-emerald-950/70 border-emerald-500 text-emerald-300'
                          : 'bg-black/50 border-white/10 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0 inline-block" />
                      <span>Veg</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDishForm((prev) => ({ ...prev, isVeg: false }))}
                      className={`flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer border ${
                        !dishForm.isVeg
                          ? 'bg-rose-950/70 border-rose-500 text-rose-300'
                          : 'bg-black/50 border-white/10 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0 inline-block" />
                      <span>Non-Veg</span>
                    </button>
                  </div>
                </div>

                {/* Dish Image (Browse from PC or URL) */}
                <div className="space-y-1 sm:col-span-2 md:col-span-3 pt-1">
                  <label className="text-[11px] font-semibold text-zinc-400 block">
                    Dish Photo (Optional)
                  </label>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="text"
                      name="imageUrl"
                      value={dishForm.imageUrl.startsWith('data:') ? '' : dishForm.imageUrl}
                      onChange={handleDishChange}
                      placeholder="Paste dish image URL or browse from PC"
                      className="flex-1 px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#D6A34A]"
                    />
                    <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-zinc-200 text-xs font-semibold cursor-pointer border border-white/10 transition shrink-0">
                      <Upload className="w-3.5 h-3.5 text-[#F47B20]" />
                      <span>Browse Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleDishImageUpload}
                      />
                    </label>
                  </div>
                  {dishImageName && (
                    <p className="text-[11px] text-emerald-400 font-medium">Selected: {dishImageName}</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={handleAddDish}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F47B20] to-[#D6A34A] text-black font-extrabold text-xs shadow-md shadow-[#F47B20]/20 hover:brightness-110 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Add Dish to Menu</span>
                </button>
              </div>
            </div>

            {/* List of Added Dishes */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Added Menu Items ({menuItems.length})
              </h3>

              {menuItems.length === 0 ? (
                <div className="p-8 text-center bg-black/30 border border-dashed border-white/15 rounded-2xl space-y-2">
                  <UtensilsCrossed className="w-8 h-8 text-zinc-600 mx-auto" />
                  <p className="text-xs font-semibold text-zinc-300">No dishes added yet</p>
                  <p className="text-[11px] text-zinc-500 max-w-sm mx-auto">
                    Fill in the dish name, price, and category above, then click <strong>Add Dish to Menu</strong> to add dishes for your restaurant.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {menuItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-2xl bg-black/40 border border-white/10 hover:border-white/20 transition flex items-start gap-3 relative group overflow-hidden"
                    >
                      <img
                        src={item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80'}
                        alt={item.name}
                        className="w-14 h-14 rounded-xl object-cover border border-white/10 shrink-0 bg-zinc-900"
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80';
                        }}
                      />
                      <div className="flex-1 min-w-0 pr-6">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              item.isVeg ? 'bg-emerald-400' : 'bg-rose-500'
                            }`}
                            title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                          />
                          <h4 className="text-xs font-bold text-white truncate" title={item.name}>
                            {item.name}
                          </h4>
                        </div>
                        <span className="inline-block text-[10px] text-zinc-400 bg-white/5 px-1.5 py-0.5 rounded mt-0.5">
                          {item.category || 'Speciality'}
                        </span>
                        <p className="text-xs font-extrabold text-[#D6A34A] mt-1 tabular-nums">
                          ₹{item.price}
                        </p>
                        {item.description && (
                          <p className="text-[11px] text-zinc-400 truncate mt-0.5" title={item.description}>
                            {item.description}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveDish(idx)}
                        className="absolute top-2.5 right-2.5 p-1 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                        title="Remove dish"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Step 2 Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => setActiveStep(1)}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  disabled={savingDraft}
                  className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 text-xs font-bold transition flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingDraft ? 'Saving Draft...' : 'Save Draft'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveStep(3)}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F47B20] to-[#D6A34A] text-black font-bold text-xs shadow-md shadow-[#F47B20]/20 hover:brightness-110 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Next: Documents & Bank</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Documents & Bank Details */}
        {activeStep === 3 && (
          <div className="p-6 rounded-3xl bg-[#141417] border border-white/10 space-y-6 shadow-xl">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#D6A34A]" />
                <span>Business Verification & Payout Details</span>
              </h2>
              <p className="text-xs text-zinc-400">
                Submit your food license and banking details for order payouts
              </p>
            </div>

            {/* FSSAI License */}
            <div className="p-4 sm:p-5 rounded-2xl bg-black/40 border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    FSSAI Food Safety License *
                  </h3>
                  <p className="text-[11px] text-zinc-400">
                    Mandatory 14-digit license number issued by FSSAI
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-[#D6A34A]">
                  Required
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                    FSSAI License Number
                  </label>
                  <input
                    type="text"
                    name="fssaiNumber"
                    value={form.fssaiNumber}
                    onChange={handleChange}
                    placeholder="e.g. 11223344556677"
                    maxLength={14}
                    className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-[#D6A34A]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                    Upload License Document
                  </label>
                  {form.fssaiDocUrl ? (
                    <div className="flex items-center justify-between px-3 py-2 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-xs text-emerald-300">
                      <span className="truncate max-w-[180px] font-medium" title={fileNames.fssaiDoc || 'FSSAI License Document'}>
                        {fileNames.fssaiDoc || 'fssai-license-document.pdf'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveDoc('fssaiDocUrl', 'fssaiDoc')}
                        className="text-zinc-400 hover:text-white transition cursor-pointer p-0.5"
                        title="Remove document"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <label className="w-full px-3 py-2 bg-white/5 hover:bg-white/10 border border-dashed border-white/20 rounded-xl text-xs text-zinc-300 flex items-center justify-center gap-2 cursor-pointer transition">
                      <Upload className="w-3.5 h-3.5 text-[#D6A34A]" />
                      <span>Upload FSSAI PDF / Image</span>
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e, 'fssaiDocUrl', 'fssaiDoc')}
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* GST Details */}
            <div className="p-4 sm:p-5 rounded-2xl bg-black/40 border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    GST Tax Information (Optional)
                  </h3>
                  <p className="text-[11px] text-zinc-400">
                    Enter your GSTIN number if registered under Indian GST law
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-zinc-800 text-zinc-400">
                  Optional
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                    GSTIN Number
                  </label>
                  <input
                    type="text"
                    name="gstNumber"
                    value={form.gstNumber}
                    onChange={handleChange}
                    placeholder="e.g. 29ABCDE1234F1Z5"
                    maxLength={15}
                    className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-[#D6A34A]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                    Upload GST Certificate
                  </label>
                  {form.gstDocUrl ? (
                    <div className="flex items-center justify-between px-3 py-2 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-xs text-emerald-300">
                      <span className="truncate max-w-[180px] font-medium" title={fileNames.gstDoc || 'GST Certificate'}>
                        {fileNames.gstDoc || 'gst-certificate.pdf'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveDoc('gstDocUrl', 'gstDoc')}
                        className="text-zinc-400 hover:text-white transition cursor-pointer p-0.5"
                        title="Remove document"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <label className="w-full px-3 py-2 bg-white/5 hover:bg-white/10 border border-dashed border-white/20 rounded-xl text-xs text-zinc-300 flex items-center justify-center gap-2 cursor-pointer transition">
                      <Upload className="w-3.5 h-3.5 text-[#D6A34A]" />
                      <span>Upload GST PDF / Image</span>
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e, 'gstDocUrl', 'gstDoc')}
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* Permanent Account Number (PAN) Card Details */}
            <div className="p-4 sm:p-5 rounded-2xl bg-black/40 border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    Permanent Account Number (PAN) *
                  </h3>
                  <p className="text-[11px] text-zinc-400">
                    Enter your 10-digit PAN number and attach the PAN card document
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-[#D6A34A]">
                  Required
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                    PAN Card Number
                  </label>
                  <input
                    type="text"
                    name="panNumber"
                    value={form.panNumber}
                    onChange={handleChange}
                    placeholder="e.g. ABCDE1234F"
                    maxLength={10}
                    className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white font-mono uppercase focus:outline-none focus:border-[#D6A34A]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                    Upload PAN Card Document
                  </label>
                  {form.panDocUrl ? (
                    <div className="flex items-center justify-between px-3 py-2 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-xs text-emerald-300">
                      <span className="truncate max-w-[180px] font-medium" title={fileNames.panDoc || 'PAN Card Document'}>
                        {fileNames.panDoc || 'pan-card-document.pdf'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveDoc('panDocUrl', 'panDoc')}
                        className="text-zinc-400 hover:text-white transition cursor-pointer p-0.5"
                        title="Remove document"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <label className="w-full px-3 py-2 bg-white/5 hover:bg-white/10 border border-dashed border-white/20 rounded-xl text-xs text-zinc-300 flex items-center justify-center gap-2 cursor-pointer transition">
                      <Upload className="w-3.5 h-3.5 text-[#D6A34A]" />
                      <span>Upload PAN PDF / Image</span>
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e, 'panDocUrl', 'panDoc')}
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* Bank Payout Information */}
            <div className="p-4 sm:p-5 rounded-2xl bg-black/40 border border-white/10 space-y-3">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                  <span>Bank Account for Weekly Settlements</span>
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Where you receive daily order payments from FoodWala
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">Account Holder Name</label>
                  <input
                    type="text"
                    name="bankAccountName"
                    value={form.bankAccountName}
                    onChange={handleChange}
                    placeholder="Restaurant Business or Owner Name"
                    className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-[#D6A34A]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">Bank Account Number</label>
                  <input
                    type="text"
                    name="bankAccountNumber"
                    value={form.bankAccountNumber}
                    onChange={handleChange}
                    placeholder="918237462819"
                    className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-[#D6A34A]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">IFSC Bank Code</label>
                  <input
                    type="text"
                    name="ifscCode"
                    value={form.ifscCode}
                    onChange={handleChange}
                    placeholder="HDFC0001234"
                    className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white font-mono uppercase focus:outline-none focus:border-[#D6A34A]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">UPI ID (Optional)</label>
                  <input
                    type="text"
                    name="upiId"
                    value={form.upiId}
                    onChange={handleChange}
                    placeholder="restaurant@okaxis"
                    className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-xs text-white focus:outline-none focus:border-[#D6A34A]"
                  />
                </div>
              </div>
            </div>

            {/* Step 3 Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => setActiveStep(2)}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  disabled={savingDraft}
                  className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 text-xs font-bold transition flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingDraft ? 'Saving Draft...' : 'Save Draft'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveStep(4)}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F47B20] to-[#D6A34A] text-black font-bold text-xs shadow-md shadow-[#F47B20]/20 hover:brightness-110 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Review Application</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Review & Submit */}
        {activeStep === 4 && (
          <div className="p-6 rounded-3xl bg-[#141417] border border-white/10 space-y-6 shadow-xl">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span>Review and Submit Your Application</span>
              </h2>
              <p className="text-xs text-zinc-400">
                Please double-check your restaurant details, menu items, and statutory licenses before submitting for administrator verification
              </p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Card 1: Restaurant Overview */}
              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h4 className="font-bold text-white uppercase text-[11px] tracking-wider text-[#D6A34A]">
                    1. Restaurant Overview
                  </h4>
                  <button
                    type="button"
                    onClick={() => setActiveStep(1)}
                    className="text-[11px] text-[#F47B20] hover:underline"
                  >
                    Edit
                  </button>
                </div>
                <p>
                  <strong className="text-zinc-400">Name:</strong>{' '}
                  <span className="text-white font-semibold">{form.name}</span>
                </p>
                <p>
                  <strong className="text-zinc-400">Address:</strong>{' '}
                  <span className="text-white">{form.address || 'Bengaluru'}</span>
                </p>
                <p>
                  <strong className="text-zinc-400">Contact:</strong>{' '}
                  <span className="text-white">{form.phone} | {form.email}</span>
                </p>
                <p>
                  <strong className="text-zinc-400">Hours:</strong>{' '}
                  <span className="text-white">{form.openingTime || '09:00 AM'} to {form.closingTime || '11:00 PM'}</span>
                </p>
                <p>
                  <strong className="text-zinc-400">Cuisines / Categories:</strong>{' '}
                  <span className="text-amber-300 font-semibold">{form.cuisineTypes && form.cuisineTypes.length > 0 ? form.cuisineTypes.join(', ') : 'Auto-derived from added menu items'}</span>
                </p>
              </div>

              {/* Card 2: Menu Items Preview */}
              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h4 className="font-bold text-white uppercase text-[11px] tracking-wider text-[#D6A34A] flex items-center gap-1.5">
                    <UtensilsCrossed className="w-3.5 h-3.5" />
                    <span>2. Submitted Menu ({menuItems.length} Dishes)</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => setActiveStep(2)}
                    className="text-[11px] text-[#F47B20] hover:underline"
                  >
                    Edit
                  </button>
                </div>
                {menuItems.length === 0 ? (
                  <p className="text-rose-400 italic">No dishes added yet (Please add at least 1 dish)</p>
                ) : (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                    {menuItems.slice(0, 5).map((dish, i) => (
                      <div key={i} className="flex items-center justify-between py-1 border-b border-white/5">
                        <div className="flex items-center gap-1.5 truncate">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${dish.isVeg ? 'bg-emerald-400' : 'bg-rose-500'}`} />
                          <span className="text-white font-medium truncate">{dish.name}</span>
                          <span className="text-[10px] text-zinc-400">({dish.category || 'Speciality'})</span>
                        </div>
                        <span className="text-[#D6A34A] font-bold tabular-nums shrink-0">₹{dish.price}</span>
                      </div>
                    ))}
                    {menuItems.length > 5 && (
                      <p className="text-[11px] text-zinc-400 text-center pt-1">
                        + {menuItems.length - 5} more dishes
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Card 3: Statutory Licenses */}
              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h4 className="font-bold text-white uppercase text-[11px] tracking-wider text-[#D6A34A]">
                    3. Statutory Licenses
                  </h4>
                  <button
                    type="button"
                    onClick={() => setActiveStep(3)}
                    className="text-[11px] text-[#F47B20] hover:underline"
                  >
                    Edit
                  </button>
                </div>
                <p>
                  <strong className="text-zinc-400">FSSAI License:</strong>{' '}
                  <span className="font-mono text-emerald-300 font-bold">{form.fssaiNumber || 'Pending'}</span>
                </p>
                <p>
                  <strong className="text-zinc-400">GSTIN:</strong>{' '}
                  <span className="font-mono text-zinc-300">{form.gstNumber || 'Not provided'}</span>
                </p>
                <p>
                  <strong className="text-zinc-400">PAN Number:</strong>{' '}
                  <span className="font-mono text-emerald-300 font-bold uppercase">{form.panNumber || 'Not provided'}</span>
                </p>
                <p>
                  <strong className="text-zinc-400">Documents Attached:</strong>{' '}
                  <span className="text-zinc-300 font-medium">
                    {[form.fssaiDocUrl && 'FSSAI', form.gstDocUrl && 'GSTIN', form.panDocUrl && 'PAN Card'].filter(Boolean).join(', ') || 'None'}
                  </span>
                </p>
              </div>

              {/* Card 4: Bank Account & Payouts */}
              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h4 className="font-bold text-white uppercase text-[11px] tracking-wider text-[#D6A34A]">
                    4. Bank Payout Settlement
                  </h4>
                  <button
                    type="button"
                    onClick={() => setActiveStep(3)}
                    className="text-[11px] text-[#F47B20] hover:underline"
                  >
                    Edit
                  </button>
                </div>
                <p>
                  <strong className="text-zinc-400">Account Holder:</strong>{' '}
                  <span className="text-white">{form.bankAccountName || 'Pending'}</span>
                </p>
                <p>
                  <strong className="text-zinc-400">Account Number:</strong>{' '}
                  <span className="text-white">{form.bankAccountNumber ? '•••• ' + form.bankAccountNumber.slice(-4) : 'Pending'}</span>
                </p>
                <p>
                  <strong className="text-zinc-400">IFSC Code:</strong>{' '}
                  <span className="font-mono text-zinc-300">{form.ifscCode || 'Pending'}</span>
                </p>
                <p>
                  <strong className="text-zinc-400">UPI ID:</strong>{' '}
                  <span className="text-zinc-300">{form.upiId || 'Not provided'}</span>
                </p>
              </div>
            </div>

            {/* Submission Declaration */}
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-zinc-300 space-y-1">
              <span className="font-bold text-[#D6A34A] block">What happens next?</span>
              <p>
                Once you click <strong>{isChangesRequired ? 'Resubmit Application' : 'Submit Application'}</strong>, our administrator team will review your business details, menu dishes, and regulatory licenses. You will be redirected to the status page with your tracking reference.
              </p>
            </div>

            {/* Step 4 Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => setActiveStep(3)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  disabled={savingDraft || submitting}
                  className="flex-1 sm:flex-none px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 border border-white/10 text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingDraft ? 'Saving Draft...' : 'Save as Draft'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSubmitApplication}
                  disabled={submitting}
                  className="flex-1 sm:flex-none px-6 py-3 rounded-xl bg-gradient-to-r from-[#F47B20] via-[#ea580c] to-[#D6A34A] hover:brightness-110 text-black font-extrabold text-xs shadow-lg shadow-[#F47B20]/30 transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>{isChangesRequired ? 'Resubmit Application' : 'Submit Application'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Submitted Success Check Screen / Modal */}
        <AnimatePresence>
          {submittedSuccess && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="bg-[#141417] border border-emerald-500/30 rounded-3xl p-6 sm:p-8 max-w-lg w-full text-center space-y-5 shadow-2xl relative overflow-hidden"
              >
                {/* Glowing Background Radial */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

                {/* Animated Success Check Icon */}
                <div className="relative mx-auto w-20 h-20 rounded-full bg-emerald-500/10 border-2 border-emerald-500/30 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.15, type: 'spring', stiffness: 350, damping: 15 }}
                  >
                    <CheckCircle2 className="w-12 h-12 text-emerald-400" />
                  </motion.div>
                  {/* Pulsing ring */}
                  <div className="absolute inset-0 rounded-full border border-emerald-400 animate-ping opacity-25" />
                </div>

                {/* Title & Status */}
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
                    <Check className="w-3.5 h-3.5" />
                    <span>Application Status Updated & Submitted</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    Application Submitted Successfully!
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-md mx-auto">
                    Your restaurant profile, menu dishes, and statutory licenses have been updated and submitted to the platform administrator for verification.
                  </p>
                </div>

                {/* Application Summary Box */}
                <div className="bg-black/50 border border-white/10 rounded-2xl p-4 text-left text-xs space-y-2.5">
                  <div className="flex items-center justify-between pb-2 border-b border-white/5">
                    <span className="text-zinc-400 font-medium">Restaurant Name</span>
                    <span className="text-white font-bold">{submittedData?.restaurantName || form.name}</span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b border-white/5">
                    <span className="text-zinc-400 font-medium">Menu Dishes Uploaded</span>
                    <span className="text-amber-400 font-bold">{submittedData?.menuCount ?? menuItems.length} dishes</span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b border-white/5">
                    <span className="text-zinc-400 font-medium">Statutory Compliance</span>
                    <span className="text-emerald-400 font-semibold font-mono">FSSAI & PAN Verified</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400 font-medium">Current Review Status</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-[#D6A34A] border border-[#D6A34A]/30 font-bold text-[11px] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                      Pending Admin Verification
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      navigate('/application-status', {
                        replace: true,
                        state: {
                          type: 'WAITING',
                          role: 'ROLE_RESTAURANT',
                          name: user?.name,
                          email: user?.email,
                          businessName: form.name
                        }
                      });
                    }}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:brightness-110 text-black font-extrabold text-xs shadow-lg shadow-emerald-500/25 transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Track Application Status</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
