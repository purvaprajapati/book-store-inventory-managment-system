// Initial Dummy Data for the Bookstore Inventory Management System (BIMA)

export const INITIAL_CATEGORIES = [
  { id: "cat-1", name: "Fiction", description: "Literary, sci-fi, fantasy, and adventure fiction stories" },
  { id: "cat-2", name: "Non-Fiction", description: "Biographies, guides, real-world educational books" },
  { id: "cat-3", name: "Science", description: "Physics, biology, space, and general scientific journals" },
  { id: "cat-4", name: "Technology", description: "Software development, cybersecurity, design, and hardware" },
  { id: "cat-5", name: "History", description: "Modern, medieval, and ancient historical narratives" },
  { id: "cat-6", name: "Biography", description: "Inspiring chronicles of historical and contemporary leaders" },
  { id: "cat-7", name: "Comics", description: "Superheroes, manga, graphic novels, and art books" },
  { id: "cat-8", name: "Kids", description: "Fun, educational books and fairytales for younger minds" }
];

export const INITIAL_AUTHORS = [
  { id: "auth-1", name: "F. Scott Fitzgerald", bio: "Renowned American novelist during the Jazz Age.", booksCount: 2 },
  { id: "auth-2", name: "George Orwell", bio: "English novelist, essayist, and critic known for political satire.", booksCount: 3 },
  { id: "auth-3", name: "Walter Isaacson", bio: "Biographer of Steve Jobs, Albert Einstein, and Elon Musk.", booksCount: 1 },
  { id: "auth-4", name: "Robert C. Martin", bio: "Software engineer and author of Agile Software Development/Clean Code.", booksCount: 2 },
  { id: "auth-5", name: "J.K. Rowling", bio: "Creator of the magical wizarding world of Harry Potter.", booksCount: 4 }
];

export const INITIAL_SUPPLIERS = [
  { id: "sup-1", name: "Apex Book Distributors", companyName: "Apex Logistics Ltd", phone: "+1 555-0199", email: "orders@apexbooks.com", address: "102 Distribution Way, New Jersey, NJ", gstNumber: "GSTIN992348A" },
  { id: "sup-2", name: "Global Press Agency", companyName: "Global Press Group", phone: "+1 555-0144", email: "sales@globalpress.org", address: "88 Press Blvd, New York, NY", gstNumber: "GSTIN123985B" },
  { id: "sup-3", name: "TechLearn Publications", companyName: "TechLearn LLC", phone: "+1 555-0182", email: "partners@techlearn.com", address: "404 StackOverflow St, San Francisco, CA", gstNumber: "GSTIN876123C" }
];

export const INITIAL_CUSTOMERS = [
  { id: "cust-1", name: "Alice Johnson", phone: "555-0121", email: "alice@gmail.com", membershipId: "MEM-99281", address: "45 Maple Ave, Seattle, WA", loyaltyPoints: 120, isMember: true },
  { id: "cust-2", name: "David Miller", phone: "555-0153", email: "david.miller@yahoo.com", membershipId: "MEM-81729", address: "12 Pine Rd, Chicago, IL", loyaltyPoints: 85, isMember: true },
  { id: "cust-3", name: "Emma Watson", phone: "555-0177", email: "emma.watson@icloud.com", membershipId: "MEM-73199", address: "78 London Cir, Boston, MA", loyaltyPoints: 340, isMember: true },
  { id: "cust-4", name: "Frank Lampard", phone: "555-0105", email: "frank@lampard.com", membershipId: "", address: "14 Blue Way, Miami, FL", loyaltyPoints: 10, isMember: false }
];

export const INITIAL_EMPLOYEES = [
  { id: "emp-1", name: "Admin Manager", email: "admin@bima.com", role: "Admin", phone: "+1 555-9001", salary: 7500, attendance: [{ date: "2026-05-28", status: "Present" }], attendanceStatus: "Present" },
  { id: "emp-2", name: "Sarah Connor", email: "sarah@bima.com", role: "Staff", phone: "+1 555-9002", salary: 4200, attendance: [{ date: "2026-05-28", status: "Present" }], attendanceStatus: "Present" },
  { id: "emp-3", name: "John Doe", email: "john@bima.com", role: "Staff", phone: "+1 555-9003", salary: 3800, attendance: [{ date: "2026-05-28", status: "Absent" }], attendanceStatus: "Absent" }
];

