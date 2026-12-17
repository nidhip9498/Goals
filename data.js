// Goals reference data.
// Nutrient values are approximate per serving, estimated from typical Indian recipes
// and NIN's Indian Food Composition Tables (IFCT 2017). Check and refine against IFCT before relying on them.
// Targets: ICMR-NIN Nutrient Requirements for Indians 2020 (RDA and EAR).

window.NS_DATA = (() => {
  const NUTRIENTS = [
    // key, label, unit, short label
    ['kcal', 'Calories', 'kcal', 'kcal'],
    ['protein', 'Protein', 'g', 'Protein'],
    ['carbs', 'Carbs', 'g', 'Carbs'],
    ['fat', 'Fat', 'g', 'Fat'],
    ['fibre', 'Fibre', 'g', 'Fibre'],
    ['iron', 'Iron', 'mg', 'Iron'],
    ['zinc', 'Zinc', 'mg', 'Zinc'],
    ['calcium', 'Calcium', 'mg', 'Calcium'],
    ['vitA', 'Vitamin A', 'µg', 'Vit A'],
    ['vitC', 'Vitamin C', 'mg', 'Vit C'],
    ['folate', 'Folate', 'µg', 'Folate'],
    ['b12', 'Vitamin B12', 'µg', 'B12'],
    ['vitD', 'Vitamin D', 'IU', 'Vit D'],
    ['omega3', 'Omega-3', 'g', 'Omega-3'],
  ];
  const NKEYS = NUTRIENTS.map(n => n[0]);

  // ICMR-NIN 2020 RDA / EAR for adults
  const MICRO_TARGETS = {
    female: { iron: [29, 15], zinc: [13, 11], calcium: [1000, 800], vitA: [840, 390], vitC: [65, 55], folate: [220, 180], b12: [2.2, 2], vitD: [600, 400], omega3: [2.2, 2.2] },
    male: { iron: [19, 11], zinc: [17, 14], calcium: [1000, 800], vitA: [1000, 460], vitC: [80, 65], folate: [300, 250], b12: [2.2, 2], vitD: [600, 400], omega3: [2.2, 2.2] },
  };
  // kcal per kg body weight per day (ICMR-NIN 2020)
  const KCAL_PER_KG = {
    female: { sedentary: 30, moderate: 39, heavy: 49 },
    male: { sedentary: 32, moderate: 42, heavy: 53 },
  };
  const REF_WEIGHT = { female: 55, male: 65 };

  const SLOTS = [
    ['breakfast', 'Breakfast'],
    ['midmorning', 'Mid-morning'],
    ['lunch', 'Lunch'],
    ['snack', 'Evening snack'],
    ['dinner', 'Dinner'],
  ];

  const CATS = ['Grains', 'Pulses', 'Dairy', 'Vegetables', 'Leafy greens', 'Fruits', 'Nuts and seeds', 'Oil and spices', 'Eggs', 'Other'];
  // ingredient -> category
  const ING = {
    'Jowar flour': 'Grains', 'Wheat atta': 'Grains', 'Rice': 'Grains', 'Poha': 'Grains', 'Rava': 'Grains', 'Ragi flour': 'Grains',
    'Idli rice and urad': 'Grains', 'Puffed rice': 'Grains',
    'Toor dal': 'Pulses', 'Moong dal': 'Pulses', 'Chana dal': 'Pulses', 'Besan': 'Pulses', 'Green gram (whole)': 'Pulses',
    'Mixed sprouts': 'Pulses', 'Rajma': 'Pulses', 'Kabuli chana': 'Pulses', 'Roasted chana': 'Pulses',
    'Milk': 'Dairy', 'Curd': 'Dairy', 'Paneer': 'Dairy',
    'Brinjal': 'Vegetables', 'Mixed vegetables': 'Vegetables', 'Beans': 'Vegetables', 'Cabbage': 'Vegetables', 'Bhindi': 'Vegetables',
    'Bottle gourd': 'Vegetables', 'Potato': 'Vegetables', 'Onion': 'Vegetables', 'Tomato': 'Vegetables', 'Cucumber and carrot': 'Vegetables',
    'Methi leaves': 'Leafy greens', 'Spinach (palak)': 'Leafy greens',
    'Banana': 'Fruits', 'Guava': 'Fruits', 'Orange': 'Fruits', 'Papaya': 'Fruits', 'Amla': 'Fruits', 'Apple': 'Fruits', 'Lemon': 'Fruits', 'Dates': 'Fruits',
    'Peanuts': 'Nuts and seeds', 'Coconut': 'Nuts and seeds', 'Flaxseed': 'Nuts and seeds', 'Almonds': 'Nuts and seeds', 'Walnuts': 'Nuts and seeds',
    'Pumpkin seeds': 'Nuts and seeds', 'Poppy seeds': 'Nuts and seeds', 'Makhana': 'Nuts and seeds',
    'Cooking oil': 'Oil and spices', 'Ghee': 'Oil and spices', 'Tea leaves': 'Oil and spices', 'Sugar': 'Oil and spices',
    'Eggs': 'Eggs',
  };

  // f(id, name, serving, group, [kcal, protein, carbs, fat, fibre, iron, zinc, calcium, vitA, vitC, folate, b12, vitD, omega3], tags, ingredients, egg)
  const FOODS = [];
  const f = (id, name, serving, group, v, tags, ing, egg) => {
    const n = {};
    NKEYS.forEach((k, i) => (n[k] = v[i] || 0));
    FOODS.push({ id, name, serving, group, n, tags: tags ? tags.split(',') : [], ing: ing || {}, egg: !!egg });
  };

  // Breakfast
  f('avalakki', 'Avalakki (poha) with peanuts', '1 plate', 'Breakfast', [260, 6, 42, 8, 2.5, 2.7, 1, 20, 15, 8, 20], 'North Karnataka,iron', { Poha: 60, Peanuts: 10, Onion: 30, 'Cooking oil': 5, Lemon: 5 });
  f('uppittu', 'Uppittu (upma) with vegetables', '1 plate', 'Breakfast', [250, 6, 38, 8, 3, 1.5, 0.8, 25, 40, 6, 25], 'Karnataka', { Rava: 50, 'Mixed vegetables': 50, 'Cooking oil': 6 });
  f('idli', 'Idli', '2 pieces', 'Breakfast', [140, 4.5, 29, 0.6, 1.5, 0.9, 0.6, 15, 0, 0, 15], 'South Indian,light', { 'Idli rice and urad': 45 });
  f('dosa', 'Plain dosa', '1 dosa', 'Breakfast', [170, 4, 28, 5, 1.2, 0.8, 0.5, 10, 0, 0, 12], 'South Indian', { 'Idli rice and urad': 45, 'Cooking oil': 4 });
  f('ragidosa', 'Ragi dosa', '1 dosa', 'Breakfast', [150, 3.5, 26, 4, 3, 1.2, 0.6, 110, 0, 0, 10], 'Karnataka,calcium,weight loss', { 'Ragi flour': 35, 'Cooking oil': 4 });
  f('akkirotti', 'Akki rotti', '1 rotti', 'Breakfast', [180, 4, 30, 5, 2.5, 1, 0.7, 15, 30, 5, 15], 'Karnataka', { Rice: 45, Onion: 20, 'Cooking oil': 5 });
  f('mandakki', 'Mandakki oggarane (puffed rice)', '1 plate', 'Breakfast', [220, 5, 38, 6, 2, 1.5, 0.7, 15, 20, 10, 15], 'North Karnataka,light', { 'Puffed rice': 40, Peanuts: 10, Onion: 30, 'Cooking oil': 5 });
  f('chilla', 'Besan chilla', '2 pieces', 'Breakfast', [220, 11, 24, 8, 5, 2.5, 1.5, 40, 40, 8, 90], 'protein', { Besan: 60, Onion: 30, 'Cooking oil': 6 });
  f('ragimalt', 'Ragi malt with milk', '1 glass', 'Breakfast', [130, 4, 22, 3, 2, 1, 0.6, 170, 30, 1, 10, 0.4], 'calcium,weight loss', { 'Ragi flour': 20, Milk: 100 });
  f('boiledegg', 'Boiled egg', '1 egg', 'Eggs', [78, 6.3, 0.6, 5.3, 0, 0.9, 0.6, 25, 75, 0, 22, 0.5, 40, 0.04], 'protein,hair,B12', { Eggs: 1 }, true);
  f('omelette', 'Vegetable omelette', '2 eggs', 'Eggs', [190, 13, 2, 15, 0.5, 1.8, 1.2, 55, 160, 2, 45, 1, 80, 0.08], 'protein,hair,B12', { Eggs: 2, Onion: 20, 'Cooking oil': 4 }, true);
  f('eggbhurji', 'Egg bhurji', '2 eggs', 'Eggs', [200, 13, 4, 15, 1, 2, 1.2, 60, 170, 8, 50, 1, 80, 0.08], 'protein,hair,B12', { Eggs: 2, Onion: 30, Tomato: 30, 'Cooking oil': 5 }, true);

  // Grains
  f('jolada', 'Jolada rotti (jowar)', '1 rotti', 'Grains', [175, 5.2, 36, 0.9, 4.8, 2, 1, 14, 0, 0, 20], 'North Karnataka,fibre,iron', { 'Jowar flour': 50 });
  f('chapati', 'Chapati', '1 chapati', 'Grains', [100, 3.5, 20, 0.5, 3.4, 1.2, 0.8, 12, 0, 0, 10], '', { 'Wheat atta': 30 });
  f('ragimudde', 'Ragi mudde', '1 ball', 'Grains', [200, 4.4, 43, 1, 6.7, 2.3, 1.4, 200, 0, 0, 20], 'Karnataka,calcium,fibre', { 'Ragi flour': 60 });
  f('rice', 'Steamed rice', '1 cup', 'Grains', [195, 4, 43, 0.4, 0.6, 0.3, 0.7, 8, 0, 0, 5], '', { Rice: 55 });
  f('khichdi', 'Moong dal khichdi with vegetables', '1 bowl', 'Grains', [280, 11, 48, 5, 5, 2.2, 1.5, 40, 20, 4, 80], 'light,weight loss', { Rice: 40, 'Moong dal': 30, 'Mixed vegetables': 50, Ghee: 3 });
  f('bisibele', 'Bisi bele bath', '1 bowl', 'Grains', [320, 10, 50, 9, 6, 2.5, 1.5, 60, 150, 10, 70], 'Karnataka', { Rice: 45, 'Toor dal': 30, 'Mixed vegetables': 60, Ghee: 5 });
  f('chitranna', 'Chitranna (lemon rice)', '1 bowl', 'Grains', [290, 5, 48, 9, 2, 1, 0.8, 20, 15, 8, 15], 'Karnataka', { Rice: 60, Peanuts: 8, Lemon: 10, 'Cooking oil': 6 });

  // Dals and curries
  f('saaru', 'Togari bele saaru', '1 bowl', 'Dal and curry', [120, 6, 18, 3, 3, 1.3, 0.8, 30, 30, 10, 60], 'Karnataka', { 'Toor dal': 25, Tomato: 40, 'Cooking oil': 3 });
  f('dal', 'Toor dal', '1 bowl', 'Dal and curry', [150, 9, 20, 4, 4, 1.8, 1.1, 35, 15, 3, 90], 'protein', { 'Toor dal': 35, Tomato: 20, 'Cooking oil': 3 });
  f('cholardal', 'Cholar dal', '1 bowl', 'Dal and curry', [200, 10, 26, 6, 6, 2.3, 1.4, 40, 15, 2, 100], 'Bengali,protein', { 'Chana dal': 40, Coconut: 5, 'Cooking oil': 4 });
  f('usli', 'Hesaru kalu usli (green gram)', '1 bowl', 'Dal and curry', [150, 9, 20, 4, 5, 2, 1, 40, 20, 12, 120], 'Karnataka,protein,folate', { 'Green gram (whole)': 40, Coconut: 5, 'Cooking oil': 3 });
  f('kalupalya', 'Kalu palya (sprouted pulses)', '1 bowl', 'Dal and curry', [160, 9, 20, 5, 6, 2.2, 1.2, 45, 30, 10, 110], 'North Karnataka,protein,folate', { 'Mixed sprouts': 60, Onion: 20, 'Cooking oil': 4 });
  f('jhunka', 'Jhunka (besan)', '1 bowl', 'Dal and curry', [180, 8, 16, 9, 4, 2, 1, 30, 40, 8, 60], 'North Karnataka,protein', { Besan: 40, Onion: 40, 'Cooking oil': 7 });
  f('palakdal', 'Palak dal', '1 bowl', 'Dal and curry', [170, 10, 22, 5, 6, 3.2, 1.3, 90, 250, 15, 140], 'iron,folate,skin', { 'Toor dal': 35, 'Spinach (palak)': 60, 'Cooking oil': 3 });
  f('rajma', 'Rajma curry', '1 bowl', 'Dal and curry', [200, 10, 30, 5, 8, 2.8, 1.4, 60, 10, 5, 100], 'protein,iron', { Rajma: 45, Onion: 30, Tomato: 40, 'Cooking oil': 5 });
  f('chana', 'Chana masala', '1 bowl', 'Dal and curry', [220, 10, 30, 7, 8, 3, 1.6, 60, 25, 5, 120], 'protein,iron', { 'Kabuli chana': 50, Onion: 30, Tomato: 40, 'Cooking oil': 6 });
  f('sambar', 'Sambar', '1 bowl', 'Dal and curry', [130, 6, 18, 4, 4, 1.5, 0.9, 40, 120, 12, 50], 'South Indian', { 'Toor dal': 25, 'Mixed vegetables': 60, 'Cooking oil': 3 });
  f('paneerbhurji', 'Paneer bhurji', '100 g paneer', 'Dal and curry', [300, 18, 6, 23, 0.5, 0.3, 2.5, 450, 200, 2, 40, 0.6], 'protein,calcium,hair', { Paneer: 100, Onion: 30, Tomato: 30, 'Cooking oil': 4 });
  f('palakpaneer', 'Palak paneer', '1 bowl', 'Dal and curry', [280, 14, 10, 20, 3, 2.5, 2, 380, 400, 20, 100, 0.4], 'protein,calcium,skin,hair', { Paneer: 70, 'Spinach (palak)': 120, 'Cooking oil': 5 });

  // Vegetables
  f('ennegai', 'Ennegai (stuffed brinjal)', '1 serving', 'Vegetables', [180, 4, 14, 12, 6, 1, 0.7, 40, 20, 5, 35], 'North Karnataka', { Brinjal: 150, Peanuts: 10, 'Cooking oil': 8 });
  f('menthya', 'Menthya palya (methi)', '1 bowl', 'Vegetables', [110, 4, 10, 6, 4, 2.5, 0.6, 250, 300, 30, 60], 'Karnataka,iron,calcium,skin', { 'Methi leaves': 100, 'Cooking oil': 5 });
  f('beanspalya', 'Beans palya', '1 bowl', 'Vegetables', [90, 3, 10, 4, 4, 1, 0.4, 50, 60, 12, 40], 'Karnataka', { Beans: 120, Coconut: 5, 'Cooking oil': 4 });
  f('cabbagepalya', 'Cabbage palya', '1 bowl', 'Vegetables', [80, 2, 9, 4, 3, 0.6, 0.3, 45, 5, 35, 40], 'Karnataka,vitamin C', { Cabbage: 120, 'Cooking oil': 4 });
  f('bhindi', 'Bhindi palya', '1 bowl', 'Vegetables', [100, 2.5, 10, 6, 4, 0.8, 0.5, 80, 30, 15, 60], '', { Bhindi: 120, 'Cooking oil': 5 });
  f('kosambari', 'Kosambari salad', '1 bowl', 'Vegetables', [100, 6, 14, 2, 4, 1.2, 0.8, 30, 40, 12, 90], 'Karnataka,light,weight loss', { 'Moong dal': 25, 'Cucumber and carrot': 80, Lemon: 5 });
  f('shukto', 'Shukto', '1 bowl', 'Vegetables', [150, 3, 14, 9, 4, 1, 0.4, 40, 120, 15, 30], 'Bengali', { 'Mixed vegetables': 150, Milk: 20, 'Cooking oil': 6 });
  f('laughonto', 'Lau ghonto (bottle gourd)', '1 bowl', 'Vegetables', [110, 3, 12, 6, 3, 0.6, 0.3, 30, 10, 8, 15], 'Bengali,light', { 'Bottle gourd': 150, 'Moong dal': 10, 'Cooking oil': 5 });
  f('aloposto', 'Aloo posto', '1 bowl', 'Vegetables', [200, 4, 22, 11, 3, 1, 0.8, 90, 5, 10, 20], 'Bengali', { Potato: 120, 'Poppy seeds': 10, 'Cooking oil': 7 });
  f('chorchori', 'Mixed veg chorchori', '1 bowl', 'Vegetables', [130, 3, 15, 7, 4, 1.2, 0.5, 50, 250, 20, 40], 'Bengali,skin', { 'Mixed vegetables': 150, 'Cooking oil': 6 });
  f('begunbhaja', 'Begun bhaja', '2 slices', 'Vegetables', [120, 1.5, 8, 9, 3, 0.4, 0.2, 10, 5, 2, 15], 'Bengali', { Brinjal: 80, 'Cooking oil': 8 });
  f('salad', 'Green salad', '1 bowl', 'Vegetables', [35, 1.5, 7, 0.2, 2.5, 0.6, 0.3, 30, 300, 25, 40], 'light,skin,weight loss', { 'Cucumber and carrot': 120, Tomato: 40, Lemon: 5 });

  // Dairy and drinks
  f('curd', 'Curd', '1 bowl', 'Dairy', [90, 4.7, 6, 4.8, 0, 0.2, 0.8, 180, 45, 1, 10, 0.3], 'calcium', { Curd: 150 });
  f('majjige', 'Majjige (buttermilk)', '1 glass', 'Dairy', [40, 2, 3, 1.2, 0, 0.1, 0.3, 90, 10, 1, 5, 0.2], 'light,weight loss', { Curd: 60 });
  f('milk', 'Milk (toned)', '1 glass', 'Dairy', [120, 6.2, 9.4, 6, 0, 0.1, 0.8, 240, 60, 1, 10, 0.8], 'calcium,B12', { Milk: 200 });
  f('tea', 'Tea with milk and sugar', '1 cup', 'Dairy', [70, 2, 10, 2, 0, 0.1, 0.2, 60, 15, 0, 2, 0.2], '', { Milk: 60, Sugar: 6, 'Tea leaves': 3 });

  // Chutneys
  f('shenga', 'Shenga chutney pudi', '2 tbsp', 'Chutney', [110, 5, 5, 8, 2, 0.6, 0.6, 15, 0, 0, 25], 'North Karnataka,protein', { Peanuts: 20 });
  f('agasi', 'Agasi (flaxseed) chutney pudi', '1 tbsp', 'Chutney', [55, 2, 3, 4, 2.7, 0.6, 0.4, 25, 0, 0, 9, 0, 0, 2.3], 'North Karnataka,omega-3,skin,hair', { Flaxseed: 10 });
  f('coconutchutney', 'Coconut chutney', '2 tbsp', 'Chutney', [70, 1, 3, 6, 1.5, 0.3, 0.2, 5, 0, 1, 5], 'South Indian', { Coconut: 20 });

  // Fruit
  f('banana', 'Banana', '1 medium', 'Fruit', [105, 1.3, 27, 0.4, 3, 0.4, 0.2, 6, 4, 9, 24], '', { Banana: 1 });
  f('guava', 'Guava', '1 medium', 'Fruit', [70, 2.6, 15, 1, 6, 0.3, 0.3, 18, 30, 220, 50], 'vitamin C,skin', { Guava: 1 });
  f('orange', 'Orange', '1 medium', 'Fruit', [60, 1.2, 15, 0.2, 3, 0.1, 0.1, 50, 10, 60, 40], 'vitamin C,skin', { Orange: 1 });
  f('papaya', 'Papaya', '1 bowl', 'Fruit', [60, 0.7, 15, 0.4, 2.5, 0.4, 0.1, 30, 70, 90, 55], 'vitamin C,vitamin A,skin', { Papaya: 150 });
  f('amla', 'Amla', '1 piece', 'Fruit', [20, 0.3, 4, 0, 1.5, 0.2, 0, 10, 5, 250, 2], 'vitamin C,hair,skin', { Amla: 1 });
  f('apple', 'Apple', '1 medium', 'Fruit', [95, 0.5, 25, 0.3, 4, 0.2, 0.1, 10, 5, 8, 5], '', { Apple: 1 });
  f('dates', 'Dates', '2 pieces', 'Fruit', [45, 0.4, 12, 0, 1.3, 0.2, 0.1, 8, 0, 0, 4], 'iron', { Dates: 15 });

  // Nuts, seeds and snacks
  f('almonds', 'Almonds', '10 pieces', 'Nuts and snacks', [70, 2.5, 2.5, 6, 1.5, 0.5, 0.4, 32, 0, 0, 6], 'hair,skin', { Almonds: 12 });
  f('walnuts', 'Walnuts', '4 halves', 'Nuts and snacks', [90, 2, 2, 9, 1, 0.4, 0.4, 14, 0, 0, 14, 0, 0, 1.3], 'omega-3,hair', { Walnuts: 14 });
  f('chanaroast', 'Roasted chana', '1 handful', 'Nuts and snacks', [110, 6.5, 17, 1.5, 5, 1.5, 1, 20, 5, 0, 40], 'protein,weight loss', { 'Roasted chana': 30 });
  f('peanuts', 'Roasted peanuts', '1 handful', 'Nuts and snacks', [170, 7.5, 5, 14, 2.5, 0.8, 1, 20, 0, 0, 40], 'protein', { Peanuts: 30 });
  f('pumpkin', 'Pumpkin seeds', '1 tbsp', 'Nuts and snacks', [56, 3, 1, 5, 0.6, 0.9, 0.8, 5, 0, 0, 6], 'zinc,hair', { 'Pumpkin seeds': 10 });
  f('makhana', 'Roasted makhana', '1 bowl', 'Nuts and snacks', [90, 2.5, 19, 0.5, 2, 0.4, 0.3, 15, 0, 0, 5], 'light,weight loss', { Makhana: 25 });
  f('girmit', 'Girmit (puffed rice mix)', '1 plate', 'Nuts and snacks', [230, 5, 35, 8, 2.5, 1.5, 0.7, 20, 30, 10, 15], 'North Karnataka', { 'Puffed rice': 40, Onion: 30, Tomato: 20, 'Cooking oil': 6 });

  // More cuisines (approximate values per serving)
  f('uttapam', 'Onion uttapam', '1 uttapam', 'South Indian', [200, 5, 30, 6, 2, 1, 0.6, 30, 40, 6, 20], 'South Indian');
  f('masaladosa', 'Masala dosa', '1 dosa', 'South Indian', [350, 7, 50, 13, 4, 1.5, 1, 40, 40, 10, 30], 'South Indian');
  f('ravaidli', 'Rava idli', '2 pieces', 'South Indian', [200, 5, 30, 6, 1.5, 1, 0.6, 40, 30, 2, 15], 'South Indian');
  f('meduvada', 'Medu vada', '2 pieces', 'South Indian', [280, 9, 26, 16, 4, 2, 1, 40, 0, 0, 50], 'South Indian');
  f('pongal', 'Ven pongal', '1 bowl', 'South Indian', [300, 9, 45, 9, 3, 1.5, 1.2, 30, 30, 0, 40], 'South Indian');
  f('curdrice', 'Curd rice', '1 bowl', 'South Indian', [250, 7, 40, 6, 1, 0.5, 0.9, 180, 40, 2, 15, 0.3], 'South Indian,calcium');
  f('rasam', 'Rasam', '1 bowl', 'South Indian', [60, 2, 9, 2, 1.5, 0.8, 0.3, 20, 40, 10, 20], 'South Indian,light');
  f('puliyogare', 'Puliyogare', '1 bowl', 'South Indian', [330, 6, 52, 11, 3, 1.5, 1, 30, 20, 3, 20], 'Karnataka');
  f('neerdosa', 'Neer dosa', '2 dosas', 'South Indian', [150, 3, 30, 1.5, 0.5, 0.3, 0.5, 8, 0, 0, 5], 'Karnataka');
  f('setdosa', 'Set dosa', '2 dosas', 'South Indian', [300, 7, 50, 8, 2, 1.2, 0.8, 25, 0, 0, 25], 'Karnataka');
  f('appam', 'Appam', '2 pieces', 'South Indian', [240, 4, 44, 5, 1.5, 0.6, 0.5, 20, 0, 0, 10], 'South Indian');
  f('paddu', 'Paddu (paniyaram)', '6 pieces', 'South Indian', [220, 6, 32, 7, 2, 1.2, 0.8, 20, 10, 2, 25], 'North Karnataka');
  f('vangibath', 'Vangi bath', '1 bowl', 'South Indian', [300, 6, 48, 10, 4, 1.5, 1, 35, 40, 5, 30], 'Karnataka');
  f('aloparatha', 'Aloo paratha', '1 paratha', 'North Indian', [290, 6, 40, 12, 4, 2, 0.8, 30, 20, 8, 25], 'North Indian');
  f('paratha', 'Plain paratha', '1 paratha', 'North Indian', [220, 4.5, 30, 9, 3.5, 1.5, 0.7, 15, 20, 0, 15], 'North Indian');
  f('poori', 'Poori', '2 pooris', 'North Indian', [240, 4, 28, 13, 2, 1.2, 0.5, 12, 0, 0, 10], '');
  f('dalmakhani', 'Dal makhani', '1 bowl', 'North Indian', [280, 11, 28, 14, 7, 3, 1.6, 70, 60, 3, 100], 'protein');
  f('daltadka', 'Dal tadka', '1 bowl', 'North Indian', [180, 9, 24, 6, 5, 2, 1.2, 40, 25, 5, 90], 'protein');
  f('cholebhature', 'Chole bhature', '1 plate', 'North Indian', [650, 18, 80, 28, 12, 5, 2, 90, 30, 6, 150], '');
  f('pavbhaji', 'Pav bhaji', '1 plate', 'Street food', [450, 10, 60, 18, 8, 3, 1.2, 80, 150, 30, 60], '');
  f('vegpulao', 'Veg pulao', '1 bowl', 'North Indian', [300, 6, 50, 8, 3, 1, 0.8, 30, 100, 8, 30], '');
  f('vegbiryani', 'Veg biryani', '1 plate', 'North Indian', [400, 9, 60, 13, 4, 1.6, 1.2, 50, 100, 8, 35], '');
  f('paneerbutter', 'Paneer butter masala', '1 bowl', 'North Indian', [380, 15, 14, 30, 2, 1, 2, 350, 250, 10, 30, 0.4], 'protein,calcium');
  f('kadhi', 'Kadhi pakora', '1 bowl', 'North Indian', [240, 8, 18, 15, 2, 1.3, 0.8, 180, 40, 2, 40, 0.3], '');
  f('matarpaneer', 'Matar paneer', '1 bowl', 'North Indian', [300, 15, 16, 20, 5, 1.8, 2, 330, 200, 15, 60, 0.4], 'protein,calcium');
  f('alogobi', 'Aloo gobi', '1 bowl', 'North Indian', [160, 4, 20, 8, 4, 1, 0.5, 35, 10, 40, 50], 'vitamin C');
  f('bharta', 'Baingan bharta', '1 bowl', 'North Indian', [150, 3, 14, 9, 5, 0.8, 0.4, 30, 40, 8, 30], '');
  f('naan', 'Naan', '1 naan', 'North Indian', [260, 8, 45, 5, 2, 2.5, 0.7, 60, 0, 0, 60], '');
  f('jeerarice', 'Jeera rice', '1 cup', 'North Indian', [230, 4, 42, 5, 0.8, 0.5, 0.7, 10, 10, 0, 5], '');
  f('raita', 'Raita', '1 bowl', 'Dairy', [90, 4, 8, 4, 1, 0.3, 0.6, 150, 40, 3, 15, 0.3], 'calcium');
  f('samosa', 'Samosa', '1 piece', 'Street food', [260, 4, 28, 15, 2.5, 1.2, 0.5, 20, 10, 5, 15], '');
  f('panipuri', 'Pani puri', '6 puris', 'Street food', [200, 4, 32, 7, 3, 1.5, 0.6, 30, 30, 6, 30], '');
  f('bhelpuri', 'Bhel puri', '1 plate', 'Street food', [250, 6, 40, 8, 4, 2, 0.8, 30, 40, 10, 30], '');
  f('vadapav', 'Vada pav', '1 piece', 'Street food', [300, 6, 40, 13, 3, 1.6, 0.7, 40, 15, 6, 25], '');
  f('dhokla', 'Dhokla', '4 pieces', 'Street food', [160, 7, 24, 4, 2, 1.5, 0.8, 40, 20, 1, 30], 'light');
  f('pakoda', 'Onion pakoda', '1 plate', 'Street food', [300, 7, 24, 20, 3, 1.6, 0.8, 40, 30, 5, 40], '');
  f('kachori', 'Kachori', '1 piece', 'Street food', [290, 6, 30, 16, 3, 1.6, 0.7, 20, 10, 1, 30], '');
  f('sproutchaat', 'Sprouts chaat', '1 bowl', 'Street food', [160, 9, 24, 3, 6, 2, 1, 40, 40, 15, 120], 'protein,light');
  f('gulabjamun', 'Gulab jamun', '2 pieces', 'Sweets', [300, 4, 44, 12, 0.5, 0.6, 0.4, 80, 40, 0, 5], 'sweet');
  f('rasgulla', 'Rasgulla', '2 pieces', 'Sweets', [190, 5, 38, 2, 0, 0.3, 0.4, 90, 20, 0, 5], 'sweet');
  f('jalebi', 'Jalebi', '50 g', 'Sweets', [190, 1, 30, 7, 0.3, 0.4, 0.1, 5, 0, 0, 3], 'sweet');
  f('kheer', 'Kheer', '1 bowl', 'Sweets', [230, 6, 34, 8, 0.5, 0.4, 0.6, 180, 60, 1, 8, 0.5], 'sweet');
  f('gajarhalwa', 'Gajar halwa', '1 bowl', 'Sweets', [300, 5, 40, 14, 3, 0.8, 0.5, 140, 600, 4, 15, 0.3], 'sweet');
  f('besanladoo', 'Besan ladoo', '1 piece', 'Sweets', [180, 3.5, 20, 10, 1.5, 1, 0.5, 15, 30, 0, 15], 'sweet');
  f('rasmalai', 'Rasmalai', '2 pieces', 'Sweets', [300, 9, 32, 15, 0, 0.4, 0.6, 250, 80, 0, 8, 0.5], 'sweet');
  f('peda', 'Dharwad peda', '2 pieces', 'Sweets', [180, 4, 25, 7, 0, 0.3, 0.4, 120, 40, 0, 3], 'North Karnataka,sweet');
  f('holige', 'Holige (obbattu)', '1 piece', 'Sweets', [280, 6, 45, 9, 4, 1.5, 0.8, 30, 20, 0, 40], 'Karnataka,sweet');
  f('mysorepak', 'Mysore pak', '1 piece', 'Sweets', [200, 2, 18, 14, 0.5, 0.3, 0.3, 10, 60, 0, 5], 'Karnataka,sweet');
  f('kesaribath', 'Kesari bath', '1 bowl', 'Sweets', [300, 3, 45, 12, 1, 0.5, 0.3, 20, 50, 0, 5], 'Karnataka,sweet');
  f('chikki', 'Peanut chikki', '1 piece', 'Sweets', [130, 4, 15, 6.5, 1.5, 0.8, 0.6, 15, 0, 0, 20], 'sweet');
  f('jamunfruit', 'Jamun fruit (java plum)', '10 pieces', 'Fruit', [60, 0.7, 14, 0.2, 0.6, 0.2, 0.1, 15, 3, 15, 5], 'vitamin C');
  f('mango', 'Mango', '1 cup', 'Fruit', [100, 1.4, 25, 0.6, 2.6, 0.3, 0.1, 18, 90, 60, 70], 'vitamin A,vitamin C,skin');
  f('watermelon', 'Watermelon', '1 bowl', 'Fruit', [45, 0.9, 11, 0.2, 0.6, 0.4, 0.2, 10, 40, 12, 5], 'light');
  f('pomegranate', 'Pomegranate', '1 cup', 'Fruit', [145, 3, 33, 2, 7, 0.5, 0.6, 17, 0, 17, 66], 'skin');
  f('falafel', 'Falafel', '4 pieces', 'World', [330, 13, 32, 18, 5, 3.4, 1.5, 54, 1, 1, 100], 'protein');
  f('hummus', 'Hummus', '3 tbsp', 'World', [130, 4, 8, 9, 3, 1.2, 0.6, 20, 0, 0, 40], 'protein');
  f('falafelwrap', 'Falafel wrap', '1 wrap', 'World', [450, 15, 55, 19, 8, 4, 1.6, 80, 60, 10, 110], '');
  f('redpasta', 'Pasta in red sauce', '1 plate', 'World', [380, 12, 60, 9, 5, 2.5, 1.2, 60, 80, 15, 40], '');
  f('whitepasta', 'White sauce pasta', '1 plate', 'World', [480, 14, 58, 20, 3, 2, 1.4, 200, 120, 3, 35, 0.4], '');
  f('pizza', 'Margherita pizza', '2 slices', 'World', [430, 18, 50, 17, 3, 2.5, 1.8, 330, 120, 5, 40, 0.5], '');
  f('vegburger', 'Veg burger', '1 burger', 'World', [400, 11, 50, 17, 4, 2.5, 1.2, 80, 30, 5, 40], '');
  f('noodles', 'Veg hakka noodles', '1 plate', 'World', [420, 9, 60, 15, 4, 2, 1, 30, 60, 15, 25], 'Indo-Chinese');
  f('friedrice', 'Veg fried rice', '1 plate', 'World', [400, 7, 62, 13, 3, 1.2, 1, 30, 70, 10, 20], 'Indo-Chinese');
  f('manchurian', 'Veg manchurian', '1 bowl', 'World', [300, 6, 30, 17, 4, 1.4, 0.6, 40, 40, 10, 30], 'Indo-Chinese');
  f('springroll', 'Veg spring roll', '2 pieces', 'World', [250, 4, 28, 13, 2, 1, 0.4, 20, 30, 5, 15], 'Indo-Chinese');
  f('momos', 'Veg momos (steamed)', '6 pieces', 'World', [240, 7, 40, 5, 3, 1.5, 0.6, 30, 40, 8, 25], '');
  f('paneermomos', 'Paneer momos', '6 pieces', 'World', [300, 13, 38, 10, 2.5, 1, 1.3, 180, 60, 4, 20], 'protein');
  f('tacos', 'Veg tacos', '2 tacos', 'World', [350, 11, 40, 16, 7, 2.4, 1.4, 120, 60, 8, 60], 'Mexican');
  f('burritobowl', 'Veg burrito bowl', '1 bowl', 'World', [500, 17, 70, 15, 13, 4, 2, 150, 100, 25, 150], 'Mexican,protein');
  f('vegsandwich', 'Veg sandwich', '1 sandwich', 'World', [250, 8, 36, 8, 4, 2, 0.8, 80, 60, 10, 40], '');
  f('paneersandwich', 'Grilled paneer sandwich', '1 sandwich', 'World', [380, 16, 36, 19, 3, 2, 1.6, 300, 120, 5, 30], 'protein');
  f('eggsandwich', 'Egg sandwich', '1 sandwich', 'Eggs', [300, 15, 30, 13, 3, 2.5, 1.4, 80, 120, 4, 50, 0.8, 45], 'protein', {}, true);
  f('oats', 'Oats porridge with milk', '1 bowl', 'Breakfast', [250, 10, 38, 6, 5, 2.5, 2, 200, 60, 0, 20, 0.6], 'fibre,weight loss');
  f('muesli', 'Muesli with milk', '1 bowl', 'Breakfast', [300, 10, 50, 7, 5, 3, 1.5, 250, 60, 1, 20, 0.8], '');
  f('pbutter', 'Peanut butter', '1 tbsp', 'Nuts and snacks', [95, 4, 3, 8, 1, 0.3, 0.4, 7, 0, 0, 13], 'protein');
  f('brownbread', 'Brown bread', '2 slices', 'Grains', [150, 6, 26, 2, 4, 1.6, 0.8, 60, 0, 0, 30], '');
  f('greekyog', 'Greek yogurt', '100 g', 'Dairy', [100, 9, 5, 5, 0, 0.1, 0.5, 110, 30, 0, 7, 0.7], 'protein,calcium');
  f('tofu', 'Tofu stir fry', '1 bowl', 'World', [220, 15, 10, 13, 3, 3, 1.6, 350, 80, 15, 40], 'protein,calcium');
  f('quinoa', 'Quinoa salad', '1 bowl', 'World', [260, 8, 36, 9, 5, 2.2, 1.6, 40, 100, 20, 60], 'fibre');
  // Drinks, shakes and supplements
  f('whey', 'Whey protein (in water)', '1 scoop (30 g)', 'Drinks and shakes', [120, 24, 3, 1.5, 0, 0.3, 0.6, 120, 0, 0, 0, 0.4], 'protein,hair');
  f('wheymilk', 'Whey protein with milk', '1 scoop + 200 ml milk', 'Drinks and shakes', [240, 30, 13, 7.5, 0, 0.4, 1.4, 360, 60, 1, 10, 1.2], 'protein,hair,calcium');
  f('coffee', 'Coffee with milk and sugar', '1 cup', 'Drinks and shakes', [70, 2, 10, 2, 0, 0.1, 0.2, 60, 15, 0, 2, 0.2], '');
  f('filtercoffee', 'Filter coffee', '1 tumbler', 'Drinks and shakes', [90, 2.5, 12, 3.5, 0, 0.1, 0.3, 90, 20, 0, 3, 0.3], 'South Indian');
  f('greentea', 'Green tea', '1 cup', 'Drinks and shakes', [2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 'light');
  f('lassi', 'Sweet lassi', '1 glass', 'Drinks and shakes', [220, 7, 34, 6, 0, 0.2, 0.8, 230, 50, 2, 10, 0.5], 'calcium');
  f('coconutwater', 'Tender coconut water', '1 glass', 'Drinks and shakes', [45, 0.5, 9, 0.5, 2.6, 0.7, 0.3, 60, 0, 6, 10], 'light');
  f('limesoda', 'Fresh lime soda (sweet)', '1 glass', 'Drinks and shakes', [90, 0, 23, 0, 0, 0, 0, 5, 0, 10, 0], '');
  f('mangoshake', 'Mango milkshake', '1 glass', 'Drinks and shakes', [250, 6, 42, 7, 1.5, 0.5, 0.6, 200, 200, 30, 40, 0.6], '');
  f('cola', 'Cola', '1 can (330 ml)', 'Drinks and shakes', [140, 0, 35, 0, 0, 0, 0, 10, 0, 0, 0], 'sweet');
  // Packaged (typical label values, check your pack)
  f('laysgreen', "Lay's green pack (American Style Cream & Onion)", '1 pack (52 g)', 'Packaged', [282, 3.4, 27, 18, 1.5, 1, 0.4, 10, 0, 4, 10], 'chips');
  f('laysmasala', "Lay's India's Magic Masala", '1 pack (52 g)', 'Packaged', [281, 3.5, 28, 17.5, 1.5, 1, 0.4, 10, 0, 4, 10], 'chips');
  f('laysclassic', "Lay's Classic Salted", '1 pack (52 g)', 'Packaged', [283, 3.5, 27, 18, 1.5, 1, 0.4, 10, 0, 4, 10], 'chips');
  f('kurkure', 'Kurkure Masala Munch', '1 pack (40 g)', 'Packaged', [220, 2.6, 23, 13.5, 1, 0.8, 0.3, 10, 0, 0, 5], 'chips');
  f('bhujia', "Haldiram's Aloo Bhujia", '50 g', 'Packaged', [290, 5, 26, 19, 2.5, 1.5, 0.6, 20, 0, 2, 20], 'namkeen');
  f('parleg', 'Parle-G biscuits', '4 biscuits (28 g)', 'Packaged', [126, 1.9, 21, 3.6, 0.5, 0.8, 0.2, 10, 0, 0, 5], 'biscuit');
  f('goodday', 'Good Day cookies', '2 cookies (26 g)', 'Packaged', [130, 1.7, 17, 6.4, 0.4, 0.5, 0.2, 10, 0, 0, 3], 'biscuit');
  f('marie', 'Marie biscuits', '4 biscuits (28 g)', 'Packaged', [120, 2, 21, 3, 0.6, 0.8, 0.2, 12, 0, 0, 4], 'biscuit');
  f('maggi', 'Maggi masala noodles', '1 pack (70 g)', 'Packaged', [310, 6.6, 44, 12, 1.5, 1.5, 0.6, 20, 0, 0, 10], 'instant');
  f('dairymilk', 'Cadbury Dairy Milk', '1 small bar (13 g)', 'Packaged', [70, 1, 7.5, 4, 0.2, 0.2, 0.2, 25, 5, 0, 1], 'chocolate,sweet');
  f('kitkat', 'KitKat', '2 fingers (18 g)', 'Packaged', [95, 1.2, 11.5, 5, 0.3, 0.2, 0.2, 25, 5, 0, 1], 'chocolate,sweet');
  f('icecream', 'Vanilla ice cream cup', '100 ml', 'Packaged', [130, 2.5, 16, 6.5, 0, 0.1, 0.3, 80, 60, 0, 3, 0.2], 'sweet');
  f('proteinbar', 'Protein bar (typical)', '1 bar (60 g)', 'Packaged', [220, 20, 22, 7, 5, 2, 2, 150, 0, 0, 20], 'protein');
  f('nachos', 'Nachos', '30 g', 'Packaged', [150, 2, 19, 7.5, 1.5, 0.4, 0.4, 30, 0, 0, 5], 'chips');
  f('popcorn', 'Popcorn (salted)', '25 g', 'Packaged', [120, 3, 17, 4.5, 3.5, 0.8, 0.8, 2, 5, 0, 8], '');
  f('frooti', 'Frooti mango drink', '200 ml', 'Packaged', [130, 0, 32, 0, 0, 0, 0, 5, 0, 0, 0], 'sweet');

  const T = (id, name, note, d) => ({ id, name, note, day: d });
  const TEMPLATES = [
    T('nk', 'North Karnataka classic', 'Jowar, brinjal and sprouts', {
      breakfast: [['avalakki', 1], ['tea', 1]], midmorning: [['guava', 1]],
      lunch: [['jolada', 2], ['ennegai', 1], ['kalupalya', 1], ['shenga', 1], ['curd', 1]],
      snack: [['majjige', 1], ['chanaroast', 1]], dinner: [['jolada', 2], ['jhunka', 1], ['kosambari', 1]],
    }),
    T('protein', 'High-protein dal day', 'Pulses at every meal', {
      breakfast: [['chilla', 1], ['tea', 1]], midmorning: [['papaya', 1]],
      lunch: [['rice', 1], ['saaru', 1], ['menthya', 1], ['usli', 1], ['majjige', 1]],
      snack: [['peanuts', 1]], dinner: [['jolada', 2], ['palakdal', 1], ['salad', 1]],
    }),
    T('bengali', 'Bengali veg mix', 'Dishes your cook knows well', {
      breakfast: [['uppittu', 1], ['tea', 1]], midmorning: [['orange', 1]],
      lunch: [['rice', 1], ['chapati', 1], ['cholardal', 1], ['shukto', 1], ['laughonto', 1]],
      snack: [['makhana', 1]], dinner: [['chapati', 2], ['chorchori', 1], ['dal', 1]],
    }),
    T('light', 'Light weight-loss day', 'About 1,400 kcal, high fibre', {
      breakfast: [['ragidosa', 2], ['coconutchutney', 1]], midmorning: [['guava', 1]],
      lunch: [['jolada', 1], ['palakdal', 1], ['salad', 1], ['curd', 1]],
      snack: [['majjige', 1], ['makhana', 1]], dinner: [['khichdi', 1], ['kosambari', 1]],
    }),
    T('south', 'South Indian idli day', 'Idli, sambar, bisi bele bath', {
      breakfast: [['idli', 2], ['sambar', 1], ['coconutchutney', 1]], midmorning: [['papaya', 1]],
      lunch: [['bisibele', 1], ['cabbagepalya', 1], ['curd', 1]],
      snack: [['tea', 1], ['chanaroast', 1]], dinner: [['dosa', 2], ['sambar', 1]],
    }),
    T('ragi', 'Ragi and greens day', 'Calcium and iron rich', {
      breakfast: [['ragimalt', 1], ['almonds', 1]], midmorning: [['amla', 1]],
      lunch: [['ragimudde', 1], ['saaru', 1], ['beanspalya', 1], ['majjige', 1]],
      snack: [['peanuts', 1]], dinner: [['chapati', 2], ['menthya', 1], ['dal', 1]],
    }),
    T('skinhair', 'Skin and hair booster', 'Protein, zinc, vitamin C, omega-3', {
      breakfast: [['chilla', 1], ['agasi', 1]], midmorning: [['amla', 1], ['walnuts', 1]],
      lunch: [['jolada', 2], ['palakpaneer', 1], ['kalupalya', 1], ['curd', 1]],
      snack: [['pumpkin', 1], ['guava', 1]], dinner: [['chapati', 2], ['rajma', 1], ['salad', 1]],
    }),
    T('bidar', 'Bidar-style day', 'Jowar rotti with chana', {
      breakfast: [['mandakki', 1], ['tea', 1]], midmorning: [['banana', 1]],
      lunch: [['jolada', 2], ['chana', 1], ['bhindi', 1], ['agasi', 1]],
      snack: [['girmit', 1]], dinner: [['rice', 1], ['dal', 1], ['beanspalya', 1]],
    }),
  ];

  // MET values (Compendium of Physical Activities, approximate)
  const ACTIVITIES = [
    ['Brisk walk', 4.3], ['Slow walk', 3.0], ['Yoga', 2.5], ['Surya namaskar', 3.8], ['Cycling', 6.8],
    ['Running', 8.0], ['Gym / strength', 5.0], ['Dancing', 5.0], ['Skipping', 11.0], ['Housework', 3.3], ['Swimming', 6.0],
  ];

  // One shown per day
  const QUOTES = [
    'Small steps every day add up to big changes.',
    'Eat like you love yourself. Move like you love yourself.',
    'Your skin and hair are a mirror of what is on your plate.',
    'Progress, not perfection.',
    'A good jowar rotti a day keeps cravings away.',
    'You do not have to be extreme, just consistent.',
    'Water first, then everything else.',
    'Every healthy meal is a vote for the person you want to become.',
    'Slow progress is still progress.',
    'Nourish, do not punish.',
    'Today is a fresh plate.',
    'Strong is built in the kitchen as much as in the gym.',
    'Discipline is choosing what you want most over what you want now.',
    'Glow comes from within: greens, fruits and good sleep.',
    'Rest is part of the plan.',
    'One walk, one glass of water, one good meal. Start there.',
    'Be kind to your body. It carries you everywhere.',
    'Habits beat motivation on the days motivation is missing.',
    'Colour your plate, colour your life.',
    'Celebrate the small wins. They build the big ones.',
    'Your future self is thanking you right now.',
    'Feed your hair: protein, iron and patience.',
    'Fall down seven times, stand up eight.',
    'Healthy is a lifestyle, not a deadline.',
    'You are one good decision away from a better day.',
    'Less sugar, more sunshine.',
    'What you do every day matters more than what you do once in a while.',
    'Make it simple, make it daily.',
    'A tick in the box is a promise kept to yourself.',
    'Show up for yourself, even on the slow days.',
    'Breathe in calm, breathe out doubt.',
  ];

  return { QUOTES, NUTRIENTS, NKEYS, MICRO_TARGETS, KCAL_PER_KG, REF_WEIGHT, SLOTS, CATS, ING, FOODS, TEMPLATES, ACTIVITIES };
})();
