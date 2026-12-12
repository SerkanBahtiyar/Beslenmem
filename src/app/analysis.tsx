
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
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
  danger: "#B65C50",
};

const MEALS_KEY = "@beslenmem_meals_v1";
const PROFILE_KEY = "@beslenmem_profile_v1";
const WEIGHT_KEY = "@beslenmem_weight_records_v1";
const GOAL_KEY = "@beslenmem_weight_goal_v1";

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

type Targets = Nutrition;

type DayData = {
  key: string;
  label: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  mealCount: number;
};

const DEFAULT_TARGETS: Targets = {
  calories: 2000,
  protein: 100,
  carbs: 250,
  fat: 67,
};

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getMealDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return dateKey(date);
}

function formatNumber(value: number) {
  return Number(value.toFixed(1)).toLocaleString("tr-TR");
}

function formatWeight(value: number) {
  return Number.isInteger(value)
    ? String(value)
    : value.toFixed(1).replace(".", ",");
}

function formatWeightDate(value: string) {
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

function createEmptyDay(date: Date): DayData {
  return {
    key: dateKey(date),
    label: date.toLocaleDateString("tr-TR", {
      day: "2-digit",
      month: "2-digit",
    }),
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    mealCount: 0,
  };
}

function addMealToDay(day: DayData, meal: Meal) {
  if (!meal.nutrition) return;

  day.calories += Number(meal.nutrition.calories) || 0;
  day.protein += Number(meal.nutrition.protein) || 0;
  day.carbs += Number(meal.nutrition.carbs) || 0;
  day.fat += Number(meal.nutrition.fat) || 0;
  day.mealCount += 1;
}

function StatCard({
  title,
  value,
  unit,
  subtitle,
}: {
  title: string;
  value: string;
  unit?: string;
  subtitle: string;
}) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statTitle}>{title}</Text>
      <View style={styles.statValueRow}>
        <Text style={styles.statValue}>{value}</Text>
        {unit ? <Text style={styles.statUnit}>{unit}</Text> : null}
      </View>
      <Text style={styles.statSubtitle}>{subtitle}</Text>
    </View>
  );
}

function MacroSummary({
  title,
  value,
  color,
}: {
  title: string;
  value: number;
  color: string;
}) {
  return (
    <View style={styles.macroRow}>
      <View style={styles.macroTitleRow}>
        <View style={[styles.macroDot, { backgroundColor: color }]} />
        <Text style={styles.macroTitle}>{title}</Text>
      </View>
      <Text style={styles.macroValue}>{formatNumber(value)} g</Text>
    </View>
  );
}

