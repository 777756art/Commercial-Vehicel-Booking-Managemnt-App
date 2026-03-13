import bcryptjs from 'bcryptjs';
import fs from 'fs';
import path from 'path';

const DB_FILE = path.join(process.cwd(), 'database.json');

// Initialize with default seed data
let db = {
    users: [
        {
            id: '1',
            name: 'John Customer',
            email: 'customer@example.com',
            password: await bcryptjs.hash('password123', 10),
            phone: '+1234567890',
            role: 'customer',
            isActive: true,
            sustainabilityScore: 85,
            createdAt: new Date(),
        },
        {
            id: '2',
            name: 'Mike Driver',
            email: 'driver@example.com',
            password: await bcryptjs.hash('password123', 10),
            phone: '+1987654321',
            role: 'driver',
            licenseNumber: 'DL123456',
            vehicleType: 'Truck',
            rating: 4.8,
            isAvailable: true,
            isActive: true,
            sustainabilityScore: 92,
            createdAt: new Date(),
        },
        {
            id: '3',
            name: 'Admin User',
            email: 'admin@example.com',
            password: await bcryptjs.hash('password123', 10),
            phone: '+1555555555',
            role: 'admin',
            isActive: true,
            sustainabilityScore: 100,
            createdAt: new Date(),
        },
        {
            id: '4',
            name: 'Admin Two',
            email: 'admin2@example.com',
            password: await bcryptjs.hash('password123', 10),
            phone: '+1666666666',
            role: 'admin',
            isActive: true,
            sustainabilityScore: 100,
            createdAt: new Date(),
        },
        {
            id: '5',
            name: 'Admin Three',
            email: 'admin3@example.com',
            password: await bcryptjs.hash('password123', 10),
            phone: '+1777777777',
            role: 'admin',
            isActive: true,
            sustainabilityScore: 100,
            createdAt: new Date(),
        }
    ],
    bookings: [],
    payments: [],
    disputes: [
        {
            id: 'disp1',
            bookingId: 'book1',
            customerId: '1',
            driverId: '2',
            issue: 'Driver was late by 45 minutes',
            status: 'Open',
            createdAt: new Date(Date.now() - 86400000)
        }
    ],
    maintenanceLogs: [],
    messages: [],
    activities: [
        { id: 'act1', type: 'system', message: 'Platform initialized', timestamp: new Date() }
    ]
};

const loadDB = () => {
    if (fs.existsSync(DB_FILE)) {
        try {
            const data = fs.readFileSync(DB_FILE, 'utf8');
            const parsed = JSON.parse(data);
            // Merge: keep in-memory arrays that the file might be missing
            db = {
                users: parsed.users || db.users,
                bookings: parsed.bookings || [],
                payments: parsed.payments || [],
                disputes: parsed.disputes || [],
                maintenanceLogs: parsed.maintenanceLogs || [],
                messages: parsed.messages || [],
                activities: parsed.activities || [],
            };
        } catch (err) {
            console.error('❌ Error loading database file:', err);
        }
    } else {
        console.log('📝 Initializing new local database file...');
        saveDB();
    }
};

const saveDB = () => {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
    } catch (err) {
        console.error('❌ Error saving database file:', err);
    }
};

// Initial load
loadDB();
console.log('✅ Local Database Loaded from database.json');

export const MockDB = {
    User: {
        find: async (query = {}) => {
            if (Object.keys(query).length === 0) return db.users;
            return db.users.filter(u => Object.entries(query).every(([k, v]) => u[k] === v));
        },
        findOne: async (query) => db.users.find(u => u.email === query.email),
        findById: async (id) => db.users.find(u => u.id === id),
        create: async (userData) => {
            const newUser = { id: Date.now().toString(), ...userData, createdAt: new Date() };
            db.users.push(newUser);
            saveDB();
            return newUser;
        },
        save: async (user) => {
            const index = db.users.findIndex(u => u.id === user.id);
            if (index !== -1) {
                db.users[index] = user;
            } else {
                db.users.push(user);
            }
            saveDB();
            return user;
        },
        findByIdAndUpdate: async (id, update) => {
            const user = db.users.find(u => u.id === id);
            if (user) {
                Object.assign(user, update);
                saveDB();
            }
            return user;
        }
    },
    Booking: {
        find: async (query = {}) => {
            loadDB(); // always read fresh from disk
            let filtered = db.bookings;
            if (query.customerId) filtered = filtered.filter(b => b.customerId === query.customerId);
            if (query.driverId) filtered = filtered.filter(b => b.driverId === query.driverId);
            if (query.status) filtered = filtered.filter(b => b.status === query.status);
            return filtered;
        },
        create: async (bookingData) => {
            loadDB(); // sync with disk before writing
            const newBooking = { id: Date.now().toString(), ...bookingData, status: 'pending', createdAt: new Date() };
            db.bookings.push(newBooking);
            saveDB();
            return newBooking;
        },
        findById: async (id) => {
            loadDB(); // always read fresh from disk
            return db.bookings.find(b => b.id === id);
        },
        findByIdAndUpdate: async (id, update) => {
            loadDB(); // sync before update
            const booking = db.bookings.find(b => b.id === id);
            if (booking) {
                Object.assign(booking, update);
                saveDB();
            }
            return booking;
        }
    },
    Payment: {
        find: async (query = {}) => {
            if (Object.keys(query).length === 0) return db.payments;
            return db.payments.filter(p => p.payerId === query.payerId || p.receiverId === query.receiverId);
        },
        create: async (paymentData) => {
            const newPayment = { id: Date.now().toString(), ...paymentData, status: 'completed', createdAt: new Date() };
            db.payments.push(newPayment);
            saveDB();
            return newPayment;
        }
    },
    Maintenance: {
        find: async (query = {}) => {
            let filtered = db.maintenanceLogs;
            if (query.driverId) filtered = filtered.filter(l => l.driverId === query.driverId);
            return filtered;
        },
        create: async (logData) => {
            const newLog = { id: Date.now().toString(), ...logData, createdAt: new Date() };
            db.maintenanceLogs.push(newLog);
            saveDB();
            return newLog;
        }
    },
    Chat: {
        find: async (query = {}) => {
            let filtered = db.messages;
            if (query.bookingId) filtered = filtered.filter(m => m.bookingId === query.bookingId);
            return filtered;
        },
        create: async (msgData) => {
            const newMsg = { id: Date.now().toString(), ...msgData, timestamp: new Date() };
            db.messages.push(newMsg);
            saveDB();
            return newMsg;
        }
    },
    Dispute: {
        find: async (query = {}) => {
            let filtered = db.disputes;
            if (query.status) filtered = filtered.filter(d => d.status === query.status);
            return filtered;
        },
        findById: async (id) => db.disputes.find(d => d.id === id),
        findByIdAndUpdate: async (id, update) => {
            const dispute = db.disputes.find(d => d.id === id);
            if (dispute) {
                Object.assign(dispute, update);
                saveDB();
            }
            return dispute;
        }
    },
    Activity: {
        find: async (limit = 20) => db.activities.slice(-limit).reverse(),
        create: async (activityData) => {
            const newAct = { id: Date.now().toString(), ...activityData, timestamp: new Date() };
            db.activities.push(newAct);
            if (db.activities.length > 100) db.activities.shift();
            saveDB();
            return newAct;
        }
    }
};
