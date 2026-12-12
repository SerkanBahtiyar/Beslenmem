
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const COLORS = {
  background: "#F4F3EA",
  green: "#294C3A",
  sage: "#729477",
  beige: "#E8DDC8",
  white: "#FFFFFF",
  muted: "#899184",
  text: "#26352B",
  peach: "#D9A477",
  danger: "#B65C50",
};

const WEIGHT_KEY = "@beslenmem_weight_records_v1";
const GOAL_KEY = "@beslenmem_weight_goal_v1";
const PROFILE_KEY = "@beslenmem_profile_v1";

type WeightRecord = {
  id: string;
  weight: number;
  date: string;
  createdAt: string;
};

function todayString() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function displayDate(dateString: string) {
  const [year, month, day] = dateString.split("-");
  return `${day}.${month}.${year}`;
}

function convertDateToStorage(value: string) {
  const [day, month, year] = value.split(".");
  return `${year}-${month}-${day}`;
}

function formatDate(dateString: string) {
  const parts = dateString.split("-");

  if (parts.length !== 3) return dateString;

  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

function parseWeight(value: string) {
  return Number(value.trim().replace(",", "."));
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day &&
    date <= new Date(new Date().setHours(23, 59, 59, 999))
  );
}

function formatWeight(value: number) {
  return Number.isInteger(value)
    ? String(value)
    : value.toFixed(1).replace(".", ",");
}

