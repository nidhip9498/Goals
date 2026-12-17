// Nutri SiNi reference data.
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
