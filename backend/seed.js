require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Config = require('./models/Config');
const Item = require('./models/Item');
const { hashPassword } = require('./utils/auth');

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Config.deleteMany({});
    await Item.deleteMany({});
    console.log('Cleared existing data');

    // Create default users
    const adminPassword = await hashPassword('akarpt127');
    const supervisorPassword = await hashPassword('Super @123');

    await User.create([
      {
        username: 'Rudra',
        passwordHash: adminPassword,
        role: 'admin'
      },
      {
        username: 'super',
        passwordHash: supervisorPassword,
        role: 'supervisor'
      }
    ]);
    console.log('Created default users');

    // Create default UPI config
    await Config.create({
      key: 'upi_config',
      upi1: 'example1@upi',
      upi2: 'example2@upi'
    });
    console.log('Created default UPI config');

    // Create sample food items
    await Item.create([
      {
        name: 'Margherita Pizza',
        price: 299,
        imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=300&fit=crop'
      },
      {
        name: 'Chicken Biryani',
        price: 249,
        imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop'
      },
      {
        name: 'Veg Burger',
        price: 149,
        imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop'
      },
      {
        name: 'Paneer Tikka',
        price: 199,
        imageUrl: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&h=300&fit=crop'
      },
      {
        name: 'Pasta Alfredo',
        price: 229,
        imageUrl: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&h=300&fit=crop'
      },
      {
        name: 'Masala Dosa',
        price: 129,
        imageUrl: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400&h=300&fit=crop'
      }
    ]);
    console.log('Created sample food items');

    console.log('\n✅ Database seeded successfully!');
    console.log('\nDefault Credentials:');
    console.log('Admin - Username: Rudra, Password: akarpt127');
    console.log('Supervisor - Username: super, Password: Super @123');
    
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
