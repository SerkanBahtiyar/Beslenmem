
export type Nutrition = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

type Food = {
  names: string[];
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  gramsPerUnit?: number;
  mlPerUnit?: number;
};

type NormalizedFood = {
  food: Food;
  basis: "gram" | "ml";
  caloriesPer100: number;
  proteinPer100: number;
  carbsPer100: number;
  fatPer100: number;
};

const foods: Food[] = [
  // KAHVALTILIKLAR
  { names: ["yumurta"], unit: "adet", calories: 72, protein: 6.3, carbs: 0.4, fat: 4.8, gramsPerUnit: 50 },
  { names: ["haşlanmış yumurta"], unit: "adet", calories: 78, protein: 6.3, carbs: 0.6, fat: 5.3, gramsPerUnit: 50 },
  { names: ["sahanda yumurta"], unit: "adet", calories: 110, protein: 7, carbs: 1, fat: 9, gramsPerUnit: 60 },
  { names: ["beyaz peynir", "peynir"], unit: "dilim", calories: 70, protein: 4.5, carbs: 1, fat: 5.5, gramsPerUnit: 30 },
  { names: ["kaşar peyniri", "kasar peyniri", "kaşar"], unit: "dilim", calories: 85, protein: 5.5, carbs: 0.5, fat: 7, gramsPerUnit: 30 },
  { names: ["lor peyniri", "lor"], unit: "gram", calories: 0.9, protein: 0.18, carbs: 0.03, fat: 0.02 },
  { names: ["labne"], unit: "gram", calories: 2.3, protein: 0.06, carbs: 0.04, fat: 0.22 },
  { names: ["zeytin"], unit: "adet", calories: 6, protein: 0.05, carbs: 0.3, fat: 0.6, gramsPerUnit: 4 },
  { names: ["tereyağı"], unit: "gram", calories: 7.17, protein: 0.01, carbs: 0.001, fat: 0.81 },
  { names: ["bal"], unit: "tatlı kaşığı", calories: 32, protein: 0, carbs: 8.5, fat: 0 },
  { names: ["reçel", "çilek reçeli"], unit: "yemek kaşığı", calories: 50, protein: 0.1, carbs: 13, fat: 0.01 },
  { names: ["pekmez"], unit: "yemek kaşığı", calories: 58, protein: 0, carbs: 15, fat: 0 },
  { names: ["fıstık ezmesi"], unit: "yemek kaşığı", calories: 94, protein: 3.5, carbs: 3.5, fat: 8 },
  { names: ["ekmek", "beyaz ekmek"], unit: "dilim", calories: 75, protein: 2.5, carbs: 14, fat: 1, gramsPerUnit: 30 },
  { names: ["tam buğday ekmeği", "kepekli ekmek"], unit: "dilim", calories: 70, protein: 3, carbs: 12, fat: 1, gramsPerUnit: 30 },
  { names: ["çavdar ekmeği"], unit: "dilim", calories: 65, protein: 2, carbs: 12, fat: 1, gramsPerUnit: 30 },
  { names: ["simit"], unit: "adet", calories: 300, protein: 10, carbs: 55, fat: 5, gramsPerUnit: 100 },
  { names: ["poğaça"], unit: "adet", calories: 280, protein: 6, carbs: 32, fat: 14, gramsPerUnit: 90 },
  { names: ["açma"], unit: "adet", calories: 350, protein: 7, carbs: 40, fat: 18, gramsPerUnit: 100 },
  { names: ["börek"], unit: "porsiyon", calories: 350, protein: 9, carbs: 35, fat: 19, gramsPerUnit: 150 },

  // ET VE TAVUK
  { names: ["tavuk göğsü", "tavuk"], unit: "gram", calories: 1.65, protein: 0.31, carbs: 0, fat: 0.036 },
  { names: ["tavuk but"], unit: "gram", calories: 2.09, protein: 0.26, carbs: 0, fat: 0.11 },
  { names: ["hindi"], unit: "gram", calories: 1.35, protein: 0.29, carbs: 0, fat: 0.02 },
  { names: ["dana eti", "kırmızı et"], unit: "gram", calories: 2.5, protein: 0.26, carbs: 0, fat: 0.15 },
  { names: ["kuzu eti"], unit: "gram", calories: 2.94, protein: 0.25, carbs: 0, fat: 0.21 },
  { names: ["kıyma"], unit: "gram", calories: 2.5, protein: 0.26, carbs: 0, fat: 0.15 },
  { names: ["köfte"], unit: "adet", calories: 75, protein: 5, carbs: 2, fat: 5, gramsPerUnit: 35 },
  { names: ["sucuk"], unit: "dilim", calories: 45, protein: 2.5, carbs: 0.3, fat: 3.8, gramsPerUnit: 15 },
  { names: ["sosis"], unit: "adet", calories: 120, protein: 5, carbs: 2, fat: 10, gramsPerUnit: 50 },
  { names: ["pastırma"], unit: "dilim", calories: 35, protein: 5, carbs: 0.2, fat: 1.5, gramsPerUnit: 15 },

  // BALIK VE DENİZ ÜRÜNLERİ
  { names: ["somon"], unit: "gram", calories: 2.08, protein: 0.2, carbs: 0, fat: 0.13 },
  { names: ["ton balığı", "ton baligi"], unit: "gram", calories: 1.16, protein: 0.26, carbs: 0, fat: 0.01 },
  { names: ["levrek"], unit: "gram", calories: 0.97, protein: 0.18, carbs: 0, fat: 0.02 },
  { names: ["çipura", "cipura"], unit: "gram", calories: 1.24, protein: 0.23, carbs: 0, fat: 0.03 },
  { names: ["karides"], unit: "gram", calories: 0.99, protein: 0.24, carbs: 0.002, fat: 0.003 },

  // SÜT VE SÜT ÜRÜNLERİ
  { names: ["süt"], unit: "ml", calories: 0.61, protein: 0.032, carbs: 0.048, fat: 0.033 },
  { names: ["yoğurt"], unit: "gram", calories: 0.63, protein: 0.035, carbs: 0.047, fat: 0.033 },
  { names: ["süzme yoğurt"], unit: "gram", calories: 0.97, protein: 0.09, carbs: 0.04, fat: 0.05 },
  { names: ["ayran"], unit: "ml", calories: 0.35, protein: 0.02, carbs: 0.03, fat: 0.02 },
  { names: ["kefir"], unit: "ml", calories: 0.6, protein: 0.033, carbs: 0.047, fat: 0.033 },
  { names: ["kaşarlı tost"], unit: "adet", calories: 320, protein: 14, carbs: 35, fat: 14, gramsPerUnit: 150 },

  // TAHILLAR VE BAKLİYAT
  { names: ["pirinç pilavı", "pilav"], unit: "porsiyon", calories: 280, protein: 5, carbs: 45, fat: 9, gramsPerUnit: 200 },
  { names: ["bulgur pilavı"], unit: "porsiyon", calories: 220, protein: 6, carbs: 40, fat: 4, gramsPerUnit: 200 },
  { names: ["makarna"], unit: "porsiyon", calories: 300, protein: 10, carbs: 55, fat: 5, gramsPerUnit: 200 },
  { names: ["spagetti"], unit: "porsiyon", calories: 300, protein: 10, carbs: 55, fat: 5, gramsPerUnit: 200 },
  { names: ["yulaf ezmesi", "yulaf"], unit: "gram", calories: 3.89, protein: 0.169, carbs: 0.663, fat: 0.069 },
  { names: ["mercimek"], unit: "gram", calories: 1.16, protein: 0.09, carbs: 0.2, fat: 0.004 },
  { names: ["nohut"], unit: "gram", calories: 1.64, protein: 0.089, carbs: 0.274, fat: 0.026 },
  { names: ["kuru fasulye"], unit: "porsiyon", calories: 300, protein: 17, carbs: 40, fat: 8, gramsPerUnit: 250 },
  { names: ["barbunya"], unit: "porsiyon", calories: 250, protein: 12, carbs: 35, fat: 7, gramsPerUnit: 250 },
  { names: ["ekmek arası"], unit: "adet", calories: 350, protein: 12, carbs: 45, fat: 13, gramsPerUnit: 200 },

  // SEBZELER
  { names: ["domates"], unit: "adet", calories: 22, protein: 1.1, carbs: 4.8, fat: 0.2, gramsPerUnit: 120 },
  { names: ["salatalık", "hıyar"], unit: "adet", calories: 15, protein: 0.7, carbs: 3.6, fat: 0.1, gramsPerUnit: 100 },
  { names: ["marul"], unit: "gram", calories: 0.15, protein: 0.014, carbs: 0.029, fat: 0.002 },
  { names: ["havuç"], unit: "adet", calories: 25, protein: 0.6, carbs: 6, fat: 0.1, gramsPerUnit: 60 },
  { names: ["brokoli"], unit: "gram", calories: 0.34, protein: 0.028, carbs: 0.07, fat: 0.004 },
  { names: ["ıspanak"], unit: "gram", calories: 0.23, protein: 0.029, carbs: 0.036, fat: 0.004 },
  { names: ["kabak"], unit: "adet", calories: 30, protein: 2, carbs: 5, fat: 0.5, gramsPerUnit: 200 },
  { names: ["patlıcan"], unit: "adet", calories: 35, protein: 1, carbs: 8, fat: 0.2, gramsPerUnit: 200 },
  { names: ["biber"], unit: "adet", calories: 20, protein: 0.8, carbs: 4.5, fat: 0.2, gramsPerUnit: 100 },
  { names: ["soğan"], unit: "adet", calories: 40, protein: 1.1, carbs: 9, fat: 0.1, gramsPerUnit: 100 },
  { names: ["patates"], unit: "adet", calories: 130, protein: 3, carbs: 30, fat: 0.2, gramsPerUnit: 170 },
  { names: ["mısır"], unit: "adet", calories: 90, protein: 3, carbs: 19, fat: 1.5, gramsPerUnit: 100 },
  { names: ["mantar"], unit: "gram", calories: 0.22, protein: 0.031, carbs: 0.033, fat: 0.003 },

  // MEYVELER
  { names: ["muz"], unit: "adet", calories: 105, protein: 1.3, carbs: 27, fat: 0.4, gramsPerUnit: 120 },
  { names: ["elma"], unit: "adet", calories: 95, protein: 0.5, carbs: 25, fat: 0.3, gramsPerUnit: 180 },
  { names: ["armut"], unit: "adet", calories: 100, protein: 0.6, carbs: 27, fat: 0.2, gramsPerUnit: 180 },
  { names: ["portakal"], unit: "adet", calories: 62, protein: 1.2, carbs: 15, fat: 0.2, gramsPerUnit: 130 },
  { names: ["mandalina"], unit: "adet", calories: 47, protein: 0.7, carbs: 12, fat: 0.3, gramsPerUnit: 90 },
  { names: ["çilek"], unit: "gram", calories: 0.32, protein: 0.007, carbs: 0.077, fat: 0.003 },
  { names: ["üzüm"], unit: "gram", calories: 0.69, protein: 0.007, carbs: 0.18, fat: 0.002 },
  { names: ["karpuz"], unit: "gram", calories: 0.3, protein: 0.006, carbs: 0.076, fat: 0.002 },
  { names: ["kavun"], unit: "gram", calories: 0.34, protein: 0.008, carbs: 0.08, fat: 0.002 },
  { names: ["kivi"], unit: "adet", calories: 42, protein: 0.8, carbs: 10, fat: 0.4, gramsPerUnit: 75 },
  { names: ["şeftali"], unit: "adet", calories: 59, protein: 1.4, carbs: 14, fat: 0.4, gramsPerUnit: 150 },
  { names: ["avokado"], unit: "adet", calories: 240, protein: 3, carbs: 13, fat: 22, gramsPerUnit: 150 },

  // KURUYEMİŞLER
  { names: ["ceviz"], unit: "adet", calories: 26, protein: 0.6, carbs: 0.5, fat: 2.6, gramsPerUnit: 4 },
  { names: ["badem"], unit: "adet", calories: 7, protein: 0.25, carbs: 0.25, fat: 0.6, gramsPerUnit: 1.2 },
  { names: ["fındık"], unit: "adet", calories: 9, protein: 0.2, carbs: 0.2, fat: 0.9, gramsPerUnit: 1.3 },
  { names: ["antep fıstığı", "Antep fıstığı"], unit: "adet", calories: 4, protein: 0.15, carbs: 0.2, fat: 0.3, gramsPerUnit: 0.7 },
  { names: ["kaju"], unit: "adet", calories: 9, protein: 0.3, carbs: 0.5, fat: 0.7, gramsPerUnit: 1.5 },
  { names: ["ay çekirdeği"], unit: "gram", calories: 5.84, protein: 0.21, carbs: 0.2, fat: 0.51 },
  { names: ["kabak çekirdeği"], unit: "gram", calories: 5.59, protein: 0.3, carbs: 0.11, fat: 0.49 },

  // ATIŞTIRMALIKLAR VE TATLILAR
  { names: ["bitter çikolata", "bitter cikolata"], unit: "gram", calories: 6, protein: 0.08, carbs: 0.46, fat: 0.43 },
  { names: ["sütlü çikolata", "sutlu cikolata"], unit: "gram", calories: 5.35, protein: 0.075, carbs: 0.59, fat: 0.3 },
  { names: ["beyaz çikolata"], unit: "gram", calories: 5.4, protein: 0.06, carbs: 0.59, fat: 0.32 },
  { names: ["çikolata", "cikolata"], unit: "gram", calories: 5.35, protein: 0.075, carbs: 0.59, fat: 0.3 },
  { names: ["gofret"], unit: "adet", calories: 180, protein: 2, carbs: 22, fat: 9, gramsPerUnit: 35 },
  { names: ["bisküvi", "biskuvi"], unit: "adet", calories: 35, protein: 0.5, carbs: 5, fat: 1.5, gramsPerUnit: 8 },
  { names: ["kek"], unit: "dilim", calories: 250, protein: 4, carbs: 35, fat: 11, gramsPerUnit: 80 },
  { names: ["cips"], unit: "gram", calories: 5.3, protein: 0.06, carbs: 0.53, fat: 0.34 },
  { names: ["dondurma"], unit: "top", calories: 135, protein: 2.5, carbs: 17, fat: 7, gramsPerUnit: 70 },
  { names: ["baklava"], unit: "dilim", calories: 170, protein: 3, carbs: 22, fat: 8, gramsPerUnit: 40 },
  { names: ["sütlaç", "sutlac"], unit: "kase", calories: 220, protein: 6, carbs: 38, fat: 5, gramsPerUnit: 200 },
  { names: ["puding"], unit: "kase", calories: 180, protein: 5, carbs: 30, fat: 4, gramsPerUnit: 200 },
  { names: ["cheesecake"], unit: "dilim", calories: 350, protein: 6, carbs: 32, fat: 22, gramsPerUnit: 120 },
  { names: ["waffle"], unit: "porsiyon", calories: 450, protein: 8, carbs: 60, fat: 20, gramsPerUnit: 250 },

  // TÜRK YEMEKLERİ VE HAZIR YİYECEKLER
  { names: ["mercimek çorbası", "mercimek corbasi"], unit: "kase", calories: 150, protein: 7, carbs: 20, fat: 5, gramsPerUnit: 250 },
  { names: ["ezogelin çorbası", "ezogelin corbasi"], unit: "kase", calories: 160, protein: 6, carbs: 24, fat: 4, gramsPerUnit: 250 },
  { names: ["tavuk çorbası"], unit: "kase", calories: 140, protein: 12, carbs: 12, fat: 5, gramsPerUnit: 250 },
  { names: ["domates çorbası"], unit: "kase", calories: 120, protein: 3, carbs: 17, fat: 5, gramsPerUnit: 250 },
  { names: ["mantı", "manti"], unit: "porsiyon", calories: 400, protein: 16, carbs: 50, fat: 15, gramsPerUnit: 250 },
  { names: ["lahmacun"], unit: "adet", calories: 250, protein: 10, carbs: 30, fat: 10, gramsPerUnit: 120 },
  { names: ["pide"], unit: "porsiyon", calories: 400, protein: 15, carbs: 45, fat: 17, gramsPerUnit: 200 },
  { names: ["pizza"], unit: "dilim", calories: 285, protein: 12, carbs: 36, fat: 10, gramsPerUnit: 120 },
  { names: ["cheeseburger"], unit: "adet", calories: 550, protein: 28, carbs: 40, fat: 30, gramsPerUnit: 220 },
  { names: ["hamburger"], unit: "adet", calories: 500, protein: 25, carbs: 40, fat: 25, gramsPerUnit: 200 },
  { names: ["tavuk döner", "tavuk doner"], unit: "porsiyon", calories: 500, protein: 35, carbs: 45, fat: 18, gramsPerUnit: 200 },
  { names: ["döner", "doner"], unit: "porsiyon", calories: 600, protein: 35, carbs: 50, fat: 25, gramsPerUnit: 200 },
  { names: ["iskender kebap"], unit: "porsiyon", calories: 750, protein: 35, carbs: 55, fat: 40, gramsPerUnit: 350 },
  { names: ["iskender"], unit: "porsiyon", calories: 750, protein: 35, carbs: 55, fat: 40, gramsPerUnit: 350 },
  { names: ["karnıyarık", "karniyarik"], unit: "adet", calories: 250, protein: 12, carbs: 18, fat: 15, gramsPerUnit: 200 },
  { names: ["imam bayıldı", "imam bayildi"], unit: "adet", calories: 180, protein: 3, carbs: 15, fat: 12, gramsPerUnit: 180 },
  { names: ["menemen"], unit: "porsiyon", calories: 220, protein: 12, carbs: 10, fat: 15, gramsPerUnit: 200 },
  { names: ["kuru fasulye pilav"], unit: "porsiyon", calories: 550, protein: 20, carbs: 75, fat: 18, gramsPerUnit: 400 },
  { names: ["ızgara tavuk", "izgara tavuk"], unit: "porsiyon", calories: 280, protein: 40, carbs: 0, fat: 12, gramsPerUnit: 180 },
  { names: ["patates kızartması", "patates kizartmasi"], unit: "porsiyon", calories: 365, protein: 4, carbs: 48, fat: 17, gramsPerUnit: 150 },
  { names: ["tost"], unit: "adet", calories: 300, protein: 12, carbs: 32, fat: 14, gramsPerUnit: 150 },
  { names: ["omlet"], unit: "porsiyon", calories: 220, protein: 14, carbs: 2, fat: 17, gramsPerUnit: 150 },

  // EK TÜRK YEMEKLERİ VE EV YEMEKLERİ
  { names: ["etli nohut"], unit: "porsiyon", calories: 380, protein: 23, carbs: 42, fat: 13, gramsPerUnit: 250 },
  { names: ["etli kuru fasulye"], unit: "porsiyon", calories: 390, protein: 25, carbs: 38, fat: 14, gramsPerUnit: 250 },
  { names: ["taze fasulye"], unit: "porsiyon", calories: 180, protein: 5, carbs: 20, fat: 9, gramsPerUnit: 250 },
  { names: ["bezelye yemeği"], unit: "porsiyon", calories: 220, protein: 9, carbs: 30, fat: 8, gramsPerUnit: 250 },
  { names: ["ıspanak yemeği"], unit: "porsiyon", calories: 190, protein: 7, carbs: 15, fat: 11, gramsPerUnit: 250 },
  { names: ["pırasa yemeği"], unit: "porsiyon", calories: 170, protein: 4, carbs: 20, fat: 8, gramsPerUnit: 250 },
  { names: ["kabak yemeği"], unit: "porsiyon", calories: 160, protein: 4, carbs: 15, fat: 9, gramsPerUnit: 250 },
  { names: ["bamya yemeği"], unit: "porsiyon", calories: 150, protein: 5, carbs: 17, fat: 7, gramsPerUnit: 250 },
  { names: ["türlü yemeği", "türlü"], unit: "porsiyon", calories: 210, protein: 6, carbs: 24, fat: 10, gramsPerUnit: 250 },
  { names: ["zeytinyağlı yaprak sarma", "yaprak sarma"], unit: "adet", calories: 35, protein: 0.8, carbs: 5, fat: 1.3, gramsPerUnit: 25 },
  { names: ["lahana sarması"], unit: "adet", calories: 45, protein: 2, carbs: 5, fat: 2, gramsPerUnit: 35 },
  { names: ["etli yaprak sarma"], unit: "adet", calories: 45, protein: 2, carbs: 5, fat: 2, gramsPerUnit: 30 },
  { names: ["biber dolması"], unit: "adet", calories: 180, protein: 5, carbs: 22, fat: 8, gramsPerUnit: 180 },
  { names: ["kabak dolması"], unit: "adet", calories: 150, protein: 6, carbs: 15, fat: 7, gramsPerUnit: 180 },
  { names: ["etli patates yemeği"], unit: "porsiyon", calories: 300, protein: 18, carbs: 28, fat: 12, gramsPerUnit: 250 },
  { names: ["tas kebabı"], unit: "porsiyon", calories: 350, protein: 28, carbs: 20, fat: 17, gramsPerUnit: 250 },
  { names: ["orman kebabı"], unit: "porsiyon", calories: 330, protein: 24, carbs: 25, fat: 14, gramsPerUnit: 250 },
  { names: ["çoban kavurma"], unit: "porsiyon", calories: 380, protein: 32, carbs: 8, fat: 24, gramsPerUnit: 200 },
  { names: ["et sote"], unit: "porsiyon", calories: 350, protein: 30, carbs: 10, fat: 20, gramsPerUnit: 200 },
  { names: ["tavuk sote"], unit: "porsiyon", calories: 290, protein: 32, carbs: 12, fat: 12, gramsPerUnit: 250 },
  { names: ["tavuk şiş"], unit: "porsiyon", calories: 280, protein: 38, carbs: 3, fat: 12, gramsPerUnit: 180 },
  { names: ["adana kebap"], unit: "porsiyon", calories: 450, protein: 30, carbs: 5, fat: 34, gramsPerUnit: 200 },
  { names: ["urfa kebap"], unit: "porsiyon", calories: 420, protein: 30, carbs: 5, fat: 30, gramsPerUnit: 200 },
  { names: ["çiğ köfte", "cig kofte"], unit: "adet", calories: 45, protein: 1.5, carbs: 7, fat: 1.2, gramsPerUnit: 25 },
  { names: ["içli köfte", "icli kofte"], unit: "adet", calories: 180, protein: 7, carbs: 20, fat: 8, gramsPerUnit: 100 },
  { names: ["mercimek köftesi"], unit: "adet", calories: 55, protein: 2, carbs: 9, fat: 1.5, gramsPerUnit: 30 },
  { names: ["kısır"], unit: "porsiyon", calories: 250, protein: 6, carbs: 38, fat: 8, gramsPerUnit: 200 },
  { names: ["hünkar beğendi"], unit: "porsiyon", calories: 480, protein: 30, carbs: 25, fat: 27, gramsPerUnit: 300 },
  { names: ["mantarlı tavuk"], unit: "porsiyon", calories: 320, protein: 32, carbs: 8, fat: 17, gramsPerUnit: 250 },
  { names: ["etli pide"], unit: "adet", calories: 650, protein: 28, carbs: 65, fat: 29, gramsPerUnit: 250 },
  { names: ["kaşarlı pide"], unit: "adet", calories: 700, protein: 25, carbs: 75, fat: 32, gramsPerUnit: 250 },
  { names: ["kuşbaşılı pide"], unit: "adet", calories: 680, protein: 30, carbs: 70, fat: 30, gramsPerUnit: 250 },
  { names: ["su böreği"], unit: "dilim", calories: 300, protein: 9, carbs: 30, fat: 16, gramsPerUnit: 120 },
  { names: ["sigara böreği"], unit: "adet", calories: 90, protein: 3, carbs: 9, fat: 5, gramsPerUnit: 30 },
  { names: ["kol böreği"], unit: "dilim", calories: 320, protein: 8, carbs: 35, fat: 17, gramsPerUnit: 120 },
  { names: ["gözleme"], unit: "adet", calories: 350, protein: 10, carbs: 42, fat: 15, gramsPerUnit: 200 },
  { names: ["patatesli gözleme"], unit: "adet", calories: 380, protein: 8, carbs: 55, fat: 14, gramsPerUnit: 220 },
  { names: ["peynirli gözleme"], unit: "adet", calories: 360, protein: 13, carbs: 40, fat: 15, gramsPerUnit: 200 },
  { names: ["pankek"], unit: "adet", calories: 90, protein: 3, carbs: 12, fat: 3, gramsPerUnit: 40 },
  { names: ["krep"], unit: "adet", calories: 120, protein: 4, carbs: 15, fat: 5, gramsPerUnit: 60 },
  { names: ["profiterol"], unit: "porsiyon", calories: 350, protein: 7, carbs: 40, fat: 18, gramsPerUnit: 180 },
  { names: ["kazandibi"], unit: "porsiyon", calories: 250, protein: 6, carbs: 42, fat: 7, gramsPerUnit: 180 },
  { names: ["tavuk göğsü tatlısı"], unit: "porsiyon", calories: 230, protein: 7, carbs: 38, fat: 6, gramsPerUnit: 180 },
  { names: ["revani"], unit: "dilim", calories: 280, protein: 5, carbs: 45, fat: 9, gramsPerUnit: 100 },
  { names: ["şekerpare"], unit: "adet", calories: 140, protein: 2, carbs: 22, fat: 5, gramsPerUnit: 50 },
  { names: ["lokma"], unit: "adet", calories: 55, protein: 1, carbs: 8, fat: 2, gramsPerUnit: 20 },
  { names: ["künefe"], unit: "porsiyon", calories: 480, protein: 12, carbs: 55, fat: 24, gramsPerUnit: 200 },
  { names: ["kadayıf"], unit: "dilim", calories: 300, protein: 5, carbs: 42, fat: 13, gramsPerUnit: 120 },
  { names: ["sütlü tatlı"], unit: "porsiyon", calories: 200, protein: 6, carbs: 32, fat: 5, gramsPerUnit: 180 },
  { names: ["magnolia"], unit: "kase", calories: 320, protein: 6, carbs: 40, fat: 15, gramsPerUnit: 200 },
  { names: ["brownie"], unit: "dilim", calories: 320, protein: 5, carbs: 42, fat: 16, gramsPerUnit: 90 },
  { names: ["donut"], unit: "adet", calories: 280, protein: 4, carbs: 35, fat: 14, gramsPerUnit: 80 },
  { names: ["wafer"], unit: "adet", calories: 180, protein: 2, carbs: 22, fat: 9, gramsPerUnit: 35 },
  { names: ["mısır gevreği"], unit: "gram", calories: 3.57, protein: 0.08, carbs: 0.84, fat: 0.03 },
  { names: ["granola"], unit: "gram", calories: 4.7, protein: 0.1, carbs: 0.64, fat: 0.2 },
  { names: ["protein bar"], unit: "adet", calories: 200, protein: 20, carbs: 20, fat: 7, gramsPerUnit: 60 },
  { names: ["patlamış mısır"], unit: "kase", calories: 90, protein: 3, carbs: 18, fat: 1, gramsPerUnit: 25 },
  { names: ["pirinç lapası"], unit: "kase", calories: 180, protein: 4, carbs: 38, fat: 2, gramsPerUnit: 200 },
  { names: ["patates püresi"], unit: "porsiyon", calories: 210, protein: 4, carbs: 32, fat: 8, gramsPerUnit: 200 },
  { names: ["yoğurtlu makarna"], unit: "porsiyon", calories: 380, protein: 13, carbs: 55, fat: 12, gramsPerUnit: 250 },
  { names: ["erişte"], unit: "porsiyon", calories: 320, protein: 10, carbs: 55, fat: 6, gramsPerUnit: 200 },
  { names: ["şehriye pilavı"], unit: "porsiyon", calories: 290, protein: 6, carbs: 48, fat: 9, gramsPerUnit: 200 },
  { names: ["karnabahar"], unit: "gram", calories: 0.25, protein: 0.019, carbs: 0.05, fat: 0.003 },
  { names: ["brüksel lahanası"], unit: "gram", calories: 0.43, protein: 0.03, carbs: 0.09, fat: 0.003 },
  { names: ["taze bezelye"], unit: "gram", calories: 0.81, protein: 0.054, carbs: 0.14, fat: 0.004 },
  { names: ["kuşkonmaz"], unit: "gram", calories: 0.2, protein: 0.022, carbs: 0.039, fat: 0.001 },

  // YAĞLAR VE SOSLAR
  { names: ["zeytinyağı", "zeytinyagi"], unit: "yemek kaşığı", calories: 119, protein: 0, carbs: 0, fat: 13.5 },
  { names: ["mayonez"], unit: "yemek kaşığı", calories: 94, protein: 0.1, carbs: 0.1, fat: 10 },
  { names: ["ketçap", "ketcap"], unit: "yemek kaşığı", calories: 20, protein: 0.2, carbs: 5, fat: 0 },
  { names: ["salça", "salca"], unit: "yemek kaşığı", calories: 25, protein: 1.2, carbs: 5, fat: 0.2 },

  // İÇECEKLER
  { names: ["portakal suyu"], unit: "ml", calories: 0.45, protein: 0.007, carbs: 0.1, fat: 0.002 },
  { names: ["elma suyu"], unit: "ml", calories: 0.46, protein: 0.001, carbs: 0.11, fat: 0.001 },
  { names: ["kola", "gazlı içecek"], unit: "ml", calories: 0.42, protein: 0, carbs: 0.106, fat: 0 },
  { names: ["limonata"], unit: "ml", calories: 0.4, protein: 0, carbs: 0.1, fat: 0 },
  { names: ["kahve"], unit: "fincan", calories: 5, protein: 0.3, carbs: 0, fat: 0 },
  { names: ["şekerli kahve"], unit: "fincan", calories: 35, protein: 0.3, carbs: 8, fat: 0 },
  { names: ["şekersiz çay", "çay"], unit: "bardak", calories: 1, protein: 0, carbs: 0.2, fat: 0 },
  { names: ["şekerli çay"], unit: "bardak", calories: 20, protein: 0, carbs: 5, fat: 0 },

  // EK BESİNLER
  { names: ["hellim peyniri"], unit: "gram", calories: 3.2, protein: 0.22, carbs: 0.02, fat: 0.25 },
  { names: ["mozzarella"], unit: "gram", calories: 2.8, protein: 0.22, carbs: 0.02, fat: 0.2 },
  { names: ["hindi füme"], unit: "gram", calories: 1.1, protein: 0.2, carbs: 0.02, fat: 0.02 },
  { names: ["salam"], unit: "gram", calories: 3.2, protein: 0.13, carbs: 0.02, fat: 0.28 },
  { names: ["jambon"], unit: "gram", calories: 1.2, protein: 0.2, carbs: 0.02, fat: 0.04 },

  { names: ["ızgara köfte"], unit: "porsiyon", calories: 320, protein: 28, carbs: 8, fat: 20, gramsPerUnit: 180 },
  { names: ["etli makarna"], unit: "porsiyon", calories: 450, protein: 22, carbs: 55, fat: 15, gramsPerUnit: 250 },
  { names: ["tavuklu makarna"], unit: "porsiyon", calories: 430, protein: 32, carbs: 50, fat: 10, gramsPerUnit: 250 },
  { names: ["kıymalı makarna"], unit: "porsiyon", calories: 470, protein: 23, carbs: 52, fat: 18, gramsPerUnit: 250 },
  { names: ["tavuklu salata"], unit: "porsiyon", calories: 280, protein: 30, carbs: 15, fat: 10, gramsPerUnit: 250 },
  { names: ["ton balıklı salata"], unit: "porsiyon", calories: 300, protein: 28, carbs: 12, fat: 15, gramsPerUnit: 250 },
  { names: ["sezar salata"], unit: "porsiyon", calories: 380, protein: 25, carbs: 20, fat: 22, gramsPerUnit: 250 },
  { names: ["çoban salata"], unit: "porsiyon", calories: 100, protein: 3, carbs: 12, fat: 5, gramsPerUnit: 200 },
  { names: ["mevsim salata"], unit: "porsiyon", calories: 90, protein: 3, carbs: 12, fat: 4, gramsPerUnit: 200 },

  { names: ["yayla çorbası", "yayla corbasi"], unit: "kase", calories: 150, protein: 6, carbs: 20, fat: 5, gramsPerUnit: 250 },
  { names: ["tarhana çorbası", "tarhana corbasi"], unit: "kase", calories: 140, protein: 5, carbs: 22, fat: 4, gramsPerUnit: 250 },
  { names: ["işkembe çorbası", "iskembe corbasi"], unit: "kase", calories: 180, protein: 15, carbs: 8, fat: 9, gramsPerUnit: 250 },
  { names: ["paça çorbası", "paca corbasi"], unit: "kase", calories: 220, protein: 18, carbs: 5, fat: 14, gramsPerUnit: 250 },

  { names: ["patates salatası", "patates salatasi"], unit: "porsiyon", calories: 220, protein: 4, carbs: 32, fat: 9, gramsPerUnit: 200 },
  { names: ["kumpir"], unit: "adet", calories: 550, protein: 12, carbs: 75, fat: 22, gramsPerUnit: 350 },
  { names: ["çılbır", "cilbir"], unit: "porsiyon", calories: 240, protein: 14, carbs: 8, fat: 16, gramsPerUnit: 200 },
  { names: ["balık ekmek", "balik ekmek"], unit: "adet", calories: 450, protein: 28, carbs: 48, fat: 16, gramsPerUnit: 250 },
  { names: ["tavuk burger"], unit: "adet", calories: 480, protein: 25, carbs: 45, fat: 22, gramsPerUnit: 200 },
  { names: ["sucuklu yumurta"], unit: "porsiyon", calories: 330, protein: 19, carbs: 2, fat: 27, gramsPerUnit: 180 },
  { names: ["su"], unit: "ml", calories: 0, protein: 0, carbs: 0, fat: 0 },
];

