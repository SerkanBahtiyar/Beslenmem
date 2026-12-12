
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const STORAGE_KEY = "@beslenmem_meals_v1";

const COLORS = {
  background: "#F4F3EA",
  green: "#294C3A",
  sage: "#729477",
  beige: "#E8DDC8",
  white: "#FFFFFF",
  muted: "#899184",
  text: "#26352B",
  border: "#E9E6DB",
  danger: "#B64B43",
  dangerBg: "#FFF1EF",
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

type DayGroup = {
  dateKey: string;
  date: Date;
  meals: Meal[];
  nutrition: Nutrition;
};

function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getMealLabel(mealType: string) {
  const labels: Record<string, string> = {
    breakfast: "Kahvaltı",
    lunch: "Öğle Yemeği",
    dinner: "Akşam Yemeği",
    snack: "Ara Öğün",
    "Kahvaltı": "Kahvaltı",
    "Öğle yemeği": "Öğle Yemeği",
    "Akşam yemeği": "Akşam Yemeği",
    "Atıştırmalıklar": "Ara Öğün",
  };

  return labels[mealType] || mealType || "Öğün";
}

function formatDate(date: Date) {
  return date.toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long",
  });
}

function formatNumber(value: number) {
  return Number(value || 0).toLocaleString("tr-TR", {
    maximumFractionDigits: 1,
  });
}

function NutritionSummary({ nutrition }: { nutrition: Nutrition }) {
  return (
    <View style={styles.nutritionGrid}>
      <View style={styles.nutritionItem}>
        <Text style={styles.nutritionValue}>
          {formatNumber(nutrition.calories)}
        </Text>
        <Text style={styles.nutritionLabel}>kcal</Text>
      </View>

      <View style={styles.nutritionItem}>
        <Text style={styles.nutritionValue}>
          {formatNumber(nutrition.protein)} g
        </Text>
        <Text style={styles.nutritionLabel}>Protein</Text>
      </View>

      <View style={styles.nutritionItem}>
        <Text style={styles.nutritionValue}>
          {formatNumber(nutrition.carbs)} g
        </Text>
        <Text style={styles.nutritionLabel}>Karbonhidrat</Text>
      </View>

      <View style={styles.nutritionItem}>
        <Text style={styles.nutritionValue}>
          {formatNumber(nutrition.fat)} g
        </Text>
        <Text style={styles.nutritionLabel}>Yağ</Text>
      </View>
    </View>
  );
}

