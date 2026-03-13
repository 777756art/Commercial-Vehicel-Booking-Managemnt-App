# VehicleHub - Commercial Vehicle Booking Platform
## Complete Setup Guide

A full-stack application for booking commercial vehicles with role-based dashboards for Customers, Drivers, and Admins.

---

## 📋 Project Structure

```
vehiclehub/
├── src/                          # Frontend (React + Vite)
│   ├── pages/                   # Page components
│   ├── context/                 # Context API for state
│   ├── utils/                   # Helper functions
│   ├── App.tsx                  # Main app component
│   └── main.tsx                 # Entry point
├── server/                       # Backend (Node.js + Express)
│   ├── models/                  # MongoDB schemas
│   │   ├── User.js
│   │   ├── Booking.js
│   │   ├── Payment.js
│   │   └── Dispute.js
│   ├── routes/                  # API endpoints
│   │   ├── auth.js
│   │   ├── booking.js
│   │   ├── payment.js
│   │   └── user.js
│   ├── middleware/              # Authentication middleware
│   └── index.js                 # Server entry point
├── package.json                 # Frontend dependencies
└── server/package.json          # Backend dependencies
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Frontend Setup

1. **Install dependencies:**
```bash
npm install
```

2. **Run development server:**
```bash
npm run dev
```

3. **Build for production:**
```bash
npm run build
```

The frontend will be available at `http://localhost:5173`

### Backend Setup

1. **Navigate to server directory:**
```bash
cd server
```

2. **Install dependencies:**
```bash
npm install
```

3. **Create .env file:**
```bash
cp .env.example .env
```

4. **Configure .env:**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/vehiclehub
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

5. **Run development server:**
```bash
npm run dev
```

The backend will be available at `http://localhost:5000`

---

## 🔐 Authentication

### Demo Credentials

**Customer:**
- Email: customer@example.com
- Password: any password (demo mode)

**Driver:**
- Email: driver@example.com
- Password: any password (demo mode)

**Admin:**
- Email: admin@example.com
- Password: any password (demo mode)

### JWT Token Flow

1. User logs in with email and password
2. Server validates credentials
3. JWT token is issued (valid for 7 days)
4. Token is stored in localStorage on frontend
5. Subsequent requests include token in Authorization header

---

## 📚 API Documentation

### Authentication Endpoints

#### Register
```
POST /api/auth/register
Body: {
  name: string,
  email: string,
  password: string,
  phone: string,
  role: 'admin' | 'driver' | 'customer',
  licenseNumber: string (driver only),
  vehicleType: string (driver only)
}
```

#### Login
```
POST /api/auth/login
Body: {
  email: string,
  password: string
}
```

#### Verify Token
```
GET /api/auth/verify
Headers: Authorization: Bearer <token>
```

### Booking Endpoints

#### Create Booking
```
POST /api/bookings
Headers: Authorization: Bearer <token>
Body: {
  vehicleType: string,
  pickupLocation: string,
  dropoffLocation: string,
  pickupDate: ISO date,
  returnDate: ISO date,
  bookingType: 'immediate' | 'prepaid',
  estimatedPrice: number,
  paymentMethod: 'cash' | 'prepaid',
  specialRequirements: string (optional)
}
```

#### Get My Bookings (Customer)
```
GET /api/bookings/customer/my-bookings
Headers: Authorization: Bearer <token>
```

#### Get My Bookings (Driver)
```
GET /api/bookings/driver/my-bookings
Headers: Authorization: Bearer <token>
```

#### Accept Booking (Driver)
```
PATCH /api/bookings/:id/accept
Headers: Authorization: Bearer <token>
```

#### Decline Booking (Driver)
```
PATCH /api/bookings/:id/decline
Headers: Authorization: Bearer <token>
Body: {
  reason: string
}
```

#### Complete Booking
```
PATCH /api/bookings/:id/complete
Headers: Authorization: Bearer <token>
Body: {
  finalPrice: number (optional)
}
```

#### Cancel Booking
```
PATCH /api/bookings/:id/cancel
Headers: Authorization: Bearer <token>
```

### Payment Endpoints

#### Create Payment
```
POST /api/payments
Headers: Authorization: Bearer <token>
Body: {
  bookingId: string,
  amount: number,
  type: 'booking_payment' | 'refund' | 'earnings',
  paymentMethod: 'cash' | 'card' | 'wallet'
}
```

#### Get My Payments
```
GET /api/payments/user/my-payments
Headers: Authorization: Bearer <token>
```

#### Process Refund
```
POST /api/payments/:bookingId/refund
Headers: Authorization: Bearer <token>
Body: {
  amount: number,
  reason: string
}
```

### User Endpoints

