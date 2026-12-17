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


  // ---- Everyday portions (added on request) ----
  f('aloosabzi', 'Aloo sabzi (dry, jeera aloo)', '1 katori', 'Vegetables', [170, 2.5, 24, 7, 2.5, 0.8, 0.4, 15, 2, 15, 20], 'alu');
  f('aloobhaji', 'Aloo bhaji (puri bhaji curry)', '1 katori', 'Vegetables', [150, 2.5, 22, 6, 2.5, 0.8, 0.4, 20, 10, 15, 20], 'alu,puri');
  f('aloorassa', 'Aloo tamatar rasedar', '1 katori', 'Vegetables', [140, 2.5, 20, 6, 2.5, 0.9, 0.4, 20, 40, 18, 20], 'alu');
  f('puribhaji', 'Puri bhaji', '1 plate (3 puris)', 'North Indian', [510, 8, 62, 26, 5, 2.3, 1, 40, 10, 15, 35], 'puri,alu');
  f('puri1', 'Puri (single)', '1 puri', 'Grains', [120, 2, 14, 6.5, 1, 0.6, 0.25, 6, 0, 0, 5], 'poori');
  f('phulka', 'Phulka (no oil)', '1 phulka', 'Grains', [80, 3, 16, 0.4, 2.8, 1, 0.6, 10, 0, 0, 8], 'roti,chapati');
  f('gheeroti', 'Roti with ghee', '1 roti', 'Grains', [120, 3, 16, 5, 2.8, 1, 0.6, 10, 15, 0, 8], 'chapati');
  f('breadslice', 'Bread slice (white)', '1 slice', 'Grains', [70, 2.3, 13, 0.8, 0.6, 0.9, 0.2, 35, 0, 0, 25], '');
  f('brownslice', 'Bread slice (brown)', '1 slice', 'Grains', [70, 3, 12, 1, 2, 0.9, 0.5, 25, 0, 0, 15], 'fibre');
  f('toastbutter', 'Toast with butter', '2 slices', 'Grains', [210, 5, 26, 9, 1.2, 1.8, 0.4, 70, 70, 0, 50], '');
  f('ricekatori', 'Rice', '1 katori', 'Grains', [150, 3, 33, 0.3, 0.5, 0.2, 0.5, 6, 0, 0, 4], 'chawal');
  f('jeerarice2', 'Jeera rice', '1 katori', 'Grains', [180, 3, 32, 4.5, 0.8, 0.5, 0.5, 10, 10, 0, 5], '');
  f('dalrice', 'Dal chawal', '1 plate', 'Grains', [400, 14, 70, 7, 6, 2.4, 1.8, 50, 20, 4, 110], 'protein');
  f('curdrice2', 'Mosaru anna (curd rice)', '1 katori', 'South Indian', [170, 5, 25, 5, 0.6, 0.3, 0.7, 110, 30, 1, 8, 0.2], 'Karnataka');
  f('moongdalyellow', 'Moong dal (yellow)', '1 katori', 'Dal and curry', [130, 8, 18, 3, 3, 1.4, 0.9, 25, 15, 3, 100], 'protein');
  f('masoordal', 'Masoor dal', '1 katori', 'Dal and curry', [140, 9, 19, 3.5, 4, 2.4, 1.1, 25, 15, 3, 120], 'protein,iron');
  f('dalpalak', 'Dal palak', '1 katori', 'Dal and curry', [150, 9, 18, 5, 5, 3, 1.1, 80, 250, 10, 150], 'protein,iron,skin');
  f('mixdal', 'Mixed dal (panchmel)', '1 katori', 'Dal and curry', [160, 9, 20, 5, 5, 2.2, 1.1, 40, 20, 3, 110], 'protein');
  f('chhole1', 'Chole', '1 katori', 'Dal and curry', [210, 9, 28, 7, 7, 2.8, 1.4, 55, 20, 4, 150], 'protein,chana');
  f('rajma1', 'Rajma', '1 katori', 'Dal and curry', [190, 9, 26, 5.5, 8, 2.6, 1.2, 50, 10, 3, 140], 'protein');
  f('sambar1', 'Sambar', '1 katori', 'Dal and curry', [100, 4.5, 14, 3, 3.5, 1.2, 0.6, 35, 60, 8, 50], 'South Indian');
  f('rasam1', 'Rasam / saaru', '1 katori', 'Dal and curry', [50, 1.5, 7, 2, 1, 0.6, 0.2, 15, 20, 8, 10], 'light');
  f('paneercurry1', 'Paneer curry (home style)', '1 katori', 'Dal and curry', [260, 12, 9, 20, 1.5, 0.8, 1.4, 280, 120, 10, 25, 0.2], 'protein,calcium');
  f('vegcurry', 'Mixed veg curry (home style)', '1 katori', 'Vegetables', [120, 3, 13, 6, 4, 1, 0.5, 40, 200, 15, 35], 'skin');
  f('cabbagesabzi', 'Cabbage sabzi', '1 katori', 'Vegetables', [90, 2, 9, 5, 3, 0.6, 0.3, 45, 10, 30, 40], '');
  f('bhindi1', 'Bhindi fry', '1 katori', 'Vegetables', [130, 2.2, 10, 9, 4, 0.7, 0.6, 85, 35, 18, 60], 'okra');
  f('beansubzi', 'Beans sabzi', '1 katori', 'Vegetables', [90, 2.2, 9, 5, 3.5, 1, 0.3, 40, 40, 10, 30], '');
  f('gobisabzi', 'Gobi sabzi', '1 katori', 'Vegetables', [110, 3, 10, 6.5, 3, 0.7, 0.4, 30, 5, 45, 55], 'vitamin C');
  f('lauki1', 'Lauki chana dal', '1 katori', 'Vegetables', [130, 6, 15, 5, 4, 1.2, 0.8, 35, 10, 8, 60], 'protein');
  f('papad', 'Papad (roasted)', '1 papad', 'Nuts and snacks', [40, 2.5, 6, 0.3, 1.5, 0.8, 0.3, 10, 0, 0, 20], '');
  f('papadfried', 'Papad (fried)', '1 papad', 'Nuts and snacks', [75, 2.5, 6, 4.5, 1.5, 0.8, 0.3, 10, 0, 0, 20], '');
  f('pickle', 'Pickle (achar)', '1 tsp', 'Chutney', [30, 0.2, 1, 3, 0.4, 0.2, 0, 5, 5, 1, 2], '');
  f('salad1', 'Green salad (cucumber, onion, tomato)', '1 katori', 'Vegetables', [30, 1.2, 6, 0.2, 1.8, 0.4, 0.2, 20, 40, 12, 20], 'light');
  f('sprouts1', 'Sprouts (steamed)', '1 katori', 'Vegetables', [110, 8, 17, 0.8, 4.5, 1.6, 0.8, 25, 10, 12, 110], 'protein');
  f('curdkatori', 'Curd / dahi', '1 katori', 'Dairy', [90, 5, 7, 4.5, 0, 0.2, 0.7, 180, 40, 1, 10, 0.3], 'calcium');
  f('raita1', 'Cucumber raita', '1 katori', 'Dairy', [80, 4, 6, 4, 0.5, 0.2, 0.6, 150, 40, 3, 12, 0.3], '');
  f('buttermilk1', 'Buttermilk (majjige)', '1 glass', 'Dairy', [40, 2.5, 4, 1.5, 0, 0.1, 0.3, 100, 15, 1, 5, 0.2], 'light');
  // Yogurts
  f('yogblueberry', 'Blueberry yogurt', '1 cup (100 g)', 'Dairy', [110, 4, 17, 3, 0.3, 0.1, 0.5, 120, 25, 1, 8, 0.3], 'calcium,sweet');
  f('yogstrawberry', 'Strawberry yogurt', '1 cup (100 g)', 'Dairy', [105, 4, 16, 3, 0.2, 0.1, 0.5, 120, 25, 2, 8, 0.3], 'calcium,sweet');
  f('yogmango', 'Mango yogurt', '1 cup (100 g)', 'Dairy', [110, 4, 17, 3, 0.3, 0.1, 0.5, 120, 40, 3, 8, 0.3], 'calcium,sweet');
  f('greekyogblue', 'Greek yogurt blueberry', '1 cup (100 g)', 'Dairy', [110, 8, 13, 2.5, 0.3, 0.1, 0.5, 100, 20, 1, 8, 0.4], 'protein,calcium');
  f('yogplain', 'Plain set yogurt (packaged)', '1 cup (100 g)', 'Dairy', [70, 3.5, 5, 3.8, 0, 0.1, 0.5, 120, 30, 1, 8, 0.3], 'calcium');
  f('proteinyog', 'High-protein yogurt', '1 cup (200 g)', 'Dairy', [150, 20, 12, 2, 0, 0.1, 1, 220, 20, 1, 15, 0.8], 'protein,calcium');
  f('lassisweet', 'Sweet lassi', '1 glass', 'Drinks and shakes', [220, 7, 35, 6, 0, 0.2, 0.8, 250, 50, 1, 12, 0.4], 'sweet');
  // Fruit by the piece
  f('pineslice', 'Pineapple pieces', '3 small pieces', 'Fruit', [30, 0.3, 8, 0.1, 0.9, 0.2, 0.1, 8, 2, 30, 11], 'vitamin C');
  f('blueberries', 'Blueberries', '1 cup', 'Fruit', [85, 1.1, 21, 0.5, 3.6, 0.4, 0.2, 9, 4, 14, 9], 'skin');
  f('applepieces', 'Apple slices', '4 slices', 'Fruit', [50, 0.3, 13, 0.2, 2.2, 0.1, 0, 5, 2, 4, 3], '');
  f('papayapieces', 'Papaya pieces', '4 pieces', 'Fruit', [45, 0.5, 11, 0.3, 1.8, 0.3, 0.1, 20, 50, 60, 37], 'skin,vitamin C');
  f('watermelonslice', 'Watermelon slice', '1 slice', 'Fruit', [85, 1.7, 21, 0.4, 1.1, 0.7, 0.3, 20, 80, 23, 9], 'light');
  f('mangoslice', 'Mango slices', '4 slices', 'Fruit', [60, 0.8, 15, 0.3, 1.6, 0.1, 0.1, 10, 50, 36, 43], 'skin');
  f('orange1', 'Mosambi / sweet lime', '1 fruit', 'Fruit', [45, 0.8, 10, 0.2, 1, 0.3, 0.1, 30, 2, 50, 20], 'vitamin C');
  f('grapes10', 'Grapes', '10 grapes', 'Fruit', [35, 0.4, 9, 0.1, 0.5, 0.2, 0, 5, 2, 2, 1], '');
  f('pomearils', 'Pomegranate seeds', 'half cup', 'Fruit', [72, 1.5, 16, 1, 3.5, 0.3, 0.3, 9, 0, 9, 33], 'skin');
  f('dates1', 'Dates', '2 dates', 'Fruit', [130, 0.9, 36, 0.1, 3.2, 0.4, 0.2, 30, 3, 0, 7], 'iron');
  f('bananabig', 'Banana (large)', '1 large', 'Fruit', [120, 1.5, 31, 0.4, 3.5, 0.4, 0.2, 7, 4, 12, 27], '');
  f('guava1', 'Guava', '1 fruit', 'Fruit', [70, 2.6, 14, 1, 5.4, 0.3, 0.3, 18, 30, 228, 49], 'vitamin C,skin');
  f('apple1', 'Apple (small)', '1 small', 'Fruit', [75, 0.4, 20, 0.2, 3.5, 0.2, 0.1, 8, 4, 6, 4], 'fibre');
  // Single pieces of common snacks and sweets
  f('idli1', 'Idli (single)', '1 idli', 'Breakfast', [70, 2.2, 14.5, 0.3, 0.8, 0.45, 0.3, 8, 0, 0, 8], 'South Indian');
  f('vada1', 'Medu vada (single)', '1 vada', 'Breakfast', [140, 4.5, 14, 7.5, 2.5, 1, 0.6, 20, 2, 0, 30], 'South Indian');
  f('dosa1', 'Masala dosa', '1 dosa', 'Breakfast', [300, 6, 42, 12, 3, 1.4, 0.8, 25, 15, 10, 25], 'South Indian');
  f('samosa1', 'Samosa (single)', '1 samosa', 'Street food', [260, 4, 28, 15, 2.5, 1, 0.4, 20, 10, 5, 15], '');
  f('pakoda1', 'Onion pakoda', '5 pieces', 'Street food', [200, 4.5, 18, 12, 2.5, 1.2, 0.5, 20, 5, 2, 30], 'bhajji');
  f('jalebi1', 'Jalebi', '2 pieces', 'Sweets', [150, 1, 26, 5, 0, 0.3, 0.1, 5, 5, 0, 2], 'sweet');
  f('gulabjamun1', 'Gulab jamun (single)', '1 piece', 'Sweets', [150, 2, 22, 6, 0.2, 0.3, 0.2, 40, 20, 0, 3], 'sweet');
  f('rasgulla1', 'Rasgulla (single)', '1 piece', 'Sweets', [110, 2.5, 22, 1.5, 0, 0.1, 0.2, 40, 10, 0, 2], 'sweet,Bengali');
  f('laddu1', 'Besan laddu (single)', '1 laddu', 'Sweets', [180, 3.5, 20, 10, 1.5, 0.8, 0.5, 15, 10, 0, 15], 'sweet');
  f('biscuit1', 'Marie biscuit', '1 biscuit', 'Packaged', [30, 0.5, 5.5, 0.6, 0.1, 0.2, 0, 3, 0, 0, 1], '');
  f('parleg1', 'Parle-G biscuit', '1 biscuit', 'Packaged', [25, 0.4, 4, 0.8, 0.1, 0.2, 0, 2, 0, 0, 1], '');
  f('maggihalf', 'Maggi masala noodles', '1 pack (70 g)', 'Packaged', [310, 7, 44, 12, 2, 2.4, 0.5, 20, 0, 0, 10], '');
  f('kurkure1', 'Kurkure (any flavour)', '1 pack (90 g)', 'Packaged', [500, 6, 54, 29, 1.8, 1.6, 0.6, 20, 0, 0, 10], '');
  f('lays1', "Lay's (any flavour)", '1 pack (52 g)', 'Packaged', [280, 3.5, 27, 18, 1.8, 0.6, 0.3, 10, 0, 6, 15], 'chips');
  f('tea1', 'Tea with milk and sugar', '1 cup', 'Drinks and shakes', [70, 2, 10, 2, 0, 0.1, 0.2, 70, 20, 0, 3, 0.2], 'chai');
  f('teanosugar', 'Tea with milk, no sugar', '1 cup', 'Drinks and shakes', [40, 2, 3, 2, 0, 0.1, 0.2, 70, 20, 0, 3, 0.2], 'chai');
  f('coffee1', 'Coffee with milk and sugar', '1 cup', 'Drinks and shakes', [80, 3, 11, 2.5, 0, 0.1, 0.3, 100, 25, 0, 4, 0.3], '');
  f('milkglass', 'Milk (full cream)', '1 glass', 'Dairy', [160, 8, 12, 9, 0, 0.1, 0.9, 290, 100, 1, 12, 0.9, 1], 'calcium,B12');
  f('sugar1', 'Sugar', '1 tsp', 'Packaged', [20, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0], '');
  f('jaggery1', 'Jaggery (bella)', '1 tsp', 'Packaged', [20, 0, 5, 0, 0, 0.6, 0, 4, 0, 0, 0], 'iron');
  f('honey1', 'Honey', '1 tsp', 'Packaged', [21, 0, 5.7, 0, 0, 0, 0, 0, 0, 0, 0], '');
  f('almond1', 'Almonds', '5 almonds', 'Nuts and snacks', [35, 1.3, 1.3, 3, 0.7, 0.2, 0.2, 15, 0, 0, 3], 'skin,hair');
  f('walnut1', 'Walnut halves', '4 halves', 'Nuts and snacks', [52, 1.2, 1.1, 5.2, 0.5, 0.2, 0.2, 7, 0, 0, 7, 0, 0, 0.75], 'omega-3,hair');
  f('boiledpotato', 'Boiled potato', '1 medium', 'Vegetables', [130, 3, 30, 0.2, 2.8, 0.6, 0.5, 10, 0, 15, 15], 'alu');
  f('cornboiled', 'Boiled sweet corn', '1 katori', 'Vegetables', [130, 4.5, 28, 1.8, 3.5, 0.6, 0.9, 5, 15, 8, 50], '');
  f('paneercubes', 'Paneer cubes (raw)', '50 g', 'Dairy', [132, 9, 1.8, 10, 0, 0.2, 1.3, 240, 100, 0, 5, 0.2, 0.1], 'protein,calcium');
  f('oats1', 'Oats porridge with milk', '1 bowl', 'Grains', [250, 10, 35, 7, 4, 2, 1.5, 200, 60, 1, 15, 0.6, 0.6], 'fibre');

  // ---- Round 5: eggs every way, kulchas, dosas, uttapams, dals, rotis, curries ----
  // Eggs (personal menus only)
  const E1 = [72, 6.3, 0.4, 4.8, 0, 0.9, 0.6, 28, 80, 0, 22, 0.5, 40, 0.04];
  const eg = (id, name, serving, extraK, extraF, n = 1, tags = 'protein,hair,B12') => f(id, name, serving, 'Eggs', E1.map((v, i) => i === 0 ? v * n + extraK : i === 3 ? v * n + extraF : v * n), tags, {}, true);
  eg('eggraw', 'Raw egg', '1 egg', 0, 0);
  eg('egghalfboiled', 'Half-boiled egg', '1 egg', 0, 0);
  eg('eggsoft', 'Soft-boiled egg', '1 egg', 0, 0);
  eg('egghard', 'Hard-boiled egg', '1 egg', 0, 0);
  eg('eggpoached', 'Poached egg', '1 egg', 0, 0);
  eg('egghalffry', 'Half fry (bullseye)', '1 egg', 40, 4.5);
  eg('eggsunny', 'Sunny side up', '1 egg', 40, 4.5);
  eg('eggoverease', 'Fried egg (over easy)', '1 egg', 40, 4.5);
  eg('eggfullfry', 'Full fry egg', '1 egg', 45, 5);
  eg('eggscrambled', 'Scrambled eggs (with butter and milk)', '2 eggs', 60, 5, 2);
  eg('eggplainomelette', 'Plain omelette', '2 eggs', 40, 4.5, 2);
  eg('eggmasalaomelette', 'Masala omelette (onion, chilli, tomato)', '2 eggs', 55, 4.5, 2);
  eg('eggcheeseomelette', 'Cheese omelette', '2 eggs', 125, 10, 2);
  f('eggwhiteomelette', 'Egg white omelette', '3 whites', 'Eggs', [80, 11, 1, 3.5, 0, 0.2, 0.1, 10, 0, 0, 5, 0.1], 'protein,weight loss', {}, true);
  f('eggwhiteom2', 'Egg white omelette with veggies', '3 whites', 'Eggs', [95, 12, 4, 3.5, 1, 0.5, 0.2, 25, 60, 15, 20, 0.1], 'protein,weight loss', {}, true);
  eg('eggbhurji1', 'Egg bhurji (1 egg)', '1 egg', 45, 4.5);
  eg('eggdevilled', 'Masala boiled egg (fried in spices)', '1 egg', 35, 4);
  f('eggdosa', 'Egg dosa', '1 dosa', 'Eggs', [260, 10, 28, 12, 1.2, 1.7, 1.1, 38, 80, 0, 35, 0.5, 40, 0.04], 'protein,South Indian', {}, true);
  f('eggparatha', 'Egg paratha', '1 paratha', 'Eggs', [300, 11, 32, 14, 3, 2.1, 1.3, 40, 80, 0, 35, 0.5, 40, 0.04], 'protein', {}, true);
  f('eggsandwich2', 'Boiled egg sandwich', '1 sandwich', 'Eggs', [280, 14, 28, 12, 2, 2.2, 1.2, 90, 90, 2, 55, 0.5, 40, 0.04], 'protein', {}, true);
  f('eggpuffs', 'Egg salad bowl', '2 eggs', 'Eggs', [220, 14, 6, 15, 2, 2, 1.3, 70, 220, 15, 70, 1, 80, 0.08], 'protein,skin', {}, true);
  f('eggkurma', 'Egg masala curry', '1 katori (2 eggs)', 'Eggs', [260, 13, 9, 19, 2, 2, 1.3, 70, 180, 10, 50, 1, 80, 0.08], 'protein', {}, true);
  // Kulchas and stuffed breads
  f('alookulcha', 'Aloo kulcha', '1 kulcha', 'Grains', [330, 7, 50, 11, 3, 1.6, 0.6, 40, 10, 8, 25], 'Punjabi,alu');
  f('pyazkulcha', 'Pyaz (onion) kulcha', '1 kulcha', 'Grains', [300, 6.5, 46, 10, 2.5, 1.5, 0.6, 40, 5, 4, 25], 'Punjabi,onion');
  f('aloopyazkulcha', 'Aloo pyaz kulcha', '1 kulcha', 'Grains', [340, 7, 52, 11, 3, 1.6, 0.6, 40, 8, 7, 25], 'Punjabi,alu,onion,Amritsari');
  f('paneerkulcha', 'Paneer kulcha', '1 kulcha', 'Grains', [370, 13, 46, 15, 2.5, 1.6, 1.3, 200, 60, 2, 25, 0.2], 'Punjabi,protein');
  f('mixkulcha', 'Mix veg kulcha', '1 kulcha', 'Grains', [320, 7, 48, 11, 3, 1.6, 0.6, 50, 80, 8, 30], 'Punjabi');
  f('amritsarikulchaplate', 'Amritsari kulcha with chole', '1 plate', 'North Indian', [560, 16, 76, 20, 11, 4.2, 2, 100, 30, 10, 170], 'Punjabi');
  f('plainkulcha', 'Plain kulcha', '1 kulcha', 'Grains', [250, 6.5, 42, 6, 1.5, 1.5, 0.5, 50, 20, 0, 25], '');
  // Rotis and breads
  f('missiroti', 'Missi roti', '1 roti', 'Grains', [150, 5.5, 22, 4, 4, 1.8, 1, 25, 10, 1, 40], 'protein');
  f('rumaliroti', 'Rumali roti', '1 roti', 'Grains', [140, 4, 26, 2, 1, 1, 0.3, 10, 0, 0, 15], '');
  f('bajraroti', 'Bajra roti', '1 roti', 'Grains', [130, 4, 24, 2, 3.5, 2.8, 1, 15, 4, 0, 13], 'iron,millet');
  f('jowarroti', 'Jowar roti', '1 roti', 'Grains', [120, 3.5, 25, 1, 3, 1.4, 0.6, 9, 0, 0, 7], 'millet');
  f('multigrainroti', 'Multigrain roti', '1 roti', 'Grains', [110, 4, 19, 2, 3.5, 1.5, 0.8, 20, 0, 0, 12], 'fibre');
  f('besanroti', 'Besan roti', '1 roti', 'Grains', [140, 6, 20, 4, 3.5, 1.8, 1, 20, 10, 1, 50], 'protein');
  f('palakroti', 'Palak roti', '1 roti', 'Grains', [115, 4, 19, 2.5, 3.5, 1.8, 0.8, 35, 120, 4, 30], 'iron');
  f('garlicnaan', 'Garlic naan', '1 naan', 'Grains', [290, 8, 48, 7, 2, 2, 0.6, 60, 30, 1, 40], '');
  f('kerala parotta', 'Kerala parotta', '1 parotta', 'Grains', [300, 5.5, 38, 14, 1.2, 1.4, 0.4, 15, 0, 0, 15], 'Kerala');
  f('chapatighee', 'Chapati with ghee', '1 chapati', 'Grains', [125, 3.5, 20, 5, 3.4, 1.2, 0.8, 12, 15, 0, 10], 'roti');
  f('ragichapati', 'Ragi chapati', '1 chapati', 'Grains', [110, 3, 21, 1.5, 3.5, 1.4, 0.5, 100, 0, 0, 10], 'calcium,millet');
  f('dalparatha', 'Dal paratha', '1 paratha', 'Grains', [240, 9, 33, 8, 5, 2.3, 1.1, 30, 10, 1, 60], 'protein');
  f('mooliparatha', 'Mooli paratha', '1 paratha', 'Grains', [230, 5, 34, 8, 4.5, 1.6, 0.8, 40, 5, 10, 35], '');
  f('pyazparatha', 'Pyaz paratha', '1 paratha', 'Grains', [240, 5, 35, 9, 4, 1.6, 0.8, 25, 5, 3, 25], 'onion');
  f('plainparatha2', 'Plain paratha (tawa)', '1 paratha', 'Grains', [190, 4, 26, 8, 3.4, 1.3, 0.8, 12, 10, 0, 10], '');
  f('bhatura', 'Bhatura (single)', '1 bhatura', 'Grains', [290, 6, 36, 13, 1.5, 1.4, 0.5, 30, 0, 0, 20], '');
  // Dosas
  f('onionDosa', 'Onion dosa', '1 dosa', 'Breakfast', [200, 4.5, 31, 6, 1.6, 0.9, 0.5, 15, 2, 2, 15], 'South Indian,onion');
  f('gheeroast', 'Ghee roast dosa', '1 dosa', 'Breakfast', [260, 4.5, 30, 13, 1.2, 0.8, 0.5, 12, 60, 0, 12], 'South Indian');
  f('paperdosa', 'Paper dosa', '1 dosa', 'Breakfast', [220, 4.5, 32, 8, 1.2, 0.8, 0.5, 12, 0, 0, 12], 'South Indian');
  f('mysoremasala', 'Mysore masala dosa', '1 dosa', 'Breakfast', [340, 6.5, 45, 15, 3.2, 1.5, 0.8, 28, 30, 10, 25], 'Karnataka');
  f('onionrava', 'Onion rava dosa', '1 dosa', 'Breakfast', [250, 5, 34, 10, 1.8, 1, 0.5, 22, 5, 3, 16], 'South Indian,onion');
  f('ravamasala', 'Rava masala dosa', '1 dosa', 'Breakfast', [340, 6.5, 46, 14, 3, 1.4, 0.7, 30, 15, 10, 25], 'South Indian');
  f('cheesedosa', 'Cheese dosa', '1 dosa', 'Breakfast', [290, 10, 29, 15, 1.2, 0.9, 1.1, 200, 80, 0, 15, 0.3], 'South Indian');
  f('paneerdosa', 'Paneer dosa', '1 dosa', 'Breakfast', [320, 12, 31, 16, 1.5, 1, 1.4, 220, 70, 2, 15, 0.2], 'South Indian,protein');
  f('oatsdosa', 'Oats dosa', '1 dosa', 'Breakfast', [150, 5, 22, 4.5, 3, 1.4, 1, 20, 0, 0, 12], 'fibre');
  f('wheatdosa', 'Wheat dosa (godhi)', '1 dosa', 'Breakfast', [160, 4.5, 26, 4.5, 3, 1.4, 0.8, 15, 0, 0, 12], 'Karnataka');
  f('moongdosa', 'Moong dal dosa', '1 dosa', 'Breakfast', [180, 10, 24, 5, 4, 2, 1.1, 30, 10, 2, 120], 'protein');
  f('springdosa', 'Spring dosa', '1 dosa', 'Breakfast', [330, 7, 44, 14, 3, 1.4, 0.7, 30, 100, 15, 30], '');
  f('schezwandosa', 'Schezwan dosa', '1 dosa', 'Breakfast', [310, 6, 42, 13, 3, 1.3, 0.7, 25, 40, 10, 25], '');
  f('butteropen', 'Butter open masala dosa', '1 dosa', 'Breakfast', [360, 7, 46, 17, 3.2, 1.4, 0.8, 30, 120, 10, 25], 'Karnataka');
  f('podidosa', 'Podi dosa', '1 dosa', 'Breakfast', [240, 6, 32, 10, 2.5, 1.4, 0.8, 40, 10, 0, 25], 'South Indian');
  f('jowardosa', 'Jowar dosa', '1 dosa', 'Breakfast', [150, 4, 26, 3.5, 3, 1.3, 0.6, 12, 0, 0, 10], 'millet,North Karnataka');
  f('kaldosa', 'Plain dosa (single, thin)', '1 dosa', 'Breakfast', [130, 3, 22, 3.5, 1, 0.6, 0.4, 8, 0, 0, 10], 'South Indian');
  // Uttapams
  f('plainuttapam', 'Plain uttapam', '1 uttapam', 'Breakfast', [200, 5, 34, 5, 1.5, 1, 0.6, 15, 0, 0, 15], 'South Indian');
  f('tomatouttapam', 'Tomato uttapam', '1 uttapam', 'Breakfast', [215, 5.5, 36, 5, 2.2, 1.1, 0.6, 18, 40, 10, 20], 'South Indian');
  f('vegutt', 'Mixed vegetable uttapam', '1 uttapam', 'Breakfast', [230, 6, 37, 6, 3, 1.2, 0.7, 25, 150, 12, 25], 'South Indian,skin');
  f('onionTomatoUtt', 'Onion tomato uttapam', '1 uttapam', 'Breakfast', [225, 5.5, 37, 5.5, 2.4, 1.1, 0.6, 20, 40, 10, 20], 'South Indian,onion');
  f('podiutt', 'Podi uttapam', '1 uttapam', 'Breakfast', [250, 7, 36, 8, 3, 1.6, 0.9, 45, 5, 2, 30], 'South Indian');
  f('cheeseutt', 'Cheese uttapam', '1 uttapam', 'Breakfast', [300, 11, 35, 12, 2, 1.1, 1.2, 210, 80, 4, 20, 0.3], 'South Indian');
  f('ravautt', 'Rava uttapam', '1 uttapam', 'Breakfast', [230, 5.5, 35, 7, 2, 1, 0.5, 25, 40, 6, 18], 'South Indian');
  f('oatsutt', 'Oats uttapam', '1 uttapam', 'Breakfast', [190, 7, 28, 5, 4, 1.6, 1.2, 30, 60, 8, 20], 'fibre');
  f('paneerutt', 'Paneer uttapam', '1 uttapam', 'Breakfast', [300, 13, 35, 12, 2, 1.2, 1.4, 230, 60, 6, 20, 0.2], 'protein');
  // Dals
  f('daltadka1', 'Dal tadka (yellow)', '1 katori', 'Dal and curry', [150, 8, 19, 5, 4, 1.8, 1, 30, 20, 4, 100], 'protein');
  f('dalmakhani1', 'Dal makhani', '1 katori', 'Dal and curry', [230, 9, 22, 12, 6, 2.4, 1.2, 60, 60, 2, 90], 'protein,Punjabi');
  f('uraddal', 'Urad dal (dhuli)', '1 katori', 'Dal and curry', [160, 9, 20, 5, 4, 1.8, 1.2, 40, 15, 2, 80], 'protein');
  f('chanadal', 'Chana dal', '1 katori', 'Dal and curry', [170, 9, 23, 5, 6, 2.2, 1.3, 30, 20, 3, 120], 'protein');
  f('moongchilka', 'Moong chilka (green split) dal', '1 katori', 'Dal and curry', [140, 9, 19, 3.5, 5, 1.8, 1, 35, 15, 3, 130], 'protein');
  f('kalimasoor', 'Whole masoor dal', '1 katori', 'Dal and curry', [160, 10, 22, 4, 6, 2.8, 1.3, 30, 15, 3, 150], 'protein,iron');
  f('amti', 'Amti (Maharashtrian dal)', '1 katori', 'Dal and curry', [150, 8, 21, 4, 4, 1.8, 1, 35, 20, 3, 100], 'Maharashtrian');
  f('gujaratidal', 'Gujarati dal (khatti meethi)', '1 katori', 'Dal and curry', [140, 7, 22, 3.5, 3.5, 1.6, 0.9, 30, 20, 4, 90], 'Gujarati');
  f('dalbati', 'Dal baati', '1 plate (2 baati)', 'North Indian', [620, 18, 78, 26, 9, 4, 2.2, 70, 80, 4, 130], 'Rajasthani');
  f('daldhokli', 'Dal dhokli', '1 bowl', 'Dal and curry', [320, 11, 48, 9, 6, 2.6, 1.4, 50, 30, 4, 100], 'Gujarati');
  f('methidal', 'Methi dal', '1 katori', 'Dal and curry', [150, 9, 19, 4.5, 5, 2.8, 1.1, 70, 120, 6, 110], 'iron,hair');
  f('tomatodal', 'Tomato dal (pappu)', '1 katori', 'Dal and curry', [140, 8, 19, 4, 4, 1.8, 1, 30, 40, 10, 100], 'protein');
  f('hurulisaaru', 'Huruli (horse gram) saaru', '1 katori', 'Dal and curry', [140, 8, 20, 3, 5, 2.6, 1, 90, 10, 1, 60], 'Karnataka,iron,weight loss');
  f('kadhipakoda', 'Kadhi pakoda', '1 katori', 'Dal and curry', [220, 7, 16, 14, 2, 1.2, 0.6, 140, 30, 2, 40], 'Punjabi');
  f('sindhikadhi', 'Sindhi kadhi', '1 katori', 'Dal and curry', [150, 5, 18, 6, 4, 1.4, 0.6, 50, 80, 12, 50], '');
  f('dalpanchratna', 'Dal with spinach and garlic', '1 katori', 'Dal and curry', [160, 9, 19, 5, 5, 3, 1.1, 70, 250, 10, 150], 'iron,skin');
  // Vegetable curries and sabzis
  f('aloomethi', 'Aloo methi', '1 katori', 'Vegetables', [160, 3, 20, 7.5, 3.5, 2, 0.5, 60, 100, 15, 40], 'alu,iron');
  f('aloopalak', 'Aloo palak', '1 katori', 'Vegetables', [150, 4, 18, 7, 4, 2.5, 0.6, 90, 350, 25, 110], 'alu,iron,skin');
  f('aloobaingan', 'Aloo baingan', '1 katori', 'Vegetables', [150, 2.5, 18, 8, 4, 0.8, 0.4, 20, 10, 10, 25], 'alu');
  f('alooshimla', 'Aloo shimla mirch', '1 katori', 'Vegetables', [150, 2.5, 18, 8, 3, 0.8, 0.4, 15, 60, 60, 25], 'alu,vitamin C');
  f('aloomatar2', 'Aloo matar (dry)', '1 katori', 'Vegetables', [170, 5, 22, 7, 5, 1.3, 0.7, 25, 30, 18, 35], 'alu');
  f('bhindidopyaza', 'Bhindi do pyaza', '1 katori', 'Vegetables', [140, 2.5, 12, 9, 4.5, 0.8, 0.6, 85, 35, 18, 55], 'okra,onion');
  f('kaddu', 'Kaddu (pumpkin) sabzi', '1 katori', 'Vegetables', [110, 1.5, 15, 5, 2.5, 0.8, 0.3, 30, 400, 10, 20], 'skin,vitamin A');
  f('turai', 'Turai / heerekai (ridge gourd)', '1 katori', 'Vegetables', [80, 1.5, 7, 5, 2.5, 0.5, 0.3, 25, 20, 6, 10], 'light,Karnataka');
  f('tinda', 'Tinda masala', '1 katori', 'Vegetables', [90, 1.5, 8, 6, 2.5, 0.8, 0.3, 30, 10, 15, 10], 'light');
  f('vegjalfrezi', 'Veg jalfrezi', '1 katori', 'North Indian', [150, 3, 13, 10, 4, 1, 0.5, 40, 250, 50, 35], 'vitamin C,skin');
  f('vegkolhapuri', 'Veg Kolhapuri', '1 katori', 'North Indian', [190, 4, 16, 12, 4, 1.2, 0.6, 50, 250, 20, 35], 'Maharashtrian');
  f('kadaiveg', 'Kadai vegetable', '1 katori', 'North Indian', [170, 3.5, 14, 11, 4, 1.1, 0.5, 45, 250, 40, 35], '');
  f('veghandi', 'Veg handi', '1 katori', 'North Indian', [210, 5, 15, 15, 4, 1.1, 0.7, 90, 250, 20, 35], '');
  f('vegkofta', 'Lauki kofta curry', '1 katori', 'North Indian', [230, 5, 16, 16, 3, 1.2, 0.6, 50, 40, 6, 40], '');
  f('methimalaimatar', 'Methi malai matar', '1 katori', 'North Indian', [260, 7, 16, 19, 5, 1.8, 0.9, 90, 150, 15, 50], '');
  f('cornpalak', 'Corn palak', '1 katori', 'North Indian', [190, 6, 18, 11, 4, 2.6, 0.8, 120, 400, 20, 140], 'iron,skin');
  f('bainganbharta', 'Baingan bharta', '1 katori', 'North Indian', [130, 2.5, 11, 9, 5, 0.6, 0.3, 25, 30, 8, 25], '');
  f('karelafry', 'Karela fry', '1 katori', 'Vegetables', [120, 2, 9, 9, 3, 1, 0.5, 25, 30, 40, 50], '');
  f('gawarfali', 'Gawar (cluster beans) sabzi', '1 katori', 'Vegetables', [100, 3, 10, 5, 4, 1.4, 0.4, 70, 60, 20, 60], '');
  f('capsicumbesan', 'Besan capsicum (shimla mirch)', '1 katori', 'Vegetables', [150, 5, 13, 9, 3.5, 1.4, 0.6, 25, 80, 80, 50], 'vitamin C');
  f('sukhichole', 'Sukhe kale chane', '1 katori', 'Dal and curry', [200, 10, 28, 6, 8, 3.2, 1.5, 70, 10, 2, 150], 'protein,iron');
  f('vegkurma', 'Vegetable kurma (South Indian)', '1 katori', 'Vegetables', [180, 4, 14, 12, 4, 1, 0.6, 40, 200, 12, 30], 'South Indian');
  f('ennegai2', 'Ennegai (stuffed brinjal curry)', '1 katori', 'Vegetables', [200, 4, 14, 15, 5, 1, 0.8, 50, 20, 5, 35], 'North Karnataka');
  // Paneer curries
  f('paneerbhurjikatori', 'Paneer bhurji', '1 katori', 'Dal and curry', [260, 16, 6, 19, 1.2, 0.6, 2, 350, 150, 8, 20, 0.3], 'protein,calcium');
  f('paneerbutter1', 'Paneer butter masala', '1 katori', 'Dal and curry', [340, 13, 12, 27, 1.5, 0.8, 1.6, 300, 180, 8, 25, 0.3], 'protein');
  f('palakpaneer1', 'Palak paneer', '1 katori', 'Dal and curry', [240, 12, 8, 18, 3, 3, 1.5, 330, 450, 20, 130, 0.2], 'protein,iron,skin');
  f('matarpaneer1', 'Matar paneer', '1 katori', 'Dal and curry', [250, 12, 12, 17, 3.5, 1.2, 1.5, 250, 120, 10, 40, 0.2], 'protein');
  f('kadaipaneer1', 'Kadai paneer', '1 katori', 'Dal and curry', [280, 13, 10, 21, 2.5, 1, 1.5, 290, 150, 35, 30, 0.2], 'protein');
  f('paneerdopyaza', 'Paneer do pyaza', '1 katori', 'Dal and curry', [280, 13, 11, 21, 2, 0.9, 1.5, 280, 120, 10, 30, 0.2], 'protein,onion');
  f('paneerlababdar', 'Paneer lababdar', '1 katori', 'Dal and curry', [330, 13, 12, 26, 1.5, 0.9, 1.6, 300, 170, 10, 25, 0.3], 'protein');
  f('paneertikkamasala', 'Paneer tikka masala', '1 katori', 'Dal and curry', [310, 15, 11, 23, 2, 1, 1.8, 330, 160, 15, 25, 0.3], 'protein');
  f('methimalaipaneer', 'Methi malai paneer', '1 katori', 'Dal and curry', [320, 13, 9, 26, 2, 1.6, 1.5, 320, 200, 5, 40, 0.3], 'protein');
  f('acharipaneer', 'Achari paneer', '1 katori', 'Dal and curry', [290, 13, 9, 23, 2, 1, 1.5, 290, 120, 10, 25, 0.2], 'protein');
  f('paneerjalfrezi', 'Paneer jalfrezi', '1 katori', 'Dal and curry', [260, 13, 10, 19, 2.5, 1, 1.5, 290, 200, 50, 30, 0.2], 'protein,vitamin C');
  f('paneerpasanda', 'Paneer pasanda', '1 katori', 'Dal and curry', [360, 14, 14, 28, 1.5, 1, 1.6, 320, 160, 5, 25, 0.3], 'protein');
  f('paneerkolhapuri', 'Paneer Kolhapuri', '1 katori', 'Dal and curry', [300, 13, 11, 23, 2.5, 1.2, 1.5, 290, 150, 15, 25, 0.2], 'protein,Maharashtrian');
  f('shahipaneer1', 'Shahi paneer', '1 katori', 'Dal and curry', [340, 12, 12, 27, 1.5, 0.8, 1.4, 300, 170, 5, 25, 0.2], 'protein');
  f('paneerkurma', 'Paneer kurma', '1 katori', 'Dal and curry', [300, 12, 11, 23, 2, 1, 1.4, 280, 120, 8, 25, 0.2], 'protein,South Indian');
  f('chillipaneergravy', 'Chilli paneer (gravy)', '1 katori', 'Dal and curry', [280, 12, 14, 20, 2, 1, 1.4, 280, 70, 30, 20, 0.2], 'Indo-Chinese,protein');
  // ---- Bigger food database (approximate values per serving, from IFCT 2017 / USDA style averages) ----
  // North Karnataka and Karnataka
  f('jowarbhakri', 'Jowar bhakri (plain)', '1 bhakri', 'Grains', [120, 3.5, 25, 1, 3, 1.4, 0.6, 9, 0, 0, 7], 'North Karnataka,fibre', { Jowar: 35 });
  f('sajjerotti', 'Sajje (bajra) rotti', '1 rotti', 'Grains', [130, 4, 24, 2, 3.5, 2.8, 1, 15, 4, 0, 13], 'North Karnataka,iron', { Bajra: 35 });
  f('enngaibadnekai', 'Badanekai palya (dry brinjal)', '1 katori', 'Vegetables', [120, 2, 10, 8, 4, 0.6, 0.3, 20, 5, 5, 25], 'North Karnataka');
  f('shengachutney', 'Shenga chutney pudi (peanut)', '2 tbsp', 'Chutney', [110, 5, 4, 8, 2, 0.6, 0.6, 20, 0, 0, 25], 'North Karnataka,protein', { Peanuts: 18 });
  f('agasichutney', 'Agasi chutney pudi (flaxseed)', '1 tbsp', 'Chutney', [60, 2, 3, 4.5, 3, 0.8, 0.5, 30, 0, 0, 10, 0, 0, 2.3], 'North Karnataka,omega-3,skin', { Flaxseed: 10 });
  f('gurellu', 'Gurellu chutney pudi (niger seed)', '1 tbsp', 'Chutney', [60, 2.4, 2, 4.8, 1.5, 0.6, 0.4, 30, 0, 0, 10], 'North Karnataka');
  f('kharabath', 'Khara bath', '1 plate', 'Breakfast', [280, 6, 40, 10, 3, 1.5, 0.7, 25, 40, 6, 25], 'Karnataka');
  f('chowchowbath', 'Chow chow bath (khara + kesari)', '1 plate', 'Breakfast', [450, 8, 68, 16, 2.5, 1.8, 0.9, 40, 60, 5, 25], 'Karnataka,sweet');
  f('thatteidli', 'Thatte idli', '1 piece', 'Breakfast', [140, 4, 30, 0.8, 1.2, 0.8, 0.5, 15, 0, 0, 12], 'Karnataka,light');
  f('benne', 'Benne masala dosa (Davangere)', '1 dosa', 'Breakfast', [380, 7, 48, 18, 3, 1.4, 0.8, 30, 120, 8, 25], 'Karnataka');
  f('rava', 'Rava dosa', '1 dosa', 'Breakfast', [230, 5, 32, 9, 1.5, 0.9, 0.5, 20, 10, 2, 15], 'South Indian');
  f('pesarattu', 'Pesarattu (moong dosa)', '1 dosa', 'Breakfast', [190, 10, 26, 5, 5, 2.2, 1.2, 35, 10, 2, 140], 'protein,South Indian');
  f('adai', 'Adai (lentil dosa)', '1 dosa', 'Breakfast', [210, 9, 30, 6, 5, 2.4, 1.2, 40, 30, 3, 90], 'protein,South Indian');
  f('ragirotti', 'Ragi rotti', '1 rotti', 'Breakfast', [170, 4, 28, 5, 4, 1.4, 0.7, 120, 20, 3, 15], 'Karnataka,calcium');
  f('ragiidli', 'Ragi idli', '2 pieces', 'Breakfast', [150, 4.5, 30, 1, 3, 1.4, 0.7, 120, 0, 0, 15], 'Karnataka,calcium,light');
  f('shavige', 'Shavige bath (vermicelli upma)', '1 plate', 'Breakfast', [260, 6, 42, 8, 2, 1.2, 0.6, 20, 40, 5, 15], 'Karnataka');
  f('tomatobath', 'Tomato bath', '1 plate', 'Breakfast', [280, 6, 42, 9, 3, 1.5, 0.7, 25, 60, 12, 25], 'Karnataka');
  f('bonda', 'Mysore bonda', '3 pieces', 'Street food', [270, 5, 30, 14, 1.5, 1, 0.5, 30, 5, 1, 12], 'Karnataka');
  f('mirchibajji', 'Mirchi bajji', '2 pieces', 'Street food', [260, 5, 22, 17, 3, 1.4, 0.6, 30, 30, 40, 30], 'North Karnataka');
  f('girmitmirchi', 'Girmit with mirchi bajji', '1 plate', 'Street food', [420, 9, 55, 18, 4, 2.5, 1, 40, 50, 30, 40], 'North Karnataka');
  f('dharwadpeda', 'Dharwad peda', '2 pieces', 'Sweets', [180, 4, 26, 6, 0, 0.3, 0.4, 120, 30, 0, 4], 'North Karnataka,sweet');
  f('karadantu', 'Karadantu (Gokak)', '1 piece', 'Sweets', [200, 3.5, 20, 12, 2, 1, 0.6, 30, 20, 0, 10], 'North Karnataka,sweet');
  f('shengaholige', 'Shenga holige', '1 piece', 'Sweets', [300, 7, 40, 13, 2.5, 1.2, 0.7, 25, 20, 0, 25], 'North Karnataka,sweet');
  f('godhihuggi', 'Godhi huggi (wheat kheer)', '1 bowl', 'Sweets', [260, 6, 40, 8, 3, 1.8, 0.9, 120, 40, 1, 20], 'North Karnataka,sweet');
  f('kardantu2', 'Unde (dry fruit laddu)', '1 piece', 'Sweets', [150, 3, 15, 9, 2, 0.8, 0.5, 30, 0, 0, 6], 'sweet');
  f('kodubale', 'Kodubale', '5 pieces', 'Nuts and snacks', [210, 3, 22, 12, 1.5, 0.8, 0.4, 15, 0, 0, 8], 'Karnataka');
  f('chakli', 'Chakli', '2 pieces', 'Nuts and snacks', [180, 3, 20, 10, 1.5, 0.8, 0.4, 15, 0, 0, 10], '');
  f('nippattu', 'Nippattu', '2 pieces', 'Nuts and snacks', [200, 4, 20, 12, 1.5, 0.9, 0.5, 20, 0, 0, 12], 'Karnataka');
  f('kayiholige', 'Kayi holige (coconut)', '1 piece', 'Sweets', [290, 4, 42, 12, 3, 1, 0.5, 20, 0, 0, 15], 'Karnataka,sweet');
  f('majjigehuli', 'Majjige huli', '1 katori', 'Dal and curry', [120, 4, 9, 7, 2, 0.6, 0.4, 100, 20, 5, 20], 'Karnataka');
  f('gojju', 'Pineapple or tomato gojju', '1 katori', 'Dal and curry', [110, 1.5, 16, 5, 2, 0.6, 0.2, 20, 20, 20, 10], 'Karnataka');
  f('huli', 'Mixed veg huli (sambar)', '1 katori', 'Dal and curry', [140, 6, 18, 5, 4, 1.4, 0.8, 40, 60, 10, 50], 'Karnataka');
  f('palya', 'Carrot or beans palya', '1 katori', 'Vegetables', [90, 2, 9, 5, 3, 0.7, 0.3, 30, 300, 6, 20], 'Karnataka,skin');
  f('soppusaaru', 'Soppu saaru (greens rasam)', '1 katori', 'Dal and curry', [80, 4, 8, 3, 3, 2.5, 0.5, 120, 250, 20, 80], 'Karnataka,iron,skin');
  f('kaalumoong', 'Hesaru kalu usli (green moong)', '1 katori', 'Dal and curry', [160, 10, 22, 4, 6, 2.2, 1, 40, 10, 2, 170], 'protein,hair');
  f('avarekalu', 'Avarekalu saaru', '1 katori', 'Dal and curry', [170, 9, 22, 5, 6, 2, 1, 40, 20, 8, 80], 'Karnataka,protein');
  // South Indian (other states)
  f('lemonrice', 'Lemon rice', '1 plate', 'South Indian', [330, 6, 55, 9, 1.5, 1, 1, 20, 10, 8, 15], 'South Indian');
  f('tamarindrice', 'Tamarind rice', '1 plate', 'South Indian', [360, 6, 58, 11, 2, 1.5, 1, 25, 10, 2, 15], 'South Indian');
  f('coconutrice', 'Coconut rice', '1 plate', 'South Indian', [380, 6, 52, 16, 3, 1, 1, 15, 0, 1, 10], 'South Indian');
  f('avial', 'Avial', '1 katori', 'Vegetables', [150, 3, 10, 11, 4, 0.8, 0.4, 50, 150, 10, 30], 'Kerala');
  f('thoran', 'Cabbage thoran', '1 katori', 'Vegetables', [110, 2, 8, 8, 3, 0.6, 0.3, 45, 10, 30, 40], 'Kerala');
  f('kootu', 'Kootu (dal + vegetable)', '1 katori', 'Dal and curry', [150, 6, 15, 7, 4, 1.2, 0.7, 50, 100, 10, 50], 'South Indian');
  f('morkuzhambu', 'Mor kuzhambu', '1 katori', 'Dal and curry', [120, 4, 8, 8, 1.5, 0.5, 0.4, 110, 20, 4, 15], 'South Indian');
  f('vathakuzhambu', 'Vatha kuzhambu', '1 katori', 'Dal and curry', [130, 2, 12, 8, 3, 1, 0.3, 30, 20, 3, 10], 'South Indian');
  f('idiyappam', 'Idiyappam with stew', '3 pieces + stew', 'South Indian', [330, 6, 50, 12, 3, 1, 0.8, 40, 120, 10, 20], 'Kerala');
  f('puttu', 'Puttu with kadala curry', '1 plate', 'South Indian', [400, 13, 62, 11, 8, 3, 1.5, 60, 20, 5, 120], 'Kerala,protein');
  f('kozhukattai', 'Kozhukattai (modak, steamed)', '2 pieces', 'Sweets', [220, 3, 38, 7, 2, 0.6, 0.4, 15, 0, 0, 8], 'sweet');
  f('payasam', 'Semiya payasam', '1 bowl', 'Sweets', [260, 6, 38, 9, 1, 0.6, 0.6, 160, 50, 1, 10, 0.4], 'sweet');
  f('tomatochutney', 'Tomato onion chutney', '2 tbsp', 'Chutney', [45, 0.7, 4, 3, 1, 0.3, 0.1, 8, 25, 6, 6], '');
  f('pudinachutney', 'Mint coriander chutney', '2 tbsp', 'Chutney', [20, 0.8, 3, 0.3, 1.5, 1.2, 0.2, 30, 80, 10, 20], 'iron');
  f('gunpowder', 'Gunpowder (idli podi) with oil', '1 tbsp', 'Chutney', [80, 3, 6, 5, 2, 0.9, 0.4, 30, 0, 0, 20], '');
  // North Indian
  f('kadaipaneer', 'Kadai paneer', '1 katori', 'North Indian', [300, 13, 10, 23, 2.5, 1, 1.5, 300, 150, 30, 30, 0.2], 'protein,calcium');
  f('shahipaneer', 'Shahi paneer', '1 katori', 'North Indian', [360, 12, 12, 29, 1.5, 0.8, 1.4, 300, 180, 5, 25, 0.2], 'protein');
  f('paneertikka', 'Paneer tikka', '6 pieces', 'North Indian', [320, 20, 8, 23, 1.5, 0.8, 2, 450, 150, 30, 30, 0.3], 'protein,calcium');
  f('malaikofta', 'Malai kofta', '1 katori', 'North Indian', [420, 9, 22, 33, 2.5, 1, 1, 150, 120, 6, 25], '');
  f('dumaloo', 'Dum aloo', '1 katori', 'North Indian', [250, 4, 28, 14, 3, 1, 0.5, 30, 40, 15, 20], '');
  f('baingan', 'Baingan masala', '1 katori', 'North Indian', [150, 2.5, 12, 10, 5, 0.6, 0.3, 25, 30, 6, 25], '');
  f('mixveg', 'Mixed vegetable sabzi', '1 katori', 'North Indian', [140, 3.5, 14, 8, 4, 1, 0.5, 45, 250, 20, 40], 'skin');
  f('sarson', 'Sarson ka saag', '1 katori', 'North Indian', [180, 5, 10, 13, 5, 3, 0.6, 200, 450, 40, 120], 'iron,skin,calcium');
  f('makkiroti', 'Makki di roti', '1 roti', 'Grains', [180, 4, 28, 6, 3.5, 1, 0.8, 8, 10, 0, 12], 'Punjabi');
  f('lobia', 'Lobia (black-eyed peas) curry', '1 katori', 'Dal and curry', [180, 10, 25, 5, 7, 2.6, 1.2, 40, 20, 2, 200], 'protein,folate');
  f('dalfry', 'Dal fry', '1 katori', 'Dal and curry', [170, 9, 22, 5, 5, 2.2, 1.1, 30, 20, 4, 110], 'protein');
  f('chanamasala', 'Chana masala (kabuli)', '1 katori', 'Dal and curry', [220, 10, 30, 7, 8, 3, 1.5, 60, 20, 4, 170], 'protein');
  f('kulcha', 'Amritsari kulcha', '1 kulcha', 'North Indian', [320, 7, 45, 12, 2, 1.5, 0.6, 40, 10, 5, 25], '');
  f('tandoori', 'Tandoori roti', '1 roti', 'Grains', [120, 4, 24, 0.8, 3, 1.5, 0.8, 15, 0, 0, 15], '');
  f('butternaan', 'Butter naan', '1 naan', 'Grains', [320, 8, 48, 10, 2, 2, 0.6, 60, 60, 0, 40], '');
  f('lacchaparatha', 'Laccha paratha', '1 paratha', 'Grains', [300, 5, 36, 15, 3, 1.5, 0.7, 15, 40, 0, 15], '');
  f('thepla', 'Methi thepla', '2 pieces', 'Grains', [240, 6, 32, 10, 4.5, 2.2, 1, 50, 60, 4, 30], 'Gujarati,iron');
  f('paneerparatha', 'Paneer paratha', '1 paratha', 'Grains', [330, 13, 36, 15, 4, 1.8, 1.3, 220, 60, 2, 25], 'protein');
  f('gobiparatha', 'Gobi paratha', '1 paratha', 'Grains', [260, 7, 36, 10, 5, 1.8, 0.9, 40, 10, 25, 50], '');
  f('methiparatha', 'Methi paratha', '1 paratha', 'Grains', [230, 6, 32, 9, 5, 2.4, 0.9, 60, 90, 4, 35], 'iron');
  f('rajmachawal', 'Rajma chawal', '1 plate', 'North Indian', [480, 16, 82, 9, 11, 3.8, 2, 70, 10, 3, 190], 'protein');
  f('cholekulche', 'Chole kulche', '1 plate', 'Street food', [480, 15, 68, 16, 10, 4, 1.8, 80, 20, 8, 180], '');
  f('choleRice', 'Chole chawal', '1 plate', 'North Indian', [450, 14, 78, 9, 9, 3.5, 1.7, 70, 15, 4, 170], 'protein');
  f('vegkorma', 'Navratan / veg korma', '1 katori', 'North Indian', [280, 6, 18, 20, 3, 1.2, 0.7, 80, 180, 15, 30], '');
  f('aloomatar', 'Aloo matar', '1 katori', 'North Indian', [190, 5, 24, 8, 5, 1.4, 0.7, 30, 30, 18, 35], '');
  f('bhindimasala', 'Bhindi masala', '1 katori', 'North Indian', [150, 2.5, 12, 10, 4.5, 0.8, 0.6, 90, 40, 20, 60], '');
  f('paneerrice', 'Paneer fried rice', '1 plate', 'North Indian', [480, 16, 60, 19, 2.5, 1.5, 1.6, 250, 70, 6, 25], 'protein');
  f('dahibhalla', 'Dahi bhalla', '2 pieces', 'Street food', [300, 10, 34, 14, 3, 1.5, 1, 180, 30, 3, 60], '');
  f('aloo tikki', 'Aloo tikki chaat', '1 plate', 'Street food', [350, 7, 45, 16, 5, 1.8, 0.8, 80, 20, 15, 50], '');
  f('papdichaat', 'Papdi chaat', '1 plate', 'Street food', [360, 8, 44, 17, 4, 1.8, 0.8, 120, 20, 6, 50], '');
  f('ragdapattice', 'Ragda pattice', '1 plate', 'Street food', [380, 11, 56, 12, 8, 2.8, 1.3, 60, 20, 12, 120], '');
  f('dabeli', 'Dabeli', '1 piece', 'Street food', [290, 6, 40, 12, 3, 1.5, 0.6, 40, 10, 6, 25], 'Gujarati');
  f('misalpav', 'Misal pav', '1 plate', 'Street food', [480, 16, 60, 19, 10, 4, 1.8, 80, 30, 10, 140], 'Maharashtrian,protein');
  f('sabudanakhichdi', 'Sabudana khichdi', '1 plate', 'Breakfast', [380, 5, 60, 13, 2, 1, 0.5, 20, 5, 8, 10], 'Maharashtrian');
  f('poha2', 'Kanda poha (Maharashtrian)', '1 plate', 'Breakfast', [250, 5, 42, 7, 2, 2.6, 0.8, 20, 10, 8, 15], 'iron');
  f('khandvi', 'Khandvi', '6 pieces', 'Nuts and snacks', [180, 8, 18, 8, 3, 1.6, 0.9, 80, 20, 2, 60], 'Gujarati,protein');
  f('handvo', 'Handvo', '1 piece', 'Breakfast', [220, 8, 28, 8, 4, 1.8, 0.9, 60, 60, 6, 60], 'Gujarati');
  f('khakhra', 'Khakhra', '2 pieces', 'Nuts and snacks', [140, 4, 22, 4, 3, 1.4, 0.6, 15, 5, 0, 12], 'Gujarati,light');
  f('upvasthali', 'Puran poli', '1 piece', 'Sweets', [290, 7, 48, 8, 4, 1.8, 0.8, 30, 20, 0, 40], 'Maharashtrian,sweet');
  // Bengali (cook's favourites)
  f('luchi', 'Luchi', '3 pieces', 'Bengali', [300, 5, 36, 15, 1.2, 1, 0.4, 10, 0, 0, 10], 'Bengali');
  f('cholardal2', 'Luchi with cholar dal', '1 plate', 'Bengali', [520, 14, 64, 23, 7, 3, 1.5, 50, 20, 3, 110], 'Bengali');
  f('alodum', 'Bengali aloor dom', '1 katori', 'Bengali', [220, 3.5, 28, 11, 3, 1, 0.5, 20, 20, 15, 20], 'Bengali');
  f('dhokardalna', 'Dhokar dalna', '1 katori', 'Bengali', [260, 10, 24, 14, 5, 2, 1, 50, 20, 6, 70], 'Bengali,protein');
  f('mochar', 'Mochar ghonto (banana flower)', '1 katori', 'Bengali', [160, 4, 16, 9, 5, 1.8, 0.6, 50, 20, 8, 25], 'Bengali,iron');
  f('echorer', 'Echorer dalna (raw jackfruit)', '1 katori', 'Bengali', [180, 3, 22, 9, 4, 0.8, 0.5, 40, 20, 10, 20], 'Bengali');
  f('potolerdorma', 'Potoler dorma', '1 katori', 'Bengali', [200, 6, 14, 13, 4, 1, 0.8, 90, 50, 15, 30], 'Bengali');
  f('chhanardalna', 'Chhanar dalna', '1 katori', 'Bengali', [260, 13, 14, 17, 2, 1, 1.2, 250, 80, 12, 25, 0.3], 'Bengali,protein,calcium');
  f('mishtidoi', 'Mishti doi', '1 cup', 'Bengali', [180, 6, 28, 5, 0, 0.1, 0.6, 200, 40, 1, 10, 0.4], 'Bengali,sweet');
  f('sandesh', 'Sandesh', '2 pieces', 'Bengali', [200, 7, 26, 8, 0, 0.3, 0.6, 180, 50, 1, 5, 0.2], 'Bengali,sweet');
  f('payesh', 'Payesh (rice kheer)', '1 bowl', 'Bengali', [250, 7, 38, 8, 0.4, 0.3, 0.8, 220, 60, 1, 10, 0.5], 'Bengali,sweet');
  f('khichuri', 'Bhuna khichuri', '1 plate', 'Bengali', [380, 12, 56, 12, 6, 2.6, 1.6, 50, 60, 10, 90], 'Bengali');
  f('beguni', 'Beguni', '3 pieces', 'Bengali', [220, 5, 18, 15, 3, 1.2, 0.5, 25, 10, 2, 30], 'Bengali');
  f('ghugni', 'Ghugni', '1 katori', 'Bengali', [200, 10, 28, 6, 8, 2.8, 1.2, 50, 15, 5, 150], 'Bengali,protein');
  f('jhalmuri', 'Jhalmuri', '1 cup', 'Bengali', [180, 4, 28, 6, 2, 1.2, 0.6, 15, 20, 10, 15], 'Bengali,light');
  f('eggcurry', 'Egg curry (dimer dalna)', '2 eggs', 'Eggs', [280, 14, 10, 20, 2, 2, 1.3, 70, 180, 10, 50, 1, 80, 0.08], 'protein,hair,B12', {}, true);
  f('eggroll', 'Kolkata egg roll', '1 roll', 'Eggs', [420, 13, 45, 21, 3, 2.4, 1.2, 60, 100, 8, 50, 0.5, 40, 0.04], 'Bengali,protein', {}, true);
  f('anda bhurji pav', 'Egg bhurji pav', '1 plate', 'Eggs', [400, 16, 40, 19, 2.5, 2.5, 1.4, 80, 160, 8, 60, 1, 80, 0.08], 'protein,B12', {}, true);
  f('boiledegg1', 'Boiled egg (1)', '1 egg', 'Eggs', [72, 6.3, 0.4, 4.8, 0, 0.9, 0.6, 28, 80, 0, 22, 0.5, 40, 0.04], 'protein,hair,B12', {}, true);
  f('eggwhite', 'Egg whites', '3 whites', 'Eggs', [52, 11, 0.7, 0.2, 0, 0.1, 0, 7, 0, 0, 4, 0.1, 0, 0], 'protein', {}, true);
  f('frenchtoast', 'French toast', '2 slices', 'Eggs', [300, 12, 30, 14, 2, 2, 1, 100, 100, 0, 50, 0.6, 30, 0.04], '', {}, true);
  f('eggmaggi', 'Egg maggi', '1 plate', 'Eggs', [420, 13, 48, 19, 2, 2.5, 1, 40, 80, 0, 30, 0.5, 40, 0.04], '', {}, true);
  f('eggfriedrice', 'Egg fried rice', '1 plate', 'Eggs', [450, 13, 62, 16, 2.5, 1.8, 1.4, 50, 100, 8, 40, 0.5, 40, 0.04], '', {}, true);
  f('shakshuka', 'Shakshuka', '2 eggs', 'Eggs', [250, 14, 12, 16, 3, 2.5, 1.3, 80, 250, 30, 60, 1, 80, 0.08], 'protein,skin', {}, true);
  f('eggbiryani', 'Egg biryani', '1 plate', 'Eggs', [520, 16, 70, 19, 3, 2.2, 1.6, 70, 120, 6, 50, 0.6, 40, 0.04], '', {}, true);
  // Pizza, pasta and Italian
  f('pizzaveg', 'Veggie pizza (medium)', '2 slices', 'Pizza and Italian', [450, 18, 54, 18, 4, 2.8, 1.9, 300, 140, 15, 50, 0.5], '');
  f('pizzapaneer', 'Paneer tikka pizza', '2 slices', 'Pizza and Italian', [520, 22, 54, 24, 3.5, 2.6, 2.2, 380, 140, 10, 45, 0.6], 'protein');
  f('pizzafarm', 'Farmhouse pizza', '2 slices', 'Pizza and Italian', [460, 18, 55, 19, 4, 2.6, 1.8, 300, 120, 12, 45, 0.5], '');
  f('pizzacheese', 'Cheese burst pizza', '2 slices', 'Pizza and Italian', [600, 24, 58, 30, 3, 2.5, 2.6, 480, 180, 4, 40, 0.8], '');
  f('pizzathin', 'Thin crust margherita', '2 slices', 'Pizza and Italian', [340, 15, 38, 14, 2, 2, 1.6, 280, 100, 5, 35, 0.4], '');
  f('garlicbread', 'Garlic bread', '2 pieces', 'Pizza and Italian', [250, 6, 30, 12, 1.5, 1.6, 0.5, 40, 80, 0, 40], '');
  f('cheesegarlic', 'Cheesy garlic bread', '2 pieces', 'Pizza and Italian', [320, 11, 30, 17, 1.5, 1.6, 1.2, 180, 120, 0, 40, 0.3], '');
  f('pestopasta', 'Pesto pasta', '1 plate', 'Pizza and Italian', [520, 14, 58, 26, 4, 2.5, 1.5, 150, 80, 5, 40, 0.2], '');
  f('aglio', 'Aglio olio pasta', '1 plate', 'Pizza and Italian', [420, 11, 58, 16, 3, 1.6, 1.2, 40, 20, 5, 30], '');
  f('macncheese', 'Mac and cheese', '1 bowl', 'Pizza and Italian', [480, 18, 52, 22, 2, 1.8, 2, 350, 150, 0, 30, 0.6], '');
  f('lasagna', 'Veg lasagna', '1 piece', 'Pizza and Italian', [420, 18, 38, 22, 4, 2.4, 2, 350, 250, 10, 40, 0.6], '');
  f('risotto', 'Veg risotto', '1 bowl', 'Pizza and Italian', [400, 10, 58, 14, 2.5, 1.2, 1.2, 150, 80, 6, 25, 0.3], '');
  f('minestrone', 'Minestrone soup', '1 bowl', 'Pizza and Italian', [150, 6, 24, 3, 5, 1.8, 0.7, 50, 200, 15, 40], 'light');
  f('bruschetta', 'Bruschetta', '3 pieces', 'Pizza and Italian', [220, 6, 30, 8, 2, 1.6, 0.5, 40, 60, 10, 40], '');
  f('tiramisu', 'Tiramisu', '1 piece', 'Pizza and Italian', [380, 6, 36, 23, 0.5, 0.8, 0.6, 80, 200, 0, 20, 0.4, 0.5], 'sweet', {}, true);
  // Asian and sushi
  f('sushiveg', 'Veg sushi roll (cucumber/avocado)', '6 pieces', 'Asian and sushi', [220, 4, 42, 4, 2.5, 0.8, 0.8, 15, 20, 4, 30], 'Japanese');
  f('sushiavocado', 'California roll (veg)', '8 pieces', 'Asian and sushi', [300, 6, 50, 8, 4, 1, 1, 25, 30, 6, 50], 'Japanese');
  f('sushiegg', 'Tamago nigiri (egg sushi)', '4 pieces', 'Asian and sushi', [240, 9, 38, 5, 0.5, 1, 0.8, 30, 60, 0, 25, 0.3, 20, 0.02], 'Japanese', {}, true);
  f('inari', 'Inari sushi (tofu pocket)', '3 pieces', 'Asian and sushi', [300, 9, 48, 8, 1.5, 1.8, 0.9, 80, 0, 0, 20], 'Japanese');
  f('misosoup', 'Miso soup with tofu', '1 bowl', 'Asian and sushi', [70, 6, 7, 3, 1.5, 1.2, 0.6, 60, 5, 1, 20], 'Japanese,light');
  f('edamame', 'Edamame', '1 cup', 'Asian and sushi', [190, 18, 14, 8, 8, 3.5, 2, 100, 15, 10, 480], 'protein,folate,hair');
  f('ramenveg', 'Veg ramen', '1 bowl', 'Asian and sushi', [450, 14, 64, 15, 4, 2.5, 1.2, 60, 100, 10, 40], 'Japanese');
  f('padthai', 'Veg pad thai (with egg)', '1 plate', 'Asian and sushi', [480, 14, 62, 19, 3, 2.4, 1.4, 70, 60, 10, 40, 0.3, 20, 0.02], 'Thai', {}, true);
  f('greencurry', 'Thai green curry with rice', '1 plate', 'Asian and sushi', [520, 10, 60, 26, 4, 2.2, 1.2, 60, 80, 12, 30], 'Thai');
  f('redcurry', 'Thai red curry with rice', '1 plate', 'Asian and sushi', [530, 10, 62, 26, 4, 2.2, 1.2, 60, 120, 12, 30], 'Thai');
  f('tofustirfry', 'Tofu stir fry', '1 bowl', 'Asian and sushi', [250, 16, 14, 15, 4, 3, 1.6, 300, 200, 40, 50], 'protein,calcium');
  f('dimsum', 'Veg dim sum', '6 pieces', 'Asian and sushi', [240, 7, 40, 6, 3, 1.4, 0.6, 30, 40, 6, 25], 'Chinese');
  f('chillipaneer', 'Chilli paneer', '1 plate', 'Asian and sushi', [380, 16, 18, 27, 2, 1.2, 1.6, 330, 80, 30, 25, 0.3], 'Indo-Chinese,protein');
  f('gobimanchurian', 'Gobi manchurian dry', '1 plate', 'Asian and sushi', [330, 6, 34, 19, 4, 1.4, 0.6, 40, 10, 40, 50], 'Indo-Chinese');
  f('schezwan', 'Schezwan noodles', '1 plate', 'Asian and sushi', [460, 9, 64, 18, 4, 2, 1, 30, 60, 15, 25], 'Indo-Chinese');
  f('hotsour', 'Hot and sour veg soup', '1 bowl', 'Asian and sushi', [90, 3, 14, 2.5, 2, 0.8, 0.4, 25, 60, 8, 20], 'Indo-Chinese,light');
  f('sweetcorn', 'Sweet corn soup', '1 bowl', 'Asian and sushi', [140, 3.5, 24, 3.5, 2, 0.6, 0.5, 15, 20, 5, 30], 'light');
  f('bibimbap', 'Veg bibimbap (with egg)', '1 bowl', 'Asian and sushi', [520, 17, 76, 15, 6, 3, 2, 80, 350, 12, 100, 0.5, 40, 0.04], 'Korean', {}, true);
  f('kimchirice', 'Kimchi fried rice (veg)', '1 plate', 'Asian and sushi', [420, 8, 66, 13, 3, 1.4, 1, 40, 60, 10, 30], 'Korean');
  f('ricepaper', 'Fresh spring rolls (rice paper)', '3 rolls', 'Asian and sushi', [200, 6, 36, 3, 3, 1, 0.6, 40, 200, 10, 30], 'Vietnamese,light');
  // Mexican, Middle Eastern and cafe
  f('quesadilla', 'Cheese and bean quesadilla', '1 quesadilla', 'World', [480, 20, 46, 24, 7, 3, 2.2, 380, 120, 4, 80, 0.5], 'Mexican');
  f('enchilada', 'Veg enchiladas', '2 pieces', 'World', [450, 15, 50, 21, 8, 3, 2, 300, 150, 10, 80, 0.4], 'Mexican');
  f('guacamole', 'Guacamole', '3 tbsp', 'World', [110, 1.4, 6, 10, 4.5, 0.4, 0.4, 8, 5, 7, 60], 'skin');
  f('mezze', 'Mezze platter (hummus, pita, salad)', '1 plate', 'World', [480, 15, 58, 21, 10, 4, 2, 100, 80, 20, 120], '');
  f('pita', 'Pita bread', '1 pita', 'World', [165, 5.5, 33, 0.7, 1.3, 1.6, 0.5, 50, 0, 0, 60], '');
  f('tabbouleh', 'Tabbouleh', '1 bowl', 'World', [180, 3.5, 18, 11, 4, 2, 0.5, 40, 120, 30, 50], 'skin,light');
  f('shawarmaveg', 'Paneer / falafel shawarma', '1 roll', 'World', [480, 18, 52, 22, 6, 3, 1.8, 200, 60, 10, 80], '');
  f('greeksalad', 'Greek salad with feta', '1 bowl', 'World', [220, 7, 10, 17, 3, 0.8, 1, 200, 80, 30, 40, 0.3], 'light,calcium');
  f('caesar', 'Caesar salad (veg)', '1 bowl', 'World', [300, 9, 16, 22, 3, 1.4, 1, 150, 300, 20, 80, 0.3], '');
  f('buddhabowl', 'Buddha bowl (quinoa, chickpea, veg)', '1 bowl', 'World', [480, 18, 62, 18, 13, 5, 2.6, 120, 400, 40, 200], 'protein,fibre,skin');
  f('avocadotoast', 'Avocado toast', '2 slices', 'World', [320, 9, 34, 17, 9, 2, 1.4, 60, 20, 10, 100], 'skin');
  f('eggavotoast', 'Avocado toast with egg', '2 slices + egg', 'Eggs', [390, 15, 34, 22, 9, 2.8, 2, 90, 100, 10, 120, 0.5, 40, 0.04], 'protein,skin', {}, true);
  f('pancakes', 'Pancakes with honey', '3 pancakes', 'Cafe and bakery', [450, 11, 70, 13, 2, 2.6, 0.9, 200, 60, 0, 40, 0.4, 20], 'sweet', {}, true);
  f('waffle', 'Waffle with syrup', '1 waffle', 'Cafe and bakery', [400, 8, 58, 15, 1.5, 2.4, 0.7, 150, 60, 0, 30, 0.3, 20], 'sweet', {}, true);
  f('croissant', 'Butter croissant', '1 piece', 'Cafe and bakery', [270, 5.5, 30, 14, 1.5, 1.4, 0.5, 25, 120, 0, 50, 0.1], '');
  f('muffin', 'Chocolate muffin', '1 piece', 'Cafe and bakery', [420, 6, 55, 20, 2, 2, 0.8, 60, 60, 0, 30, 0.2, 10], 'sweet', {}, true);
  f('brownie', 'Chocolate brownie', '1 piece', 'Cafe and bakery', [370, 4.5, 48, 19, 2, 2, 0.8, 30, 60, 0, 15, 0.1, 10], 'sweet', {}, true);
  f('cake', 'Cake slice (cream)', '1 slice', 'Cafe and bakery', [350, 4, 45, 18, 0.6, 1, 0.4, 60, 100, 0, 15, 0.2, 10], 'sweet', {}, true);
  f('eggless cake', 'Eggless cake slice', '1 slice', 'Cafe and bakery', [330, 4, 48, 14, 0.8, 1, 0.4, 70, 60, 0, 15, 0.2], 'sweet');
  f('cookie', 'Chocolate chip cookie', '2 cookies', 'Cafe and bakery', [200, 2.2, 26, 10, 1, 1, 0.3, 15, 30, 0, 10], 'sweet');
  f('puff', 'Veg puff', '1 puff', 'Cafe and bakery', [280, 4.5, 28, 17, 1.5, 1.2, 0.4, 20, 40, 4, 15], '');
  f('eggpuff', 'Egg puff', '1 puff', 'Cafe and bakery', [300, 8, 26, 18, 1, 1.6, 0.7, 30, 80, 0, 30, 0.3, 20, 0.02], '', {}, true);
  f('grilledsandwich', 'Bombay grilled sandwich', '1 sandwich', 'Cafe and bakery', [380, 11, 46, 17, 5, 2, 1.2, 180, 120, 15, 50, 0.2], '');
  f('clubsandwich', 'Veg club sandwich', '1 sandwich', 'Cafe and bakery', [450, 14, 52, 21, 5, 2.4, 1.4, 200, 100, 15, 60, 0.3], '');
  f('frenchfries', 'French fries', 'medium', 'Fast food', [365, 4, 48, 17, 4.4, 0.8, 0.6, 18, 0, 5, 40], '');
  f('aloo tikki burger', 'Aloo tikki burger', '1 burger', 'Fast food', [340, 8, 50, 12, 4, 2, 0.8, 70, 20, 5, 40], '');
  f('paneerburger', 'Paneer burger', '1 burger', 'Fast food', [480, 18, 48, 24, 3, 2.2, 1.8, 300, 80, 5, 40, 0.4], 'protein');
  f('cheeseburger', 'Veg cheese burger', '1 burger', 'Fast food', [450, 14, 50, 22, 4, 2.4, 1.6, 250, 80, 5, 40, 0.4], '');
  f('subveg', 'Veggie Delite sub (6 inch)', '1 sub', 'Fast food', [230, 9, 40, 3, 5, 2.6, 0.8, 60, 60, 15, 60], 'light');
  f('subpaneer', 'Paneer tikka sub (6 inch)', '1 sub', 'Fast food', [400, 18, 46, 16, 5, 2.8, 1.8, 300, 80, 12, 60, 0.3], 'protein');
  f('wrapveg', 'Veg wrap', '1 wrap', 'Fast food', [380, 10, 50, 15, 5, 2.2, 1, 80, 60, 10, 50], '');
  f('nuggets', 'Veg nuggets', '6 pieces', 'Fast food', [280, 6, 30, 15, 3, 1.2, 0.5, 30, 20, 2, 20], '');
  f('hotdogveg', 'Veg hot dog', '1 piece', 'Fast food', [300, 10, 36, 13, 3, 2, 1, 60, 20, 2, 30], '');
  f('softserve', 'Soft serve cone', '1 cone', 'Fast food', [200, 4.5, 30, 6, 0, 0.3, 0.5, 140, 50, 0, 6, 0.3], 'sweet');
  f('sundae', 'Chocolate sundae', '1 cup', 'Fast food', [330, 7, 50, 11, 1, 1, 0.8, 200, 80, 0, 10, 0.4], 'sweet');
  // Grains, breads and cereals
  f('brownrice', 'Brown rice (cooked)', '1 cup', 'Grains', [215, 5, 45, 1.8, 3.5, 0.8, 1.2, 20, 0, 0, 8], 'fibre');
  f('redrice', 'Red / matta rice (cooked)', '1 cup', 'Grains', [210, 4.5, 45, 1.5, 3, 1.2, 1.2, 15, 0, 0, 10], 'Kerala,fibre');
  f('foxtail', 'Foxtail millet (navane) rice', '1 cup', 'Grains', [200, 6, 38, 2.5, 4, 1.6, 1.4, 20, 0, 0, 15], 'millet,weight loss');
  f('littlemillet', 'Little millet (saame) rice', '1 cup', 'Grains', [200, 5, 40, 2.5, 4, 1.4, 1.2, 15, 0, 0, 15], 'millet');
  f('milletkhichdi', 'Millet khichdi', '1 plate', 'Grains', [320, 12, 50, 8, 7, 2.6, 1.8, 50, 60, 6, 90], 'millet,protein');
  f('dalia', 'Dalia (broken wheat) upma', '1 bowl', 'Grains', [230, 7, 38, 6, 6, 1.8, 1.2, 25, 60, 6, 30], 'fibre');
  f('cornflakes', 'Cornflakes with milk', '1 bowl', 'Grains', [250, 9, 42, 5, 1, 4, 0.8, 240, 150, 6, 80, 1, 2.5], '');
  f('whitebread', 'White bread', '2 slices', 'Grains', [140, 4.5, 26, 1.6, 1.2, 1.8, 0.4, 70, 0, 0, 50], '');
  f('multigrain', 'Multigrain bread', '2 slices', 'Grains', [150, 7, 24, 2.5, 4, 1.8, 1, 50, 0, 0, 40], 'fibre');
  f('bun', 'Pav / bun', '1 pav', 'Grains', [120, 3.5, 22, 2, 1, 1.2, 0.3, 30, 0, 0, 30], '');
  f('bajrakhichdi', 'Bajra khichdi', '1 plate', 'Grains', [310, 11, 48, 8, 7, 4, 1.8, 40, 30, 4, 80], 'millet,iron');
  f('sweetpotato', 'Boiled sweet potato', '1 medium', 'Vegetables', [115, 2, 27, 0.2, 4, 0.8, 0.4, 40, 1000, 3, 15], 'skin,vitamin A');
  f('cornchaat', 'Sweet corn chaat', '1 cup', 'Nuts and snacks', [160, 5, 30, 3, 4, 0.8, 1, 5, 15, 8, 45], 'light');
  f('bhutta', 'Roasted bhutta (corn cob)', '1 cob', 'Nuts and snacks', [120, 4, 25, 1.8, 3, 0.6, 0.8, 4, 10, 7, 40], 'light');
  // Vegetables, greens and salads
  f('palakbhaji', 'Palak (spinach) palya', '1 katori', 'Vegetables', [90, 4, 6, 6, 3.5, 3.5, 0.8, 140, 700, 30, 190], 'iron,skin,folate');
  f('methipalya', 'Methi (fenugreek) palya', '1 katori', 'Vegetables', [90, 4, 7, 6, 4, 3, 0.6, 180, 300, 20, 70], 'iron,hair');
  f('rajgira', 'Harive / amaranth palya', '1 katori', 'Vegetables', [80, 4, 6, 5, 3, 4, 0.8, 250, 500, 40, 80], 'iron,calcium,skin');
  f('drumstickleaves', 'Moringa (nugge soppu) palya', '1 katori', 'Vegetables', [100, 6, 8, 5, 3, 3.5, 0.6, 300, 600, 100, 40], 'iron,calcium,skin,hair');
  f('broccoli', 'Stir-fried broccoli', '1 cup', 'Vegetables', [80, 4, 8, 4, 3.5, 1, 0.6, 60, 60, 90, 100], 'skin,vitamin C');
  f('beetroot', 'Beetroot palya', '1 katori', 'Vegetables', [90, 2, 12, 4, 3, 0.9, 0.4, 20, 2, 5, 100], 'folate');
  f('lauki', 'Lauki (bottle gourd) sabzi', '1 katori', 'Vegetables', [70, 1.5, 7, 4, 2.5, 0.4, 0.3, 30, 5, 10, 10], 'light,weight loss');
  f('tindora', 'Tondekai palya', '1 katori', 'Vegetables', [90, 1.8, 7, 6, 3, 0.8, 0.3, 40, 30, 8, 15], 'Karnataka');
  f('karela', 'Hagalakai (bitter gourd) palya', '1 katori', 'Vegetables', [100, 2, 8, 7, 3, 1, 0.5, 25, 30, 40, 50], 'Karnataka');
  f('snakegourd', 'Padavalakai palya', '1 katori', 'Vegetables', [80, 1.5, 6, 6, 2, 0.4, 0.3, 30, 20, 10, 15], 'Karnataka,light');
  f('cucumbersalad', 'Cucumber tomato salad', '1 bowl', 'Vegetables', [35, 1.5, 7, 0.3, 2, 0.4, 0.3, 25, 50, 15, 25], 'light,skin');
  f('sproutssalad', 'Moong sprouts salad', '1 bowl', 'Vegetables', [120, 8, 18, 1, 5, 1.6, 0.8, 30, 20, 25, 120], 'protein,vitamin C');
  f('carrot', 'Raw carrot sticks', '1 carrot', 'Vegetables', [25, 0.6, 6, 0.1, 1.7, 0.2, 0.1, 20, 500, 4, 12], 'skin,vitamin A');
  f('vegsoup', 'Clear vegetable soup', '1 bowl', 'Vegetables', [70, 2.5, 11, 2, 3, 0.8, 0.4, 30, 200, 15, 25], 'light,weight loss');
  f('tomatosoup', 'Tomato soup', '1 bowl', 'Vegetables', [110, 2.5, 16, 4, 2, 1, 0.3, 20, 80, 20, 20], 'skin');
  f('palaksoup', 'Palak soup', '1 bowl', 'Vegetables', [100, 4, 10, 5, 3, 2.5, 0.7, 100, 450, 20, 130], 'iron,skin');
  // Dairy, protein and supplements
  f('paneer100', 'Paneer (raw)', '100 g', 'Dairy', [265, 18, 3.5, 20, 0, 0.4, 2.7, 480, 200, 0, 10, 0.4, 0.2], 'protein,calcium');
  f('lowfatpaneer', 'Low-fat paneer', '100 g', 'Dairy', [180, 20, 4, 9, 0, 0.3, 2.6, 450, 80, 0, 10, 0.5], 'protein,calcium,weight loss');
  f('cheeseslice', 'Cheese slice', '1 slice', 'Dairy', [65, 4, 1.5, 5, 0, 0.1, 0.5, 130, 50, 0, 2, 0.2, 0.1], 'calcium');
  f('butter', 'Butter', '1 tsp', 'Dairy', [36, 0, 0, 4, 0, 0, 0, 1, 34, 0, 0, 0, 0.1], '');
  f('ghee', 'Ghee', '1 tsp', 'Dairy', [45, 0, 0, 5, 0, 0, 0, 0, 40, 0, 0, 0, 0.1], '');
  f('skimmilk', 'Toned / skimmed milk', '1 glass', 'Dairy', [90, 7.5, 11, 1, 0, 0.1, 0.8, 270, 100, 1, 12, 0.9, 1], 'calcium,B12');
  f('soymilk', 'Soy milk (fortified)', '1 glass', 'Dairy', [100, 7, 8, 4, 1, 1.4, 0.6, 300, 120, 0, 40, 0.9, 2.5], 'protein,calcium');
  f('almondmilk', 'Almond milk (unsweetened)', '1 glass', 'Dairy', [40, 1, 1.5, 3, 0.5, 0.4, 0.2, 300, 120, 0, 2, 0.9, 2.5], 'calcium,light');
  f('hungcurd', 'Hung curd / Greek-style dahi', '1 cup', 'Dairy', [150, 15, 8, 6, 0, 0.1, 1, 200, 50, 1, 15, 0.8], 'protein,calcium');
  f('shrikhand', 'Shrikhand', '1 katori', 'Sweets', [280, 7, 40, 10, 0, 0.1, 0.6, 180, 80, 1, 10, 0.4], 'sweet');
  f('chaas', 'Masala chaas', '1 glass', 'Drinks and shakes', [50, 3, 5, 2, 0, 0.1, 0.4, 120, 20, 2, 8, 0.3], 'light,digestion');
  f('wheywater', 'Whey protein in water', '1 scoop', 'Drinks and shakes', [120, 24, 3, 1.5, 0, 0.5, 1.5, 120, 0, 0, 0, 0.5], 'protein,hair');
  f('plantprotein', 'Plant protein powder', '1 scoop', 'Drinks and shakes', [120, 22, 4, 2, 1, 4, 1.5, 60, 0, 0, 0], 'protein');
  f('isolate', 'Whey isolate', '1 scoop', 'Drinks and shakes', [110, 25, 1, 0.5, 0, 0.3, 1.2, 100, 0, 0, 0, 0.5], 'protein,hair');
  f('proteinshake', 'Banana whey shake (milk)', '1 glass', 'Drinks and shakes', [350, 33, 40, 7, 3, 0.8, 2.2, 450, 120, 10, 40, 1.3, 1], 'protein,hair');
  f('soya', 'Soya chunks curry', '1 katori', 'Dal and curry', [200, 18, 14, 8, 5, 4, 1.8, 120, 20, 4, 130], 'protein,hair,iron');
  f('tofubhurji', 'Tofu bhurji', '1 katori', 'Dal and curry', [200, 15, 6, 13, 2, 2.8, 1.5, 350, 40, 10, 40], 'protein,calcium');
  f('tempeh', 'Tempeh stir fry', '100 g', 'Asian and sushi', [230, 19, 10, 13, 5, 2.7, 1.2, 110, 0, 0, 25], 'protein');
  f('chiapudding', 'Chia pudding (milk)', '1 cup', 'Nuts and snacks', [240, 9, 22, 13, 10, 2, 1.5, 350, 80, 1, 30, 0.8, 1, 5], 'omega-3,skin,calcium');
  f('trailmix', 'Trail mix (nuts and seeds)', '30 g', 'Nuts and snacks', [170, 5, 9, 13, 2.5, 1.2, 1, 30, 0, 0, 20, 0, 0, 0.3], 'skin,hair');
  f('flax', 'Flaxseed (roasted)', '1 tbsp', 'Nuts and snacks', [55, 1.9, 3, 4.3, 2.8, 0.6, 0.4, 26, 0, 0, 9, 0, 0, 2.4], 'omega-3,skin');
  f('pumpkinseed', 'Pumpkin seeds', '1 tbsp', 'Nuts and snacks', [56, 3, 1, 5, 0.6, 0.9, 0.8, 5, 0, 0, 6], 'zinc,hair');
  f('sunflower', 'Sunflower seeds', '1 tbsp', 'Nuts and snacks', [52, 2, 2, 4.5, 0.8, 0.5, 0.5, 7, 0, 0, 20], 'skin');
  f('cashew', 'Cashews', '10 pieces', 'Nuts and snacks', [110, 3.5, 6, 9, 0.6, 1.2, 1.1, 7, 0, 0, 5], '');
  f('pista', 'Pistachios', '20 pieces', 'Nuts and snacks', [80, 3, 4, 6.5, 1.5, 0.6, 0.3, 15, 4, 0.8, 7], '');
  f('raisins', 'Raisins / dry grapes', '2 tbsp', 'Nuts and snacks', [85, 0.9, 22, 0.1, 1, 0.5, 0.1, 15, 0, 0.6, 1], 'iron');
  f('figs', 'Dried figs (anjeer)', '2 pieces', 'Nuts and snacks', [100, 1.3, 25, 0.4, 4, 0.8, 0.2, 65, 0, 0.5, 4], 'calcium,fibre');
  f('roastedchana2', 'Roasted chana with jaggery', '30 g', 'Nuts and snacks', [140, 5.5, 22, 2, 4, 2, 0.9, 30, 2, 0, 40], 'iron,protein');
  f('dhoklasnack', 'Khaman dhokla', '4 pieces', 'Nuts and snacks', [200, 8, 26, 7, 3, 1.8, 0.9, 50, 20, 2, 60], 'Gujarati');
  f('idlichat', 'Masala peanuts (chaat)', '1 cup', 'Nuts and snacks', [250, 11, 12, 18, 4, 1.4, 1.5, 30, 20, 10, 80], 'protein');
  // Fruits
  f('chikoo', 'Chikoo (sapota)', '1 fruit', 'Fruit', [85, 0.4, 20, 1, 5, 0.8, 0.1, 20, 6, 15, 14], 'fibre');
  f('grapes', 'Grapes', '1 cup', 'Fruit', [100, 1, 27, 0.2, 1.4, 0.5, 0.1, 15, 5, 5, 3], '');
  f('pineapple', 'Pineapple', '1 cup', 'Fruit', [80, 0.9, 22, 0.2, 2.3, 0.5, 0.2, 20, 5, 79, 30], 'vitamin C,skin');
  f('kiwi', 'Kiwi', '1 fruit', 'Fruit', [45, 0.8, 10, 0.4, 2, 0.2, 0.1, 25, 3, 64, 18], 'vitamin C,skin');
  f('pear', 'Pear', '1 fruit', 'Fruit', [100, 0.6, 27, 0.2, 5.5, 0.3, 0.2, 15, 2, 7, 12], 'fibre');
  f('muskmelon', 'Muskmelon', '1 cup', 'Fruit', [55, 1.3, 13, 0.3, 1.4, 0.3, 0.3, 15, 270, 58, 33], 'skin,vitamin C');
  f('jackfruit', 'Jackfruit (ripe)', '1 cup', 'Fruit', [155, 2.8, 38, 1, 2.5, 0.4, 0.2, 40, 8, 23, 40], '');
  f('strawberry', 'Strawberries', '1 cup', 'Fruit', [50, 1, 12, 0.5, 3, 0.6, 0.2, 25, 1, 89, 36], 'vitamin C,skin');
  f('custardapple', 'Custard apple (sitaphal)', '1 fruit', 'Fruit', [150, 3, 36, 0.5, 6, 0.5, 0.2, 30, 2, 55, 25], 'vitamin C');
  f('berries', 'Mixed berries', '1 cup', 'Fruit', [70, 1, 17, 0.4, 4, 0.5, 0.2, 15, 3, 30, 20], 'skin');
  f('avocado', 'Avocado', 'half', 'Fruit', [160, 2, 8.5, 15, 7, 0.6, 0.6, 12, 7, 10, 81], 'skin,hair');
  f('fruitbowl', 'Mixed fruit bowl', '1 bowl', 'Fruit', [120, 1.5, 30, 0.5, 4, 0.6, 0.2, 25, 60, 50, 30], 'skin,vitamin C');
  f('banana2', 'Banana (small)', '1 small', 'Fruit', [80, 1, 20, 0.3, 2.3, 0.3, 0.2, 5, 3, 8, 20], '');
  // Sweets and desserts
  f('kajukatli', 'Kaju katli', '2 pieces', 'Sweets', [160, 3, 18, 8, 0.5, 0.8, 0.7, 10, 0, 0, 5], 'sweet');
  f('motichoor', 'Motichoor laddu', '1 piece', 'Sweets', [180, 2.5, 24, 8, 0.8, 0.6, 0.3, 15, 10, 0, 8], 'sweet');
  f('rava laddu', 'Rava laddu', '1 piece', 'Sweets', [170, 2.5, 22, 8, 0.5, 0.6, 0.3, 15, 30, 0, 6], 'sweet');
  f('sheera', 'Sheera / sooji halwa', '1 katori', 'Sweets', [320, 4, 44, 14, 1, 1, 0.4, 30, 60, 0, 10], 'sweet');
  f('moongdalhalwa', 'Moong dal halwa', '1 katori', 'Sweets', [400, 8, 44, 22, 2.5, 1.5, 0.8, 60, 80, 0, 50], 'sweet');
  f('basundi', 'Basundi / rabri', '1 katori', 'Sweets', [300, 9, 34, 14, 0, 0.2, 1, 300, 100, 1, 10, 0.6], 'sweet,calcium');
  f('kulfi', 'Kulfi', '1 stick', 'Sweets', [200, 5, 22, 10, 0, 0.2, 0.6, 180, 80, 0, 6, 0.4], 'sweet');
  f('modak', 'Fried modak', '2 pieces', 'Sweets', [280, 3, 36, 14, 2.5, 0.8, 0.4, 15, 0, 0, 8], 'sweet');
  f('chocolate', 'Dark chocolate (70%)', '2 squares (20 g)', 'Sweets', [120, 1.6, 9, 8.5, 2.2, 2.4, 0.7, 15, 0, 0, 2], 'iron');
  f('icecreamcup', 'Ice cream cup', '1 cup (100 ml)', 'Sweets', [140, 2.5, 17, 7, 0.4, 0.1, 0.4, 85, 60, 0, 3, 0.2], 'sweet');
  f('fruitcustard', 'Fruit custard', '1 bowl', 'Sweets', [220, 6, 36, 6, 2, 0.3, 0.6, 180, 80, 15, 20, 0.5], 'sweet');
  // Drinks
  f('blackcoffee', 'Black coffee', '1 cup', 'Drinks and shakes', [5, 0.3, 0, 0, 0, 0, 0, 5, 0, 0, 5], 'light');
  f('cappuccino', 'Cappuccino', '1 regular', 'Drinks and shakes', [130, 7, 11, 6, 0, 0.2, 0.8, 240, 70, 0, 10, 0.8, 1], '');
  f('latte', 'Cafe latte', '1 regular', 'Drinks and shakes', [190, 10, 16, 9, 0, 0.2, 1.1, 350, 100, 0, 15, 1, 1.5], 'calcium');
  f('coldcoffee', 'Cold coffee', '1 glass', 'Drinks and shakes', [250, 8, 34, 9, 0, 0.2, 0.9, 280, 90, 0, 12, 0.8, 1], 'sweet');
  f('masalachai', 'Masala chai (with sugar)', '1 cup', 'Drinks and shakes', [90, 3, 12, 3, 0, 0.1, 0.4, 110, 30, 0, 5, 0.3], '');
  f('hotchoc', 'Hot chocolate', '1 cup', 'Drinks and shakes', [220, 8, 30, 8, 2, 1, 1, 280, 80, 0, 12, 0.9, 1], 'sweet');
  f('turmericmilk', 'Haldi doodh', '1 glass', 'Drinks and shakes', [150, 8, 13, 7, 0.3, 0.6, 0.9, 280, 80, 1, 12, 0.9, 1], 'calcium');
  f('badammilk', 'Badam milk', '1 glass', 'Drinks and shakes', [230, 9, 26, 10, 1, 0.6, 1, 300, 80, 1, 15, 0.9, 1], 'calcium,sweet');
  f('sugarcane', 'Sugarcane juice', '1 glass', 'Drinks and shakes', [180, 0.3, 45, 0, 0, 1, 0.2, 20, 0, 5, 0], 'sweet');
  f('orangejuice', 'Fresh orange juice', '1 glass', 'Drinks and shakes', [110, 1.7, 26, 0.5, 0.5, 0.5, 0.1, 25, 25, 120, 75], 'vitamin C,skin');
  f('abcjuice', 'ABC juice (apple, beet, carrot)', '1 glass', 'Drinks and shakes', [120, 2, 28, 0.4, 2, 0.8, 0.3, 30, 600, 10, 60], 'skin,vitamin A');
  f('smoothie', 'Fruit and yogurt smoothie', '1 glass', 'Drinks and shakes', [220, 8, 38, 4, 3, 0.6, 0.8, 220, 60, 30, 30, 0.6], 'skin');
  f('jaljeera', 'Jaljeera / nimbu pani', '1 glass', 'Drinks and shakes', [60, 0.3, 15, 0, 0, 0.3, 0, 10, 0, 10, 2], 'light');
  f('kokum', 'Kokum sherbet', '1 glass', 'Drinks and shakes', [80, 0.2, 20, 0, 0, 0.2, 0, 10, 0, 1, 0], 'sweet');
  f('dietcoke', 'Diet cola / zero sugar', '1 can', 'Packaged', [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 'light');
  f('redbull', 'Energy drink', '1 can (250 ml)', 'Packaged', [110, 0, 27, 0, 0, 0, 0, 0, 0, 0, 0, 5], 'sweet');
  f('beer', 'Beer', '1 pint (330 ml)', 'Drinks and shakes', [145, 1.6, 12, 0, 0, 0.1, 0, 15, 0, 0, 20, 0.1], '');
  f('wine', 'Wine', '1 glass (150 ml)', 'Drinks and shakes', [125, 0.1, 4, 0, 0, 0.7, 0.2, 12, 0, 0, 2], '');
  // Packaged and ready-to-eat
  f('kurkuremasala', 'Kurkure masala munch', '1 small pack (40 g)', 'Packaged', [220, 2.6, 24, 13, 0.8, 0.7, 0.3, 10, 0, 0, 5], '');
  f('bingo', 'Bingo mad angles', '1 small pack (30 g)', 'Packaged', [155, 2, 18, 8.5, 0.5, 0.5, 0.3, 10, 0, 0, 4], '');
  f('aloobhujia', 'Haldiram aloo bhujia', '30 g', 'Packaged', [170, 3, 13, 12, 1.4, 0.6, 0.4, 15, 0, 1, 8], '');
  f('moongdal', 'Haldiram moong dal (fried)', '30 g', 'Packaged', [165, 7, 15, 9, 2, 1.2, 0.8, 20, 0, 0, 40], 'protein');
  f('khattameetha', 'Khatta meetha namkeen', '30 g', 'Packaged', [160, 3.5, 17, 9, 2, 0.8, 0.5, 20, 0, 0, 10], '');
  f('bourbon', 'Bourbon biscuits', '3 biscuits', 'Packaged', [150, 1.7, 21, 6.5, 0.6, 1, 0.2, 10, 0, 0, 3], 'sweet');
  f('oreo', 'Oreo', '3 biscuits', 'Packaged', [160, 1.5, 25, 7, 1, 2.5, 0.3, 10, 0, 0, 15], 'sweet');
  f('hideseek', 'Hide & Seek', '4 biscuits', 'Packaged', [160, 2, 21, 7.5, 0.8, 1, 0.2, 10, 0, 0, 5], 'sweet');
  f('digestive', 'Digestive biscuits (oats)', '2 biscuits', 'Packaged', [140, 2.4, 19, 6, 1.6, 0.8, 0.3, 10, 0, 0, 5], '');
  f('monaco', 'Monaco / salted crackers', '6 biscuits', 'Packaged', [140, 2.4, 18, 6.5, 0.6, 0.8, 0.2, 10, 0, 0, 4], '');
  f('rusk', 'Rusk / toast', '2 pieces', 'Packaged', [120, 3, 21, 2.5, 0.8, 0.8, 0.3, 15, 0, 0, 8], '');
  f('khari', 'Khari biscuit', '3 pieces', 'Packaged', [160, 2.5, 15, 10, 0.5, 0.6, 0.2, 8, 0, 0, 4], '');
  f('maggiatta', 'Maggi atta noodles', '1 pack (72 g)', 'Packaged', [310, 8, 46, 11, 4.5, 2.5, 0.8, 30, 0, 0, 15], '');
  f('yippee', 'Yippee / Top Ramen noodles', '1 pack (70 g)', 'Packaged', [320, 7, 44, 13, 2, 2.4, 0.6, 20, 0, 0, 10], '');
  f('cupnoodles', 'Cup noodles', '1 cup', 'Packaged', [300, 6.5, 38, 13, 2, 1.8, 0.5, 20, 0, 0, 10], '');
  f('mtrpoha', 'Ready poha / upma cup', '1 cup', 'Packaged', [280, 5, 46, 8, 2.5, 1.6, 0.6, 20, 10, 2, 10], '');
  f('readytoeat', 'Ready-to-eat dal makhani', 'half pack (150 g)', 'Packaged', [210, 8, 22, 10, 5, 2, 1, 50, 20, 2, 60], '');
  f('kissanjam', 'Jam', '1 tbsp', 'Packaged', [55, 0, 14, 0, 0.2, 0.1, 0, 2, 0, 1, 2], 'sweet');
  f('nutella', 'Chocolate hazelnut spread', '1 tbsp', 'Packaged', [100, 1, 11, 6, 0.6, 0.6, 0.2, 20, 0, 0, 5], 'sweet');
  f('pbutter2', 'Peanut butter (unsweetened)', '1 tbsp', 'Packaged', [95, 4, 3, 8, 1, 0.3, 0.5, 8, 0, 0, 15], 'protein');
  f('granola', 'Granola', '40 g', 'Packaged', [180, 4.5, 26, 7, 3, 1.4, 1, 20, 0, 0, 10], '');
  f('oatsmasala', 'Masala oats', '1 pack (38 g)', 'Packaged', [150, 4, 24, 4, 3.5, 1.5, 0.8, 20, 0, 0, 10], '');
  f('ragichips', 'Ragi / millet chips', '30 g', 'Packaged', [140, 2.5, 20, 5.5, 2, 1.2, 0.4, 80, 0, 0, 6], 'calcium');
  f('makhanaflav', 'Flavoured makhana', '30 g', 'Packaged', [140, 3.5, 20, 5, 2.5, 0.6, 0.4, 20, 0, 0, 6], 'light');
  f('pringles', 'Pringles', '15 crisps (25 g)', 'Packaged', [135, 1, 13, 8.5, 1, 0.3, 0.1, 5, 0, 2, 5], '');
  f('uncle chips', 'Potato chips (plain salted)', '1 small pack (28 g)', 'Packaged', [150, 2, 15, 10, 1.2, 0.4, 0.3, 6, 0, 5, 15], '');
  f('perk', 'Perk / wafer chocolate', '1 bar', 'Packaged', [90, 1, 11, 4.5, 0.3, 0.3, 0.2, 20, 0, 0, 2], 'sweet');
  f('fivestar', '5 Star', '1 bar (40 g)', 'Packaged', [190, 1.5, 28, 8, 0.4, 0.3, 0.3, 40, 0, 0, 3], 'sweet');
  f('snickers', 'Snickers', '1 bar (50 g)', 'Packaged', [245, 4.5, 30, 12, 1, 0.4, 0.8, 50, 0, 0, 15], 'sweet');
  f('amul kool', 'Flavoured milk', '1 bottle (200 ml)', 'Packaged', [160, 6, 24, 4.5, 0, 0.1, 0.6, 220, 50, 0, 10, 0.6], 'calcium,sweet');
  f('yakult', 'Probiotic drink', '1 bottle (65 ml)', 'Packaged', [50, 0.9, 11, 0, 0, 0, 0, 30, 0, 0, 0], 'gut');
  f('packjuice', 'Packaged fruit juice', '200 ml', 'Packaged', [110, 0.4, 27, 0, 0.2, 0.2, 0, 10, 10, 20, 10], 'sweet');
  f('proteinbar2', 'High-protein bar (20 g protein)', '1 bar (60 g)', 'Packaged', [230, 20, 22, 8, 5, 2, 1.5, 100, 0, 0, 10], 'protein');
  f('granolabar', 'Granola / muesli bar', '1 bar (30 g)', 'Packaged', [130, 2.5, 20, 4.5, 1.5, 0.8, 0.5, 15, 0, 0, 6], '');
  f('frozenparatha', 'Frozen paratha', '1 paratha', 'Packaged', [250, 4.5, 32, 12, 1.5, 1.2, 0.4, 15, 0, 0, 10], '');
  f('frozenpeas', 'Frozen green peas', '1 cup', 'Packaged', [115, 8, 21, 0.6, 7, 2, 1.2, 35, 50, 20, 90], 'protein,fibre');
  f('tofupack', 'Tofu (packaged)', '100 g', 'Packaged', [145, 15, 3, 8.5, 2, 2.7, 1.6, 350, 0, 0, 30], 'protein,calcium');
  f('greekyogpack', 'Greek yogurt (packaged)', '1 cup (100 g)', 'Packaged', [100, 9, 6, 4, 0, 0.1, 0.5, 110, 30, 0, 7, 0.5], 'protein');
  f('soyachunks', 'Soya chunks (dry)', '30 g', 'Packaged', [105, 15.5, 10, 0.2, 4, 3, 1.5, 100, 0, 0, 100], 'protein,hair');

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