const normalize = (value: string) =>
  value
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .replace(/ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/\s+/g, " ")
    .trim();

const defaultGrams: Record<string, number> = {
  porsiyon: 250,
  adet: 60,
  dilim: 30,
  kase: 250,
  top: 60,
  "yemek kasigi": 15,
  "tatli kasigi": 5,
  fincan: 100,
  bardak: 200,
  "su bardagi": 200,
  "cay bardagi": 100,
};

const defaultMl: Record<string, number> = {
  bardak: 200,
  "su bardagi": 200,
  "cay bardagi": 100,
  fincan: 100,
};

const numberWords: Record<string, number> = {
  bir: 1,
  iki: 2,
  uc: 3,
  dort: 4,
  bes: 5,
  alti: 6,
  yedi: 7,
  sekiz: 8,
  dokuz: 9,
  on: 10,
  yarim: 0.5,
  ceyrek: 0.25,
};

const unitPattern =
  "yemek kasigi|tatli kasigi|su bardagi|cay bardagi|kilogram|porsiyon|dilim|adet|gram|litre|bardak|fincan|kase|top|kg|gr|ml|lt|g|l|tane";

const numberPattern =
  "\\d+(?:[.,]\\d+)?|bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz|on|yarim|ceyrek";

function normalizeUnit(unit: string): string {
  const normalized = normalize(unit);

  const aliases: Record<string, string> = {
    tane: "adet",
    gr: "gram",
    g: "gram",
    kilogram: "kg",
    litre: "lt",
    l: "lt",
  };

  return aliases[normalized] ?? normalized;
}

