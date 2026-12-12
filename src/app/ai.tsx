
import { analyzeNutritionItems } from "@/lib/nutrition";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const STORAGE_KEY = "@beslenmem_meals_v1";
const PROFILE_KEY = "@beslenmem_profile_v1";
const WEIGHT_KEY = "@beslenmem_weight_records_v1";
const GOAL_KEY = "@beslenmem_weight_goal_v1";

const COLORS = {
  background: "#F4F3EA",
  green: "#294C3A",
  sage: "#729477",
  white: "#FFFFFF",
  muted: "#899184",
  text: "#26352B",
  beige: "#E8DDC8",
  border: "#E9E6DB",
};

type Nutrition = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

type Meal = {
  id: string;
  mealType: string;
  description: string;
  createdAt: string;
  nutrition?: Nutrition;
};

type WeightRecord = {
  id: string;
  weight: number;
  date: string;
  createdAt: string;
};

const DEFAULT_TARGETS: Nutrition = {
  calories: 2000,
  protein: 100,
  carbs: 250,
  fat: 67,
};

const questions = [
  {
    id: "recent",
    title: "Son zamanlarda neler yedim?",
    description: "Son öğün kayıtlarını görüntüle",
    icon: "◷",
  },
  {
    id: "frequent",
    title: "En çok hangi yiyecekleri tüketiyorum?",
    description: "En sık tükettiğin yiyecekleri keşfet",
    icon: "◉",
  },
  {
    id: "calories",
    title: "En çok kaloriyi hangi yiyeceklerden alıyorum?",
    description: "Kalori kaynaklarını incele",
    icon: "•",
  },
  {
    id: "routine",
    title: "Beslenme düzenim nasıl?",
    description: "Genel beslenme kayıtlarını değerlendir",
    icon: "▤",
  },
  {
    id: "weekly",
    title: "Son bir haftada beslenmem nasıl değişti?",
    description: "Geçmiş haftayla karşılaştır",
    icon: "?",
  },
  {
    id: "macros",
    title: "Günlük protein, karbonhidrat ve yağ miktarım ne kadar?",
    description: "Makro besin değerlerini incele",
    icon: "◈",
  },
  {
    id: "today",
    title: "Bugün ne kadar kalori aldım?",
    description: "Bugünün kalori toplamını görüntüle",
    icon: "◎",
  },
  {
    id: "mealRoutine",
    title: "Öğün düzenim nasıl?",
    description: "Öğün sıklığını ve dağılımını incele",
    icon: "-",
  },
  {
    id: "personal",
    title: "Kişisel Beslenme Önerilerim",
    description: "Hedeflerini ve beslenme alışkanlıklarını değerlendir",
    icon: "✦",
  },
];

function formatNumber(value: number) {
  return Number(value || 0).toLocaleString("tr-TR", {
    maximumFractionDigits: 1,
  });
}

function getMealLabel(mealType: string) {
  const labels: Record<string, string> = {
    Kahvaltı: "Kahvaltı",
    "Öğle yemeği": "Öğle yemeği",
    "Akşam yemeği": "Akşam yemeği",
    Atıştırmalıklar: "Atıştırmalık",
    breakfast: "Kahvaltı",
    lunch: "Öğle yemeği",
    dinner: "Akşam yemeği",
    snack: "Atıştırmalık",
  };

  return labels[mealType] || mealType || "Diğer";
}

function formatDate(date: Date) {
  return date.toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
  });
}

