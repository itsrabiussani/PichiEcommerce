const fs = require('fs');
const path = require('path');

const supabaseFilePath = path.join('f:', 'E Commerce', 'src', 'lib', 'supabase.ts');
let content = fs.readFileSync(supabaseFilePath, 'utf-8');

const newProducts = [];
for (let i = 10; i <= 35; i++) {
  const images = [
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1583391733958-d25e07fac04f?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1551806235-a05ff369ce45?auto=format&fit=crop&w=800&q=80'
  ];
  
  const colors = ['Royal Crimson Red', 'Peacock Blue', 'Emerald Green', 'Golden Yellow', 'Magenta Pink'];
  
  newProducts.push(`  {
    id: 'p-${i}',
    name: 'Premium Designer Saree Collection ${i}',
    description: 'Exclusive handwoven premium saree, perfect for weddings and festive occasions.',
    base_price: ${3500 + (i * 100)},
    category_id: 'sub-11',
    has_variants: true,
    category: MOCK_CATEGORIES[3],
    images: ['${images[i % images.length]}'],
    status: 'active',
    created_at: new Date().toISOString(),
    variants: [
      { id: 'v-${100+i}', product_id: 'p-${i}', sku: 'SAR-PREM-${i}', attributes: { color: '${colors[i % colors.length]}' }, price_override: null, stock_qty: 15, created_at: new Date().toISOString() }
    ]
  }`);
}

const mockProductsStr = newProducts.join(',\n');

// Find the end of MOCK_PRODUCTS array and insert these before the closing bracket
const insertPos = content.indexOf('];', content.indexOf('MOCK_PRODUCTS'));
if (insertPos !== -1) {
  content = content.substring(0, insertPos) + ',\n' + mockProductsStr + '\n' + content.substring(insertPos);
  fs.writeFileSync(supabaseFilePath, content);
  console.log('Successfully added 26 new products to MOCK_PRODUCTS.');
} else {
  console.error('Could not find MOCK_PRODUCTS end');
}
