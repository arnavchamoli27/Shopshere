import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Product from './models/Product.js';
import Order from './models/Order.js';

const ICONS = {
  'aero-headphones': ['🎧', '#DDE3FF'], 'pulse-watch': ['⌚', '#DDE3FF'],
  'orbit-speaker': ['🔊', '#DDE3FF'], 'nimbus-stand': ['💻', '#DDE3FF'],
  'fieldline-pack': ['🎒', '#FFE9B8'], 'harbor-sweat': ['🧥', '#FFE9B8'],
  'stride-sneakers': ['👟', '#FFE9B8'], 'linen-shirt': ['👕', '#FFE9B8'],
  'ember-mugs': ['☕', '#DDF1E7'], 'kiln-lamp': ['💡', '#DDF1E7'],
  'woven-throw': ['🛋️', '#DDF1E7'], 'iron-skillet': ['🍳', '#FADDD6'],
  'pour-over': ['🫖', '#FADDD6'], 'trail-yoga': ['🧘', '#D9EEF7'],
  'summit-bottle': ['💧', '#D9EEF7'], 'grip-dumbbells': ['🏋️', '#D9EEF7'],
};
const img = (seed) => {
  const [icon, bg] = ICONS[seed];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800"><rect width="800" height="800" fill="${bg}"/><circle cx="400" cy="400" r="270" fill="#fff" fill-opacity="0.6"/><text x="400" y="400" font-size="260" text-anchor="middle" dominant-baseline="central">${icon}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const products = [
  ['Aero Wireless Headphones', 'Over-ear Bluetooth headphones with active noise cancellation and 40-hour battery life.', 129.99, 'Electronics', 'aero-headphones', 25],
  ['Pulse Smartwatch', 'Fitness tracking, heart-rate monitoring, GPS and a bright always-on display.', 89.5, 'Electronics', 'pulse-watch', 18],
  ['Orbit Portable Speaker', 'Waterproof 360° speaker with deep bass and 12 hours of playtime.', 59.0, 'Electronics', 'orbit-speaker', 40],
  ['Nimbus Laptop Stand', 'Adjustable aluminium stand that lifts your screen to eye level and keeps your laptop cool.', 34.99, 'Electronics', 'nimbus-stand', 60],
  ['Fieldline Canvas Backpack', 'Water-resistant 24L backpack with padded laptop sleeve and hidden anti-theft pocket.', 64.0, 'Fashion', 'fieldline-pack', 32],
  ['Harbor Crew Sweatshirt', 'Heavyweight organic cotton crewneck, brushed fleece inside.', 48.0, 'Fashion', 'harbor-sweat', 50],
  ['Stride Everyday Sneakers', 'Cushioned, breathable sneakers made from recycled knit.', 79.99, 'Fashion', 'stride-sneakers', 3],
  ['Linen Weekend Shirt', 'Relaxed-fit pure linen shirt that softens with every wash.', 42.0, 'Fashion', 'linen-shirt', 28],
  ['Ember Ceramic Mug Set', 'Set of four hand-glazed 350 ml stoneware mugs.', 36.0, 'Home', 'ember-mugs', 45],
  ['Kiln Table Lamp', 'Warm-glow dimmable lamp with a matte ceramic base.', 55.0, 'Home', 'kiln-lamp', 14],
  ['Woven Cotton Throw', 'Oversized 130 × 180 cm throw blanket in a chunky weave.', 52.5, 'Home', 'woven-throw', 22],
  ['Cast Iron Skillet 26cm', 'Pre-seasoned skillet that goes from stovetop to oven to campfire.', 39.99, 'Kitchen', 'iron-skillet', 35],
  ['Pour-Over Coffee Kit', 'Gooseneck kettle, dripper and 100 filters for a proper morning brew.', 68.0, 'Kitchen', 'pour-over', 16],
  ['Trail Yoga Mat', '6 mm non-slip natural rubber mat with alignment lines.', 44.0, 'Sports', 'trail-yoga', 38],
  ['Summit Insulated Bottle', '1 L vacuum bottle, cold for 24 hours and hot for 12.', 29.0, 'Sports', 'summit-bottle', 4],
  ['Grip Adjustable Dumbbells', 'Pair of 2–20 kg dumbbells that swap weights in seconds.', 149.0, 'Sports', 'grip-dumbbells', 9],
].map(([name, description, price, category, seed, stock]) => ({ name, description, price, category, image: img(seed), stock }));

async function run() {
  await connectDB();

  if (process.argv.includes('--destroy')) {
    await Promise.all([Order.deleteMany(), Product.deleteMany(), User.deleteMany()]);
    console.log('All data removed');
    return;
  }

  await Promise.all([Order.deleteMany(), Product.deleteMany(), User.deleteMany()]);

  await User.create([
    { name: 'Store Admin', email: process.env.ADMIN_EMAIL || 'admin@shopsphere.com', password: process.env.ADMIN_PASSWORD || 'Admin@123', role: 'admin' },
    { name: 'Demo Customer', email: 'customer@shopsphere.com', password: 'Customer@123', role: 'customer' },
  ]);
  await Product.insertMany(products);

  console.log(`Seeded ${products.length} products`);
  console.log(`Admin:    ${process.env.ADMIN_EMAIL || 'admin@shopsphere.com'} / ${process.env.ADMIN_PASSWORD || 'Admin@123'}`);
  console.log('Customer: customer@shopsphere.com / Customer@123');
}

run()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