export default function AnalysisScreen() {
  const [period, setPeriod] = useState<"week" | "month">("week");
  const [meals, setMeals] = useState<Meal[]>([]);
  const [weights, setWeights] = useState<WeightRecord[]>([]);
  const [targets, setTargets] = useState<Targets>(DEFAULT_TARGETS);
  const [goalWeight, setGoalWeight] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);

      const [savedMeals, savedProfile, savedWeights, savedGoal] =
        await Promise.all([
          AsyncStorage.getItem(MEALS_KEY),
          AsyncStorage.getItem(PROFILE_KEY),
          AsyncStorage.getItem(WEIGHT_KEY),
          AsyncStorage.getItem(GOAL_KEY),
        ]);

      if (savedMeals) {
        const parsed = JSON.parse(savedMeals);
        setMeals(Array.isArray(parsed) ? parsed : []);
      } else {
        setMeals([]);
      }

      if (savedWeights) {
        const parsed = JSON.parse(savedWeights);

        setWeights(
          Array.isArray(parsed)
            ? parsed
                .filter(
                  (item): item is WeightRecord =>
                    item &&
                    typeof item.id === "string" &&
                    typeof item.weight === "number" &&
                    Number.isFinite(item.weight) &&
                    typeof item.date === "string" &&
                    /^\d{4}-\d{2}-\d{2}$/.test(item.date)
                )
                .sort((a, b) => a.date.localeCompare(b.date))
            : []
        );
      } else {
        setWeights([]);
      }

      if (savedProfile) {
        const profile = JSON.parse(savedProfile);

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

      const parsedGoal = savedGoal ? Number(savedGoal) : NaN;

      setGoalWeight(
        Number.isFinite(parsedGoal) &&
          parsedGoal >= 30 &&
          parsedGoal <= 300
          ? parsedGoal
          : null
      );
    } catch (error) {
      console.log("Analiz verileri yüklenemedi:", error);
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
      loadData();
    }, [loadData])
  );

  const today = new Date();
  const startDate = new Date(today);

  if (period === "week") {
  startDate.setDate(today.getDate() - 6);
} else {
  startDate.setDate(today.getDate() - 29);
}

  startDate.setHours(0, 0, 0, 0);

  const periodStartKey = dateKey(startDate);
  const todayKey = dateKey(today);

  const days: DayData[] = [];
  const cursor = new Date(startDate);

  while (cursor <= today) {
    days.push(createEmptyDay(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }

  const dayMap = new Map(days.map((day) => [day.key, day]));

  meals.forEach((meal) => {
    const key = getMealDate(meal.createdAt);
    if (!key) return;

    const day = dayMap.get(key);
    if (day) addMealToDay(day, meal);
  });

  const recordedDays = days.filter((day) => day.mealCount > 0);

  const totals = recordedDays.reduce(
    (result, day) => ({
      calories: result.calories + day.calories,
      protein: result.protein + day.protein,
      carbs: result.carbs + day.carbs,
      fat: result.fat + day.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const recordedDayCount = recordedDays.length;

  const averages = {
    calories: recordedDayCount ? totals.calories / recordedDayCount : 0,
    protein: recordedDayCount ? totals.protein / recordedDayCount : 0,
    carbs: recordedDayCount ? totals.carbs / recordedDayCount : 0,
    fat: recordedDayCount ? totals.fat / recordedDayCount : 0,
  };

  const highestDay = recordedDays.reduce<DayData | null>(
    (highest, day) =>
      !highest || day.calories > highest.calories ? day : highest,
    null
  );

  const targetDays = recordedDays.filter(
    (day) => day.calories <= targets.calories
  ).length;

  const targetRate = recordedDayCount
    ? Math.round((targetDays / recordedDayCount) * 100)
    : 0;

  const chartData =
  period === "week"
    ? days.map((day) => ({
        label: new Date(`${day.key}T12:00:00`).toLocaleDateString(
          "tr-TR",
          { weekday: "short" }
        ),
        calories: day.calories,
      }))
    : Array.from({ length: Math.ceil(days.length / 7) }, (_, index) => {
        const group = days.slice(index * 7, index * 7 + 7);
        const groupRecordedDays = group.filter(
          (day) => day.mealCount > 0
        );

        return {
          label: `${index + 1}. hafta`,
          calories: groupRecordedDays.length
            ? groupRecordedDays.reduce(
                (sum, day) => sum + day.calories,
                0
              ) / groupRecordedDays.length
            : 0,
        };
      });
  const maxCalories = Math.max(
    targets.calories,
    ...chartData.map((item) => item.calories),
    1
  );

  const periodWeights = weights.filter(
    (record) =>
      record.date >= periodStartKey && record.date <= todayKey
  );

  const latestWeight = weights.length
    ? weights[weights.length - 1]
    : null;

  const firstPeriodWeight = periodWeights[0] ?? null;
  const lastPeriodWeight =
    periodWeights[periodWeights.length - 1] ?? null;

  const weightChange =
    firstPeriodWeight && lastPeriodWeight && periodWeights.length >= 2
      ? lastPeriodWeight.weight - firstPeriodWeight.weight
      : null;

  const weightChangeText =
    weightChange === null
      ? "Yeterli ölçüm yok"
      : Math.abs(weightChange) < 0.05
        ? "Değişim yok"
        : `${weightChange > 0 ? "+" : ""}${formatWeight(weightChange)} kg`;

  const weightChangeDescription =
    weightChange === null
      ? "Değişimi görebilmek için bu dönemde en az iki ölçüm gerekli."
      : weightChange < 0
        ? "İlk ölçümüne göre daha düşük bir ağırlık kaydettin."
        : weightChange > 0
          ? "İlk ölçümüne göre daha yüksek bir ağırlık kaydettin."
          : "İlk ve son ölçümün aynı ağırlıkta.";

  const remainingToGoal =
    latestWeight && goalWeight !== null
      ? latestWeight.weight - goalWeight
      : null;

  const averageDifference = averages.calories - targets.calories;

  const periodTitle = period === "week" ? "Son 7 gün" : "Bu ay";

  const calorieComparison =
    recordedDayCount === 0
      ? "Kalori karşılaştırması için henüz yeterli öğün kaydın yok."
      : Math.abs(averageDifference) < 1
        ? "Kayıtlı günlük kalori ortalaman hedefinle yaklaşık aynı seviyede."
        : averageDifference < 0
          ? `Kayıtlı günlük kalori ortalaman hedefinden ${Math.round(
              Math.abs(averageDifference)
            )} kcal daha düşük.`
          : `Kayıtlı günlük kalori ortalaman hedefinden ${Math.round(
              averageDifference
            )} kcal daha yüksek.`;

  const weightInsight =
    periodWeights.length < 2
      ? "Bu dönemde kilo eğilimini değerlendirmek için en az iki farklı tarihte ölçüm kaydetmelisin."
      : weightChange !== null && weightChange < 0
        ? "Bu dönemde kilo kayıtlarında düşüş görülüyor. Bu değişimin yalnızca kalori tüketiminden kaynaklandığını söylemek mümkün değildir."
        : weightChange !== null && weightChange > 0
          ? "Bu dönemde kilo kayıtlarında artış görülüyor. Su dengesi, ölçüm koşulları ve diğer etkenler de ağırlığı etkileyebilir."
          : "Bu dönemde ilk ve son kilo ölçümlerin aynı. Daha uzun süreli ölçümler eğilimi daha iyi değerlendirmeye yardımcı olur.";

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>BESLENMEM</Text>
            <Text style={styles.title}>Beslenme Analizi</Text>
            <Text style={styles.subtitle}>
              Beslenme ve kilo değişimini birlikte keşfet.
            </Text>
          </View>
          <Text style={styles.headerIcon}>◷</Text>
        </View>

        <View style={styles.periodSelector}>
          <Pressable
            style={[
              styles.periodOption,
              period === "week" && styles.periodOptionActive,
            ]}
            onPress={() => setPeriod("week")}
          >
            <Text
              style={[
                styles.periodOptionText,
                period === "week" && styles.periodOptionTextActive,
              ]}
            >
              Haftalık
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.periodOption,
              period === "month" && styles.periodOptionActive,
            ]}
            onPress={() => setPeriod("month")}
          >
            <Text
              style={[
                styles.periodOptionText,
                period === "month" && styles.periodOptionTextActive,
              ]}
            >
              Aylık
            </Text>
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Veriler yükleniyor...</Text>
          </View>
        ) : (
          <>
            <Text style={styles.sectionTitle}>{periodTitle} özeti</Text>

            <View style={styles.statsGrid}>
              <StatCard
                title="Ortalama kalori"
                value={Math.round(averages.calories).toLocaleString("tr-TR")}
                unit="kcal"
                subtitle="Kayıt bulunan gün başına"
              />

              <StatCard
                title="Kayıtlı gün"
                value={String(recordedDayCount)}
                unit="gün"
                subtitle="Öğün kaydı bulunan gün"
              />

              <StatCard
                title="En yüksek gün"
                value={
                  highestDay
                    ? Math.round(highestDay.calories).toLocaleString("tr-TR")
                    : "—"
                }
                unit={highestDay ? "kcal" : ""}
                subtitle={
                  highestDay
                    ? new Date(
                        `${highestDay.key}T12:00:00`
                      ).toLocaleDateString("tr-TR", {
                        day: "numeric",
                        month: "long",
                      })
                    : "Henüz veri yok"
                }
              />

              <StatCard
                title="Hedef uyumu"
                value={recordedDayCount ? String(targetRate) : "—"}
                unit={recordedDayCount ? "%" : ""}
                subtitle="Kalori hedefinin altında veya eşit"
              />
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Kalori grafiği</Text>
              <Text style={styles.cardSubtitle}>
                {period === "week"
                  ? "Günlük kalori tüketimin"
                  : "Haftalık ortalama kalori tüketimin"}
              </Text>

              <View style={styles.chart}>
                {chartData.map((item, index) => {
                  const height = Math.max(
                    item.calories > 0
                      ? (item.calories / maxCalories) * 145
                      : 3,
                    3
                  );

                  return (
                    <View
                      key={`${item.label}-${index}`}
                      style={styles.chartColumn}
                    >
                      <Text style={styles.chartValue}>
                        {item.calories > 0
                          ? Math.round(item.calories).toLocaleString("tr-TR")
                          : "—"}
                      </Text>

                      <View style={styles.barArea}>
  <View
    style={[
      styles.targetLine,
      {
        bottom: (targets.calories / maxCalories) * 145,
      },
    ]}
  />
                        <View
                          style={[
                            styles.bar,
                            {
                              height,
                              backgroundColor:
                                item.calories > 0
                                  ? COLORS.sage
                                  : "#E8E8DE",
                            },
                          ]}
                        />
                      </View>

                      <Text style={styles.chartLabel}>{item.label}</Text>
                    </View>
                  );
                })}
              </View>

              <View style={styles.chartLegend}>
                <View style={styles.legendLine} />
                <Text style={styles.legendText}>
                  Günlük hedef: {targets.calories.toLocaleString("tr-TR")} kcal
                </Text>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Ortalama makro değerleri</Text>
              <Text style={styles.cardSubtitle}>
                Kayıt bulunan günlerdeki günlük ortalaman
              </Text>

              <View style={styles.macroList}>
                <MacroSummary
                  title="Protein"
                  value={averages.protein}
                  color={COLORS.green}
                />
                <MacroSummary
                  title="Karbonhidrat"
                  value={averages.carbs}
                  color={COLORS.peach}
                />
                <MacroSummary
                  title="Yağ"
                  value={averages.fat}
                  color={COLORS.sage}
                />
              </View>
            </View>

            {/* Kilo ve beslenme ilişkisi */}
            <View style={styles.weightSection}>
              <Text style={styles.sectionTitle}>Kilo ve beslenme ilişkisi</Text>
              <Text style={styles.sectionSubtitle}>
                Kayıtlı beslenme ve gerçek tartım verilerin
              </Text>

              <View style={styles.weightSummaryCard}>
                <View style={styles.weightSummaryTop}>
                  <View>
                    <Text style={styles.weightLabel}>Son ölçülen kilon</Text>
                    <View style={styles.weightValueRow}>
                      <Text style={styles.weightValue}>
                        {latestWeight
                          ? formatWeight(latestWeight.weight)
                          : "--"}
                      </Text>
                      <Text style={styles.weightUnit}>kg</Text>
                    </View>
                    <Text style={styles.weightDate}>
                      {latestWeight
                        ? `Ölçüm: ${formatWeightDate(latestWeight.date)}`
                        : "Henüz kilo ölçümü kaydetmedin"}
                    </Text>
                  </View>

                  <View style={styles.weightIcon}>
                    <Text style={styles.weightIconText}>⚖</Text>
                  </View>
                </View>

                <View style={styles.weightDivider} />

                <View style={styles.weightStatsRow}>
                  <View style={styles.weightStat}>
                    <Text style={styles.weightStatLabel}>
                      {period === "week" ? "7 günlük değişim" : "Aylık değişim"}
                    </Text>
                    <Text
                      style={[
                        styles.weightStatValue,
                        weightChange !== null && weightChange > 0
                          ? styles.weightIncrease
                          : weightChange !== null && weightChange < 0
                            ? styles.weightDecrease
                            : null,
                      ]}
                    >
                      {weightChangeText}
                    </Text>
                  </View>

                  <View style={styles.weightStat}>
                    <Text style={styles.weightStatLabel}>Hedef kilon</Text>
                    <Text style={styles.weightStatValue}>
                      {goalWeight !== null
                        ? `${formatWeight(goalWeight)} kg`
                        : "--"}
                    </Text>
                  </View>
                </View>

                {remainingToGoal !== null && (
                  <Text style={styles.goalDistance}>
                    {Math.abs(remainingToGoal) < 0.05
                      ? "Tartım kaydına göre hedef kilona ulaştın."
                      : remainingToGoal > 0
                        ? `Hedef kilona ulaşmak için ${formatWeight(
                            remainingToGoal
                          )} kg değişim gerekiyor.`
                        : `Hedef kilonun ${formatWeight(
                            Math.abs(remainingToGoal)
                          )} kg altındasın.`}
                  </Text>
                )}
              </View>

              <View style={styles.card}>
                <Text style={styles.cardTitle}>Kilo ölçüm geçmişin</Text>
                <Text style={styles.cardSubtitle}>
                  {period === "week"
                    ? "Son 7 gündeki tartım kayıtları"
                    : "Bu ayki tartım kayıtları"}
                </Text>

                {periodWeights.length === 0 ? (
                  <Text style={styles.emptyText}>
                    Bu dönemde kilo ölçümü bulunmuyor.
                  </Text>
                ) : (
                  <>
                    <View style={styles.weightChart}>
                      {periodWeights.map((record) => (
                        <View key={record.id} style={styles.weightChartItem}>
                          <Text style={styles.weightChartValue}>
                            {formatWeight(record.weight)}
                          </Text>
                          <View style={styles.weightChartDot} />
                          <Text style={styles.weightChartDate}>
                            {record.date.slice(8, 10)}.
                            {record.date.slice(5, 7)}
                          </Text>
                        </View>
                      ))}
                    </View>

                    <Text style={styles.chartHint}>
                      {periodWeights.length} ölçüm kaydı gösteriliyor.
                    </Text>
                  </>
                )}
              </View>

              <View style={styles.insightCard}>
                <Text style={styles.insightTitle}>Verilerin ne söylüyor?</Text>

                <Text style={styles.insightLabel}>Kalori karşılaştırması</Text>
                <Text style={styles.insightText}>{calorieComparison}</Text>

                <View style={styles.insightDivider} />

                <Text style={styles.insightLabel}>Kilo eğilimi</Text>
                <Text style={styles.insightText}>
                  {weightChangeDescription}
                </Text>

                <Text style={styles.insightText}>
                  {weightInsight}
                </Text>
              </View>
            </View>

            <View style={styles.insightCard}>
              <Text style={styles.insightTitle}>Beslenme özeti</Text>

              {recordedDayCount === 0 ? (
                <Text style={styles.insightText}>
                  Bu dönemde henüz öğün kaydın bulunmuyor. Öğün ekledikçe
                  beslenme analizlerin burada görüntülenecek.
                </Text>
              ) : (
                <Text style={styles.insightText}>
                  {periodTitle} içerisinde {recordedDayCount} gün için öğün
                  kaydın var. Bu günlerde günlük ortalama{" "}
                  {Math.round(averages.calories).toLocaleString("tr-TR")} kcal
                  tükettin. Kalori hedefin {targets.calories.toLocaleString(
                    "tr-TR"
                  )} kcal ve hedefe uyum oranın %{targetRate}.
                </Text>
              )}
            </View>

            <Text style={styles.disclaimer}>
              Analizler yalnızca uygulamaya kaydettiğin verilere dayanır.
              Kalori hedefi, vücudunun gerçek enerji ihtiyacıyla aynı olmak
              zorunda değildir. Kilo değişimi su dengesi, ölçüm koşulları
              ve başka etkenlerden de etkilenir. Besin değerleri tahminidir.
            </Text>
          </>
        )}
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
    paddingTop: 18,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },
  eyebrow: {
    color: COLORS.sage,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
  },
  title: {
    color: COLORS.green,
    fontSize: 26,
    fontWeight: "800",
    marginTop: 5,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 5,
  },
  headerIcon: {
    color: COLORS.green,
    fontSize: 38,
  },
  periodSelector: {
    flexDirection: "row",
    backgroundColor: "#EAE9DF",
    padding: 5,
    borderRadius: 14,
    marginBottom: 25,
  },
  periodOption: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 11,
    borderRadius: 10,
  },
  periodOptionActive: {
    backgroundColor: COLORS.green,
  },
  periodOptionText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  periodOptionTextActive: {
    color: COLORS.white,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 13,
  },
  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: -7,
    marginBottom: 13,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    width: "48%",
    flexGrow: 1,
    backgroundColor: COLORS.white,
    borderRadius: 17,
    padding: 15,
    minHeight: 112,
  },
  statTitle: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: "600",
  },
  statValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 10,
  },
  statValue: {
    color: COLORS.green,
    fontSize: 25,
    fontWeight: "800",
  },
  statUnit: {
    color: COLORS.sage,
    fontSize: 10,
    fontWeight: "700",
    marginLeft: 5,
  },
  statSubtitle: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 6,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 17,
    marginBottom: 16,
  },
  cardTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "800",
  },
  cardSubtitle: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 5,
  },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 205,
    marginTop: 17,
  },
  chartColumn: {
    flex: 1,
    alignItems: "center",
    height: "100%",
    justifyContent: "flex-end",
  },
  chartValue: {
    color: COLORS.muted,
    fontSize: 8,
    marginBottom: 5,
  },
  barArea: {
    height: 150,
    justifyContent: "flex-end",
    alignItems: "center",
  },
  bar: {
    width: 17,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  chartLabel: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 7,
    height: 14,
  },
  chartLegend: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },
  legendLine: {
    width: 16,
    height: 3,
    backgroundColor: COLORS.peach,
    borderRadius: 5,
    marginRight: 7,
  },
  legendText: {
    color: COLORS.muted,
    fontSize: 10,
  },
  macroList: {
    marginTop: 18,
    gap: 17,
  },
  macroRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  macroTitleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  macroDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    marginRight: 9,
  },
  macroTitle: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "600",
  },
  macroValue: {
    color: COLORS.green,
    fontSize: 13,
    fontWeight: "800",
  },
  weightSection: {
    marginTop: 12,
  },
  weightSummaryCard: {
    backgroundColor: COLORS.green,
    borderRadius: 20,
    padding: 19,
    marginBottom: 16,
  },
  weightSummaryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  weightLabel: {
    color: "#D9E4D9",
    fontSize: 11,
    fontWeight: "600",
  },
  weightValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 5,
  },
  weightValue: {
    color: COLORS.white,
    fontSize: 36,
    fontWeight: "800",
  },
  weightUnit: {
    color: "#D9E4D9",
    fontSize: 15,
    marginLeft: 6,
  },
  weightDate: {
    color: "#D9E4D9",
    fontSize: 10,
    marginTop: 4,
  },
  weightIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#FFFFFF20",
    alignItems: "center",
    justifyContent: "center",
  },
  weightIconText: {
    color: COLORS.white,
    fontSize: 27,
  },
  weightDivider: {
    height: 1,
    backgroundColor: "#FFFFFF35",
    marginVertical: 17,
  },
  weightStatsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  weightStat: {
    flex: 1,
  },
  weightStatLabel: {
    color: "#D9E4D9",
    fontSize: 10,
  },
  weightStatValue: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "800",
    marginTop: 6,
  },
  weightIncrease: {
    color: "#F2C2B8",
  },
  weightDecrease: {
    color: "#D5E8C9",
  },
  goalDistance: {
    color: "#E3D6B9",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 15,
  },
  weightChart: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    flexWrap: "wrap",
    gap: 14,
    marginTop: 20,
  },
  weightChartItem: {
    alignItems: "center",
    minWidth: 42,
  },
  weightChartValue: {
    color: COLORS.green,
    fontSize: 11,
    fontWeight: "800",
  },
  weightChartDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.sage,
    marginVertical: 8,
  },
  weightChartDate: {
    color: COLORS.muted,
    fontSize: 9,
  },
  chartHint: {
    color: COLORS.muted,
    fontSize: 10,
    textAlign: "center",
    marginTop: 16,
  },
  insightCard: {
    backgroundColor: COLORS.beige,
    borderRadius: 18,
    padding: 18,
    marginBottom: 15,
  },
  insightTitle: {
    color: COLORS.green,
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 12,
  },
  insightLabel: {
    color: COLORS.green,
    fontSize: 11,
    fontWeight: "800",
    marginBottom: 5,
  },
  insightText: {
    color: "#526456",
    fontSize: 11,
    lineHeight: 19,
    marginBottom: 7,
  },
  insightDivider: {
    height: 1,
    backgroundColor: "#294C3A25",
    marginVertical: 10,
  },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 25,
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 12,
  },
  disclaimer: {
    color: COLORS.muted,
    fontSize: 10,
    lineHeight: 16,
    textAlign: "center",
    marginTop: 5,
  },
  targetLine: {
  position: "absolute",
  left: -8,
  right: -8,
  height: 2,
  backgroundColor: COLORS.peach,
  zIndex: 2,
},
});