export default function HistoryScreen() {
  const router = useRouter();

  const [days, setDays] = useState<DayGroup[]>([]);
  const [expandedDay, setExpandedDay] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    try {
      setLoading(true);

      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      const meals: Meal[] = stored ? JSON.parse(stored) : [];

      const grouped = new Map<string, DayGroup>();

      meals.forEach((meal) => {
        const date = new Date(meal.createdAt);

        if (Number.isNaN(date.getTime())) {
          return;
        }

        const dateKey = getDateKey(date);

        if (!grouped.has(dateKey)) {
          grouped.set(dateKey, {
            dateKey,
            date,
            meals: [],
            nutrition: {
              calories: 0,
              protein: 0,
              carbs: 0,
              fat: 0,
            },
          });
        }

        const group = grouped.get(dateKey)!;

        group.meals.push(meal);

        group.nutrition.calories += Number(
          meal.nutrition?.calories || 0
        );
        group.nutrition.protein += Number(
          meal.nutrition?.protein || 0
        );
        group.nutrition.carbs += Number(
          meal.nutrition?.carbs || 0
        );
        group.nutrition.fat += Number(
          meal.nutrition?.fat || 0
        );
      });

      const sortedDays = Array.from(grouped.values()).sort(
        (a, b) => b.date.getTime() - a.date.getTime()
      );

      sortedDays.forEach((day) => {
        day.meals.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        );
      });

      setDays(sortedDays);
    } catch (error) {
      console.log("Geçmiş yüklenemedi:", error);
      setDays([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  const editMeal = (meal: Meal) => {
    router.push({
      pathname: "/add-meal",
      params: {
        mealId: meal.id,
      },
    });
  };

  const deleteMeal = (meal: Meal) => {
    Alert.alert(
      "Öğünü sil",
      `"${meal.description}" kaydını silmek istediğine emin misin? Bu işlem geri alınamaz.`,
      [
        {
          text: "Vazgeç",
          style: "cancel",
        },
        {
          text: "Öğünü sil",
          style: "destructive",
          onPress: async () => {
            try {
              const stored = await AsyncStorage.getItem(STORAGE_KEY);
              const meals: Meal[] = stored ? JSON.parse(stored) : [];

              const updatedMeals = meals.filter(
                (item) => item.id !== meal.id
              );

              await AsyncStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(updatedMeals)
              );

              await loadHistory();
            } catch (error) {
              console.log("Öğün silinemedi:", error);

              Alert.alert(
                "Hata",
                "Öğün silinemedi. Lütfen tekrar dene."
              );
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backText}>‹</Text>
        </Pressable>

        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Beslenme Geçmişi</Text>
          <Text style={styles.headerSubtitle}>
            Geçmiş günlerdeki öğünlerini incele.
          </Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.green} />
          <Text style={styles.loadingText}>
            Geçmişin yükleniyor...
          </Text>
        </View>
      ) : days.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyIcon}>▤</Text>
          <Text style={styles.emptyTitle}>
            Henüz geçmiş kaydın yok
          </Text>
          <Text style={styles.emptyDescription}>
            Öğünlerini kaydetmeye başladığında günlük beslenme
            geçmişin burada görünecek.
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.infoCard}>
            <Text style={styles.infoNumber}>{days.length}</Text>
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoTitle}>Kayıtlı gün</Text>
              <Text style={styles.infoSubtitle}>
                Beslenme kayıtlarının bulunduğu günler
              </Text>
            </View>
          </View>

          {days.map((day) => {
            const isExpanded = expandedDay === day.dateKey;
            const isToday = day.dateKey === getDateKey(new Date());

            return (
              <View key={day.dateKey} style={styles.dayCard}>
                <Pressable
                  style={styles.dayHeader}
                  onPress={() =>
                    setExpandedDay(
                      isExpanded ? null : day.dateKey
                    )
                  }
                >
                  <View style={styles.dayTitleContainer}>
                    <Text style={styles.dayTitle}>
                      {isToday ? "Bugün" : formatDate(day.date)}
                    </Text>

                    <Text style={styles.mealCount}>
                      {day.meals.length} öğün kaydı
                    </Text>
                  </View>

                  <View style={styles.calorieBadge}>
                    <Text style={styles.calorieValue}>
                      {formatNumber(day.nutrition.calories)}
                    </Text>
                    <Text style={styles.calorieLabel}>kcal</Text>
                  </View>

                  <Text style={styles.expandArrow}>
                    {isExpanded ? "⌃" : "⌄"}
                  </Text>
                </Pressable>

                <NutritionSummary nutrition={day.nutrition} />

                {isExpanded && (
                  <View style={styles.detailContainer}>
                    <Text style={styles.detailTitle}>
                      Tüketilen Besinler
                    </Text>

                    {day.meals.map((meal) => (
                      <View key={meal.id} style={styles.mealCard}>
                        <View style={styles.mealTopRow}>
                          <Text style={styles.mealType}>
                            {getMealLabel(meal.mealType)}
                          </Text>

                          <Text style={styles.mealTime}>
                            {new Date(
                              meal.createdAt
                            ).toLocaleTimeString("tr-TR", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </Text>
                        </View>

                        <Text style={styles.mealDescription}>
                          {meal.description}
                        </Text>

                        {meal.nutrition && (
                          <Text style={styles.mealCalories}>
                            {formatNumber(meal.nutrition.calories)} kcal
                            {"  ·  "}
                            {formatNumber(meal.nutrition.protein)} g protein
                          </Text>
                        )}

                        <View style={styles.actionsRow}>
                          <Pressable
                            style={styles.editButton}
                            onPress={() => editMeal(meal)}
                          >
                            <Text style={styles.editButtonText}>
                              Düzenle
                            </Text>
                          </Pressable>

                          <Pressable
                            style={styles.deleteButton}
                            onPress={() => deleteMeal(meal)}
                          >
                            <Text style={styles.deleteButtonText}>
                              Sil
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            );
          })}

          <Text style={styles.footerText}>
            Besin değerleri tahminidir. Gerçek değerler porsiyon ve
            hazırlama yöntemine göre değişebilir.
          </Text>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },
  backText: {
    color: COLORS.green,
    fontSize: 34,
    lineHeight: 38,
  },
  headerContent: {
    marginLeft: 14,
    flex: 1,
  },
  headerTitle: {
    color: COLORS.green,
    fontSize: 20,
    fontWeight: "800",
  },
  headerSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 4,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 35,
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.green,
    borderRadius: 20,
    padding: 18,
    marginBottom: 18,
  },
  infoNumber: {
    color: COLORS.white,
    fontSize: 30,
    fontWeight: "800",
    marginRight: 14,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoTitle: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },
  infoSubtitle: {
    color: "#D5DFD4",
    fontSize: 10,
    marginTop: 4,
  },
  dayCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dayHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  dayTitleContainer: {
    flex: 1,
  },
  dayTitle: {
    color: COLORS.green,
    fontSize: 14,
    fontWeight: "800",
  },
  mealCount: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 5,
  },
  calorieBadge: {
    alignItems: "flex-end",
    marginRight: 12,
  },
  calorieValue: {
    color: COLORS.green,
    fontSize: 17,
    fontWeight: "800",
  },
  calorieLabel: {
    color: COLORS.muted,
    fontSize: 10,
  },
  expandArrow: {
    color: COLORS.sage,
    fontSize: 22,
    fontWeight: "700",
  },
  nutritionGrid: {
    flexDirection: "row",
    backgroundColor: COLORS.background,
    borderRadius: 14,
    paddingVertical: 13,
    marginTop: 15,
  },
  nutritionItem: {
    flex: 1,
    alignItems: "center",
  },
  nutritionValue: {
    color: COLORS.green,
    fontSize: 11,
    fontWeight: "800",
  },
  nutritionLabel: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 5,
  },
  detailContainer: {
    marginTop: 18,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 15,
  },
  detailTitle: {
    color: COLORS.green,
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 12,
  },
  mealCard: {
    backgroundColor: "#FAFAF6",
    borderRadius: 13,
    padding: 13,
    marginBottom: 9,
  },
  mealTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 7,
  },
  mealType: {
    color: COLORS.sage,
    fontSize: 11,
    fontWeight: "800",
  },
  mealTime: {
    color: COLORS.muted,
    fontSize: 10,
  },
  mealDescription: {
    color: COLORS.text,
    fontSize: 12,
    lineHeight: 19,
  },
  mealCalories: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 8,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 9,
    marginTop: 13,
  },
  editButton: {
    flex: 1,
    backgroundColor: "#EAF0E9",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  editButtonText: {
    color: COLORS.green,
    fontSize: 11,
    fontWeight: "800",
  },
  deleteButton: {
    flex: 1,
    backgroundColor: COLORS.dangerBg,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  deleteButtonText: {
    color: COLORS.danger,
    fontSize: 11,
    fontWeight: "800",
  },
  footerText: {
    color: COLORS.muted,
    fontSize: 10,
    textAlign: "center",
    lineHeight: 16,
    marginTop: 10,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 35,
  },
  loadingText: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 12,
  },
  emptyIcon: {
    color: COLORS.sage,
    fontSize: 48,
    marginBottom: 15,
  },
  emptyTitle: {
    color: COLORS.green,
    fontSize: 17,
    fontWeight: "800",
    textAlign: "center",
  },
  emptyDescription: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 9,
  },
});
