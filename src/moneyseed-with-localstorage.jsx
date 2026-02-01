import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { PlusCircle, TrendingUp, TrendingDown, Wallet, Calendar, AlertCircle, X, Edit2, Trash2, Download, Upload, RefreshCcw } from 'lucide-react';

const MoneySeed = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('expense');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [editingItem, setEditingItem] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [showSettings, setShowSettings] = useState(false);

  // Initialize data from localStorage or use default data
  const getInitialExpenses = () => {
    const saved = localStorage.getItem('moneyseed_expenses');
    if (saved) {
      return JSON.parse(saved);
    }
    return [
      { id: 1, amount: 45000, date: '2026-02-01', category: 'food', detail: 'Trà sữa trân châu', location: 'Quán ngoài', note: 'Đi với bạn' },
      { id: 2, amount: 15000, date: '2026-02-01', category: 'transport', detail: 'Xe buýt', location: '', note: 'Đi học' },
      { id: 3, amount: 120000, date: '2026-01-28', category: 'entertainment', detail: 'Vé xem phim Avatar 3', location: '', note: '' },
      { id: 4, amount: 25000, date: '2026-01-27', category: 'food', detail: 'Bánh mì', location: 'Căn-tin', note: '' },
      { id: 5, amount: 50000, date: '2026-01-25', category: 'study', detail: '2 quyển vở', location: '', note: '' },
    ];
  };

  const getInitialIncomes = () => {
    const saved = localStorage.getItem('moneyseed_incomes');
    if (saved) {
      return JSON.parse(saved);
    }
    return [
      { id: 1, amount: 500000, date: '2026-02-01', source: 'parents', description: 'Tiền tiêu vặt tháng 2' },
      { id: 2, amount: 800000, date: '2026-01-15', source: 'parttime', description: 'Lương bán trà sữa tháng 1' },
      { id: 3, amount: 1000000, date: '2026-01-10', source: 'scholarship', description: 'Học bổng HK1' },
    ];
  };

  const getInitialMonthlyLimit = () => {
    const saved = localStorage.getItem('moneyseed_monthly_limit');
    return saved ? parseInt(saved) : 1200000;
  };

  // Data states
  const [expenses, setExpenses] = useState(getInitialExpenses);
  const [incomes, setIncomes] = useState(getInitialIncomes);
  const [monthlyLimit, setMonthlyLimit] = useState(getInitialMonthlyLimit);

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem('moneyseed_expenses', JSON.stringify(expenses));
    console.log('💾 Expenses saved to localStorage:', expenses.length, 'items');
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('moneyseed_incomes', JSON.stringify(incomes));
    console.log('💾 Incomes saved to localStorage:', incomes.length, 'items');
  }, [incomes]);

  useEffect(() => {
    localStorage.setItem('moneyseed_monthly_limit', monthlyLimit.toString());
    console.log('💾 Monthly limit saved to localStorage:', monthlyLimit);
  }, [monthlyLimit]);

  // Categories configuration
  const expenseCategories = {
    food: { name: 'Ăn uống', icon: '🍜', color: '#FF6B6B', needsDetail: true, needsLocation: true },
    transport: { name: 'Đi lại', icon: '⛽', color: '#4ECDC4', needsDetail: true, needsLocation: false },
    study: { name: 'Học tập', icon: '📚', color: '#45B7D1', needsDetail: true, needsLocation: false },
    entertainment: { name: 'Giải trí', icon: '🎮', color: '#FFA07A', needsDetail: true, needsLocation: false },
    other: { name: 'Khác', icon: '🧩', color: '#95A5A6', needsDetail: true, needsLocation: false }
  };

  const incomeCategories = {
    parents: { name: 'Tiền bố mẹ cho', icon: '👨‍👩‍👧' },
    parttime: { name: 'Lương làm thêm', icon: '💼' },
    scholarship: { name: 'Học bổng', icon: '🎓' },
    gift: { name: 'Lì xì', icon: '🧧' },
    other: { name: 'Khác', icon: '💡' }
  };

  // Calculate statistics
  const getMonthlyData = () => {
    const monthExpenses = expenses.filter(e => {
      const date = new Date(e.date);
      return date.getMonth() === selectedMonth && date.getFullYear() === selectedYear;
    });
    
    const monthIncomes = incomes.filter(i => {
      const date = new Date(i.date);
      return date.getMonth() === selectedMonth && date.getFullYear() === selectedYear;
    });

    const totalExpense = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
    const totalIncome = monthIncomes.reduce((sum, i) => sum + i.amount, 0);
    const balance = totalIncome - totalExpense;

    return { monthExpenses, monthIncomes, totalExpense, totalIncome, balance };
  };

  const getPreviousMonthData = () => {
    let prevMonth = selectedMonth - 1;
    let prevYear = selectedYear;
    if (prevMonth < 0) {
      prevMonth = 11;
      prevYear -= 1;
    }

    const prevExpenses = expenses.filter(e => {
      const date = new Date(e.date);
      return date.getMonth() === prevMonth && date.getFullYear() === prevYear;
    });

    return prevExpenses.reduce((sum, e) => sum + e.amount, 0);
  };

  const getCategoryData = () => {
    const { monthExpenses } = getMonthlyData();
    const categoryTotals = {};

    monthExpenses.forEach(e => {
      if (!categoryTotals[e.category]) {
        categoryTotals[e.category] = 0;
      }
      categoryTotals[e.category] += e.amount;
    });

    return Object.keys(categoryTotals).map(key => ({
      name: expenseCategories[key].name,
      value: categoryTotals[key],
      color: expenseCategories[key].color
    }));
  };

  const getMonthlyTrend = () => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      let month = selectedMonth - i;
      let year = selectedYear;
      if (month < 0) {
        month += 12;
        year -= 1;
      }

      const monthExpenses = expenses.filter(e => {
        const date = new Date(e.date);
        return date.getMonth() === month && date.getFullYear() === year;
      });

      const monthIncomes = incomes.filter(i => {
        const date = new Date(i.date);
        return date.getMonth() === month && date.getFullYear() === year;
      });

      months.push({
        month: `T${month + 1}`,
        chi: monthExpenses.reduce((sum, e) => sum + e.amount, 0),
        thu: monthIncomes.reduce((sum, i) => sum + i.amount, 0)
      });
    }
    return months;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  const { totalExpense, totalIncome, balance, monthExpenses, monthIncomes } = getMonthlyData();
  const prevMonthExpense = getPreviousMonthData();
  const expenseChange = prevMonthExpense > 0 ? ((totalExpense - prevMonthExpense) / prevMonthExpense * 100).toFixed(1) : 0;
  const budgetUsed = (totalExpense / monthlyLimit * 100).toFixed(1);

  // Form component with local state
  const ExpenseIncomeForm = () => {
    const [amount, setAmount] = useState(editingItem ? editingItem.amount.toString() : '');
    const [date, setDate] = useState(editingItem ? editingItem.date : new Date().toISOString().split('T')[0]);
    const [category, setCategory] = useState(editingItem ? (modalType === 'expense' ? editingItem.category : editingItem.source) : '');
    const [detail, setDetail] = useState(editingItem && modalType === 'expense' ? editingItem.detail : '');
    const [location, setLocation] = useState(editingItem && modalType === 'expense' ? (editingItem.location || '') : '');
    const [note, setNote] = useState(editingItem ? (modalType === 'expense' ? (editingItem.note || '') : (editingItem.description || '')) : '');

    const handleFormSubmit = (e) => {
      e.preventDefault();
      
      console.log('✅ Submit triggered!');
      console.log('📊 Form data:', { amount, date, category, detail, location, note });

      if (modalType === 'expense') {
        if (!detail.trim()) {
          alert('Vui lòng nhập chi tiết!');
          return;
        }

        if (editingItem) {
          console.log('📝 Updating expense...');
          setExpenses(expenses.map(exp => 
            exp.id === editingItem.id 
              ? {
                  id: exp.id,
                  amount: parseFloat(amount),
                  date: date,
                  category: category,
                  detail: detail,
                  location: location,
                  note: note
                }
              : exp
          ));
        } else {
          console.log('➕ Adding new expense...');
          const newExpense = {
            id: Date.now(),
            amount: parseFloat(amount),
            date: date,
            category: category,
            detail: detail,
            location: location,
            note: note
          };
          setExpenses([newExpense, ...expenses]);
        }
      } else {
        if (editingItem) {
          console.log('📝 Updating income...');
          setIncomes(incomes.map(inc => 
            inc.id === editingItem.id
              ? {
                  id: inc.id,
                  amount: parseFloat(amount),
                  date: date,
                  source: category,
                  description: note
                }
              : inc
          ));
        } else {
          console.log('➕ Adding new income...');
          const newIncome = {
            id: Date.now(),
            amount: parseFloat(amount),
            date: date,
            source: category,
            description: note
          };
          setIncomes([newIncome, ...incomes]);
        }
      }

      console.log('🎉 Data saved successfully!');
      setShowModal(false);
      setEditingItem(null);
    };

    return (
      <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Số tiền *</label>
          <input
            type="number"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 outline-none"
            placeholder="Nhập số tiền..."
            min="0"
            step="1000"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Ngày *</label>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            {modalType === 'expense' ? 'Danh mục chi *' : 'Nguồn thu *'}
          </label>
          <select
            required
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setDetail('');
              setLocation('');
            }}
            className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 outline-none"
          >
            <option value="">-- Chọn {modalType === 'expense' ? 'danh mục' : 'nguồn thu'} --</option>
            {modalType === 'expense' 
              ? Object.keys(expenseCategories).map(key => (
                  <option key={key} value={key}>
                    {expenseCategories[key].icon} {expenseCategories[key].name}
                  </option>
                ))
              : Object.keys(incomeCategories).map(key => (
                  <option key={key} value={key}>
                    {incomeCategories[key].icon} {incomeCategories[key].name}
                  </option>
                ))
            }
          </select>
        </div>

        {modalType === 'expense' && category && expenseCategories[category] && expenseCategories[category].needsDetail && (
          <div>
            <label className="block text-sm font-medium mb-2">
              {category === 'food' ? 'Tên món *' : 'Chi tiết *'}
            </label>
            <input
              type="text"
              required
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 outline-none"
              placeholder={category === 'food' ? 'VD: Trà sữa trân châu' : 'VD: Xe buýt, Vở...'}
            />
          </div>
        )}

        {modalType === 'expense' && category && expenseCategories[category] && expenseCategories[category].needsLocation && (
          <div>
            <label className="block text-sm font-medium mb-2">Địa điểm</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="VD: Căn-tin, quán ngoài..."
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-2">
            {modalType === 'expense' ? 'Ghi chú' : 'Mô tả'}
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 outline-none"
            rows="3"
            placeholder={modalType === 'expense' ? 'Thêm ghi chú (không bắt buộc)...' : 'VD: Lương bán trà sữa tháng 2'}
          />
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={() => {
              setShowModal(false);
              setEditingItem(null);
            }}
            className="flex-1 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-all"
          >
            Huỷ
          </button>
          <button
            type="submit"
            className={`flex-1 ${modalType === 'expense' ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'} text-white px-4 py-2 rounded-lg transition-all font-medium`}
          >
            {editingItem 
              ? '💾 Lưu thay đổi'
              : `✅ Thêm ${modalType === 'expense' ? 'khoản chi' : 'khoản thu'}`
            }
          </button>
        </div>
      </form>
    );
  };

  const handleEdit = (item, type) => {
    console.log('🔧 Edit clicked:', item, type);
    setModalType(type);
    setEditingItem(item);
    setShowModal(true);
  };

  const handleDeleteClick = (item, type) => {
    console.log('🗑️ Delete clicked:', item, type);
    setItemToDelete({ item, type });
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    console.log('✅ Confirming delete:', itemToDelete);
    if (itemToDelete) {
      if (itemToDelete.type === 'expense') {
        setExpenses(expenses.filter(e => e.id !== itemToDelete.item.id));
      } else {
        setIncomes(incomes.filter(i => i.id !== itemToDelete.item.id));
      }
    }
    setShowDeleteConfirm(false);
    setItemToDelete(null);
  };

  const openNewExpense = () => {
    console.log('➕ Opening new expense form');
    setModalType('expense');
    setEditingItem(null);
    setShowModal(true);
  };

  const openNewIncome = () => {
    console.log('➕ Opening new income form');
    setModalType('income');
    setEditingItem(null);
    setShowModal(true);
  };

  // Data management functions
  const exportData = () => {
    const data = {
      expenses,
      incomes,
      monthlyLimit,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `moneyseed-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    console.log('📥 Data exported successfully');
    alert('✅ Đã xuất dữ liệu thành công!');
  };

  const importData = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        
        if (data.expenses) setExpenses(data.expenses);
        if (data.incomes) setIncomes(data.incomes);
        if (data.monthlyLimit) setMonthlyLimit(data.monthlyLimit);
        
        console.log('📤 Data imported successfully');
        alert('✅ Đã nhập dữ liệu thành công!');
      } catch (error) {
        console.error('Import error:', error);
        alert('❌ Lỗi: File không hợp lệ!');
      }
    };
    reader.readAsText(file);
  };

  const resetData = () => {
    if (window.confirm('⚠️ Bạn có chắc chắn muốn xóa TẤT CẢ dữ liệu? Hành động này không thể hoàn tác!')) {
      localStorage.removeItem('moneyseed_expenses');
      localStorage.removeItem('moneyseed_incomes');
      localStorage.removeItem('moneyseed_monthly_limit');
      
      setExpenses([]);
      setIncomes([]);
      setMonthlyLimit(1200000);
      
      console.log('🗑️ All data cleared');
      alert('✅ Đã xóa toàn bộ dữ liệu!');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-teal-500 text-white p-6 shadow-lg">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              🌱 MoneySeed
            </h1>
            <p className="text-green-100 mt-1">Biết tiền đi đâu, để tiền ở lại lâu hơn</p>
          </div>
          
          {/* Data Management Buttons */}
          <div className="flex gap-2">
            <button
              onClick={exportData}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white px-4 py-2 rounded-lg transition-all flex items-center gap-2"
              title="Xuất dữ liệu"
            >
              <Download size={20} />
              <span className="hidden md:inline">Xuất</span>
            </button>
            
            <label className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white px-4 py-2 rounded-lg transition-all flex items-center gap-2 cursor-pointer" title="Nhập dữ liệu">
              <Upload size={20} />
              <span className="hidden md:inline">Nhập</span>
              <input
                type="file"
                accept=".json"
                onChange={importData}
                className="hidden"
              />
            </label>
            
            <button
              onClick={resetData}
              className="bg-red-500 bg-opacity-80 hover:bg-opacity-100 text-white px-4 py-2 rounded-lg transition-all flex items-center gap-2"
              title="Xóa tất cả dữ liệu"
            >
              <RefreshCcw size={20} />
              <span className="hidden md:inline">Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white shadow-md sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex gap-6 overflow-x-auto">
            {[
              { id: 'dashboard', name: 'Tổng quan', icon: '📊' },
              { id: 'expenses', name: 'Khoản chi', icon: '💸' },
              { id: 'incomes', name: 'Khoản thu', icon: '💰' },
              { id: 'diary', name: 'Nhật ký', icon: '📓' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-4 font-medium transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-b-3 border-green-500 text-green-600'
                    : 'text-gray-600 hover:text-green-500'
                }`}
              >
                {tab.icon} {tab.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto p-6">
        {/* Month/Year Selector */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <Calendar className="text-green-500" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 outline-none"
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i} value={i}>Tháng {i + 1}</option>
              ))}
            </select>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 outline-none"
            >
              {[2024, 2025, 2026].map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={openNewExpense}
              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-all flex items-center gap-2"
            >
              <PlusCircle size={20} /> Thêm chi
            </button>
            <button
              onClick={openNewIncome}
              className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-all flex items-center gap-2"
            >
              <PlusCircle size={20} /> Thêm thu
            </button>
          </div>
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Storage Info */}
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="text-blue-600 text-2xl">💾</div>
                <div>
                  <div className="font-bold text-blue-900">Dữ liệu đã được lưu tự động</div>
                  <div className="text-sm text-blue-700">
                    {expenses.length} khoản chi • {incomes.length} khoản thu • Tất cả dữ liệu được lưu trong trình duyệt của bạn
                  </div>
                </div>
              </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-green-400 to-green-600 rounded-lg shadow-lg p-6 text-white">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-green-100">Tổng thu</span>
                  <TrendingUp className="text-green-200" />
                </div>
                <div className="text-3xl font-bold">{formatCurrency(totalIncome)}</div>
              </div>

              <div className="bg-gradient-to-br from-red-400 to-red-600 rounded-lg shadow-lg p-6 text-white">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-red-100">Tổng chi</span>
                  <TrendingDown className="text-red-200" />
                </div>
                <div className="text-3xl font-bold">{formatCurrency(totalExpense)}</div>
              </div>

              <div className={`bg-gradient-to-br ${balance >= 0 ? 'from-blue-400 to-blue-600' : 'from-orange-400 to-orange-600'} rounded-lg shadow-lg p-6 text-white`}>
                <div className="flex items-center justify-between mb-2">
                  <span className={balance >= 0 ? 'text-blue-100' : 'text-orange-100'}>Số dư</span>
                  <Wallet className={balance >= 0 ? 'text-blue-200' : 'text-orange-200'} />
                </div>
                <div className="text-3xl font-bold">{formatCurrency(balance)}</div>
                <div className="mt-2 text-sm">
                  {balance >= 0 ? '🟢 Còn dư tiền' : '🔴 Âm tiền - Cần cẩn thận!'}
                </div>
              </div>
            </div>

            {/* Budget Warning */}
            {budgetUsed >= 80 && (
              <div className={`${budgetUsed >= 100 ? 'bg-red-100 border-red-500 text-red-700' : 'bg-yellow-100 border-yellow-500 text-yellow-700'} border-l-4 p-4 rounded-lg flex items-start gap-3`}>
                <AlertCircle className="flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="font-bold">
                    {budgetUsed >= 100 ? '⚠️ Đã vượt ngân sách!' : '⚠️ Sắp vượt ngân sách!'}
                  </div>
                  <div className="text-sm mt-1">
                    Bạn đã dùng {budgetUsed}% ngân sách tháng này ({formatCurrency(totalExpense)} / {formatCurrency(monthlyLimit)})
                  </div>
                </div>
                <button
                  onClick={() => {
                    const newLimit = prompt('Nhập ngân sách tháng mới:', monthlyLimit);
                    if (newLimit && !isNaN(newLimit)) {
                      setMonthlyLimit(parseInt(newLimit));
                      alert('✅ Đã cập nhật ngân sách!');
                    }
                  }}
                  className="text-sm underline hover:no-underline"
                >
                  Điều chỉnh
                </button>
              </div>
            )}

            {/* Budget Setting (when no warning) */}
            {budgetUsed < 80 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-lg">💰 Ngân sách tháng</h3>
                    <p className="text-gray-600 mt-1">Đã dùng {budgetUsed}% ({formatCurrency(totalExpense)} / {formatCurrency(monthlyLimit)})</p>
                  </div>
                  <button
                    onClick={() => {
                      const newLimit = prompt('Nhập ngân sách tháng mới:', monthlyLimit);
                      if (newLimit && !isNaN(newLimit)) {
                        setMonthlyLimit(parseInt(newLimit));
                        alert('✅ Đã cập nhật ngân sách!');
                      }
                    }}
                    className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-all"
                  >
                    Điều chỉnh
                  </button>
                </div>
                <div className="mt-4">
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full transition-all ${
                        budgetUsed >= 100 ? 'bg-red-500' : budgetUsed >= 80 ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(budgetUsed, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Comparison with Previous Month */}
            {prevMonthExpense > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="font-bold text-lg mb-4">📊 So sánh với tháng trước</h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span>Tháng trước:</span>
                    <span className="font-semibold">{formatCurrency(prevMonthExpense)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Tháng này:</span>
                    <span className="font-semibold">{formatCurrency(totalExpense)}</span>
                  </div>
                  <div className={`flex justify-between items-center p-3 rounded-lg ${expenseChange > 0 ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                    <span className="font-bold">Thay đổi:</span>
                    <span className="font-bold">
                      {expenseChange > 0 ? '↑' : '↓'} {Math.abs(expenseChange)}%
                      {expenseChange > 0 && ' (Chi nhiều hơn)'}
                      {expenseChange < 0 && ' (Tiết kiệm hơn)'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Pie Chart */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="font-bold text-lg mb-4">Chi tiêu theo danh mục</h3>
                {getCategoryData().length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={getCategoryData()}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {getCategoryData().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrency(value)} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-64 flex items-center justify-center text-gray-400">
                    Chưa có dữ liệu chi tiêu tháng này
                  </div>
                )}
              </div>

              {/* Bar Chart */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="font-bold text-lg mb-4">Xu hướng 6 tháng</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={getMonthlyTrend()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Legend />
                    <Bar dataKey="thu" fill="#4ECDC4" name="Thu" />
                    <Bar dataKey="chi" fill="#FF6B6B" name="Chi" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Expenses Tab */}
        {activeTab === 'expenses' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="font-bold text-xl mb-4">💸 Danh sách khoản chi</h3>
            <div className="space-y-3">
              {monthExpenses.length > 0 ? (
                monthExpenses.map(expense => (
                  <div key={expense.id} className="border-l-4 p-4 rounded-lg hover:shadow-md transition-shadow" style={{ borderColor: expenseCategories[expense.category].color }}>
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-2xl">{expenseCategories[expense.category].icon}</span>
                          <span className="font-semibold">{expense.detail}</span>
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div>📁 {expenseCategories[expense.category].name}</div>
                          {expense.location && <div>📍 {expense.location}</div>}
                          {expense.note && <div>📝 {expense.note}</div>}
                          <div>📅 {new Date(expense.date).toLocaleDateString('vi-VN')}</div>
                        </div>
                      </div>
                      <div className="text-right flex flex-col items-end gap-2">
                        <div className="text-xl font-bold text-red-600">-{formatCurrency(expense.amount)}</div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(expense, 'expense')}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                            title="Chỉnh sửa"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(expense, 'expense')}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            title="Xóa"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-gray-400">
                  Chưa có khoản chi nào trong tháng này
                </div>
              )}
            </div>
          </div>
        )}

        {/* Incomes Tab */}
        {activeTab === 'incomes' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="font-bold text-xl mb-4">💰 Danh sách khoản thu</h3>
            <div className="space-y-3">
              {monthIncomes.length > 0 ? (
                monthIncomes.map(income => (
                  <div key={income.id} className="border-l-4 border-green-500 bg-green-50 p-4 rounded-lg hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-2xl">{incomeCategories[income.source].icon}</span>
                          <span className="font-semibold">{incomeCategories[income.source].name}</span>
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                          {income.description && <div>📝 {income.description}</div>}
                          <div>📅 {new Date(income.date).toLocaleDateString('vi-VN')}</div>
                        </div>
                      </div>
                      <div className="text-right flex flex-col items-end gap-2">
                        <div className="text-xl font-bold text-green-600">+{formatCurrency(income.amount)}</div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(income, 'income')}
                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-all"
                            title="Chỉnh sửa"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(income, 'income')}
                            className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-all"
                            title="Xóa"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-gray-400">
                  Chưa có khoản thu nào trong tháng này
                </div>
              )}
            </div>
          </div>
        )}

        {/* Diary Tab */}
        {activeTab === 'diary' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="font-bold text-xl mb-4">📓 Nhật ký tài chính</h3>
            <div className="space-y-4">
              {[...monthExpenses.map(e => ({ ...e, type: 'expense' })), ...monthIncomes.map(i => ({ ...i, type: 'income' }))]
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map((item, idx) => (
                  <div key={idx} className="flex items-start gap-4 pb-4 border-b last:border-b-0">
                    <div className="text-sm text-gray-500 min-w-[100px]">
                      {new Date(item.date).toLocaleDateString('vi-VN')}
                    </div>
                    {item.type === 'expense' ? (
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span>{expenseCategories[item.category].icon}</span>
                          <span className="font-medium">{item.detail}</span>
                        </div>
                        <div className="text-sm text-gray-600 mt-1">{expenseCategories[item.category].name}</div>
                      </div>
                    ) : (
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span>{incomeCategories[item.source].icon}</span>
                          <span className="font-medium">{incomeCategories[item.source].name}</span>
                        </div>
                        <div className="text-sm text-gray-600 mt-1">{item.description}</div>
                      </div>
                    )}
                    <div className={`font-bold ${item.type === 'expense' ? 'text-red-600' : 'text-green-600'}`}>
                      {item.type === 'expense' ? '-' : '+'}{formatCurrency(item.amount)}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
              <h3 className="font-bold text-xl">
                {editingItem 
                  ? (modalType === 'expense' ? '✏️ Chỉnh sửa khoản chi' : '✏️ Chỉnh sửa khoản thu')
                  : (modalType === 'expense' ? '💸 Thêm khoản chi' : '💰 Thêm khoản thu')
                }
              </h3>
              <button 
                onClick={() => {
                  setShowModal(false);
                  setEditingItem(null);
                }} 
                className="text-gray-500 hover:text-gray-700"
              >
                <X />
              </button>
            </div>
            
            <ExpenseIncomeForm />
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-start gap-4 mb-6">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <AlertCircle className="text-red-600" size={24} />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg mb-2">Xác nhận xóa</h3>
                <p className="text-gray-600">
                  Bạn có chắc chắn muốn xóa khoản {itemToDelete?.type === 'expense' ? 'chi' : 'thu'} này không? 
                  Hành động này không thể hoàn tác.
                </p>
                {itemToDelete && (
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <div className="font-semibold">
                      {itemToDelete.type === 'expense' 
                        ? itemToDelete.item.detail 
                        : incomeCategories[itemToDelete.item.source].name
                      }
                    </div>
                    <div className={`font-bold ${itemToDelete.type === 'expense' ? 'text-red-600' : 'text-green-600'}`}>
                      {itemToDelete.type === 'expense' ? '-' : '+'}{formatCurrency(itemToDelete.item.amount)}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setItemToDelete(null);
                }}
                className="flex-1 border border-gray-300 text-gray-700 px-4 py-3 rounded-lg hover:bg-gray-50 transition-all font-medium"
              >
                Hủy
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 bg-red-600 text-white px-4 py-3 rounded-lg hover:bg-red-700 transition-all font-medium"
              >
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MoneySeed;
