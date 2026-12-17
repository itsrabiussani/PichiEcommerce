// PichiPie Store Localization Dictionary (i18n Ready)
// Easily swap strings or extend with Bangla translations later

export const I18N = {
  currencySymbol: '৳',
  currencyCode: 'BDT',
  formatBDT: (amount: number): string => {
    return `৳${amount.toLocaleString('en-IN')}`;
  },

  brand: {
    name: 'PichiPie Store',
    tagline: 'Premium Lifestyle, Fashion & Electronics in Bangladesh',
    subtitle: 'Selling Exclusively Across All 8 Divisions in Bangladesh',
  },

  nav: {
    home: 'Home',
    catalog: 'Shop All',
    categories: 'Categories',
    combos: 'Combo Deals',
    cart: 'Cart',
    admin: 'Admin Console',
  },

  hero: {
    badge: 'Exclusive Bangladesh Collection',
    title: 'Handwoven Jamdani, curated beauty, and daily essentials',
    subtitle: 'Authentic Dhakai Jamdani sarees, Reshmi glass bangles, and 65W GaN chargers delivered across Bangladesh.',
    shopBtn: 'Shop Collection',
    comboBtn: 'View Combo Packages',
  },

  sections: {
    comboTitle: 'Special Combo Packages',
    comboSubtitle: 'Bundled sets with instant savings — saree, churi, makeup & men accessories',
    featuredTitle: 'Trending in Bangladesh',
    featuredSubtitle: 'Handpicked sarees, cosmetics, men apparel & electronics',
    categoriesTitle: 'Browse Categories',
  },

  checkout: {
    title: 'Checkout & Delivery Details',
    subtitle: 'Fast delivery across all Divisions & Districts in Bangladesh',
    nameLabel: 'Full Name',
    emailLabel: 'Email Address',
    phoneLabel: 'Phone Number (BD Format: +8801...)',
    divisionLabel: 'Division',
    districtLabel: 'District',
    upazilaLabel: 'Upazila / Thana / Area',
    streetLabel: 'Street Address & House No.',
    postalLabel: 'Postal Code',
    paymentLabel: 'Payment Method',
    codOption: 'Cash on Delivery (Standard BD)',
    submitOrder: 'Confirm Cash on Delivery Order',
  },

  cart: {
    title: 'Your Shopping Cart',
    emptyTitle: 'Your Cart is Empty',
    emptyDesc: 'Explore our catalog of sarees, cosmetics, men fashion, and electronics.',
    subtotal: 'Subtotal',
    deliveryFee: 'Delivery Fee (Inside BD)',
    freeDelivery: 'Free Delivery (Orders over ৳2,000)',
    total: 'Total BDT',
    checkoutBtn: 'Proceed to Checkout',
  }
};