function parseAmount(value: string): number {
  return numberWords[value] ?? Number(value.replace(",", "."));
}

type ParsedEntry = {
  foodName: string;
  amount: number;
  unit: string;
};

function parseQuantity(text: string): ParsedEntry {
  const normalizedText = normalize(text);

  const prefixRegex = new RegExp(
    `^(${numberPattern})(?:\\s*(${unitPattern}))?\\s+(.+)$`
  );

  const prefixMatch = normalizedText.match(prefixRegex);

  if (prefixMatch) {
    return {
      amount: parseAmount(prefixMatch[1]),
      unit: normalizeUnit(prefixMatch[2] ?? ""),
      foodName: prefixMatch[3].trim(),
    };
  }

  const suffixRegex = new RegExp(
    `^(.+?)\\s+(${numberPattern})(?:\\s*(${unitPattern}))?$`
  );

  const suffixMatch = normalizedText.match(suffixRegex);

  if (suffixMatch) {
    return {
      foodName: suffixMatch[1].trim(),
      amount: parseAmount(suffixMatch[2]),
      unit: normalizeUnit(suffixMatch[3] ?? ""),
    };
  }

  return {
    foodName: normalizedText,
    amount: 1,
    unit: "",
  };
}

function getFoodWeight(food: Food): number {
  const unit = normalize(food.unit);

  return food.gramsPerUnit ?? defaultGrams[unit] ?? 100;
}

