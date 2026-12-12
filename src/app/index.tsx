
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const COLORS = {
  background: "#F4F3EA",
  green: "#294C3A",
  sage: "#729477",
  beige: "#E8DDC8",
  peach: "#D9A477",
  white: "#FFFFFF",
  muted: "#899184",
  text: "#26352B",
};

const STORAGE_KEY = "@beslenmem_meals_v1";
const PROFILE_KEY = "@beslenmem_profile_v1";

type MealNutrition = {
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
  nutrition?: MealNutrition;
};

type NutritionTargets = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

const defaultTargets: NutritionTargets = {
  calories: 2000,
  protein: 100,
  carbs: 250,
  fat: 67,
};

const mealCategories = [
  { name: "Kahvaltı", icon: "☀️" },
  { name: "Öğle yemeği", icon: "🥗" },
  { name: "Akşam yemeği", icon: "🌙" },
  { name: "Atıştırmalıklar", icon: "🍎" },
];

function isToday(dateString: string) {
  const date = new Date(dateString);
  const today = new Date();

  return (
    !Number.isNaN(date.getTime()) &&
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

function formatNumber(value: number) {
  return Number(value.toFixed(1)).toLocaleString("tr-TR");
}

function MacroCard({
  name,
  consumed,
  target,
  color,
}: {
  name: string;
  consumed: number;
  target: number;
  color: string;
}) {
  const progress = target > 0 ? Math.min(consumed / target, 1) : 0;

  return (
    <View style={styles.macroCard}>
      <View style={styles.macroHeader}>
        <View style={[styles.macroDot, { backgroundColor: color }]} />
        <Text style={styles.macroName}>{name}</Text>
      </View>

      <Text style={styles.macroValue}>
        {formatNumber(consumed)}
        <Text style={styles.macroUnit}> g</Text>
      </Text>

      <View style={styles.macroProgressTrack}>
        <View
          style={[
            styles.macroProgressFill,
            {
              width: `${progress * 100}%`,
              backgroundColor: color,
            },
          ]}
        />
      </View>

      <View style={styles.macroTargetRow}>
        <Text style={styles.macroTargetLabel}>Hedef</Text>
        <Text style={styles.macroTargetValue}>
          {formatNumber(target)} g
        </Text>
      </View>

      <Text style={styles.macroRemaining}>
        {consumed >= target
          ? `${formatNumber(consumed - target)} g hedef aşıldı`
          : `${formatNumber(target - consumed)} g kaldı`}
      </Text>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();

  const [todayMeals, setTodayMeals] = useState<Meal[]>([]);
  const [targets, setTargets] =
    useState<NutritionTargets>(defaultTargets);

  const loadMeals = useCallback(async () => {
    try {
      const storedData = await AsyncStorage.getItem(STORAGE_KEY);

      if (!storedData) {
        setTodayMeals([]);
        return;
      }

      const parsedData = JSON.parse(storedData);

      if (!Array.isArray(parsedData)) {
        setTodayMeals([]);
        return;
      }

      const filteredMeals = parsedData.filter(
        (meal): meal is Meal =>
          meal &&
          typeof meal.description === "string" &&
          typeof meal.mealType === "string" &&
          typeof meal.createdAt === "string" &&
          isToday(meal.createdAt)
      );

      setTodayMeals(filteredMeals);
    } catch (error) {
      console.log("Öğünler yüklenemedi:", error);
      setTodayMeals([]);
    }
  }, []);

  const loadProfile = useCallback(async () => {
    try {
      const savedProfile = await AsyncStorage.getItem(PROFILE_KEY);

      if (!savedProfile) {
        setTargets(defaultTargets);
        return;
      }

      const profile = JSON.parse(savedProfile);

      const calorieTarget = Number(profile.calorieTarget);
      const proteinTarget = Number(profile.proteinTarget);
      const carbsTarget = Number(profile.carbsTarget);
      const fatTarget = Number(profile.fatTarget);

      setTargets({
        calories:
          Number.isFinite(calorieTarget) && calorieTarget >= 1000
            ? calorieTarget
            : defaultTargets.calories,

        protein:
          Number.isFinite(proteinTarget) && proteinTarget > 0
            ? proteinTarget
            : defaultTargets.protein,

        carbs:
          Number.isFinite(carbsTarget) && carbsTarget > 0
            ? carbsTarget
            : defaultTargets.carbs,

        fat:
          Number.isFinite(fatTarget) && fatTarget > 0
            ? fatTarget
            : defaultTargets.fat,
      });
    } catch (error) {
      console.log("Profil yüklenemedi:", error);
      setTargets(defaultTargets);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMeals();
      loadProfile();
    }, [loadMeals, loadProfile])
  );

  const dailyNutrition = todayMeals.reduce(
    (total, meal) => {
      const nutrition = meal.nutrition;

      if (!nutrition) return total;

      return {
        calories: total.calories + (Number(nutrition.calories) || 0),
        protein: total.protein + (Number(nutrition.protein) || 0),
        carbs: total.carbs + (Number(nutrition.carbs) || 0),
        fat: total.fat + (Number(nutrition.fat) || 0),
      };
    },
    {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
    }
  );

  const consumed = Math.round(dailyNutrition.calories);
  const remaining = Math.max(targets.calories - consumed, 0);
  const progress = Math.min(consumed / targets.calories, 1);

  const openMeal = (mealType: string) => {
    router.push({
      pathname: "/add-meal",
      params: { mealType },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>Beslenmem</Text>
            <Text style={styles.subtitle}>
              Sağlıklı yaşam, dengeli adımlar.
            </Text>
          </View>

          <Pressable
            style={styles.profileButton}
            onPress={() => router.push("/profile")}
          >
            <Text style={styles.profileInitial}>♙</Text>
          </Pressable>
        </View>

        <View style={styles.dateRow}>
          <View>
            <Text style={styles.dateLabel}>BUGÜN</Text>
            <Text style={styles.dateText}>
              {new Date().toLocaleDateString("tr-TR", {
                day: "numeric",
                month: "long",
                weekday: "long",
              })}
            </Text>
          </View>
        </View>

        <Pressable
          style={styles.analysisButton}
          onPress={() => router.push("/analysis")}
        >
          <View style={styles.analysisIcon}>
            <Text style={styles.analysisIconText}>▥</Text>
          </View>

          <View style={styles.historyContent}>
            <Text style={styles.historyTitle}>Beslenme Analizi</Text>
            <Text style={styles.historySubtitle}>
              Haftalık ve aylık beslenme istatistiklerini incele.
            </Text>
          </View>

          <Text style={styles.historyArrow}>›</Text>
        </Pressable>

        <Pressable
          style={styles.historyButton}
          onPress={() => router.push("/history")}
        >
          <View style={styles.historyIcon}>
            <Text style={styles.historyIconText}>▤</Text>
          </View>

          <View style={styles.historyContent}>
            <Text style={styles.historyTitle}>Beslenme Geçmişi</Text>
            <Text style={styles.historySubtitle}>
              Önceki günlerde neler yediğini görüntüle.
            </Text>
          </View>

          <Text style={styles.historyArrow}>›</Text>
        </Pressable>

        <View style={styles.calorieCard}>
          <View style={styles.cardTop}>
            <View>
              <Text style={styles.cardEyebrow}>GÜNLÜK ENERJİ</Text>
              <Text style={styles.cardTitle}>
                Enerji dengeni keşfet.
              </Text>
            </View>
          </View>

          <View style={styles.calorieNumbers}>
            <View>
              <Text style={styles.consumed}>
                {consumed.toLocaleString("tr-TR")}
              </Text>
              <Text style={styles.numberLabel}>
                TÜKETİLEN KALORİ
              </Text>
            </View>

            <View style={styles.remainingBox}>
              <Text style={styles.remaining}>
                {remaining.toLocaleString("tr-TR")}
              </Text>
              <Text style={styles.numberLabel}>KALAN</Text>
            </View>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${progress * 100}%` },
              ]}
            />
          </View>

          <View style={styles.targetRow}>
            <Text style={styles.targetLabel}>Günlük hedefin</Text>
            <Text style={styles.targetValue}>
              {targets.calories.toLocaleString("tr-TR")} kcal
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Besin değerleri</Text>
            <Text style={styles.sectionSubtitle}>
              Günlük makro hedeflerin ve tüketimin
            </Text>
          </View>
          <Text style={styles.smallBadge}>BUGÜN</Text>
        </View>

        <View style={styles.macroList}>
          <MacroCard
            name="Protein"
            consumed={dailyNutrition.protein}
            target={targets.protein}
            color={COLORS.green}
          />

          <MacroCard
            name="Karbonhidrat"
            consumed={dailyNutrition.carbs}
            target={targets.carbs}
            color={COLORS.peach}
          />

          <MacroCard
            name="Yağ"
            consumed={dailyNutrition.fat}
            target={targets.fat}
            color={COLORS.sage}
          />
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Öğünlerin</Text>
            <Text style={styles.sectionSubtitle}>
              Bugün neler yedin?
            </Text>
          </View>

          <Pressable
            onPress={() => openMeal("Kahvaltı")}
            hitSlop={12}
          >
            <Text style={styles.seeAll}>Öğün ekle</Text>
          </Pressable>
        </View>

        <View style={styles.mealList}>
          {mealCategories.map((category) => {
            const categoryMeals = todayMeals.filter(
              (meal) => meal.mealType === category.name
            );

            const detail =
              categoryMeals.length > 0
                ? categoryMeals
                    .map((meal) => meal.description)
                    .join(" • ")
                : "Henüz öğün eklenmedi";

            const categoryCalories = categoryMeals.reduce(
              (total, meal) =>
                total + (Number(meal.nutrition?.calories) || 0),
              0
            );

            return (
              <Pressable
                key={category.name}
                style={styles.mealCard}
                onPress={() => openMeal(category.name)}
              >
                <View style={styles.mealIcon}>
                  <Text style={styles.mealEmoji}>
                    {category.icon}
                  </Text>
                </View>

                <View style={styles.mealInfo}>
                  <Text style={styles.mealName}>
                    {category.name}
                  </Text>

                  <Text
                    style={styles.mealDetail}
                    numberOfLines={2}
                  >
                    {detail}
                  </Text>
                </View>

                <Text style={styles.mealKcal}>
                  {categoryMeals.length > 0
                    ? `${Math.round(categoryCalories)} kcal`
                    : "—"}
                </Text>

                <Text style={styles.chevron}>›</Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          style={styles.assistantCard}
          onPress={() => router.push("/ai")}
        >
          <View style={styles.assistantIcon}>
            <Text style={styles.assistantEmoji}>✦</Text>
          </View>

          <View style={styles.assistantContent}>
            <Text style={styles.assistantTitle}>Beslenmem AI</Text>
            <Text style={styles.assistantText}>
              Beslenme alışkanlıklarını birlikte değerlendirelim.
            </Text>
          </View>

          <Text style={styles.assistantArrow}>→</Text>
        </Pressable>

        <Text style={styles.footer}>
          Küçük adımlar, sürdürülebilir değişimler.
        </Text>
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
    paddingTop: 14,
    paddingBottom: 35,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brand: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.green,
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 4,
  },
  profileButton: {
    width: 45,
    height: 45,
    borderRadius: 16,
    backgroundColor: COLORS.green,
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
    shadowColor: COLORS.green,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 5,
  },
  profileInitial: {
    color: COLORS.white,
    fontSize: 27,
    fontWeight: "600",
    marginTop: -3,
  },
  dateRow: {
    marginTop: 32,
    marginBottom: 15,
  },
  dateLabel: {
    fontSize: 10,
    color: COLORS.sage,
    fontWeight: "800",
    letterSpacing: 2,
  },
  dateText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "600",
    marginTop: 5,
  },
  historyButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#E9E6DB",
  },
  historyIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
  },
  historyIconText: {
    color: COLORS.green,
    fontSize: 23,
    fontWeight: "700",
  },
  historyContent: {
    flex: 1,
    marginLeft: 12,
  },
  historyTitle: {
    color: COLORS.green,
    fontSize: 13,
    fontWeight: "800",
  },
  historySubtitle: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4,
  },
  historyArrow: {
    color: COLORS.sage,
    fontSize: 25,
    marginLeft: 8,
  },
  calorieCard: {
    backgroundColor: "#203D2E",
    borderRadius: 27,
    padding: 23,
    borderWidth: 1,
    borderColor: "#385642",
    elevation: 5,
    shadowColor: "#203D2E",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardEyebrow: {
    color: "#D9C69D",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
  },
  cardTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "600",
    marginTop: 9,
  },
  calorieNumbers: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 32,
    marginBottom: 22,
  },
  consumed: {
    color: COLORS.white,
    fontSize: 45,
    fontWeight: "800",
    letterSpacing: -1.5,
  },
  remainingBox: {
    alignItems: "flex-end",
    backgroundColor: "#385642",
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 15,
  },
  remaining: {
    color: "#E3C994",
    fontSize: 25,
    fontWeight: "800",
  },
  numberLabel: {
    color: "#C5D1C4",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    marginTop: 5,
  },
  progressTrack: {
    height: 9,
    borderRadius: 10,
    backgroundColor: "#49634F",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#D9B879",
    borderRadius: 10,
  },
  targetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
  },
  targetLabel: {
    color: "#C5D1C4",
    fontSize: 11,
  },
  targetValue: {
    color: "#E3C994",
    fontSize: 12,
    fontWeight: "800",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 29,
    marginBottom: 14,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 4,
  },
  smallBadge: {
    color: COLORS.sage,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  macroList: {
    gap: 10,
  },
  macroCard: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    padding: 15,
  },
  macroHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 9,
  },
  macroDot: {
    width: 8,
    height: 8,
    borderRadius: 5,
    marginRight: 8,
  },
  macroName: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "700",
  },
  macroValue: {
    color: COLORS.text,
    fontSize: 23,
    fontWeight: "800",
  },
  macroUnit: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: "600",
  },
  macroProgressTrack: {
    height: 6,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    overflow: "hidden",
    marginTop: 12,
  },
  macroProgressFill: {
    height: "100%",
    borderRadius: 10,
  },
  macroTargetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 9,
  },
  macroTargetLabel: {
    color: COLORS.muted,
    fontSize: 10,
  },
  macroTargetValue: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: "700",
  },
  macroRemaining: {
    color: COLORS.sage,
    fontSize: 10,
    fontWeight: "600",
    marginTop: 5,
  },
  seeAll: {
    color: COLORS.sage,
    fontSize: 11,
    fontWeight: "700",
  },
  mealList: {
    gap: 9,
  },
  mealCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 17,
    padding: 12,
  },
  mealIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  mealEmoji: {
    fontSize: 19,
  },
  mealInfo: {
    flex: 1,
    marginLeft: 12,
  },
  mealName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
  },
  mealDetail: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4,
  },
  mealKcal: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "700",
  },
  chevron: {
    color: COLORS.muted,
    fontSize: 23,
    marginLeft: 9,
  },
  assistantCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.beige,
    borderRadius: 19,
    padding: 16,
    marginTop: 25,
  },
  assistantIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: COLORS.green,
    alignItems: "center",
    justifyContent: "center",
  },
  assistantEmoji: {
    color: COLORS.background,
    fontSize: 22,
  },
  assistantContent: {
    flex: 1,
    marginLeft: 12,
  },
  assistantTitle: {
    color: COLORS.green,
    fontSize: 13,
    fontWeight: "800",
  },
  assistantText: {
    color: "#647466",
    fontSize: 10,
    marginTop: 4,
    lineHeight: 15,
  },
  assistantArrow: {
    color: COLORS.green,
    fontSize: 21,
    marginLeft: 8,
  },
  footer: {
    color: COLORS.muted,
    fontSize: 10,
    textAlign: "center",
    marginTop: 25,
  },
  analysisButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#E9E6DB",
  },
  analysisIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#E8EFE7",
    justifyContent: "center",
    alignItems: "center",
  },
  analysisIconText: {
    color: COLORS.green,
    fontSize: 23,
    fontWeight: "700",
  },
});
