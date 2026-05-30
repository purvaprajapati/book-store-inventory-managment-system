import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import {
  INITIAL_BOOKS,
  INITIAL_CATEGORIES,
  INITIAL_AUTHORS,
  INITIAL_SUPPLIERS,
  INITIAL_CUSTOMERS,
  INITIAL_EMPLOYEES,
  INITIAL_SALES,
  INITIAL_PURCHASES,
  INITIAL_LOGS,
  INITIAL_NOTIFICATIONS,
  DEFAULT_SETTINGS
} from "../data/mockData";

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  // Theme state
  const [theme, setTheme] = useState(() => {
    const localTheme = localStorage.getItem("bima_theme");
    if (localTheme) return localTheme;
    return DEFAULT_SETTINGS.theme;
  });

  // Database States loaded from LocalStorage or initialized from MockData
  const [user, setUser] = useState(() => {
    const savedSession = localStorage.getItem("bima_session");
    return savedSession ? JSON.parse(savedSession) : null;
  });

  const [books, setBooks] = useState(() => {
    const saved = localStorage.getItem("bima_books");
    return saved ? JSON.parse(saved) : INITIAL_BOOKS;
  });

  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem("bima_categories");
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  const [authors, setAuthors] = useState(() => {
    const saved = localStorage.getItem("bima_authors");
    return saved ? JSON.parse(saved) : INITIAL_AUTHORS;
  });

  const [suppliers, setSuppliers] = useState(() => {
    const saved = localStorage.getItem("bima_suppliers");
    return saved ? JSON.parse(saved) : INITIAL_SUPPLIERS;
  });

  const [customers, setCustomers] = useState(() => {
    const saved = localStorage.getItem("bima_customers");
    return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
  });

  const [employees, setEmployees] = useState(() => {
    const saved = localStorage.getItem("bima_employees");
    return saved ? JSON.parse(saved) : INITIAL_EMPLOYEES;
  });

  const [sales, setSales] = useState(() => {
    const saved = localStorage.getItem("bima_sales");
    return saved ? JSON.parse(saved) : INITIAL_SALES;
  });

  const [purchases, setPurchases] = useState(() => {
    const saved = localStorage.getItem("bima_purchases");
    return saved ? JSON.parse(saved) : INITIAL_PURCHASES;
  });

  const [logs, setLogs] = useState(() => {
    const saved = localStorage.getItem("bima_logs");
    return saved ? JSON.parse(saved) : INITIAL_LOGS;
  });

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem("bima_notifications");
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem("bima_settings");
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  // UI Toast States
  const [toasts, setToasts] = useState([]);
  
  // Undo registry for book deletion
  const [deletedBookTrash, setDeletedBookTrash] = useState(null);

  // Sync to LocalStorage whenever states change
  useEffect(() => {
    localStorage.setItem("bima_books", JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    localStorage.setItem("bima_categories", JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem("bima_authors", JSON.stringify(authors));
  }, [authors]);

  useEffect(() => {
    localStorage.setItem("bima_suppliers", JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem("bima_customers", JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem("bima_employees", JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem("bima_sales", JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem("bima_purchases", JSON.stringify(purchases));
  }, [purchases]);

  useEffect(() => {
    localStorage.setItem("bima_logs", JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem("bima_notifications", JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem("bima_settings", JSON.stringify(settings));
  }, [settings]);

  // Apply dark mode class to root html element
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("bima_theme", theme);
  }, [theme]);

  // Toast functions
  const addToast = useCallback((message, type = "success") => {
    const id = uuidv4();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // System Logging
  const logActivity = useCallback((action, details) => {
    const newLog = {
      id: uuidv4(),
      user: user ? user.name : "System",
      action,
      details,
      timestamp: new Date().toISOString()
    };
    setLogs((prev) => [newLog, ...prev].slice(0, 100)); // Cap logs at 100 entries
  }, [user]);

  // Notifications helper
  const addNotification = useCallback((title, message, type = "info") => {
    const newNotif = {
      id: uuidv4(),
      type,
      title,
      message,
      read: false,
      time: "Just now"
    };
    setNotifications((prev) => [newNotif, ...prev]);
  }, []);

  // Authentication Handlers
  const login = useCallback((email, password, rememberMe) => {
    // Check credentials against our mock employees
    const matchedEmployee = employees.find(
      (emp) => emp.email.toLowerCase() === email.toLowerCase()
    );

    if (matchedEmployee) {
      // Mock validation success (any password for mock)
      const sessionUser = {
        id: matchedEmployee.id,
        name: matchedEmployee.name,
        email: matchedEmployee.email,
        role: matchedEmployee.role, // 'Admin' or 'Staff'
        phone: matchedEmployee.phone
      };
      
      setUser(sessionUser);
      if (rememberMe) {
        localStorage.setItem("bima_session", JSON.stringify(sessionUser));
      }
      logActivity("Authentication Login", `${sessionUser.name} logged in as ${sessionUser.role}`);
      addToast(`Welcome back, ${sessionUser.name}!`, "success");
      return { success: true };
    }
    
    // Check for default credentials if employee doesn't match
    if (email === "admin@bima.com") {
      const sessionUser = { id: "admin-default", name: "Admin Manager", email: "admin@bima.com", role: "Admin" };
      setUser(sessionUser);
      if (rememberMe) localStorage.setItem("bima_session", JSON.stringify(sessionUser));
      logActivity("Authentication Login", "Default Admin logged in");
      addToast("Welcome back, Admin!", "success");
      return { success: true };
    } else if (email === "staff@bima.com") {
      const sessionUser = { id: "staff-default", name: "Sarah Connor", email: "staff@bima.com", role: "Staff" };
      setUser(sessionUser);
      if (rememberMe) localStorage.setItem("bima_session", JSON.stringify(sessionUser));
      logActivity("Authentication Login", "Default Staff logged in");
      addToast("Welcome back, Sarah!", "success");
      return { success: true };
    }

    return { success: false, error: "Invalid email credentials or employee record not found." };
  }, [employees, logActivity, addToast]);

  const logout = useCallback(() => {
    if (user) {
      logActivity("Authentication Logout", `${user.name} logged out`);
    }
    setUser(null);
    localStorage.removeItem("bima_session");
    addToast("Logged out successfully", "info");
  }, [user, logActivity, addToast]);

  const signup = useCallback((name, email, phone) => {
    // Check if email already registered
    const exists = employees.some((emp) => emp.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      return { success: false, error: "Email is already registered under employees." };
    }

    // Default to Staff role for new signups
    const newEmp = {
      id: "emp-" + uuidv4().substring(0, 8),
      name,
      email,
      role: "Staff",
      phone,
      salary: 3000,
      attendance: [],
      attendanceStatus: "Absent"
    };

    setEmployees((prev) => [...prev, newEmp]);
    logActivity("Employee Signup", `New employee registered: ${name} (${newEmp.role})`);
    addToast("Account created! Please log in.", "success");
    return { success: true };
  }, [employees, logActivity, addToast]);

  // Book Inventory Operations (CRUD + Operations)
  const addBook = useCallback((bookData) => {
    const newBook = {
      ...bookData,
      id: bookData.id || "book-" + uuidv4().substring(0, 8),
      purchasePrice: parseFloat(bookData.purchasePrice) || 0,
      sellingPrice: parseFloat(bookData.sellingPrice) || 0,
      quantity: parseInt(bookData.quantity, 10) || 0
    };

    setBooks((prev) => [newBook, ...prev]);
    logActivity("Inventory Creation", `Added book '${newBook.title}' (ISBN: ${newBook.isbn})`);
    addToast(`Book "${newBook.title}" added successfully`, "success");

    // Stock notifications trigger
    if (newBook.quantity === 0) {
      addNotification("Out of Stock Warning", `'${newBook.title}' is added with 0 stock.`, "stock_critical");
    } else if (newBook.quantity < 5) {
      addNotification("Low Stock Alert", `'${newBook.title}' has low stock (${newBook.quantity} left).`, "stock_low");
    }
  }, [logActivity, addToast, addNotification]);

  const updateBook = useCallback((updatedBook) => {
    const formattedBook = {
      ...updatedBook,
      purchasePrice: parseFloat(updatedBook.purchasePrice) || 0,
      sellingPrice: parseFloat(updatedBook.sellingPrice) || 0,
      quantity: parseInt(updatedBook.quantity, 10) || 0
    };

    setBooks((prev) =>
      prev.map((b) => (b.id === formattedBook.id ? formattedBook : b))
    );

    logActivity("Inventory Update", `Updated book details for '${formattedBook.title}'`);
    addToast(`Book "${formattedBook.title}" updated`, "info");

    // Recalculate Stock alerts
    if (formattedBook.quantity === 0) {
      addNotification("Out of Stock Warning", `'${formattedBook.title}' has reached 0 units.`, "stock_critical");
    } else if (formattedBook.quantity < 5) {
      addNotification("Low Stock Alert", `'${formattedBook.title}' stock dropped to ${formattedBook.quantity} units.`, "stock_low");
    }
  }, [logActivity, addToast, addNotification]);

  const deleteBook = useCallback((id) => {
    const target = books.find((b) => b.id === id);
    if (!target) return;

    // Cache in registry for undo operation
    setDeletedBookTrash(target);

    setBooks((prev) => prev.filter((b) => b.id !== id));
    logActivity("Inventory Deletion", `Deleted book '${target.title}'`);
    addToast(`Book "${target.title}" removed. Click Undo to restore.`, "warning");
  }, [books, logActivity, addToast]);

  const undoDeleteBook = useCallback(() => {
    if (!deletedBookTrash) {
      addToast("Nothing to restore", "info");
      return;
    }
    setBooks((prev) => [deletedBookTrash, ...prev]);
    logActivity("Inventory Restoration", `Restored deleted book '${deletedBookTrash.title}'`);
    addToast(`Restored "${deletedBookTrash.title}"`, "success");
    setDeletedBookTrash(null);
  }, [deletedBookTrash, logActivity, addToast]);

  const duplicateBook = useCallback((id) => {
    const target = books.find((b) => b.id === id);
    if (!target) return;

    const duplicated = {
      ...target,
      id: "book-" + uuidv4().substring(0, 8),
      title: `${target.title} (Copy)`,
      isbn: String(parseInt(target.isbn, 10) + Math.floor(Math.random() * 1000) + 1),
      barcode: String(parseInt(target.barcode, 10) + Math.floor(Math.random() * 1000) + 1),
      quantity: 5 // Default initial stock for copied book
    };

    setBooks((prev) => [duplicated, ...prev]);
    logActivity("Inventory Duplication", `Duplicated book '${target.title}' into '${duplicated.title}'`);
    addToast(`Duplicated book "${target.title}"`, "success");
  }, [books, logActivity, addToast]);

  const bulkUploadBooks = useCallback((booksArray) => {
    const prepared = booksArray.map((b) => ({
      ...b,
      id: b.id || "book-" + uuidv4().substring(0, 8),
      purchasePrice: parseFloat(b.purchasePrice) || 5.00,
      sellingPrice: parseFloat(b.sellingPrice) || 10.00,
      quantity: parseInt(b.quantity, 10) || 10,
      status: b.quantity > 0 ? "Available" : "Out of Stock"
    }));

    setBooks((prev) => [...prepared, ...prev]);
    logActivity("Inventory Bulk Upload", `Uploaded ${prepared.length} books from CSV`);
    addToast(`Successfully imported ${prepared.length} books`, "success");
  }, [logActivity, addToast]);

  // Categories CRUD
  const addCategory = useCallback((cat) => {
    const newCat = { ...cat, id: cat.id || "cat-" + uuidv4().substring(0, 8) };
    setCategories((prev) => [...prev, newCat]);
    logActivity("Category Addition", `Added category '${newCat.name}'`);
    addToast(`Category "${newCat.name}" added`, "success");
  }, [logActivity, addToast]);

  const updateCategory = useCallback((updatedCat) => {
    setCategories((prev) => prev.map((c) => (c.id === updatedCat.id ? updatedCat : c)));
    logActivity("Category Update", `Updated category '${updatedCat.name}'`);
    addToast(`Category "${updatedCat.name}" updated`, "info");
  }, [logActivity, addToast]);

  const deleteCategory = useCallback((id) => {
    const cat = categories.find((c) => c.id === id);
    if (!cat) return;
    setCategories((prev) => prev.filter((c) => c.id !== id));
    logActivity("Category Deletion", `Deleted category '${cat.name}'`);
    addToast(`Category "${cat.name}" deleted`, "warning");
  }, [categories, logActivity, addToast]);

  // Authors CRUD
  const addAuthor = useCallback((auth) => {
    const newAuth = { ...auth, id: auth.id || "auth-" + uuidv4().substring(0, 8), booksCount: 0 };
    setAuthors((prev) => [...prev, newAuth]);
    logActivity("Author Addition", `Added author '${newAuth.name}'`);
    addToast(`Author "${newAuth.name}" registered`, "success");
  }, [logActivity, addToast]);

  const updateAuthor = useCallback((updatedAuth) => {
    setAuthors((prev) => prev.map((a) => (a.id === updatedAuth.id ? { ...a, ...updatedAuth } : a)));
    logActivity("Author Update", `Updated author profile for '${updatedAuth.name}'`);
    addToast(`Author "${updatedAuth.name}" updated`, "info");
  }, [logActivity, addToast]);

  const deleteAuthor = useCallback((id) => {
    const auth = authors.find((a) => a.id === id);
    if (!auth) return;
    setAuthors((prev) => prev.filter((a) => a.id !== id));
    logActivity("Author Deletion", `Deleted author '${auth.name}'`);
    addToast(`Author "${auth.name}" removed`, "warning");
  }, [authors, logActivity, addToast]);

  // Suppliers CRUD
  const addSupplier = useCallback((sup) => {
    const newSup = { ...sup, id: sup.id || "sup-" + uuidv4().substring(0, 8) };
    setSuppliers((prev) => [...prev, newSup]);
    logActivity("Supplier Addition", `Added supplier '${newSup.name}' (${newSup.companyName})`);
    addToast(`Supplier "${newSup.name}" registered`, "success");
  }, [logActivity, addToast]);

  const updateSupplier = useCallback((updatedSup) => {
    setSuppliers((prev) => prev.map((s) => (s.id === updatedSup.id ? updatedSup : s)));
    logActivity("Supplier Update", `Updated supplier details for '${updatedSup.name}'`);
    addToast(`Supplier "${updatedSup.name}" updated`, "info");
  }, [logActivity, addToast]);

  const deleteSupplier = useCallback((id) => {
    const sup = suppliers.find((s) => s.id === id);
    if (!sup) return;
    setSuppliers((prev) => prev.filter((s) => s.id !== id));
    logActivity("Supplier Deletion", `Removed supplier '${sup.name}'`);
    addToast(`Supplier "${sup.name}" removed`, "warning");
  }, [suppliers, logActivity, addToast]);

  // Customers CRUD
  const addCustomer = useCallback((cust) => {
    const newCust = {
      ...cust,
      id: cust.id || "cust-" + uuidv4().substring(0, 8),
      loyaltyPoints: parseInt(cust.loyaltyPoints, 10) || 0,
      membershipId: cust.isMember ? (cust.membershipId || "MEM-" + Math.floor(Math.random() * 90000 + 10000)) : ""
    };
    setCustomers((prev) => [...prev, newCust]);
    logActivity("Customer Addition", `Added customer '${newCust.name}'`);
    addToast(`Customer "${newCust.name}" registered`, "success");
  }, [logActivity, addToast]);

  const updateCustomer = useCallback((updatedCust) => {
    const formatted = {
      ...updatedCust,
      membershipId: updatedCust.isMember ? (updatedCust.membershipId || "MEM-" + Math.floor(Math.random() * 90000 + 10000)) : ""
    };
    setCustomers((prev) => prev.map((c) => (c.id === formatted.id ? formatted : c)));
    logActivity("Customer Update", `Updated customer profile for '${formatted.name}'`);
    addToast(`Customer "${formatted.name}" updated`, "info");
  }, [logActivity, addToast]);

  const deleteCustomer = useCallback((id) => {
    const cust = customers.find((c) => c.id === id);
    if (!cust) return;
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    logActivity("Customer Deletion", `Deleted customer profile: '${cust.name}'`);
    addToast(`Customer "${cust.name}" removed`, "warning");
  }, [customers, logActivity, addToast]);

  // Employees CRUD
  const addEmployee = useCallback((emp) => {
    const newEmp = {
      ...emp,
      id: emp.id || "emp-" + uuidv4().substring(0, 8),
      salary: parseFloat(emp.salary) || 0,
      attendance: [],
      attendanceStatus: "Absent"
    };
    setEmployees((prev) => [...prev, newEmp]);
    logActivity("Employee Addition", `Hired new employee: '${newEmp.name}' as ${newEmp.role}`);
    addToast(`Employee "${newEmp.name}" hired`, "success");
  }, [logActivity, addToast]);

  const updateEmployee = useCallback((updatedEmp) => {
    setEmployees((prev) =>
      prev.map((e) => (e.id === updatedEmp.id ? { ...e, ...updatedEmp, salary: parseFloat(updatedEmp.salary) || 0 } : e))
    );
    logActivity("Employee Update", `Updated employee record for '${updatedEmp.name}'`);
    addToast(`Employee "${updatedEmp.name}" updated`, "info");
  }, [logActivity, addToast]);

  const deleteEmployee = useCallback((id) => {
    const emp = employees.find((e) => e.id === id);
    if (!emp) return;
    setEmployees((prev) => prev.filter((e) => e.id !== id));
    logActivity("Employee Deletion", `Terminated employee record: '${emp.name}'`);
    addToast(`Employee "${emp.name}" removed`, "warning");
  }, [employees, logActivity, addToast]);

  const trackAttendance = useCallback((id, status) => {
    const today = new Date().toISOString().split("T")[0];
    setEmployees((prev) =>
      prev.map((emp) => {
        if (emp.id !== id) return emp;
        const newAttendance = emp.attendance.filter((a) => a.date !== today);
        newAttendance.push({ date: today, status });
        return {
          ...emp,
          attendance: newAttendance,
          attendanceStatus: status
        };
      })
    );
    const target = employees.find((e) => e.id === id);
    logActivity("Attendance Logged", `Logged ${status} for ${target ? target.name : "Employee"}`);
    addToast(`Attendance status updated`, "success");
  }, [employees, logActivity, addToast]);

  // POS Sales Billing Implementation
  const createSale = useCallback((saleData) => {
    const saleId = "sal-" + uuidv4().substring(0, 8);
    const dateStr = new Date().toISOString().split("T")[0];
    
    const newSale = {
      ...saleData,
      id: saleId,
      date: dateStr,
      invoiceNumber: settings.invoicePrefix + new Date().getFullYear() + uuidv4().substring(0, 4).toUpperCase()
    };

    // Deduct stock quantities from inventory
    setBooks((prevBooks) => {
      return prevBooks.map((book) => {
        const cartItem = saleData.items.find((item) => item.id === book.id);
        if (cartItem) {
          const nextQty = Math.max(0, book.quantity - cartItem.quantity);
          const nextStatus = nextQty === 0 ? "Out of Stock" : book.status;
          return {
            ...book,
            quantity: nextQty,
            status: nextStatus
          };
        }
        return book;
      });
    });

    // Update Customer loyalty points if member
    if (saleData.customerName) {
      setCustomers((prevCustomers) =>
        prevCustomers.map((cust) => {
          if (cust.name === saleData.customerName) {
            // Reward 1 loyalty point per $10 spent
            const gainedPoints = Math.floor(newSale.totalAmount / 10);
            return {
              ...cust,
              loyaltyPoints: cust.loyaltyPoints + gainedPoints
            };
          }
          return cust;
        })
      );
    }

    setSales((prev) => [newSale, ...prev]);
    logActivity("Billing Transaction", `Sale created! Total: ${settings.currency}${newSale.totalAmount.toFixed(2)} (${newSale.paymentMethod})`);
    addToast(`Sale transaction successful! Invoice generated`, "success");
    addNotification("Sale Event Success", `Invoice ${newSale.invoiceNumber} billed for ${settings.currency}${newSale.totalAmount.toFixed(2)}.`, "sale");

    return newSale;
  }, [settings, logActivity, addToast, addNotification]);

  const refundSale = useCallback((saleId) => {
    const sale = sales.find((s) => s.id === saleId);
    if (!sale) return;

    // Put stock back
    setBooks((prevBooks) => {
      return prevBooks.map((book) => {
        const saleItem = sale.items.find((item) => item.id === book.id);
        if (saleItem) {
          const nextQty = book.quantity + saleItem.quantity;
          return {
            ...book,
            quantity: nextQty,
            status: "Available"
          };
        }
        return book;
      });
    });

    // Delete sale transaction or mark as refunded (we'll remove it for mock simplification)
    setSales((prev) => prev.filter((s) => s.id !== saleId));
    logActivity("Refund / Return", `Returned items from Invoice ${sale.invoiceNumber}. Re-adjusted stock levels.`);
    addToast(`Refund successful. Stock updated`, "warning");
  }, [sales, logActivity, addToast]);

  // Purchase Management Procurement
  const createPurchaseOrder = useCallback((poData) => {
    const poId = "pur-" + uuidv4().substring(0, 8);
    const dateStr = new Date().toISOString().split("T")[0];

    const newPO = {
      ...poData,
      id: poId,
      date: dateStr,
      invoiceNumber: "PUR-" + new Date().getFullYear() + uuidv4().substring(0, 4).toUpperCase()
    };

    // Add purchased books directly to stock inventory
    setBooks((prevBooks) => {
      return prevBooks.map((book) => {
        // Match by title or ISBN
        const item = poData.items.find((i) => i.isbn === book.isbn || i.title === book.title);
        if (item) {
          const nextQty = book.quantity + item.quantity;
          return {
            ...book,
            quantity: nextQty,
            status: "Available"
          };
        }
        return book;
      });
    });

    setPurchases((prev) => [newPO, ...prev]);
    logActivity("Procurement Purchase", `Received PO ${newPO.invoiceNumber} from '${newPO.supplierName}'. Stock replenished.`);
    addToast(`Purchase Order recorded. Book quantities updated`, "success");
    addNotification("Stock Restocked", `Restocked books from ${newPO.supplierName}. Total added: ${newPO.items.length} titles.`, "purchase");
  }, [logActivity, addToast, addNotification]);

  // Notification methods
  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
    addToast("All notifications cleared", "info");
  }, [addToast]);

  // Theme settings toggle
  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const updateSettings = useCallback((newSettings) => {
    setSettings(newSettings);
    logActivity("Settings Configured", "Updated store configurations and settings layout");
    addToast("Store settings saved successfully", "success");
  }, [logActivity, addToast]);

  // Backup and Restore Methods
  const exportDataBackup = useCallback(() => {
    const database = {
      books,
      categories,
      authors,
      suppliers,
      customers,
      employees,
      sales,
      purchases,
      logs,
      settings
    };
    return JSON.stringify(database, null, 2);
  }, [books, categories, authors, suppliers, customers, employees, sales, purchases, logs, settings]);

  const restoreDataBackup = useCallback((backupJson) => {
    try {
      const parsed = JSON.parse(backupJson);
      if (parsed.books) setBooks(parsed.books);
      if (parsed.categories) setCategories(parsed.categories);
      if (parsed.authors) setAuthors(parsed.authors);
      if (parsed.suppliers) setSuppliers(parsed.suppliers);
      if (parsed.customers) setCustomers(parsed.customers);
      if (parsed.employees) setEmployees(parsed.employees);
      if (parsed.sales) setSales(parsed.sales);
      if (parsed.purchases) setPurchases(parsed.purchases);
      if (parsed.logs) setLogs(parsed.logs);
      if (parsed.settings) setSettings(parsed.settings);
      
      logActivity("Database Restoration", "Imported and restored database snapshot successfully");
      addToast("Database restored successfully!", "success");
      return { success: true };
    } catch (err) {
      addToast("Failed to restore: Invalid backup file format.", "danger");
      return { success: false, error: err.message };
    }
  }, [logActivity, addToast]);

  return (
    <AppContext.Provider
      value={{
        // Themes & UI
        theme,
        toggleTheme,
        toasts,
        addToast,
        removeToast,

        // Auth
        user,
        login,
        logout,
        signup,

        // Database
        books,
        addBook,
        updateBook,
        deleteBook,
        undoDeleteBook,
        duplicateBook,
        bulkUploadBooks,
        deletedBookTrash,

        categories,
        addCategory,
        updateCategory,
        deleteCategory,

        authors,
        addAuthor,
        updateAuthor,
        deleteAuthor,

        suppliers,
        addSupplier,
        updateSupplier,
        deleteSupplier,

        customers,
        addCustomer,
        updateCustomer,
        deleteCustomer,

        employees,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        trackAttendance,

        sales,
        createSale,
        refundSale,

        purchases,
        createPurchaseOrder,

        logs,
        notifications,
        markNotificationRead,
        clearAllNotifications,
        settings,
        updateSettings,

        // Backups
        exportDataBackup,
        restoreDataBackup
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