#### Get Profile
```
GET /api/users/profile/me
Headers: Authorization: Bearer <token>
```

#### Update Profile
```
PATCH /api/users/:id
Headers: Authorization: Bearer <token>
Body: {
  name: string,
  phone: string,
  licenseNumber: string (driver),
  vehicleType: string (driver),
  isAvailable: boolean (driver)
}
```

#### Get Available Drivers
```
GET /api/users/search/available
```

#### Rate User
```
PATCH /api/users/:id/rate
Headers: Authorization: Bearer <token>
Body: {
  rating: number (1-5)
}
```

---

## 🎨 Features by Role

### Customer
- ✅ Browse available vehicles
- ✅ Create immediate and prepaid bookings
- ✅ View booking history with payment status
- ✅ Make cash payments
- ✅ View payment history
- ✅ Manage profile
- ✅ Rate drivers
- ✅ Track active bookings

### Driver
- ✅ Accept/decline booking requests
- ✅ Provide reasons for declining
- ✅ Manage availability status
- ✅ View trip history and earnings
- ✅ Track payment history
- ✅ Update profile information
- ✅ Manage vehicle information

### Admin
- ✅ View all users and bookings
- ✅ Monitor platform analytics
- ✅ Manage disputes
- ✅ View transaction history
- ✅ Generate reports
- ✅ User profile management
- ✅ Deactivate/activate accounts
- ✅ System health monitoring

---

## 💾 Database Schema

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  phone: String,
  role: 'admin' | 'driver' | 'customer',
  avatar: String,
  licenseNumber: String (driver only),
  vehicleType: String (driver only),
  isAvailable: Boolean,
  rating: Number (0-5),
  totalRatings: Number,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Booking
```javascript
{
  customerId: ObjectId,
  driverId: ObjectId,
  vehicleType: String,
  pickupLocation: String,
  dropoffLocation: String,
  pickupDate: Date,
  returnDate: Date,
  bookingType: 'immediate' | 'prepaid',
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled',
  estimatedPrice: Number,
  finalPrice: Number,
  paymentStatus: 'unpaid' | 'pending' | 'completed',
  paymentMethod: 'cash' | 'prepaid',
  declineReason: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Payment
```javascript
{
  bookingId: ObjectId,
  payerId: ObjectId,
  receiverId: ObjectId,
  amount: Number,
  type: 'booking_payment' | 'refund' | 'earnings' | 'commission',
  status: 'pending' | 'completed' | 'failed',
  paymentMethod: 'cash' | 'card' | 'wallet',
  transactionId: String,
  processedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔒 Security Features

- Password hashing with bcryptjs
- JWT token-based authentication
- Role-based access control (RBAC)
- Protected routes with middleware
- CORS enabled for cross-origin requests
- Input validation
- Secure password comparison

---

## 📊 Cash Payment System

The platform implements a cash payment system where:

1. **Immediate Bookings:**
   - Customer initiates booking
   - Payment is collected upon trip completion
   - Driver confirms payment received

2. **Prepaid Bookings:**
   - Customer pays upfront
   - Payment is marked as completed
   - Booking is confirmed

3. **Refunds:**
   - Admin can process refunds for cancelled bookings
   - Refund amount is tracked in payment history
   - Customer receives notification

---

## 🚀 Deployment

### Frontend (Vercel/Netlify)

1. Build the project:
```bash
npm run build
```

2. Deploy the `dist` folder to Vercel or Netlify

3. Set environment variables for API base URL

### Backend (Heroku/Railway/Render)

1. Create a new app on your hosting platform

2. Add environment variables:
```
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
NODE_ENV=production
```

3. Deploy the `server` directory

4. Update frontend API endpoints to point to production backend

---

## 📝 Environment Variables

### Frontend (.env if needed)
```
VITE_API_URL=http://localhost:5000/api
```

### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/vehiclehub
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

---

## 🤝 Support & Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running locally or check connection string
- For MongoDB Atlas, whitelist your IP address

### API Connection Issues
- Ensure backend server is running on correct port
- Check CORS configuration
- Verify API endpoints match frontend requests

### Authentication Issues
- Clear localStorage and try logging in again
- Ensure JWT_SECRET matches between frontend and backend
- Check token expiration (default 7 days)

---

## 📄 License

This project is licensed under the MIT License.

---

## 🎯 Future Enhancements

- Real-time notifications with Socket.io
- Payment gateway integration
- Vehicle tracking with GPS
- Advanced analytics and reporting
- Mobile app version
- Multi-language support
- Rating and review system with photos
- Subscription plans for frequent users
- Vehicle maintenance tracking
- Insurance integration

---

**Built with ❤️ using React, Node.js, Express, and MongoDB**
