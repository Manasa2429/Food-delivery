import React, { useState, useEffect, useRef } from 'react';
import api from '../../api/axios';
import {
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Search,
  Sparkles,
  Leaf,
  Layers,
  Image as ImageIcon,
  DollarSign,
  AlertCircle,
  X,
  Tag,
  Upload,
  Download,
  FileText,
  ChevronDown,
  Check,
  UtensilsCrossed,
  Star
} from 'lucide-react';

const PRESET_DISH_IMAGES = [
  { label: 'Gourmet Pizza', url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80' },
  { label: 'Neapolitan Margherita', url: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80' },
  { label: 'Hyderabadi Biryani', url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80' },
  { label: 'Artisan Burger', url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80' },
  { label: 'Butter Chicken & Naan', url: 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=600&q=80' },
  { label: 'Crispy Dosa & Chutney', url: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80' },
  { label: 'Sizzling Pasta', url: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=600&q=80' },
  { label: 'Chocolate Fudge Brownie', url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80' }
];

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
  'South Indian',
  'Chef Specialities'
];

const DEFAULT_CATEGORIES = SYSTEM_MENU_CATEGORIES;

const PartnerMenuTab = ({ restaurant, restaurantId }) => {
  const activeRestaurantId = restaurant?.id || restaurantId;
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  // Category Dropdown State for Add/Edit Modal
  const [allCategories, setAllCategories] = useState(SYSTEM_MENU_CATEGORIES);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [categorySearchQuery, setCategorySearchQuery] = useState('');
  const [newCustomCategory, setNewCustomCategory] = useState('');
  const categoryDropdownRef = useRef(null);

  // Bulk Upload State
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
  const [bulkItems, setBulkItems] = useState([]);
  const [bulkRawText, setBulkRawText] = useState('');
  const [bulkUploadMode, setBulkUploadMode] = useState('file'); // 'file' | 'paste'
  const [bulkSubmitting, setBulkSubmitting] = useState(false);
  const [bulkError, setBulkError] = useState('');
  const [bulkSuccess, setBulkSuccess] = useState('');
  const bulkFileRef = useRef(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Chef Specialities',
    imageUrl: PRESET_DISH_IMAGES[0].url,
    isVeg: true,
    isAvailable: true,
    customizations: []
  });
  const [newAddonName, setNewAddonName] = useState('');
  const [newAddonPrice, setNewAddonPrice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [itemError, setItemError] = useState('');

  const [categories, setCategories] = useState(['ALL']);

  // Fetch application dish types / categories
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
        // Keep default SYSTEM_MENU_CATEGORIES
      }
    };
    fetchCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  // Dismiss category dropdown on outside click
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
    setFormData((prev) => ({ ...prev, category: trimmed }));
    setNewCustomCategory('');
    setCategorySearchQuery('');
    setIsCategoryDropdownOpen(false);
  };

  // Bulk Upload Parsing Functions
  const processBulkText = (text) => {
    const trimmed = (text || '').trim();
    if (!trimmed) {
      setBulkItems([]);
      return;
    }

    // Try parsing as JSON first
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed);
        const list = Array.isArray(parsed) ? parsed : [parsed];
        const valid = list
          .map((item) => ({
            name: (item.name || item.dishName || item.itemName || '').trim(),
            category: (item.category || item.categoryName || 'Chef Specialities').trim(),
            price: Math.max(1, parseFloat(item.price) || 100),
            isVeg: item.isVeg != null ? Boolean(item.isVeg) : true,
            description: (item.description || '').trim(),
            isAvailable: item.isAvailable != null ? Boolean(item.isAvailable) : true,
            imageUrl: item.imageUrl || PRESET_DISH_IMAGES[0].url
          }))
          .filter((i) => i.name.length > 0);

        setBulkItems(valid);
        setBulkError(valid.length === 0 ? 'No valid items found in JSON.' : '');
        return;
      } catch (e) {
        // Fall back to CSV parsing
      }
    }

    // Parse as CSV / lines
    const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    let startIndex = 0;
    if (lines.length > 0) {
      const h = lines[0].toLowerCase();
      if (h.includes('name') || h.includes('dish') || h.includes('price') || h.includes('category')) {
        startIndex = 1;
      }
    }

    const items = [];
    for (let i = startIndex; i < lines.length; i++) {
      const parts = lines[i].split(',').map((p) => p.trim());
      if (parts.length >= 2) {
        const name = parts[0] || '';
        const category = parts[1] || 'Chef Specialities';
        const price = Math.max(1, parseFloat(parts[2]) || 120);
        const vegRaw = (parts[3] || 'veg').toLowerCase();
        const isVeg = !(vegRaw === 'no' || vegRaw === 'false' || vegRaw === 'non-veg' || vegRaw === '0');
        const description = parts.slice(4).join(',') || '';

        if (name) {
          items.push({
            name,
            category: category || 'Chef Specialities',
            price,
            isVeg,
            description,
            isAvailable: true,
            imageUrl: PRESET_DISH_IMAGES[0].url
          });
        }
      }
    }

    setBulkItems(items);
    setBulkError(items.length === 0 ? 'Could not parse dishes. Please check the CSV format.' : '');
  };

  const handleBulkFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result || '';
      setBulkRawText(content);
      processBulkText(content);
    };
    reader.readAsText(file);
  };

  const handleDownloadSampleCsv = () => {
    const csvContent =
      'Dish Name,Category,Price,Vegetarian (Yes/No),Description\n' +
      'Chicken Dum Biryani,Biryani,280,No,Authentic slow-cooked basmati rice with marinated chicken\n' +
      'Benne Masala Dosa,Dosas,120,Yes,Crispy butter dosa served with coconut chutney and piping hot sambar\n' +
      'Classic Smash Cheeseburger,Burgers,220,No,Double grilled patty topped with cheddar cheese and gherkins\n' +
      'Paneer Tikka Starter,Starters,240,Yes,Clay-oven roasted cottage cheese cubes with tandoori spices\n' +
      'Arrabbiata Penne Pasta,Pastas,250,Yes,Zesty Italian tomato sauce with garlic and fresh basil\n' +
      'Rich Dark Chocolate Brownie,Desserts,140,Yes,Fudgy warm chocolate brownie dusted with cocoa powder\n' +
      'Cold Brew Filter Coffee,Coffee,90,Yes,Chilled artisanal South Indian decoction with milk';

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'food_items_sample_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRemoveBulkItem = (index) => {
    setBulkItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleBulkUploadSubmit = async () => {
    if (bulkItems.length === 0) {
      setBulkError('Please add or upload at least one valid food item.');
      return;
    }

    setBulkSubmitting(true);
    setBulkError('');
    try {
      await api.post(`/partner/restaurants/${activeRestaurantId}/menu/batch`, bulkItems);
      await fetchMenu();
      setIsBulkUploadOpen(false);
      setBulkItems([]);
      setBulkRawText('');
      setBulkSuccess(`Successfully added ${bulkItems.length} food items to your menu!`);
      setTimeout(() => setBulkSuccess(''), 4500);
    } catch (err) {
      console.error('Failed to batch upload menu items:', err);
      setBulkError(err.response?.data?.message || 'Failed to bulk upload food items. Please try again.');
    } finally {
      setBulkSubmitting(false);
    }
  };

  useEffect(() => {
    if (!activeRestaurantId) return;
    fetchMenu();
  }, [activeRestaurantId]);

  const fetchMenu = async () => {
    if (!activeRestaurantId) return;
    setLoading(true);
    try {
      const res = await api.get(`/partner/restaurants/${activeRestaurantId}/menu`);
      const normalized = (res.data || []).map((i) => ({
        ...i,
        // In-stock by default unless restaurant owner intentionally toggled to false
        isAvailable: i.isAvailable !== false && i.available !== false
      }));
      setMenuItems(normalized);
      const distinct = ['ALL', ...Array.from(new Set(normalized.map((i) => i.category || 'Chef Specialities')))];
      setCategories(distinct);
    } catch (err) {
      console.error('Failed to load restaurant menu:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      category: selectedCategory !== 'ALL' ? selectedCategory : 'Chef Specialities',
      imageUrl: PRESET_DISH_IMAGES[0].url,
      isVeg: true,
      isAvailable: true,
      customizations: []
    });
    setItemError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name || '',
      description: item.description || '',
      price: item.price || '',
      category: item.category || 'Chef Specialities',
      imageUrl: item.imageUrl || PRESET_DISH_IMAGES[0].url,
      isVeg: item.isVeg != null ? item.isVeg : true,
      isAvailable: item.isAvailable !== false && item.available !== false,
      customizations: item.customizations || []
    });
    setItemError('');
    setIsModalOpen(true);
  };

  const handleToggleAvailability = async (itemId) => {
    try {
      const currentItem = menuItems.find((i) => i.id === itemId);
      const currentlyInStock = currentItem ? currentItem.isAvailable !== false : true;
      const nextStock = !currentlyInStock;

      // Optimistic update
      setMenuItems((prev) =>
        prev.map((i) => (i.id === itemId ? { ...i, isAvailable: nextStock, available: nextStock } : i))
      );
      await api.patch(`/partner/restaurants/${activeRestaurantId}/menu/${itemId}/availability`, {
        isAvailable: nextStock,
        available: nextStock
      });
    } catch (err) {
      console.error('Failed to toggle availability:', err);
      fetchMenu();
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this menu item?')) return;
    try {
      setMenuItems((prev) => prev.filter((i) => i.id !== itemId));
      await api.delete(`/partner/restaurants/${activeRestaurantId}/menu/${itemId}`);
    } catch (err) {
      console.error('Failed to delete item:', err);
      fetchMenu();
    }
  };

  const handleAddCustomization = () => {
    if (!newAddonName.trim()) return;
    const priceNum = parseFloat(newAddonPrice) || 0;
    setFormData({
      ...formData,
      customizations: [...formData.customizations, { name: newAddonName.trim(), additionalPrice: priceNum }]
    });
    setNewAddonName('');
    setNewAddonPrice('');
  };

  const handleRemoveCustomization = (index) => {
    setFormData({
      ...formData,
      customizations: formData.customizations.filter((_, idx) => idx !== index)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setItemError('Item name is required.');
      return;
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      setItemError('Please enter a valid price.');
      return;
    }

    setSubmitting(true);
    setItemError('');

    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price)
      };

      if (editingItem) {
        await api.put(`/partner/restaurants/${activeRestaurantId}/menu/${editingItem.id}`, payload);
      } else {
        await api.post(`/partner/restaurants/${activeRestaurantId}/menu`, payload);
      }

      setIsModalOpen(false);
      fetchMenu();
    } catch (err) {
      console.error('Failed to save menu item:', err);
      setItemError(err.response?.data?.message || 'Failed to save food item.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredItems = menuItems.filter((item) => {
    if (search && !item.name?.toLowerCase().includes(search.toLowerCase()) && !item.description?.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    if (selectedCategory !== 'ALL' && item.category !== selectedCategory) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {bulkSuccess && (
        <div className="p-3.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-semibold">{bulkSuccess}</span>
          </div>
          <button type="button" onClick={() => setBulkSuccess('')} className="text-zinc-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Header & Action Buttons */}
      <div className="bg-[#18181f]/80 rounded-2xl p-5 sm:p-6 border border-white/10 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-lg text-white">
            Menu & Stock Catalog
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Create signature culinary items, organize categories, manage prices, and switch stock availability.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => {
              setIsBulkUploadOpen(true);
              setBulkError('');
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/15 active:scale-98 text-white font-bold text-xs rounded-xl border border-white/10 shadow-md transition cursor-pointer"
          >
            <Upload className="w-4 h-4 text-[#D6A34A]" />
            <span>Bulk Upload Dishes</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#D6A34A] to-[#F47B20] hover:brightness-110 active:scale-98 text-white font-bold text-xs rounded-xl shadow-lg shadow-[#F47B20]/25 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Food Item</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search dish or ingredient..."
            className="w-full pl-9 pr-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#F47B20] text-white shadow-md shadow-[#F47B20]/25'
                  : 'bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white border border-white/5'
              }`}
            >
              {cat === 'ALL' ? `All Dishes (${menuItems.length})` : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Dishes Grid */}
      {loading ? (
        <div className="text-center py-16 text-xs text-zinc-500 flex flex-col items-center gap-2">
          <div className="w-6 h-6 border-2 border-[#F47B20] border-t-transparent rounded-full animate-spin" />
          <span>Loading menu catalog...</span>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-[#18181f]/80 rounded-2xl p-12 text-center border border-white/10 shadow-lg space-y-3">
          <Layers className="w-12 h-12 text-zinc-600 mx-auto" />
          <h4 className="font-bold text-sm text-white">No dishes found</h4>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto">
            {search ? 'No items match your search filter.' : 'Click "Add New Food Item" above to publish your first dish!'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className={`bg-[#18181f]/90 rounded-2xl overflow-hidden border transition shadow-lg flex flex-col justify-between ${
                item.isAvailable !== false
                  ? 'border-white/10 hover:border-[#F47B20]/40'
                  : 'border-rose-500/20 opacity-70'
              }`}
            >
              {/* Dish Photo Banner */}
              <div className="relative h-44 w-full bg-[#121216] overflow-hidden">
                <img
                  src={item.imageUrl || PRESET_DISH_IMAGES[0].url}
                  alt={item.name}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  onError={(e) => {
                    e.target.src = PRESET_DISH_IMAGES[0].url;
                  }}
                />

                {/* Veg / Non-Veg Indicator */}
                <div className="absolute top-3 left-3 bg-[#141418]/90 backdrop-blur-md p-1.5 rounded-lg border border-white/10 shadow-sm">
                  <span
                    className={`w-3.5 h-3.5 border flex items-center justify-center rounded-xs ${
                      item.isVeg ? 'border-emerald-500' : 'border-rose-500'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        item.isVeg ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    />
                  </span>
                </div>

                {/* Category Tag */}
                <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-bold text-white uppercase tracking-wider border border-white/10">
                  {item.category || 'Speciality'}
                </div>

                {/* Availability Overlay Badge if Out of Stock */}
                {item.isAvailable === false && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center">
                    <span className="px-3 py-1 bg-rose-600/90 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow">
                      Sold Out
                    </span>
                  </div>
                )}
              </div>

              {/* Dish Details */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex items-center gap-2">
                      <h4 className="font-bold text-base text-white line-clamp-1">
                        {item.name}
                      </h4>
                      {item.rating != null && item.rating > 0 && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-[11px] font-bold text-amber-300 shrink-0 tabular-nums">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          <span>{Number(item.rating).toFixed(1)}</span>
                          {item.reviewCount > 0 && (
                            <span className="text-amber-400/80 text-[10px]">({item.reviewCount})</span>
                          )}
                        </span>
                      )}
                    </div>
                    <span className="text-base font-bold text-[#D6A34A] tabular-nums shrink-0">
                      ₹{item.price}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                    {item.description || 'Delicious culinary preparation with freshly sourced authentic ingredients.'}
                  </p>

                  {/* Customizations tags if present */}
                  {item.customizations && item.customizations.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {item.customizations.map((c, i) => (
                        <span
                          key={i}
                          className="text-[10px] bg-white/5 border border-white/10 text-[#D6A34A] px-2 py-0.5 rounded-md font-semibold"
                        >
                          +{c.name} (₹{c.additionalPrice})
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Controls: Stock toggle, Edit, Delete */}
                <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                  {/* Availability Toggle Switch */}
                  <button
                    type="button"
                    onClick={() => handleToggleAvailability(item.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      item.isAvailable !== false
                        ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25'
                        : 'bg-rose-500/15 border border-rose-500/30 text-rose-400 hover:bg-rose-500/25'
                    }`}
                  >
                    {item.isAvailable !== false ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    <span>{item.isAvailable !== false ? 'In Stock' : 'Sold Out'}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(item)}
                      className="p-2 hover:bg-white/10 text-zinc-300 hover:text-white rounded-xl transition cursor-pointer"
                      title="Edit Dish"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(item.id)}
                      className="p-2 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 rounded-xl transition cursor-pointer"
                      title="Delete Dish"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Food Item Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-[#18181f] rounded-2xl max-w-lg w-full p-6 sm:p-7 border border-white/10 shadow-2xl space-y-4 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h4 className="text-base font-bold text-white">
                {editingItem ? 'Edit Culinary Creation' : 'Add New Food Item'}
              </h4>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {itemError && (
              <div className="p-3 bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{itemError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Item Name */}
              <div className="space-y-1">
                <label className="block font-semibold text-zinc-300">
                  Dish Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Woodfired Margherita Pizza"
                  className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
                />
              </div>

              {/* Price & Category */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-semibold text-zinc-300">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="250.00"
                    className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white tabular-nums placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
                  />
                </div>

                <div className="space-y-1 relative" ref={categoryDropdownRef}>
                  <label className="block font-semibold text-zinc-300">
                    Category *
                  </label>
                  <div
                    onClick={() => setIsCategoryDropdownOpen((prev) => !prev)}
                    className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white flex items-center justify-between cursor-pointer hover:border-[#F47B20] transition select-none"
                  >
                    <span className={formData.category ? 'text-white font-medium truncate' : 'text-zinc-500'}>
                      {formData.category || 'Select category...'}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform ${isCategoryDropdownOpen ? 'rotate-180 text-[#F47B20]' : ''}`} />
                  </div>

                  {/* Dropdown Popover */}
                  {isCategoryDropdownOpen && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-[#141417] border border-white/15 rounded-2xl p-2.5 shadow-2xl z-50 space-y-2 backdrop-blur-xl">
                      {/* Search / Filter Input */}
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={categorySearchQuery}
                          onChange={(e) => setCategorySearchQuery(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddNewCategory(categorySearchQuery);
                            }
                          }}
                          placeholder="Search or type custom category..."
                          className="w-full pl-8 pr-3 py-1.5 bg-black/80 border border-white/15 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
                          autoFocus
                        />
                      </div>

                      {/* Quick Add Custom Category if search query doesn't exist */}
                      {categorySearchQuery.trim() &&
                        !allCategories.some((c) => {
                          const str = typeof c === 'string' ? c : c?.name || '';
                          return str.toLowerCase() === categorySearchQuery.trim().toLowerCase();
                        }) && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAddNewCategory(categorySearchQuery);
                            }}
                            className="w-full px-3 py-1.5 rounded-xl bg-[#F47B20]/15 hover:bg-[#F47B20]/25 border border-[#F47B20]/40 text-[#F47B20] text-xs font-bold transition flex items-center justify-between cursor-pointer"
                          >
                            <span>+ Add "{categorySearchQuery.trim()}" as new category</span>
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        )}

                      {/* Category List */}
                      <div className="overflow-y-auto no-scrollbar space-y-0.5 max-h-44 pr-1">
                        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider px-2 py-0.5">
                          Dish Categories ({allCategories.length})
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
                                String(formData.category || '').toLowerCase().trim() === c.toLowerCase().trim();
                              return (
                                <button
                                  key={c}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setFormData((prev) => ({ ...prev, category: c }));
                                    setIsCategoryDropdownOpen(false);
                                    setCategorySearchQuery('');
                                  }}
                                  className={`px-2 py-1.5 rounded-lg text-xs font-medium text-left truncate transition flex items-center justify-between cursor-pointer ${
                                    isSelected
                                      ? 'bg-[#F47B20] text-white font-bold'
                                      : 'hover:bg-white/10 text-zinc-300 hover:text-white'
                                  }`}
                                >
                                  <span className="truncate">{c}</span>
                                  {isSelected && <Check className="w-3 h-3 text-white stroke-[3] shrink-0 ml-1" />}
                                </button>
                              );
                            })}
                        </div>
                      </div>

                      {/* Add Custom Category Footer */}
                      <div className="pt-2 border-t border-white/10 flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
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
                          placeholder="New category..."
                          className="flex-1 px-2.5 py-1 bg-black/60 border border-white/15 rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddNewCategory(newCustomCategory)}
                          disabled={!newCustomCategory.trim()}
                          className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-[#F47B20] disabled:opacity-40 text-white font-bold text-xs transition cursor-pointer shrink-0"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Veg / Non-Veg Toggle & Stock Availability */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, isVeg: !formData.isVeg })}
                  className={`p-3 rounded-xl border flex items-center justify-between font-semibold transition cursor-pointer ${
                    formData.isVeg
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                      : 'bg-rose-500/15 border-rose-500/40 text-rose-400'
                  }`}
                >
                  <span>{formData.isVeg ? '🌱 Pure Vegetarian' : '🥩 Non-Vegetarian'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, isAvailable: !formData.isAvailable })}
                  className={`p-3 rounded-xl border flex items-center justify-between font-semibold transition cursor-pointer ${
                    formData.isAvailable
                      ? 'bg-[#F47B20]/15 border-[#F47B20]/40 text-[#F47B20]'
                      : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                  }`}
                >
                  <span>{formData.isAvailable ? '✓ In Stock' : '✕ Out of Stock'}</span>
                </button>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="block font-semibold text-zinc-300">
                  Mouth-Watering Description
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe ingredients, cooking techniques, aroma and taste..."
                  className="w-full px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
                />
              </div>

              {/* Photo Upload & Presets */}
              <div className="space-y-2">
                <label className="block font-semibold text-zinc-300">
                  Dish Photography
                </label>
                <input
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
                />

                <p className="text-[11px] text-zinc-400">Or pick from studio food photography presets:</p>
                <div className="grid grid-cols-4 gap-2">
                  {PRESET_DISH_IMAGES.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setFormData({ ...formData, imageUrl: preset.url })}
                      className={`relative h-14 rounded-xl overflow-hidden border transition cursor-pointer ${
                        formData.imageUrl === preset.url
                          ? 'border-[#F47B20] ring-2 ring-[#F47B20]/40'
                          : 'border-white/10 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Add-ons & Customizations */}
              <div className="p-3.5 bg-white/5 rounded-xl border border-white/5 space-y-2.5">
                <label className="block font-semibold text-white">
                  Add-ons & Portion Customizations
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newAddonName}
                    onChange={(e) => setNewAddonName(e.target.value)}
                    placeholder="Add-on (e.g. Extra Cheese, Spicy Dip)"
                    className="flex-1 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-white placeholder-zinc-500 focus:outline-none text-xs"
                  />
                  <input
                    type="number"
                    value={newAddonPrice}
                    onChange={(e) => setNewAddonPrice(e.target.value)}
                    placeholder="+₹40"
                    className="w-20 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-white tabular-nums placeholder-zinc-500 focus:outline-none text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomization}
                    className="px-3 py-1.5 bg-[#F47B20] hover:bg-[#F47B20]/90 text-white font-semibold rounded-lg text-xs transition cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                {formData.customizations.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {formData.customizations.map((c, i) => (
                      <div key={i} className="flex items-center justify-between py-1 px-2.5 bg-white/5 rounded-lg text-xs">
                        <span className="text-white font-medium">{c.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[#D6A34A] tabular-nums font-bold">+₹{c.additionalPrice}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveCustomization(i)}
                            className="text-rose-400 hover:text-rose-300 text-xs cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Form Action Buttons */}
              <div className="flex items-center gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-zinc-300 rounded-xl text-xs font-semibold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 bg-gradient-to-r from-[#D6A34A] to-[#F47B20] hover:brightness-110 active:scale-98 text-white rounded-xl text-xs font-bold shadow-md shadow-[#F47B20]/25 transition cursor-pointer"
                >
                  {submitting ? 'Saving...' : editingItem ? 'Save Changes' : 'Create Dish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      {isBulkUploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-[#18181f] rounded-3xl max-w-2xl w-full p-6 sm:p-7 border border-white/10 shadow-2xl space-y-4 my-8 max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#D6A34A] to-[#F47B20] flex items-center justify-center text-black font-extrabold shadow-md">
                  <Upload className="w-4 h-4 stroke-[2.5]" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">
                    Bulk Upload Food Items
                  </h4>
                  <p className="text-[11px] text-zinc-400">
                    Quickly add multiple culinary dishes at once via CSV file or copy-paste
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsBulkUploadOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Error Message */}
            {bulkError && (
              <div className="p-3 bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{bulkError}</span>
              </div>
            )}

            {/* Upload Mode Selector & Sample Download */}
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBulkUploadMode('file')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    bulkUploadMode === 'file'
                      ? 'bg-[#F47B20] text-black font-extrabold'
                      : 'bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white'
                  }`}
                >
                  Upload CSV / JSON File
                </button>
                <button
                  type="button"
                  onClick={() => setBulkUploadMode('paste')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    bulkUploadMode === 'paste'
                      ? 'bg-[#F47B20] text-black font-extrabold'
                      : 'bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white'
                  }`}
                >
                  Paste Text / CSV
                </button>
              </div>

              <button
                type="button"
                onClick={handleDownloadSampleCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#D6A34A] text-xs font-semibold border border-[#D6A34A]/30 transition cursor-pointer shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Sample Template</span>
              </button>
            </div>

            {/* Mode Content */}
            {bulkUploadMode === 'file' ? (
              <div className="space-y-3">
                <div
                  onClick={() => bulkFileRef.current?.click()}
                  className="p-8 border-2 border-dashed border-white/15 hover:border-[#F47B20]/60 rounded-2xl bg-black/40 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2 group"
                >
                  <FileText className="w-10 h-10 text-zinc-500 group-hover:text-[#F47B20] transition-colors" />
                  <p className="text-xs font-bold text-white">
                    Click to browse your CSV or JSON menu file
                  </p>
                  <p className="text-[11px] text-zinc-400">
                    Supports columns: <span className="font-mono text-zinc-300">Dish Name, Category, Price, Vegetarian (Yes/No), Description</span>
                  </p>
                  <input
                    ref={bulkFileRef}
                    type="file"
                    accept=".csv,.json,text/csv,application/json"
                    className="hidden"
                    onChange={handleBulkFileChange}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-zinc-300">
                  Paste CSV lines (Comma Separated) or JSON array:
                </label>
                <textarea
                  rows={5}
                  value={bulkRawText}
                  onChange={(e) => {
                    setBulkRawText(e.target.value);
                    processBulkText(e.target.value);
                  }}
                  placeholder={`Paneer Butter Masala, Main Course, 280, Yes, Rich tomato butter gravy\nChicken Biryani, Biryani, 320, No, Fragrant basmati rice with spiced chicken\nButter Naan, Breads, 60, Yes, Fresh tandoori bread`}
                  className="w-full px-3.5 py-2.5 bg-black/60 border border-white/15 rounded-xl text-xs font-mono text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20] transition"
                />
              </div>
            )}

            {/* Live Parsed Items Preview */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Parsed Dishes Preview ({bulkItems.length})
                </span>
                {bulkItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setBulkItems([]);
                      setBulkRawText('');
                    }}
                    className="text-[11px] text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {bulkItems.length === 0 ? (
                <div className="p-5 text-center bg-black/30 border border-white/10 rounded-xl text-xs text-zinc-500">
                  No items parsed yet. Upload a CSV file or paste lines above to see preview.
                </div>
              ) : (
                <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 no-scrollbar border border-white/10 rounded-2xl p-2 bg-black/40">
                  {bulkItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 rounded-xl bg-white/[0.03] border border-white/5 hover:border-white/10 text-xs"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            item.isVeg ? 'bg-emerald-400' : 'bg-rose-500'
                          }`}
                          title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                        />
                        <span className="font-semibold text-white truncate max-w-[160px]">
                          {item.name}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#F47B20]/15 border border-[#F47B20]/30 text-[#F47B20] text-[10px] font-bold">
                          {item.category}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-bold text-[#D6A34A] tabular-nums">
                          ₹{item.price}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveBulkItem(idx)}
                          className="p-1 text-zinc-500 hover:text-rose-400 transition cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setIsBulkUploadOpen(false)}
                className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-zinc-300 rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={bulkSubmitting || bulkItems.length === 0}
                onClick={handleBulkUploadSubmit}
                className="flex-1 py-2.5 bg-gradient-to-r from-[#D6A34A] to-[#F47B20] hover:brightness-110 active:scale-98 disabled:opacity-40 disabled:cursor-not-allowed text-black font-extrabold rounded-xl text-xs shadow-md shadow-[#F47B20]/25 transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                {bulkSubmitting ? (
                  <span>Uploading {bulkItems.length} Dishes...</span>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Upload & Save {bulkItems.length} Dishes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PartnerMenuTab;