function normalizeFood(food: Food): NormalizedFood {
  const unit = normalize(food.unit);
  const isVolume = unit === "ml";
  const basis = isVolume ? "ml" : "gram";

  // Gram/ml birimindeki besinlerin değerleri 1 gram veya 1 ml içindir.
  // Adet, porsiyon, dilim, kaşık gibi birimlerde ise değerler
  // bir tam birim içindir. Bu nedenle önce 100 gram/ml değerine çevrilir.
  const amountPerUnit = isVolume
    ? food.mlPerUnit ?? 1
    : unit === "gram"
      ? 1
      : getFoodWeight(food);

  const multiplier = 100 / amountPerUnit;

  return {
    food,
    basis,
    caloriesPer100: food.calories * multiplier,
    proteinPer100: food.protein * multiplier,
    carbsPer100: food.carbs * multiplier,
    fatPer100: food.fat * multiplier,
  };
}

const foodLookup = new Map<string, NormalizedFood>();

for (const food of foods) {
  const normalizedFood = normalizeFood(food);

  for (const name of food.names) {
    foodLookup.set(normalize(name), normalizedFood);
  }
}

function cleanFoodName(entry: string): string {
  return parseQuantity(entry).foodName
    .replace(/^[,.\s]+|[,.\s]+$/g, "")
    .trim();
}