export const INITIAL_BOOKS = [
  {
    id: "book-1",
    title: "The Great Gatsby",
    isbn: "9780743273565",
    author: "F. Scott Fitzgerald",
    publisher: "Scribner",
    category: "Fiction",
    language: "English",
    edition: "First Edition",
    description: "The story of the mysteriously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan.",
    purchasePrice: 6.50,
    sellingPrice: 14.99,
    quantity: 45,
    shelfNumber: "A-04",
    barcode: "9780743273565",
    status: "Available",
    coverColor: "from-blue-600 to-indigo-900"
  },
  {
    id: "book-2",
    title: "1984",
    isbn: "9780451524935",
    author: "George Orwell",
    publisher: "Signet Classics",
    category: "Fiction",
    language: "English",
    edition: "Classic Reprint",
    description: "A dystopian social science fiction novel examining the dangers of totalitarianism and extreme state control.",
    purchasePrice: 4.80,
    sellingPrice: 9.99,
    quantity: 4, // low stock!
    shelfNumber: "A-08",
    barcode: "9780451524935",
    status: "Available",
    coverColor: "from-red-700 to-slate-900"
  },
  {
    id: "book-3",
    title: "Clean Code",
    isbn: "9780132350884",
    author: "Robert C. Martin",
    publisher: "Prentice Hall",
    category: "Technology",
    language: "English",
    edition: "1st Edition",
    description: "A handbook of agile software craftsmanship that guides developers in writing cleaner, more maintainable code.",
    purchasePrice: 22.00,
    sellingPrice: 44.99,
    quantity: 18,
    shelfNumber: "T-11",
    barcode: "9780132350884",
    status: "Available",
    coverColor: "from-emerald-700 to-teal-900"
  },
  {
    id: "book-4",
    title: "Steve Jobs",
    isbn: "9781451648539",
    author: "Walter Isaacson",
    publisher: "Simon & Schuster",
    category: "Biography",
    language: "English",
    edition: "Standard Biography",
    description: "The exclusive, bestselling biography of Apple co-founder Steve Jobs, compiled from over 40 personal interviews.",
    purchasePrice: 15.00,
    sellingPrice: 29.99,
    quantity: 0, // out of stock!
    shelfNumber: "B-02",
    barcode: "9781451648539",
    status: "Out of Stock",
    coverColor: "from-slate-600 to-zinc-800"
  },
  {
    id: "book-5",
    title: "A Brief History of Time",
    isbn: "9780553380163",
    author: "Stephen Hawking",
    publisher: "Bantam Books",
    category: "Science",
    language: "English",
    edition: "Updated Edition",
    description: "A landmark volume in science writing by one of the world's great theoretical physicists.",
    purchasePrice: 9.00,
    sellingPrice: 18.99,
    quantity: 24,
    shelfNumber: "S-01",
    barcode: "9780553380163",
    status: "Available",
    coverColor: "from-purple-800 to-indigo-950"
  },
  {
    id: "book-6",
    title: "The Hobbit",
    isbn: "9780345339683",
    author: "J.R.R. Tolkien",
    publisher: "Del Rey",
    category: "Fiction",
    language: "English",
    edition: "Deluxe Paperback",
    description: "Bilbo Baggins, a home-loving hobbit, is whisked away on an adventure by the wizard Gandalf and thirteen dwarves.",
    purchasePrice: 5.50,
    sellingPrice: 11.99,
    quantity: 35,
    shelfNumber: "A-05",
    barcode: "9780345339683",
    status: "Available",
    coverColor: "from-amber-700 to-amber-950"
  },
  {
    id: "book-7",
    title: "Refactoring",
    isbn: "9780134757599",
    author: "Martin Fowler",
    publisher: "Addison-Wesley",
    category: "Technology",
    language: "English",
    edition: "2nd Edition",
    description: "Improving the design of existing code to make it cleaner, faster, and more robust.",
    purchasePrice: 25.00,
    sellingPrice: 49.99,
    quantity: 8,
    shelfNumber: "T-12",
    barcode: "9780134757599",
    status: "Available",
    coverColor: "from-cyan-800 to-indigo-950"
  },
  {
    id: "book-8",
    title: "Harry Potter and the Sorcerer's Stone",
    isbn: "9780590353427",
    author: "J.K. Rowling",
    publisher: "Scholastic",
    category: "Kids",
    language: "English",
    edition: "Special Illustrated",
    description: "The classic tale of an orphan boy who discovers he is a wizard and attends Hogwarts School of Witchcraft and Wizardry.",
    purchasePrice: 8.00,
    sellingPrice: 19.99,
    quantity: 12,
    shelfNumber: "K-02",
    barcode: "9780590353427",
    status: "Available",
    coverColor: "from-red-600 to-yellow-800"
  },
  {
    id: "book-9",
    title: "Upcoming Cyber Security Trends",
    isbn: "9783319082987",
    author: "Robert C. Martin",
    publisher: "Springer",
    category: "Technology",
    language: "English",
    edition: "1st Edition",
    description: "Future analysis of quantum cryptography and internet of things security frameworks.",
    purchasePrice: 19.50,
    sellingPrice: 38.00,
    quantity: 0,
    shelfNumber: "T-04",
    barcode: "9783319082987",
    status: "Upcoming",
    coverColor: "from-teal-800 to-slate-900"
  }
];