export default function WeightScreen() {
  const router = useRouter();

  const [records, setRecords] = useState<WeightRecord[]>([]);
  const [weightInput, setWeightInput] = useState("");
  const [dateInput, setDateInput] = useState(
    displayDate(todayString())
  );
  const [goalInput, setGoalInput] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [initialWeight, setInitialWeight] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [savedRecords, savedGoal, savedProfile] =
          await Promise.all([
            AsyncStorage.getItem(WEIGHT_KEY),
            AsyncStorage.getItem(GOAL_KEY),
            AsyncStorage.getItem(PROFILE_KEY),
          ]);

        if (savedRecords) {
          const parsed = JSON.parse(savedRecords);

          if (Array.isArray(parsed)) {
            setRecords(
              parsed
                .filter(
                  (item) =>
                    item &&
                    typeof item.id === "string" &&
                    typeof item.weight === "number" &&
                    typeof item.date === "string"
                )
                .sort((a, b) => b.date.localeCompare(a.date))
            );
          }
        }

        if (savedGoal) {
          setGoalInput(savedGoal);
        }

        if (savedProfile) {
          const profile = JSON.parse(savedProfile);
          const weight = Number(profile.weight);

          if (Number.isFinite(weight) && weight >= 30 && weight <= 300) {
            setInitialWeight(weight);
          }
        }
      } catch (error) {
        console.log("Kilo bilgileri yüklenemedi:", error);
        Alert.alert("Hata", "Kilo bilgileri yüklenirken bir sorun oluştu.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const sortedRecords = useMemo(
    () => [...records].sort((a, b) => b.date.localeCompare(a.date)),
    [records]
  );

  const latestRecord = sortedRecords[0];

  const currentWeight = latestRecord?.weight ?? initialWeight;

  const firstRecord = sortedRecords[sortedRecords.length - 1];

  const startingWeight = firstRecord?.weight ?? initialWeight;

  const goalWeight = parseWeight(goalInput);

  const difference =
    currentWeight !== null && startingWeight !== null
      ? currentWeight - startingWeight
      : null;

  const remaining =
    currentWeight !== null &&
    Number.isFinite(goalWeight) &&
    goalWeight > 0
      ? currentWeight - goalWeight
      : null;

  const chartRecords = useMemo(
    () => [...sortedRecords].slice(0, 7).reverse(),
    [sortedRecords]
  );

  const chartValues = chartRecords.map((item) => item.weight);
  const chartMin =
    chartValues.length > 0 ? Math.min(...chartValues) : 0;
  const chartMax =
    chartValues.length > 0 ? Math.max(...chartValues) : 0;
  const chartRange = Math.max(chartMax - chartMin, 1);

  const saveRecords = async (updated: WeightRecord[]) => {
    const sorted = [...updated].sort((a, b) =>
      b.date.localeCompare(a.date)
    );

    await AsyncStorage.setItem(WEIGHT_KEY, JSON.stringify(sorted));
    setRecords(sorted);
  };

  const saveWeight = async () => {
    const weight = parseWeight(weightInput);

    if (
      !weightInput.trim() ||
      !Number.isFinite(weight) ||
      weight < 30 ||
      weight > 300
    ) {
      Alert.alert(
        "Kilo değerini kontrol et",
        "30 ile 300 kg arasında geçerli bir değer gir."
      );
      return;
    }

    const normalizedDate = convertDateToStorage(dateInput);

    if (!validDate(normalizedDate)) {
      Alert.alert(
        "Tarihi kontrol et",
        "Geçerli bir tarih gir. Örnek: 07.12.2026"
      );
      return;
    }

    const existingRecord = editingId
      ? records.find((item) => item.id === editingId)
      : undefined;

    const duplicate = records.find(
      (item) =>
        item.date === normalizedDate && item.id !== editingId
    );

    if (duplicate) {
      Alert.alert(
        "Bu tarihte kayıt var",
        "Aynı gün için ikinci bir ölçüm ekleyemezsin. Mevcut kaydı düzenleyebilirsin."
      );
      return;
    }

    const record: WeightRecord = {
      id: editingId ?? `${Date.now()}`,
      weight,
      date: normalizedDate,
      createdAt: existingRecord?.createdAt ?? new Date().toISOString(),
    };

    try {
      const updated = editingId
        ? records.map((item) =>
            item.id === editingId ? record : item
          )
        : [...records, record];

      await saveRecords(updated);

      setWeightInput("");
      setDateInput(displayDate(todayString()));
      setEditingId(null);

      Alert.alert(
        "Başarılı",
        editingId
          ? "Kilo kaydın güncellendi."
          : "Kilo ölçümün kaydedildi."
      );
    } catch (error) {
      Alert.alert("Hata", "Kilo kaydı kaydedilemedi.");
    }
  };

  const startEditing = (record: WeightRecord) => {
    setEditingId(record.id);
    setWeightInput(formatWeight(record.weight));
    setDateInput(displayDate(record.date));
  };

  const cancelEditing = () => {
    setEditingId(null);
    setWeightInput("");
    setDateInput(displayDate(todayString()));
  };

  const deleteRecord = (id: string) => {
    Alert.alert(
      "Kaydı sil",
      "Bu kilo ölçümünü silmek istediğine emin misin?",
      [
        { text: "Vazgeç", style: "cancel" },
        {
          text: "Sil",
          style: "destructive",
          onPress: async () => {
            try {
              const updated = records.filter((item) => item.id !== id);
              await saveRecords(updated);

              if (editingId === id) {
                cancelEditing();
              }
            } catch (error) {
              Alert.alert("Hata", "Kilo kaydı silinemedi.");
            }
          },
        },
      ]
    );
  };

  const saveGoal = async () => {
    const goal = parseWeight(goalInput);

    if (
      !goalInput.trim() ||
      !Number.isFinite(goal) ||
      goal < 30 ||
      goal > 300
    ) {
      Alert.alert(
        "Hedef kiloyu kontrol et",
        "30 ile 300 kg arasında geçerli bir hedef kilo gir."
      );
      return;
    }

    try {
      await AsyncStorage.setItem(GOAL_KEY, String(goal));
      setGoalInput(formatWeight(goal));
      Alert.alert("Başarılı", "Hedef kilon kaydedildi.");
    } catch (error) {
      Alert.alert("Hata", "Hedef kilo kaydedilemedi.");
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>
            Kilo bilgileri yükleniyor...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable onPress={() => router.back()}>
            <Text style={styles.back}>‹ Geri</Text>
          </Pressable>

          <Text style={styles.title}>Kilo Takibim</Text>
          <Text style={styles.subtitle}>
            Ölçümlerini kaydet, değişimini takip et ve hedefine doğru ilerle.
          </Text>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Güncel kilon</Text>
            <View style={styles.weightRow}>
              <Text style={styles.summaryWeight}>
                {currentWeight !== null
                  ? formatWeight(currentWeight)
                  : "--"}
              </Text>
              <Text style={styles.summaryUnit}>kg</Text>
            </View>

            {latestRecord ? (
              <Text style={styles.summaryHint}>
                Son ölçüm: {formatDate(latestRecord.date)}
              </Text>
            ) : (
              <Text style={styles.summaryHint}>
                Henüz kilo ölçümü kaydetmedin.
              </Text>
            )}

            <View style={styles.summaryDivider} />

            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={styles.statLabel}>Başlangıç</Text>
                <Text style={styles.statValue}>
                  {startingWeight !== null
                    ? `${formatWeight(startingWeight)} kg`
                    : "--"}
                </Text>
              </View>

              <View style={styles.stat}>
                <Text style={styles.statLabel}>Değişim</Text>
                <Text style={styles.statValue}>
                  {difference !== null
                    ? `${difference > 0 ? "+" : ""}${formatWeight(difference)} kg`
                    : "--"}
                </Text>
              </View>

              <View style={styles.stat}>
                <Text style={styles.statLabel}>Hedef</Text>
                <Text style={styles.statValue}>
                  {Number.isFinite(goalWeight) && goalWeight > 0
                    ? `${formatWeight(goalWeight)} kg`
                    : "--"}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Hedef kilom</Text>

            <View style={styles.goalCard}>
              <Text style={styles.inputLabel}>
                Ulaşmak istediğin kilo (kg)
              </Text>

              <View style={styles.goalInputRow}>
                <TextInput
                  style={styles.goalInput}
                  value={goalInput}
                  onChangeText={setGoalInput}
                  placeholder="Örn. 70"
                  placeholderTextColor={COLORS.muted}
                  keyboardType="decimal-pad"
                />

                <Pressable style={styles.goalButton} onPress={saveGoal}>
                  <Text style={styles.goalButtonText}>Kaydet</Text>
                </Pressable>
              </View>

              {remaining !== null && (
                <Text style={styles.goalHint}>
                  {Math.abs(remaining) < 0.05
                    ? "Hedef kilona ulaştın."
                    : remaining > 0
                      ? `Hedefine ulaşmak için ${formatWeight(remaining)} kg değişim gerekiyor.`
                      : `Hedef kilonun ${formatWeight(Math.abs(remaining))} kg altındasın.`}
                </Text>
              )}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {editingId ? "Ölçümü düzenle" : "Yeni kilo kaydı"}
            </Text>

            <View style={styles.formCard}>
              <Text style={styles.inputLabel}>Kilon (kg)</Text>
              <TextInput
                style={styles.formInput}
                value={weightInput}
                onChangeText={setWeightInput}
                placeholder="Örn. 75,5"
                placeholderTextColor={COLORS.muted}
                keyboardType="decimal-pad"
              />

              <Text style={[styles.inputLabel, styles.dateLabel]}>
                Ölçüm tarihi (GG.AA.YYYY)
              </Text>

              <TextInput
                style={styles.formInput}
                value={dateInput}
                onChangeText={setDateInput}
                placeholder="07.12.2026"
                placeholderTextColor={COLORS.muted}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
              />

              <Pressable style={styles.saveButton} onPress={saveWeight}>
                <Text style={styles.saveButtonText}>
                  {editingId ? "Değişiklikleri kaydet" : "Kilo kaydet"}
                </Text>
              </Pressable>

              {editingId && (
                <Pressable
                  style={styles.cancelButton}
                  onPress={cancelEditing}
                >
                  <Text style={styles.cancelButtonText}>
                    Düzenlemeyi iptal et
                  </Text>
                </Pressable>
              )}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Kilo değişim grafiği
            </Text>

            <View style={styles.chartCard}>
              {chartRecords.length === 0 ? (
                <Text style={styles.emptyText}>
                  Grafik oluşturmak için önce kilo kaydı ekle.
                </Text>
              ) : (
                <>
                  <View style={styles.chart}>
                    {chartRecords.map((record) => {
                      const height =
                        24 +
                        ((record.weight - chartMin) / chartRange) * 76;

                      return (
                        <View key={record.id} style={styles.chartColumn}>
                          <Text style={styles.chartValue}>
                            {formatWeight(record.weight)}
                          </Text>

                          <View style={styles.chartBarArea}>
                            <View
                              style={[
                                styles.chartBar,
                                { height },
                              ]}
                            />
                          </View>

                          <Text style={styles.chartDate}>
                            {`${record.date.slice(8, 10)}.${record.date.slice(5, 7)}`}
                          </Text>
                        </View>
                      );
                    })}
                  </View>

                  <Text style={styles.chartHint}>
                    Son 7 ölçümün gösteriliyor.
                  </Text>
                </>
              )}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Ölçüm geçmişim ({records.length})
            </Text>

            {sortedRecords.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>Henüz kayıt yok</Text>
                <Text style={styles.emptyText}>
                  İlk kilo ölçümünü eklediğinde geçmişin burada görünecek.
                </Text>
              </View>
            ) : (
              sortedRecords.map((record) => (
                <View key={record.id} style={styles.recordCard}>
                  <View style={styles.recordInfo}>
                    <Text style={styles.recordWeight}>
                      {formatWeight(record.weight)} kg
                    </Text>
                    <Text style={styles.recordDate}>
                      {formatDate(record.date)}
                    </Text>
                  </View>

                  <View style={styles.recordActions}>
                    <Pressable
                      style={styles.editButton}
                      onPress={() => startEditing(record)}
                    >
                      <Text style={styles.editButtonText}>Düzenle</Text>
                    </Pressable>

                    <Pressable
                      style={styles.deleteButton}
                      onPress={() => deleteRecord(record.id)}
                    >
                      <Text style={styles.deleteButtonText}>Sil</Text>
                    </Pressable>
                  </View>
                </View>
              ))
            )}
          </View>

          <View style={styles.noteCard}>
            <Text style={styles.noteTitle}>Küçük bir hatırlatma</Text>
            <Text style={styles.noteText}>
              Vücut ağırlığı gün içinde su tüketimi, yemekler ve diğer
              etkenlerle değişebilir. Tek bir ölçüm yerine düzenli
              ölçümlerin zaman içindeki eğilimini takip etmek daha
              anlamlıdır.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 45,
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: COLORS.muted,
    fontSize: 14,
  },
  back: {
    color: COLORS.green,
    fontSize: 16,
    fontWeight: "700",
  },
  title: {
    color: COLORS.green,
    fontSize: 30,
    fontWeight: "800",
    marginTop: 25,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
  },
  summaryCard: {
    backgroundColor: COLORS.green,
    borderRadius: 22,
    padding: 20,
    marginTop: 25,
  },
  summaryLabel: {
    color: "#D9E4D9",
    fontSize: 12,
    fontWeight: "600",
  },
  weightRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 5,
  },
  summaryWeight: {
    color: COLORS.white,
    fontSize: 42,
    fontWeight: "800",
  },
  summaryUnit: {
    color: "#D9E4D9",
    fontSize: 16,
    marginLeft: 7,
  },
  summaryHint: {
    color: "#D9E4D9",
    fontSize: 11,
    marginTop: 3,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: "#FFFFFF30",
    marginVertical: 18,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  stat: {
    flex: 1,
  },
  statLabel: {
    color: "#D9E4D9",
    fontSize: 10,
  },
  statValue: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
    marginTop: 5,
  },
  section: {
    marginTop: 27,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 13,
  },
  goalCard: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    padding: 16,
  },
  inputLabel: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: "600",
  },
  goalInputRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 10,
  },
  goalInput: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 12,
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "700",
  },
  goalButton: {
    backgroundColor: COLORS.green,
    paddingHorizontal: 19,
    paddingVertical: 14,
    borderRadius: 12,
  },
  goalButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "800",
  },
  goalHint: {
    color: COLORS.sage,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 11,
  },
  formCard: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    padding: 16,
  },
  formInput: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "700",
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 12,
    marginTop: 8,
  },
  dateLabel: {
    marginTop: 15,
  },
  saveButton: {
    backgroundColor: COLORS.green,
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    marginTop: 17,
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
  },
  cancelButton: {
    padding: 12,
    alignItems: "center",
    marginTop: 5,
  },
  cancelButtonText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  chartCard: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    padding: 16,
  },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
    height: 155,
  },
  chartColumn: {
    flex: 1,
    alignItems: "center",
    height: "100%",
    justifyContent: "flex-end",
  },
  chartValue: {
    color: COLORS.text,
    fontSize: 9,
    fontWeight: "700",
    marginBottom: 5,
  },
  chartBarArea: {
    height: 105,
    justifyContent: "flex-end",
    alignItems: "center",
  },
  chartBar: {
    width: 17,
    backgroundColor: COLORS.sage,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  chartDate: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 7,
  },
  chartHint: {
    color: COLORS.muted,
    fontSize: 10,
    textAlign: "center",
    marginTop: 13,
  },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    padding: 20,
    alignItems: "center",
  },
  emptyTitle: {
    color: COLORS.green,
    fontSize: 14,
    fontWeight: "800",
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 7,
  },
  recordCard: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 15,
    marginBottom: 9,
    flexDirection: "row",
    alignItems: "center",
  },
  recordInfo: {
    flex: 1,
  },
  recordWeight: {
    color: COLORS.green,
    fontSize: 17,
    fontWeight: "800",
  },
  recordDate: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 4,
  },
  recordActions: {
    flexDirection: "row",
    gap: 7,
  },
  editButton: {
    backgroundColor: COLORS.beige,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 9,
  },
  editButtonText: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: "800",
  },
  deleteButton: {
    backgroundColor: "#F8E9E5",
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 9,
  },
  deleteButtonText: {
    color: COLORS.danger,
    fontSize: 10,
    fontWeight: "800",
  },
  noteCard: {
    backgroundColor: COLORS.beige,
    borderRadius: 17,
    padding: 16,
    marginTop: 25,
  },
  noteTitle: {
    color: COLORS.green,
    fontSize: 12,
    fontWeight: "800",
  },
  noteText: {
    color: "#647466",
    fontSize: 11,
    lineHeight: 18,
    marginTop: 7,
  },
});