function splitEntries(description: string): string[] {
  return description
    .split(/,|\n|\s+ve\s+/i)
    .map((item) => item.trim())
    .filter(Boolean);
}

function findFood(entry: string): NormalizedFood | undefined {
  return foodLookup.get(cleanFoodName(entry));
}

function convertToBaseAmount(
  food: NormalizedFood,
  amount: number,
  inputUnit: string
): number | null {
  if (!Number.isFinite(amount) || amount <= 0) {
    return null;
  }

  const unit = normalizeUnit(inputUnit);
  const foodUnit = normalize(food.food.unit);

  if (food.basis === "ml") {
    if (unit === "ml") return amount;
    if (unit === "lt") return amount * 1000;

    if (unit === "gram" || unit === "kg") {
      return null;
    }

    if (
      unit === "bardak" ||
      unit === "su bardagi" ||
      unit === "cay bardagi" ||
      unit === "fincan"
    ) {
      const volume =
        food.food.mlPerUnit ?? defaultMl[unit];

      return volume ? amount * volume : null;
    }

    if (!unit) {
      return amount * (
        food.food.mlPerUnit ??
        defaultMl[foodUnit] ??
        100
      );
    }

    return null;
  }

  if (unit === "kg") return amount * 1000;
  if (unit === "gram") return amount;

  if (unit === "ml" || unit === "lt") {
    return null;
  }

  if (!unit) {
    if (foodUnit === "gram") {
      return amount * 100;
    }

    return amount * getFoodWeight(food.food);
  }

  if (unit === foodUnit) {
    return amount * getFoodWeight(food.food);
  }

  const inputWeight = defaultGrams[unit];

  if (inputWeight) {
    return amount * inputWeight;
  }

  return null;
}