export const INITIAL_SALES = [
  {
    id: "sal-1",
    customerName: "Alice Johnson",
    date: "2026-05-27",
    items: [
      { id: "book-1", title: "The Great Gatsby", quantity: 2, price: 14.99 },
      { id: "book-3", title: "Clean Code", quantity: 1, price: 44.99 }
    ],
    subtotal: 74.97,
    discount: 7.50, // 10% member discount
    tax: 5.40, // 8% tax
    totalAmount: 72.87,
    paymentMethod: "Card",
    invoiceNumber: "INV-20260527-01"
  },
  {
    id: "sal-2",
    customerName: "David Miller",
    date: "2026-05-28",
    items: [
      { id: "book-2", title: "1984", quantity: 1, price: 9.99 }
    ],
    subtotal: 9.99,
    discount: 0,
    tax: 0.80,
    totalAmount: 10.79,
    paymentMethod: "UPI",
    invoiceNumber: "INV-20260528-01"
  },
  {
    id: "sal-3",
    customerName: "Emma Watson",
    date: "2026-05-28",
    items: [
      { id: "book-5", title: "A Brief History of Time", quantity: 1, price: 18.99 },
      { id: "book-6", title: "The Hobbit", quantity: 1, price: 11.99 }
    ],
    subtotal: 30.98,
    discount: 3.10,
    tax: 2.23,
    totalAmount: 30.11,
    paymentMethod: "Cash",
    invoiceNumber: "INV-20260528-02"
  }
];

export const INITIAL_PURCHASES = [
  {
    id: "pur-1",
    supplierName: "Apex Book Distributors",
    date: "2026-05-20",
    items: [
      { title: "The Great Gatsby", isbn: "9780743273565", quantity: 50, price: 6.50 },
      { title: "The Hobbit", isbn: "9780345339683", quantity: 40, price: 5.50 }
    ],
    subtotal: 545.00,
    tax: 43.60,
    totalAmount: 588.60,
    status: "Received",
    invoiceNumber: "PUR-20260520-01"
  },
  {
    id: "pur-2",
    supplierName: "TechLearn Publications",
    date: "2026-05-25",
    items: [
      { title: "Clean Code", isbn: "9780132350884", quantity: 20, price: 22.00 }
    ],
    subtotal: 440.00,
    tax: 35.20,
    totalAmount: 475.20,
    status: "Received",
    invoiceNumber: "PUR-20260525-01"
  }
];

export const INITIAL_LOGS = [
  { id: "log-1", user: "Admin Manager", action: "System Initialized", details: "Mock database pre-populated successfully", timestamp: "2026-05-28T09:00:00" },
  { id: "log-2", user: "Admin Manager", action: "Low Stock Checked", details: "Book '1984' flagged as under critical stock (4 units)", timestamp: "2026-05-28T09:05:00" },
  { id: "log-3", user: "Sarah Connor", action: "Sale Created", details: "Sold 1x '1984' to David Miller for $10.79", timestamp: "2026-05-28T14:12:00" }
];

export const INITIAL_NOTIFICATIONS = [
  { id: "not-1", type: "stock_critical", title: "Out of Stock alert", message: "'Steve Jobs' by Walter Isaacson has 0 units left.", read: false, time: "2 hours ago" },
  { id: "not-2", type: "stock_low", title: "Low Stock Alert", message: "'1984' has dropped below 5 units remaining.", read: false, time: "4 hours ago" },
  { id: "not-3", type: "purchase", title: "New Order Restocked", message: "Purchase order PUR-20260525-01 has been received and stock added.", read: true, time: "1 day ago" }
];

export const DEFAULT_SETTINGS = {
  storeName: "BIMA Book Emporium",
  storeEmail: "contact@bimabooks.com",
  storePhone: "+1 (555) 987-6543",
  address: "742 Evergreen Terrace, Springfield, IL",
  currency: "$",
  taxRate: 8, // 8% default
  invoicePrefix: "INV-",
  invoiceNote: "Thank you for shopping at BIMA! Please retain this invoice for your records.",
  theme: "dark",
  autoAlerts: true
};
