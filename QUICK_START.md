# VehicleHub - Quick Start Guide

Welcome to VehicleHub! This guide will help you get the application running in minutes.

## 🎯 What is VehicleHub?

VehicleHub is a commercial vehicle booking platform that connects customers with drivers. It features:
- **Customer Dashboard**: Book vehicles instantly or prepay for future bookings
- **Driver Portal**: Accept/decline bookings, manage availability, and track earnings
- **Admin Dashboard**: Monitor platform activity, manage users, and handle disputes
- **Payment Tracking**: View comprehensive payment and booking history

---

## ⚡ Quick Start (5 minutes)

### Option 1: Frontend Only (Demo Mode)
```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Then visit: `http://localhost:5173`

**Demo Login Credentials:**
- **Customer**: customer@example.com
- **Driver**: driver@example.com
- **Admin**: admin@example.com
- **Password**: Any password (demo mode)

### Option 2: Full Stack Setup (With Backend)

#### Step 1: Start the Frontend
```bash
npm install
npm run dev
# Runs on http://localhost:5173
```

#### Step 2: Start the Backend
```bash
cd server
npm install
npm run dev
# Runs on http://localhost:5000
```

#### Step 3: Setup MongoDB
**Option A: Local MongoDB**
```bash
# Install MongoDB locally, then start it
mongod
```

**Option B: MongoDB Atlas (Cloud)**
1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get connection string
4. Update `server/.env`:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/vehiclehub
```

#### Step 4: Create Server .env File
```bash
cd server
cp .env.example .env
```

Edit `server/.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/vehiclehub
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

---

## 🚀 Usage

### Customer Workflow
1. Login with customer credentials
2. Click "New Booking"
3. Select vehicle type and dates
4. Choose immediate or prepaid booking
5. Submit booking request
6. View booking in "Booking History"

### Driver Workflow
1. Login with driver credentials
2. View "Pending Booking Requests"
3. Accept or decline requests
4. Provide reason if declining
5. Track earnings in "Earnings History"

### Admin Workflow
1. Login with admin credentials
2. View platform analytics
3. Monitor user activity
4. Handle disputes
5. Generate reports

---

## 📁 Project Files

```
vehiclehub/
├── src/                      # Frontend (React)
│   ├── pages/               # Page components
│   ├── context/             # State management
│   ├── services/            # API calls
│   ├── App.tsx              # Main component
│   └── main.tsx             # Entry point
├── server/                   # Backend (Node.js)
│   ├── models/              # MongoDB schemas
│   ├── routes/              # API endpoints
│   ├── middleware/          # Auth & validation
│   └── index.js             # Server entry
├── package.json             # Frontend config
├── server/package.json      # Backend config
└── SETUP_GUIDE.md           # Full documentation
```

---

## 🔑 Key Features

### ✅ Implemented Features
- [x] User authentication (Customer, Driver, Admin)
- [x] Role-based dashboards
- [x] Booking creation and management
- [x] Driver request handling
- [x] Payment tracking
- [x] User profiles
- [x] Booking history
- [x] Admin analytics
- [x] Dispute management
- [x] Cash payment system

### 📅 Coming Soon
- Real-time notifications
- Payment gateway integration
- GPS tracking
- Mobile app
- Multi-language support

---

## 🐛 Troubleshooting

### Frontend Won't Load
```bash
# Clear cache and reinstall
rm -rf node_modules
npm install
npm run dev
```

### Backend Connection Issues
1. Ensure backend is running on port 5000
2. Check MongoDB connection
3. Verify `.env` file exists in `server/` directory

### MongoDB Connection Error
```bash
# Check if MongoDB is running
# For local MongoDB, run:
mongod

# Or update .env with MongoDB Atlas connection
```

### Port Already in Use
```bash
# Change port in server/.env
PORT=5001

# Or kill the process using the port
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux:
lsof -i :5000
kill -9 <PID>
```

---

## 📚 API Integration

The frontend is configured to call the backend API at `http://localhost:5000/api`.

### Available API Endpoints:
- `POST /api/auth/login` - User login
- `POST /api/bookings` - Create booking
- `GET /api/bookings/customer/my-bookings` - Get customer bookings
- `GET /api/bookings/driver/pending` - Get pending requests for driver
- `PATCH /api/bookings/:id/accept` - Accept booking
- `PATCH /api/bookings/:id/decline` - Decline booking
- `GET /api/payments/user/my-payments` - Get payment history
- `GET /api/users/profile/me` - Get user profile
- `PATCH /api/users/:id` - Update user profile

See `SETUP_GUIDE.md` for complete API documentation.

---

## 🎨 Dashboard Overview

### Customer Dashboard
- View available vehicles
- Quick stats (total bookings, spent, active bookings)
- Recent booking list
- Navigation to book, view history, payments, and profile

### Driver Dashboard
- Pending booking requests with accept/decline
- Quick stats (earnings, trips completed, rating, status)
- Recent trips with earnings
- Management options for profile and availability

### Admin Dashboard
- Platform analytics (revenue, users, bookings, disputes)
- Transaction history
- Dispute management
- User management with activate/deactivate
- System health monitoring

---

## 💾 Data Models

### User
- Name, Email, Phone, Role
- (Driver) License Number, Vehicle Type, Rating
- Availability Status, Active Status

### Booking
- Customer, Driver, Vehicle Type
- Pickup/Dropoff Locations & Dates
- Booking Type (Immediate/Prepaid)
- Status & Payment Status

### Payment
- Amount, Type (payment/refund/earnings)
- Status, Payment Method
- Associated Booking

### Dispute
- Booking Reference
- Customer & Driver involved
- Issue Description
- Resolution Status

---

## 🔒 Security

- ✅ Password hashing with bcryptjs
- ✅ JWT token authentication
- ✅ Role-based access control
- ✅ Protected API routes
- ✅ CORS enabled

---

## 📞 Support

For issues or questions:
1. Check the SETUP_GUIDE.md for detailed documentation
2. Review the troubleshooting section
3. Ensure all dependencies are installed
4. Check console for error messages

---

## 📝 Development Tips

### Hot Reload
- Frontend changes auto-reload at `http://localhost:5173`
- Backend changes auto-reload with `npm run dev`

### View API Requests
- Open browser DevTools → Network tab
- Watch API calls being made

### Check Database
- Use MongoDB Compass to view data
- Or use MongoDB CLI: `mongosh`

### Debugging
- Frontend: Use React DevTools browser extension
- Backend: Check terminal logs

---

## 🎓 Learning Resources

- [React Docs](https://react.dev)
- [Vite Guide](https://vitejs.dev)
- [Express.js](https://expressjs.com)
- [MongoDB](https://docs.mongodb.com)

---

## 📈 Next Steps

1. **Test the features**: Use demo credentials to explore
2. **Create real users**: Register new accounts
3. **Make bookings**: Test booking flow
4. **Review code**: Understand the structure
5. **Deploy**: Follow deployment guide in SETUP_GUIDE.md

---

**Happy booking! 🚚📦**