function getStartOfDay(date: Date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

function getMealDate(meal: Meal) {
  return new Date(meal.createdAt);
}

function getRecentMeals(meals: Meal[]) {
  return [...meals]
    .filter((meal) => !Number.isNaN(getMealDate(meal).getTime()))
    .sort(
      (a, b) =>
        getMealDate(b).getTime() - getMealDate(a).getTime()
    );
}

function getFoodStatistics(meals: Meal[]) {
  const statistics = new Map<
    string,
    { count: number; calories: number }
  >();

  meals.forEach((meal) => {
    const items = analyzeNutritionItems(meal.description);

    items.forEach((item) => {
      const key = item.name.toLocaleLowerCase("tr-TR");

      const existing = statistics.get(key) || {
        count: 0,
        calories: 0,
      };

      existing.count += 1;
      existing.calories += item.calories;

      statistics.set(key, existing);
    });
  });

  return Array.from(statistics.entries()).map(([name, values]) => ({
    name,
    ...values,
  }));
}

function generateRecentAnswer(meals: Meal[]) {
  const sortedMeals = getRecentMeals(meals);

  if (sortedMeals.length === 0) {
    return "Henüz kayıtlı bir öğünün bulunmuyor. Önce birkaç öğün kaydetmelisin.";
  }

  const recent = sortedMeals.slice(0, 10);

  const lines = recent.map((meal) => {
    return `• ${formatDate(getMealDate(meal))} — ${getMealLabel(
      meal.mealType
    )}\n${meal.description}\n${formatNumber(
      meal.nutrition?.calories || 0
    )} kcal`;
  });

  return `Son ${recent.length} öğün kaydını inceledim:\n\n${lines.join(
    "\n\n"
  )}\n\nBu liste uygulamaya kaydettiğin öğünlerden oluşturulmuştur.`;
}

function generateFrequentAnswer(meals: Meal[]) {
  if (meals.length === 0) {
    return "Henüz kayıtlı öğünün bulunmuyor. Yiyecek tüketim sıklığını değerlendirmek için önce öğün eklemelisin.";
  }

  const foods = getFoodStatistics(meals)
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  if (foods.length === 0) {
    return "Kayıtlarında analiz edebileceğim tanınmış bir yiyecek bulunamadı.";
  }

  const lines = foods.map(
    (food, index) =>
      `${index + 1}. ${food.name} — ${food.count} tüketim kaydı`
  );

  return `Kayıtlarına göre en sık tükettiğin yiyecekler:\n\n${lines.join(
    "\n"
  )}\n\nSıralama, öğün açıklamalarında tespit edilen yiyecek kayıtlarının sayısına göre hazırlanmıştır.`;
}

function generateCaloriesAnswer(meals: Meal[]) {
  if (meals.length === 0) {
    return "Henüz kayıtlı öğünün bulunmuyor. Kalori kaynaklarını değerlendirmek için önce öğün eklemelisin.";
  }

  const foods = getFoodStatistics(meals)
    .sort((a, b) => b.calories - a.calories)
    .slice(0, 10);

  if (foods.length === 0) {
    return "Kalori katkısını hesaplamak için yeterli tanınmış yiyecek kaydı bulunmuyor.";
  }

  const lines = foods.map(
    (food, index) =>
      `${index + 1}. ${food.name} — yaklaşık ${formatNumber(
        food.calories
      )} kcal`
  );

  const totalCalories = foods.reduce(
    (sum, food) => sum + food.calories,
    0
  );

  return `Kayıtlarındaki en yüksek kalori katkısına sahip yiyecekler:\n\n${lines.join(
    "\n"
  )}\n\nİlk ${foods.length} yiyeceğin toplam tahmini katkısı: ${formatNumber(
    totalCalories
  )} kcal.\n\nDeğerler kayıtlı porsiyonlara ve uygulamanın besin veri tabanına dayanır.`;
}

function generateRoutineAnswer(meals: Meal[]) {
  const sortedMeals = getRecentMeals(meals);

  if (sortedMeals.length === 0) {
    return "Beslenme düzenini değerlendirmek için henüz yeterli öğün kaydın bulunmuyor.";
  }

  const mealCounts = new Map<string, number>();
  const mealCalories = new Map<string, number>();

  sortedMeals.forEach((meal) => {
    const label = getMealLabel(meal.mealType);

    mealCounts.set(label, (mealCounts.get(label) || 0) + 1);

    mealCalories.set(
      label,
      (mealCalories.get(label) || 0) +
        (Number(meal.nutrition?.calories) || 0)
    );
  });

  const totalCalories = sortedMeals.reduce(
    (sum, meal) =>
      sum + (Number(meal.nutrition?.calories) || 0),
    0
  );

  const lines = Array.from(mealCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(
      ([label, count]) =>
        `• ${label}: ${count} kayıt, yaklaşık ${formatNumber(
          mealCalories.get(label) || 0
        )} kcal`
    );

  return `Beslenme kayıtlarının genel görünümü:\n\nToplam öğün kaydı: ${
    sortedMeals.length
  }\nToplam tahmini kalori: ${formatNumber(
    totalCalories
  )} kcal\n\nÖğün dağılımın:\n${lines.join(
    "\n"
  )}\n\nBu veriler yalnızca uygulamaya kaydettiğin öğünleri gösterir. Kayıt edilmeyen öğünleri veya atlanan günleri bilemem.`;
}

function generateWeeklyAnswer(meals: Meal[]) {
  const today = getStartOfDay(new Date());

  const currentStart = new Date(today);
  currentStart.setDate(currentStart.getDate() - 6);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const previousStart = new Date(today);
  previousStart.setDate(previousStart.getDate() - 13);

  const currentMeals = meals.filter((meal) => {
    const date = getMealDate(meal);
    return date >= currentStart && date < tomorrow;
  });

  const previousMeals = meals.filter((meal) => {
    const date = getMealDate(meal);
    return date >= previousStart && date < currentStart;
  });

  const sum = (items: Meal[], key: keyof Nutrition) =>
    items.reduce(
      (total, meal) =>
        total + (Number(meal.nutrition?.[key]) || 0),
      0
    );

  const currentCalories = sum(currentMeals, "calories");
  const previousCalories = sum(previousMeals, "calories");

  const currentProtein = sum(currentMeals, "protein");
  const currentCarbs = sum(currentMeals, "carbs");
  const currentFat = sum(currentMeals, "fat");

  let comparison =
    "Önceki 7 günlük dönemde karşılaştırma yapabileceğim kayıt bulunmuyor.";

  if (previousMeals.length > 0) {
    const difference = currentCalories - previousCalories;

    const percentage =
      previousCalories > 0
        ? Math.abs((difference / previousCalories) * 100)
        : null;

    if (difference > 0) {
      comparison = `Önceki 7 güne göre toplam kayıtlı kalorinde yaklaşık ${formatNumber(
        difference
      )} kcal artış var${
        percentage !== null
          ? ` (%${formatNumber(percentage)})`
          : ""
      }.`;
    } else if (difference < 0) {
      comparison = `Önceki 7 güne göre toplam kayıtlı kalorinde yaklaşık ${formatNumber(
        Math.abs(difference)
      )} kcal azalma var${
        percentage !== null
          ? ` (%${formatNumber(percentage)})`
          : ""
      }.`;
    } else {
      comparison =
        "Önceki 7 güne göre toplam kayıtlı kalorin aynı seviyede.";
    }
  }

  return `Son 7 günlük beslenme özeti:\n\nÖğün sayısı: ${
    currentMeals.length
  }\nToplam kalori: ${formatNumber(
    currentCalories
  )} kcal\nProtein: ${formatNumber(
    currentProtein
  )} g\nKarbonhidrat: ${formatNumber(
    currentCarbs
  )} g\nYağ: ${formatNumber(
    currentFat
  )} g\n\nÖnceki 7 günle karşılaştırma:\n${comparison}\n\nNot: Bu karşılaştırma kayıtlı öğünlerin toplamına dayanır. Eksik kayıtlar sonucu etkileyebilir.`;
}

function generateMacroAnswer(meals: Meal[]) {
  const macros: {
    key: keyof Nutrition;
    label: string;
  }[] = [
    { key: "protein", label: "Protein" },
    { key: "carbs", label: "Karbonhidrat" },
    { key: "fat", label: "Yağ" },
  ];

  const recordedMeals = meals.filter(
    (meal) => meal.nutrition
  );

  if (recordedMeals.length === 0) {
    return "Makro besin değerlerini değerlendirebilmem için besin değerleri hesaplanmış öğün kaydın bulunmuyor.";
  }

  const totals = macros.map((macro) => {
    const total = recordedMeals.reduce(
      (sum, meal) =>
        sum + (Number(meal.nutrition?.[macro.key]) || 0),
      0
    );

    return `${macro.label}: ${formatNumber(total)} g`;
  });

  return `Kayıtlı öğünlerinin makro besin toplamları:\n\n${totals.join(
    "\n"
  )}\n\nBesin değeri bulunan öğün sayısı: ${
    recordedMeals.length
  }\n\nBu değerler yalnızca kayıtlı öğünlerini kapsar. Günlük ihtiyacının yeterli olup olmadığını değerlendirmek için kişisel hedeflerin ve eksiksiz günlük kayıtların da gerekir.`;
}

function generateTodayAnswer(meals: Meal[]) {
  const today = getStartOfDay(new Date());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const todayMeals = getRecentMeals(meals).filter((meal) => {
    const date = getMealDate(meal);
    return date >= today && date < tomorrow;
  });

  if (todayMeals.length === 0) {
    return "Bugün için kayıtlı bir öğün bulamadım. Öğünlerini kaydettiğinde günlük kalori durumunu değerlendirebilirim.";
  }

  const totalCalories = todayMeals.reduce(
    (sum, meal) =>
      sum + (Number(meal.nutrition?.calories) || 0),
    0
  );

  const lines = todayMeals.map(
    (meal) =>
      `• ${getMealLabel(meal.mealType)}: ${
        meal.description
      } — ${formatNumber(
        meal.nutrition?.calories || 0
      )} kcal`
  );

  return `Bugünkü kayıtlarını inceledim:\n\n${lines.join(
    "\n\n"
  )}\n\nToplam kayıtlı kalorin: ${formatNumber(
    totalCalories
  )} kcal\n\nBu toplam yalnızca bugün uygulamaya kaydettiğin öğünleri kapsar.`;
}

function generateMealRoutineAnswer(meals: Meal[]) {
  const sortedMeals = getRecentMeals(meals);

  if (sortedMeals.length === 0) {
    return "Öğün düzenini değerlendirmek için henüz kayıtlı öğünün bulunmuyor.";
  }

  const days = new Set(
    sortedMeals.map((meal) => {
      const date = getMealDate(meal);
      return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    })
  );

  const counts = new Map<string, number>();

  sortedMeals.forEach((meal) => {
    const label = getMealLabel(meal.mealType);
    counts.set(label, (counts.get(label) || 0) + 1);
  });

  const average = sortedMeals.length / days.size;

  const lines = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([label, count]) => `• ${label}: ${count} kayıt`);

  return `Öğün düzeninin kayıtlı verilere göre özeti:\n\nToplam öğün kaydı: ${
    sortedMeals.length
  }\nKayıt bulunan gün sayısı: ${
    days.size
  }\nKayıt bulunan gün başına ortalama öğün: ${formatNumber(
    average
  )}\n\nÖğün türlerinin dağılımı:\n${lines.join(
    "\n"
  )}\n\nBu analiz yalnızca kayıt oluşturduğun günleri dikkate alır. Kayıt yapılmayan günlerde öğün tüketip tüketmediğini bilemem.`;
}

function generatePersonalAnswer(
  meals: Meal[],
  targets: Nutrition,
  weights: WeightRecord[],
  goalWeight: number | null
) {
  const today = new Date();
  today.setHours(23, 59, 59, 999);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const recentMeals = meals.filter((meal) => {
    const date = new Date(meal.createdAt);

    return (
      !Number.isNaN(date.getTime()) &&
      date >= sevenDaysAgo &&
      date <= today
    );
  });

  if (recentMeals.length === 0) {
    return "Kişisel öneriler hazırlayabilmem için son 7 gün içerisinde öğün kaydı bulunması gerekiyor. Öğünlerini kaydettikçe hedeflerine uygun değerlendirmeler sunabilirim.";
  }

  const recordedMeals = recentMeals.filter(
    (meal) => meal.nutrition
  );

  if (recordedMeals.length === 0) {
    return "Son 7 günde öğün kayıtların var ancak hesaplanmış besin değerleri bulunmuyor. Besin değerleri hesaplanan öğünler eklediğinde kişisel önerilerini hazırlayabilirim.";
  }

  const totals = recordedMeals.reduce(
    (result, meal) => ({
      calories:
        result.calories + (Number(meal.nutrition?.calories) || 0),
      protein:
        result.protein + (Number(meal.nutrition?.protein) || 0),
      carbs:
        result.carbs + (Number(meal.nutrition?.carbs) || 0),
      fat:
        result.fat + (Number(meal.nutrition?.fat) || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const recordedDays = new Set(
    recordedMeals.map((meal) => {
      const date = new Date(meal.createdAt);
      return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    })
  );

  const dayCount = recordedDays.size;

  const averages = {
    calories: totals.calories / dayCount,
    protein: totals.protein / dayCount,
    carbs: totals.carbs / dayCount,
    fat: totals.fat / dayCount,
  };

  const recommendations: string[] = [];

  const calorieDifference =
    averages.calories - targets.calories;

  if (calorieDifference > targets.calories * 0.1) {
    recommendations.push(
      `Kayıtlı günlük kalori ortalaman hedefinin yaklaşık ${formatNumber(
        calorieDifference
      )} kcal üzerinde. Porsiyonlarını ve özellikle yüksek kalorili atıştırmalıklarını gözden geçirebilirsin.`
    );
  } else if (calorieDifference < -targets.calories * 0.1) {
    recommendations.push(
      `Kayıtlı günlük kalori ortalaman hedefinin yaklaşık ${formatNumber(
        Math.abs(calorieDifference)
      )} kcal altında. Öğünlerini eksiksiz kaydettiğinden emin ol; sürekli düşük enerji alımı uygun olmayabilir.`
    );
  } else {
    recommendations.push(
      "Kayıtlı günlük kalori ortalaman hedefinle yakın seviyede. Düzenli ve eksiksiz kayıt tutmaya devam edebilirsin."
    );
  }

  const proteinRatio = averages.protein / targets.protein;

if (proteinRatio < 0.8) {
  recommendations.push(
    `Günlük protein ortalaman ${formatNumber(averages.protein)} g. Bu değer ${formatNumber(targets.protein)} g hedefinin altında. Protein kaynaklarını öğünlerine dengeli dağıtmayı değerlendirebilirsin.`
  );
} else if (proteinRatio <= 1.1) {
  recommendations.push(
    `Günlük protein ortalaman ${formatNumber(averages.protein)} g. Belirlediğin ${formatNumber(targets.protein)} g hedefine yakın bir seviyedesin.`
  );
} else {
  recommendations.push(
    `Günlük protein ortalaman ${formatNumber(averages.protein)} g. Belirlediğin ${formatNumber(targets.protein)} g hedefini ${formatNumber(averages.protein - targets.protein)} g aşmış durumda.`
  );
}

  if (averages.carbs < targets.carbs * 0.7) {
    recommendations.push(
      "Karbonhidrat ortalaman hedefinin oldukça altında. Tam tahıllar, meyveler ve baklagiller gibi kaynakların beslenmendeki yerini değerlendirebilirsin."
    );
  }

  if (averages.fat > targets.fat * 1.2) {
    recommendations.push(
      "Yağ ortalaman hedefinin üzerinde görünüyor. Yemeklerde kullanılan yağ miktarını ve yağ içeriği yüksek atıştırmalıkları gözden geçirebilirsin."
    );
  }

  const mealCounts = new Map<string, number>();

  recentMeals.forEach((meal) => {
    const label = getMealLabel(meal.mealType);
    mealCounts.set(label, (mealCounts.get(label) || 0) + 1);
  });

  const breakfastCount = mealCounts.get("Kahvaltı") || 0;
  const lunchCount = mealCounts.get("Öğle yemeği") || 0;
  const dinnerCount = mealCounts.get("Akşam yemeği") || 0;

  if (breakfastCount === 0) {
    recommendations.push(
      "Son 7 günlük kayıtlarında kahvaltı görünmüyor. Kahvaltı yapıyorsan kaydetmeyi unutma; yapmıyorsan günlük beslenme düzenini kendi ihtiyaçlarına göre değerlendirebilirsin."
    );
  }

  if (lunchCount === 0 || dinnerCount === 0) {
    recommendations.push(
      "Öğle veya akşam öğünlerinden biri kayıtlarında görünmüyor. Gerçekten tükettiğin öğünleri düzenli kaydetmen analizlerin doğruluğunu artırır."
    );
  }

  const sortedWeights = [...weights].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  let weightInformation =
    "Kilo eğilimini değerlendirmek için henüz yeterli tartım kaydı bulunmuyor.";

  if (sortedWeights.length >= 2) {
    const first = sortedWeights[0];
    const last = sortedWeights[sortedWeights.length - 1];
    const change = last.weight - first.weight;

    if (Math.abs(change) < 0.05) {
      weightInformation =
        "Kayıtlı ilk ve son tartımın arasında belirgin bir değişim görünmüyor.";
    } else if (change < 0) {
      weightInformation =
        `Kayıtlı tartımlarında ${formatNumber(
          Math.abs(change)
        )} kg azalma görülüyor. Bu değişimin yalnızca beslenmeden kaynaklandığı söylenemez.`;
    } else {
      weightInformation =
        `Kayıtlı tartımlarında ${formatNumber(
          change
        )} kg artış görülüyor. Su dengesi ve ölçüm koşulları da ağırlığı etkileyebilir.`;
    }
  }

  const goalInformation =
    goalWeight !== null
      ? `Kayıtlı hedef kilon: ${formatNumber(goalWeight)} kg.`
      : "Henüz hedef kilo belirlememişsin.";

  return `KİŞİSEL BESLENME DEĞERLENDİRMEN\n\nSon 7 günlük kayıtların:\n• Kayıt bulunan gün: ${dayCount}\n• Analiz edilen öğün: ${recordedMeals.length}\n• Günlük ortalama kalori: ${formatNumber(
    averages.calories
  )} kcal\n• Günlük ortalama protein: ${formatNumber(
    averages.protein
  )} g\n• Günlük ortalama karbonhidrat: ${formatNumber(
    averages.carbs
  )} g\n• Günlük ortalama yağ: ${formatNumber(
    averages.fat
  )} g\n\nHEDEFLERİN\n• Kalori: ${formatNumber(
    targets.calories
  )} kcal\n• Protein: ${formatNumber(
    targets.protein
  )} g\n• Karbonhidrat: ${formatNumber(
    targets.carbs
  )} g\n• Yağ: ${formatNumber(
    targets.fat
  )} g\n\nKİŞİSEL ÖNERİLER\n${recommendations
    .map((item, index) => `${index + 1}. ${item}`)
    .join(
      "\n\n"
    )}\n\nKİLO DURUMU\n${weightInformation}\n${goalInformation}\n\nBu değerlendirme yalnızca uygulamaya kaydettiğin verilerden oluşturulmuştur. Eksik kayıtlar sonuçları etkileyebilir. Hedeflerin kişisel enerji ihtiyacını kesin olarak göstermeyebilir.`;
}

function generateAnswer(
  questionId: string,
  meals: Meal[],
  targets: Nutrition,
  weights: WeightRecord[],
  goalWeight: number | null
) {
  switch (questionId) {
    case "recent":
      return generateRecentAnswer(meals);
    case "frequent":
      return generateFrequentAnswer(meals);
    case "calories":
      return generateCaloriesAnswer(meals);
    case "routine":
      return generateRoutineAnswer(meals);
    case "weekly":
      return generateWeeklyAnswer(meals);
    case "macros":
      return generateMacroAnswer(meals);
    case "today":
      return generateTodayAnswer(meals);
    case "mealRoutine":
      return generateMealRoutineAnswer(meals);
    case "personal":
      return generatePersonalAnswer(
        meals,
        targets,
        weights,
        goalWeight
      );
    default:
      return "Bu analiz şu anda kullanılamıyor.";
  }
}

export default function AiScreen() {
  const router = useRouter();

  const [meals, setMeals] = useState<Meal[]>([]);
  const [targets, setTargets] = useState<Nutrition>(DEFAULT_TARGETS);
  const [weights, setWeights] = useState<WeightRecord[]>([]);
  const [goalWeight, setGoalWeight] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [selectedQuestion, setSelectedQuestion] = useState<string | null>(
    null
  );
  const [answer, setAnswer] = useState("");

  const loadMeals = useCallback(async () => {
    try {
      setLoading(true);

      const [storedMeals, storedProfile, storedWeights, storedGoal] =
        await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          AsyncStorage.getItem(PROFILE_KEY),
          AsyncStorage.getItem(WEIGHT_KEY),
          AsyncStorage.getItem(GOAL_KEY),
        ]);

      const parsedMeals = storedMeals
        ? JSON.parse(storedMeals)
        : [];

      setMeals(
        Array.isArray(parsedMeals) ? parsedMeals : []
      );

      if (storedProfile) {
        const profile = JSON.parse(storedProfile);

        setTargets({
          calories:
            Number(profile.calorieTarget) >= 1000
              ? Number(profile.calorieTarget)
              : DEFAULT_TARGETS.calories,
          protein:
            Number(profile.proteinTarget) > 0
              ? Number(profile.proteinTarget)
              : DEFAULT_TARGETS.protein,
          carbs:
            Number(profile.carbsTarget) > 0
              ? Number(profile.carbsTarget)
              : DEFAULT_TARGETS.carbs,
          fat:
            Number(profile.fatTarget) > 0
              ? Number(profile.fatTarget)
              : DEFAULT_TARGETS.fat,
        });
      } else {
        setTargets(DEFAULT_TARGETS);
      }

      if (storedWeights) {
        const parsedWeights = JSON.parse(storedWeights);

        setWeights(
          Array.isArray(parsedWeights)
            ? parsedWeights.filter(
                (item): item is WeightRecord =>
                  item &&
                  typeof item.id === "string" &&
                  typeof item.weight === "number" &&
                  Number.isFinite(item.weight) &&
                  typeof item.date === "string" &&
                  /^\d{4}-\d{2}-\d{2}$/.test(item.date)
              )
            : []
        );
      } else {
        setWeights([]);
      }

      const parsedGoal = storedGoal
        ? Number(storedGoal)
        : NaN;

      setGoalWeight(
        Number.isFinite(parsedGoal) &&
          parsedGoal >= 30 &&
          parsedGoal <= 300
          ? parsedGoal
          : null
      );
    } catch (error) {
      console.log("AI verileri yüklenemedi:", error);
      setMeals([]);
      setWeights([]);
      setTargets(DEFAULT_TARGETS);
      setGoalWeight(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMeals();
    }, [loadMeals])
  );

  const askQuestion = (questionId: string) => {
    if (loading) return;

    const question = questions.find(
      (item) => item.id === questionId
    );

    if (!question) return;

    setSelectedQuestion(questionId);

    setAnswer(
      generateAnswer(
        questionId,
        meals,
        targets,
        weights,
        goalWeight
      )
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>‹ Geri</Text>
        </Pressable>

        <Text style={styles.eyebrow}>BESLENMEM AI</Text>

        <Text style={styles.title}>Beslenmeni keşfet.</Text>

        <Text style={styles.subtitle}>
          Kayıtlarını analiz et, beslenme alışkanlıkların hakkında
          bilgi edin.
        </Text>

        <View style={styles.introCard}>
          <View style={styles.aiIcon}>
            <Text style={styles.aiIconText}>✦</Text>
          </View>

          <View style={styles.introContent}>
            <Text style={styles.introTitle}>
              Beslenme asistanın hazır
            </Text>
            <Text style={styles.introDescription}>
              Hazır analiz seçeneklerinden birini seçerek
              beslenme kayıtlarını inceleyebilirsin.
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Neleri öğrenmek istersin?
          </Text>
          <Text style={styles.sectionSubtitle}>
            Bir analiz seçerek sonuçlarını görüntüle.
          </Text>
        </View>

        {loading ? (
          <View style={styles.loadingArea}>
            <ActivityIndicator
              size="large"
              color={COLORS.green}
            />
            <Text style={styles.loadingText}>
              Öğün kayıtların yükleniyor...
            </Text>
          </View>
        ) : (
          <View style={styles.questionList}>
            {questions.map((question) => {
              const active =
                selectedQuestion === question.id;

              return (
                <Pressable
                  key={question.id}
                  onPress={() => askQuestion(question.id)}
                  style={[
                    styles.questionButton,
                    active && styles.questionButtonActive,
                  ]}
                >
                  <View
                    style={[
                      styles.questionIcon,
                      active && styles.questionIconActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.questionIconText,
                        active && styles.questionIconTextActive,
                      ]}
                    >
                      {question.icon}
                    </Text>
                  </View>

                  <View style={styles.questionContent}>
                    <Text
                      style={[
                        styles.questionText,
                        active && styles.questionTextActive,
                      ]}
                    >
                      {question.title}
                    </Text>
                    <Text style={styles.questionDescription}>
                      {question.description}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.questionArrow,
                      active && styles.questionArrowActive,
                    ]}
                  >
                    ›
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        <View style={styles.answerSection}>
          <View style={styles.answerHeader}>
            <Text style={styles.sectionTitle}>
              Analiz sonucu
            </Text>

            {selectedQuestion && (
              <Pressable
                onPress={() => {
                  setSelectedQuestion(null);
                  setAnswer("");
                }}
              >
                <Text style={styles.clearButton}>Temizle</Text>
              </Pressable>
            )}
          </View>

          <View style={styles.answerCard}>
            {loading ? (
              <View style={styles.emptyAnswer}>
                <ActivityIndicator
                  size="small"
                  color={COLORS.green}
                />
                <Text style={styles.emptyAnswerText}>
                  Analiz için hazırlanıyor...
                </Text>
              </View>
            ) : answer ? (
              <>
                <View style={styles.answerTitleRow}>
                  <View style={styles.answerIcon}>
                    <Text style={styles.answerIconText}>✦</Text>
                  </View>

                  <View style={styles.answerTitleContent}>
                    <Text style={styles.answerTitle}>
                      Beslenmem AI
                    </Text>
                    <Text style={styles.answerSubtitle}>
                      Kayıtlarına dayalı analiz
                    </Text>
                  </View>
                </View>

                <Text style={styles.answerText}>
                  {answer}
                </Text>
              </>
            ) : (
              <View style={styles.emptyAnswer}>
                <View style={styles.answerIcon}>
                  <Text style={styles.answerIconText}>✦</Text>
                </View>

                <Text style={styles.emptyAnswerTitle}>
                  Analizini seç
                </Text>

                <Text style={styles.emptyAnswerText}>
                  Yukarıdaki seçeneklerden birine dokun.
                  Beslenme kayıtlarına göre analizini burada
                  görüntüleyebilirsin.
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.answerFooter}>
          <Text style={styles.answerFooterText}>
            {meals.length} kayıtlı öğün üzerinden analiz yapılabilir.
          </Text>
        </View>

        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>
            Bu analizler kayıtlı öğünlerine ve tahmini besin
            değerlerine dayanır. Tıbbi değerlendirme veya kesin
            beslenme önerisi değildir.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 40,
  },
  backButton: {
    alignSelf: "flex-start",
    paddingVertical: 8,
    paddingRight: 15,
    marginBottom: 25,
  },
  backText: {
    color: COLORS.green,
    fontSize: 15,
    fontWeight: "700",
  },
  eyebrow: {
    color: COLORS.sage,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
  },
  title: {
    color: COLORS.green,
    fontSize: 30,
    fontWeight: "800",
    marginTop: 9,
    letterSpacing: -1,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 9,
    marginBottom: 24,
  },
  introCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.green,
    borderRadius: 19,
    padding: 18,
  },
  aiIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.13)",
    justifyContent: "center",
    alignItems: "center",
  },
  aiIconText: {
    color: "#E8D9B7",
    fontSize: 27,
  },
  introContent: {
    flex: 1,
    marginLeft: 14,
  },
  introTitle: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },
  introDescription: {
    color: "#D5DFD4",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
  },
  sectionHeader: {
    marginTop: 30,
    marginBottom: 14,
  },
  sectionTitle: {
    color: COLORS.green,
    fontSize: 16,
    fontWeight: "800",
  },
  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
  },
  questionList: {
    gap: 10,
  },
  questionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  questionButtonActive: {
    backgroundColor: "#EAF0E9",
    borderColor: COLORS.sage,
  },
  questionIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
  },
  questionIconActive: {
    backgroundColor: COLORS.green,
  },
  questionIconText: {
    color: COLORS.sage,
    fontSize: 19,
    fontWeight: "700",
  },
  questionIconTextActive: {
    color: COLORS.white,
  },
  questionContent: {
    flex: 1,
    marginLeft: 12,
  },
  questionText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 18,
  },
  questionTextActive: {
    color: COLORS.green,
  },
  questionDescription: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4,
  },
  questionArrow: {
    color: COLORS.muted,
    fontSize: 25,
    marginLeft: 7,
  },
  questionArrowActive: {
    color: COLORS.green,
  },
  answerSection: {
    marginTop: 30,
  },
  answerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  clearButton: {
    color: COLORS.sage,
    fontSize: 11,
    fontWeight: "800",
  },
  answerCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 150,
  },
  answerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 17,
  },
  answerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.green,
    justifyContent: "center",
    alignItems: "center",
  },
  answerIconText: {
    color: "#E8D9B7",
    fontSize: 23,
  },
  answerTitleContent: {
    marginLeft: 11,
  },
  answerTitle: {
    color: COLORS.green,
    fontSize: 13,
    fontWeight: "800",
  },
  answerSubtitle: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4,
  },
  answerText: {
    color: COLORS.text,
    fontSize: 12,
    lineHeight: 21,
  },
  emptyAnswer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 17,
    paddingHorizontal: 10,
  },
  emptyAnswerTitle: {
    color: COLORS.green,
    fontSize: 14,
    fontWeight: "800",
    marginTop: 12,
  },
  emptyAnswerText: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 9,
  },
  loadingArea: {
    alignItems: "center",
    paddingVertical: 30,
  },
  loadingText: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 10,
  },
  answerFooter: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 17,
    paddingTop: 12,
  },
  answerFooterText: {
    color: COLORS.muted,
    fontSize: 10,
  },
  disclaimer: {
    paddingHorizontal: 5,
    marginTop: 17,
  },
  disclaimerText: {
    color: COLORS.muted,
    fontSize: 10,
    lineHeight: 16,
    textAlign: "center",
  },
});
