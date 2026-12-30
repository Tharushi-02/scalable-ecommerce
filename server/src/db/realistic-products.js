import { pool } from './pool.js';
import { slugify } from '../utils/slugify.js';

const VARIANTS = ['Classic', 'Compact', 'Premium', 'Essential', 'Deluxe', 'Everyday',
  'Pro', 'Lite', 'Signature', 'Original', 'Plus'];

// "Name: description", keyed by your category names
const ITEMS = {
  Electronics: [
    'Bluetooth Speaker: portable wireless speaker with rich sound for parties and travel',
    'Noise Cancelling Headphones: blocks background noise for music, study and flights',
    '4K Smart TV: large sharp screen for streaming movies and shows',
    'Digital Camera: captures detailed photos and video on holidays',
    'Power Bank: charges your phone on the go when there is no socket',
    'Smart Watch: tracks steps, heart rate and notifications on your wrist',
    'LED Desk Lamp: adjustable light that reduces eye strain while reading at night',
    'Wireless Earbuds: small cordless earphones for calls, music and workouts',
  ],
  Computers: [
    'Laptop: lightweight computer for university work, coding and browsing',
    'Mechanical Keyboard: tactile keys for comfortable typing and gaming',
    'Wireless Mouse: smooth cordless pointer for office and home use',
    '27 inch Monitor: extra screen space for programming and design',
    'External SSD: fast portable storage to back up files',
    'HD Webcam: clear video for online classes and meetings',
    'Laptop Stand: raises the screen to improve posture',
    'WiFi Router: fast home internet coverage for many devices',
  ],
  'Phones & Accessories': [
    'Smartphone: touchscreen mobile phone with a good camera and long battery life',
    'Phone Case: protects your phone from drops and scratches',
    'Screen Protector: tempered glass that stops the display cracking',
    'Fast Charger: quickly refills your battery from a wall socket',
    'USB-C Cable: durable braided cord for charging and data',
    'Car Phone Mount: holds your phone for navigation while driving',
    'Selfie Stick Tripod: take group photos and steady videos',
    'Waterproof Phone Pouch: keeps your phone dry at the beach or in heavy rain',
  ],
  'Home & Kitchen': [
    'Electric Kettle: boils water quickly for tea and coffee',
    'Non-stick Frying Pan: cook eggs and vegetables with little oil',
    'Blender: makes smoothies, juices and soups',
    'Rice Cooker: cooks fluffy rice automatically',
    'Coffee Maker: brews fresh coffee for busy mornings',
    'Vacuum Cleaner: removes dust and pet hair from floors and carpets',
    'Bed Sheet Set: soft breathable cotton for a comfortable sleep',
    'Food Storage Containers: airtight boxes that keep leftovers and lunches fresh',
  ],
  Books: [
    'Cookbook: easy recipes for beginners learning to cook',
    'Programming Guide: learn coding and software development step by step',
    'Mystery Novel: a suspenseful detective story full of twists',
    'Science Fiction Novel: adventure in space and future worlds',
    'Self Help Book: build better habits, focus and confidence',
    'Children Story Book: colourful bedtime stories for young readers',
    'History Book: explores ancient civilisations and major events',
    'Travel Guide: places to visit, maps and tips for your trip',
  ],
  Clothing: [
    'Rain Jacket: waterproof hooded coat that keeps you dry in wet weather',
    'Fleece Hoodie: cosy warm pullover for cold days',
    'Winter Coat: thick insulated jacket for freezing temperatures',
    'Cotton T-Shirt: light breathable top for hot weather',
    'Denim Jeans: durable casual trousers for daily wear',
    'Formal Shirt: smart button-up for the office and interviews',
    'Summer Dress: airy lightweight dress for sunny days and beach holidays',
    'Wool Sweater: soft knitted layer that keeps you warm',
  ],
  Shoes: [
    'Running Shoes: cushioned light trainers for jogging',
    'Hiking Boots: waterproof ankle support with grip for muddy trails',
    'Leather Formal Shoes: polished footwear for work and weddings',
    'Sandals: open comfortable footwear for hot days',
    'Canvas Sneakers: casual everyday shoes',
    'Rain Boots: rubber wellies that keep feet dry in puddles',
    'Football Boots: studded soles for grip on grass pitches',
    'House Slippers: soft warm footwear for indoors',
  ],
  'Sports & Outdoors': [
    'Camping Tent: weatherproof shelter for sleeping outdoors',
    'Sleeping Bag: insulated warmth for cold nights while camping',
    'Yoga Mat: non-slip padding for stretching and exercise',
    'Dumbbell Set: weights for strength training at home',
    'Cricket Bat: willow bat for matches and practice',
    'Bicycle Helmet: head protection for safe cycling',
    'Insulated Water Bottle: keeps drinks cold or hot all day',
    'Hiking Backpack: roomy comfortable bag for treks and travel',
  ],
  'Toys & Games': [
    'Building Blocks: creative construction set for children',
    'Jigsaw Puzzle: relaxing picture puzzle for the family',
    'Board Game: fun strategy game for game nights with friends',
    'Remote Control Car: fast rechargeable toy car for kids',
    'Teddy Bear: soft cuddly plush gift',
    'Chess Set: wooden pieces for a classic game of strategy',
    'Art Kit: paints and crayons for young artists',
    'Science Kit: safe experiments that teach children how things work',
  ],
  Beauty: [
    'Sunscreen: protects skin from sunburn and UV rays',
    'Moisturiser: hydrates dry skin',
    'Lipstick: long lasting colour for lips',
    'Shampoo: cleans and strengthens hair',
    'Hair Dryer: dries and styles hair quickly',
    'Face Wash: gentle cleanser for oily and acne-prone skin',
    'Perfume: fresh long lasting fragrance, a popular gift',
    'Makeup Brush Set: soft brushes for blending foundation and eyeshadow',
  ],
  Health: [
    'Digital Thermometer: checks body temperature when someone has a fever',
    'Blood Pressure Monitor: measures blood pressure at home',
    'First Aid Kit: bandages and antiseptic for cuts and emergencies',
    'Vitamin C Tablets: daily supplement',
    'Electric Toothbrush: cleans teeth and gums thoroughly',
    'Weighing Scale: tracks body weight',
    'Heating Pad: soothing warmth for sore muscles and back pain',
    'Hand Sanitiser: kills germs when soap is not available',
  ],
  Groceries: [
    'Basmati Rice: long grain fragrant rice',
    'Ceylon Black Tea: strong aromatic tea leaves',
    'Ground Coffee: roasted beans for a rich morning cup',
    'Olive Oil: healthy oil for salads and cooking',
    'Oats: wholegrain breakfast that keeps you full',
    'Dark Chocolate: rich cocoa sweet treat',
    'Honey: natural sweetener for drinks and toast',
    'Pasta: quick easy meal with your favourite sauce',
  ],
};

try {
  let total = 0;
  for (const [category, items] of Object.entries(ITEMS)) {
    const { rows } = await pool.query(
      `SELECT p.id FROM products p JOIN categories c ON c.id = p.category_id
        WHERE c.name = $1 ORDER BY p.id`,
      [category],
    );
    for (const [i, { id }] of rows.entries()) {
      const [type, text] = items[i % items.length].split(': ');
      const variant = VARIANTS[Math.floor(i / items.length) % VARIANTS.length];
      const name = `${variant} ${type}`;
      await pool.query(
        `UPDATE products SET name = $1, slug = $2, description = $3,
                embedding = NULL, updated_at = NOW() WHERE id = $4`,
        [name, `${slugify(name)}-${id}`, `${text[0].toUpperCase()}${text.slice(1)}.`, id],
      );
      total++;
    }
  }
  console.log(`Updated ${total} products`);
} finally {
  await pool.end();
}