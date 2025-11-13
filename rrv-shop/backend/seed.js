const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Config = require('./models/Config');
const Item = require('./models/Item');

dotenv.config();

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✓ MongoDB Connected');

    // Clear existing data
    await User.deleteMany({});
    await Config.deleteMany({});
    await Item.deleteMany({});

    console.log('✓ Cleared existing data');

    // Create default users
    const admin = new User({
      username: 'Rudra',
      password: 'akarpt127',
      role: 'admin',
    });

    const supervisor = new User({
      username: 'super',
      password: 'Super@123',
      role: 'supervisor',
    });

    await admin.save();
    await supervisor.save();

    console.log('✓ Created default users');
    console.log('  Admin: Rudra / akarpt127');
    console.log('  Supervisor: super / Super@123');

    // Set default UPI IDs
    await Config.setValue('upi1', 'rudra@upi');
    await Config.setValue('upi2', 'rrvshop@upi');

    console.log('✓ Set default UPI configuration');

    // Add sample food items
    const sampleItems = [
      {
        name: 'Margherita Pizza',
        price: 299,
        imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400',
        description: 'Classic pizza with tomato sauce, mozzarella, and basil',
        isAvailable: true,
      },
      {
        name: 'Chicken Burger',
        price: 199,
        imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
        description: 'Juicy grilled chicken patty with lettuce, tomato, and mayo',
        isAvailable: true,
      },
      {
        name: 'Veg Biryani',
        price: 249,
        imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400',
        description: 'Aromatic basmati rice with mixed vegetables and spices',
        isAvailable: true,
      },
      {
        name: 'Pasta Alfredo',
        price: 279,
        imageUrl: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400',
        description: 'Creamy white sauce pasta with herbs and parmesan',
        isAvailable: true,
      },
      {
        name: 'Paneer Tikka',
        price: 229,
        imageUrl: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400',
        description: 'Grilled cottage cheese marinated in spicy yogurt',
        isAvailable: true,
      },
      {
        name: 'French Fries',
        price: 99,
        imageUrl: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?w=400',
        description: 'Crispy golden fries served with ketchup',
        isAvailable: true,
      },
    ];

    await Item.insertMany(sampleItems);

    console.log('✓ Added sample food items');
    console.log('\n✅ Database seeded successfully!');
    console.log('\nYou can now start the server with: npm run dev');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
