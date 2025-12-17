# Group Grocery Expense Manager

A production-ready React Native (Expo) app for managing group expenses with advanced features including expense tracking, smart settlements, analytics, and beautiful UI.

## 🚀 Features Implemented

### ✅ Core Features

#### 1. **Member Management**

- Default members: Suman, Sajal, Surya, Deep, Radhey
- Add/rename/deactivate members dynamically
- Member profiles with detailed transaction history
- Real-time balance tracking

#### 2. **Expense Management**

- Add expenses with title, amount, date, category
- Multiple payers supported (split who paid what)
- Rich category system: Vegetables, Fruits, Dairy, Snacks, Beverages, Groceries, Meat, Other
- Notes and descriptions

#### 3. **Distribution Modes**

- **Equal Distribution**: Split equally among selected members
- **Custom Distribution**: Manually define individual shares
- Smart validation to ensure amounts match

#### 4. **Smart Settlement Engine**

- Automatic calculation of who owes whom
- Minimal transaction optimization (greedy algorithm)
- "Settle All" one-tap feature
- Clear settlement suggestions: "Pay X → Y ₹amount"

#### 5. **Expense History**

- Chronological list of all expenses
- Search functionality
- Filter by category, date, member
- Tap to view full breakdown
- Delete expenses

#### 6. **Analytics & Insights** 📊

- Total spent by each member
- Net balance calculations (Paid − Owed)
- **Pie Chart**: Spending by category
- **Bar Chart**: Member contributions
- Data table with net balances
- Smart insights (top spender, most common category)

#### 7. **Member Profile Screen**

- Total paid/owed/net balance per member
- Transaction history
- Visual balance indicators (green/red)

#### 8. **Beautiful UI/UX** 🎨

- Material Design 3 (React Native Paper)
- Dark mode support (system-based)
- Smooth animations
- Clean, modern, minimal design
- Responsive layouts
- Color-coded balances

## 📦 Tech Stack

### Core

- **Expo SDK 54**
- **React Native**
- **TypeScript**
- **React Navigation** (Bottom Tabs + Stack)

### UI Libraries

- **React Native Paper** - Material Design components
- **Lucide React Native** - Beautiful icons
- **React Native Gesture Handler** - Gesture interactions
- **React Native Reanimated** - Smooth animations

### Data & Storage

- **Expo SQLite** - Local database
- Structured schema for Members, Expenses, Payments, Shares, Settlements

### Forms & Validation

- **React Hook Form** - Form management
- **Zod** - Schema validation
- **@hookform/resolvers** - Integration

### Charts & Visualization

- **react-native-gifted-charts** - Pie & Bar charts
- **react-native-svg** - SVG support

### Other

- **date-fns** - Date formatting
- **expo-file-system** - File operations
- **expo-sharing** - Share functionality

## 📁 Project Structure

```
pg_app/
├── src/
│   ├── database/
│   │   └── database.ts          # SQLite setup & initialization
│   ├── services/
│   │   ├── memberService.ts     # Member CRUD operations
│   │   ├── expenseService.ts    # Expense management
│   │   └── settlementService.ts # Settlement calculations
│   ├── screens/
│   │   ├── HomeScreen.tsx       # Dashboard with balances
│   │   ├── ExpensesScreen.tsx   # Expense list & search
│   │   ├── AddExpenseScreen.tsx # Add expense form
│   │   ├── ExpenseDetailScreen.tsx
│   │   ├── AnalyticsScreen.tsx  # Charts & insights
│   │   ├── MembersScreen.tsx    # Manage members
│   │   ├── MemberProfileScreen.tsx
│   │   └── SettingsScreen.tsx
│   ├── types/
│   │   └── index.ts             # TypeScript interfaces
│   └── theme/
│       └── theme.tsx            # Theme provider
├── App.tsx                      # Navigation setup
├── index.js                     # Entry point
└── package.json
```

## 🗄️ Database Schema

### Tables

1. **members** - Member information
2. **expenses** - Expense records
3. **payments** - Who paid what amount
4. **shares** - Who owes what amount
5. **settlements** - Settlement history

## 🎯 Key Algorithms

### Settlement Optimization

Uses a greedy algorithm to minimize the number of transactions needed to settle all debts:

1. Separate members into debtors (negative balance) and creditors (positive balance)
2. Match largest debt with largest credit
3. Repeat until all settled

## 🚀 Getting Started

### Installation

```bash
npm install --legacy-peer-deps
```

### Run

```bash
npx expo start
```

Scan the QR code with Expo Go app on your phone.

## 📱 Screens

1. **Home** - Dashboard with summary, settlements, balances
2. **Expenses** - List all expenses with search
3. **Analytics** - Charts and insights
4. **Members** - Manage group members
5. **Settings** - App settings

## 🎨 UI Highlights

- Material Design 3
- Color-coded balances (Green = Receivable, Red = Payable)
- Smooth animations and transitions
- Pull-to-refresh on all screens
- Search and filter functionality
- Floating Action Buttons (FAB)
- Bottom sheet modals
- Data tables

## 🔮 Future Enhancements (Ready to Add)

- [ ] Export data as PDF/CSV
- [ ] Share settlement summary via WhatsApp/Email
- [ ] Reminders for pending dues
- [ ] Budget limits with alerts
- [ ] Monthly/Weekly spending trends (line charts)
- [ ] Multi-group support
- [ ] Cloud sync
- [ ] Recurring expenses
- [ ] Split by percentage
- [ ] Currency support
- [ ] Receipt photo attachments

## 📄 License

MIT

## 👨‍💻 Author

Built with ❤️ using React Native + Expo