type CalculatedEntry = {
  food: NormalizedFood;
  nutrition: Nutrition;
};

function calculateEntry(entry: string): CalculatedEntry | null {
  const parsed = parseQuantity(entry);
  const food = findFood(entry);

  if (!food) return null;

  const baseAmount = convertToBaseAmount(
    food,
    parsed.amount,
    parsed.unit
  );

  if (baseAmount === null) return null;

  const multiplier = baseAmount / 100;

  return {
    food,
    nutrition: {
      calories: food.caloriesPer100 * multiplier,
      protein: food.proteinPer100 * multiplier,
      carbs: food.carbsPer100 * multiplier,
      fat: food.fatPer100 * multiplier,
    },
  };
}

function roundNutrition(nutrition: Nutrition): Nutrition {
  return {
    calories: Math.round(nutrition.calories),
    protein: Math.round(nutrition.protein * 10) / 10,
    carbs: Math.round(nutrition.carbs * 10) / 10,
    fat: Math.round(nutrition.fat * 10) / 10,
  };
}

export function estimateNutrition(description: string): Nutrition {
  const total: Nutrition = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  };

  if (!description.trim()) return total;

  for (const entry of splitEntries(description)) {
    const result = calculateEntry(entry);

    if (!result) continue;

    total.calories += result.nutrition.calories;
    total.protein += result.nutrition.protein;
    total.carbs += result.nutrition.carbs;
    total.fat += result.nutrition.fat;
  }

  return roundNutrition(total);
}

export type NutritionItemBreakdown = {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export function analyzeNutritionItems(
  description: string
): NutritionItemBreakdown[] {
  if (!description.trim()) return [];

  return splitEntries(description).flatMap((entry) => {
    const result = calculateEntry(entry);

    if (!result) return [];

    const nutrition = roundNutrition(result.nutrition);

    return [
      {
        name: result.food.food.names[0],
        calories: nutrition.calories,
        protein: nutrition.protein,
        carbs: nutrition.carbs,
        fat: nutrition.fat,
      },
    ];
  });
}

export function findUnknownFoods(description: string): string[] {
  if (!description.trim()) return [];

  return splitEntries(description).filter(
    (entry) => calculateEntry(entry) === null
  );
}
