
import {
    estimateNutrition,
    findUnknownFoods,
} from "@/lib/nutrition";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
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
  white: "#FFFFFF",
  muted: "#899184",
  text: "#26352B",
  beige: "#E8DDC8",
};

const STORAGE_KEY = "@beslenmem_meals_v1";

const mealTypes = [
  "Kahvaltı",
  "Öğle yemeği",
  "Akşam yemeği",
  "Atıştırmalıklar",
];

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

export default function AddMealScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    mealType?: string;
    mealId?: string;
  }>();

  const mealId =
    typeof params.mealId === "string" ? params.mealId : undefined;

  const isEditing = Boolean(mealId);

  const [selectedMeal, setSelectedMeal] = useState(
    mealTypes.includes(params.mealType ?? "")
      ? params.mealType!
      : "Kahvaltı"
  );

  const [foodText, setFoodText] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadingMeal, setLoadingMeal] = useState(isEditing);

  useEffect(() => {
    if (!mealId) {
      setLoadingMeal(false);
      return;
    }

    let active = true;

    const loadMeal = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        const meals: Meal[] = stored ? JSON.parse(stored) : [];

        const meal = meals.find((item) => item.id === mealId);

        if (!meal) {
          Alert.alert(
            "Öğün bulunamadı",
            "Düzenlemek istediğin öğün artık kayıtlı değil.",
            [{ text: "Tamam", onPress: () => router.back() }]
          );
          return;
        }

        if (active) {
          setFoodText(meal.description);
          setSelectedMeal(
            mealTypes.includes(meal.mealType)
              ? meal.mealType
              : "Kahvaltı"
          );
        }
      } catch (error) {
        console.log("Öğün yüklenemedi:", error);

        Alert.alert(
          "Hata",
          "Öğün bilgileri yüklenemedi.",
          [{ text: "Tamam", onPress: () => router.back() }]
        );
      } finally {
        if (active) {
          setLoadingMeal(false);
        }
      }
    };

    loadMeal();

    return () => {
      active = false;
    };
  }, [mealId, router]);

  const nutrition = useMemo(
    () => estimateNutrition(foodText),
    [foodText]
  );

  const unknownFoods = useMemo(
    () => findUnknownFoods(foodText),
    [foodText]
  );

  const hasNutrition =
    nutrition.calories > 0 ||
    nutrition.protein > 0 ||
    nutrition.carbs > 0 ||
    nutrition.fat > 0;

  const saveMeal = async () => {
    if (!foodText.trim()) {
      Alert.alert(
        "Eksik bilgi",
        "Lütfen yediğin yiyecekleri yaz."
      );
      return;
    }

    if (unknownFoods.length > 0) {
      Alert.alert(
        "Bazı yiyecekler tanınamadı",
        `Şu yiyecekleri henüz hesaplayamıyoruz:\n\n${unknownFoods.join(
          "\n"
        )}\n\nLütfen bu yiyecekleri tanınan isimlerle değiştirerek tekrar dene.`
      );
      return;
    }

    if (!hasNutrition) {
      Alert.alert(
        "Besin tanınamadı",
        "Yazdığın yiyecekler henüz besin listemizde bulunmuyor. Lütfen tanınan yiyeceklerle tekrar dene."
      );
      return;
    }

    try {
      setSaving(true);

      const existingData = await AsyncStorage.getItem(STORAGE_KEY);
      const meals: Meal[] = existingData
        ? JSON.parse(existingData)
        : [];

      if (isEditing && mealId) {
        const existingMeal = meals.find(
          (meal) => meal.id === mealId
        );

        if (!existingMeal) {
          Alert.alert(
            "Öğün bulunamadı",
            "Bu öğün artık kayıtlı değil. Değişiklikler kaydedilmedi."
          );
          return;
        }

        const updatedMeals = meals.map((meal) =>
          meal.id === mealId
            ? {
                ...meal,
                mealType: selectedMeal,
                description: foodText.trim(),
                nutrition,
              }
            : meal
        );

        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(updatedMeals)
        );

        Alert.alert(
          "Öğün güncellendi",
          "Öğün bilgilerin başarıyla güncellendi.",
          [{ text: "Tamam", onPress: () => router.back() }]
        );
      } else {
        const newMeal: Meal = {
          id: Date.now().toString(),
          mealType: selectedMeal,
          description: foodText.trim(),
          createdAt: new Date().toISOString(),
          nutrition,
        };

        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify([newMeal, ...meals])
        );

        Alert.alert(
          "Öğün kaydedildi",
          `Tahmini ${nutrition.calories} kcal besin değeri günlük kayıtlarına eklendi.`,
          [{ text: "Tamam", onPress: () => router.back() }]
        );
      }
    } catch (error) {
      console.log("Öğün kaydedilemedi:", error);

      Alert.alert(
        "Hata",
        isEditing
          ? "Öğün güncellenemedi. Tekrar dene."
          : "Öğün kaydedilemedi. Tekrar dene."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loadingMeal) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />

        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.green} />
          <Text style={styles.loadingText}>
            Öğün bilgileri yükleniyor...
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
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={
            Platform.OS === "ios" ? "interactive" : "on-drag"
          }
          automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
        >
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Text style={styles.backText}>‹  Geri</Text>
          </Pressable>

          <Text style={styles.eyebrow}>BESLENME GÜNLÜĞÜ</Text>

          <Text style={styles.title}>
            {isEditing ? "Öğünü düzenle" : "Öğün ekle"}
          </Text>

          <Text style={styles.subtitle}>
            {isEditing
              ? "Öğün bilgilerini güncelleyebilirsin."
              : "Bugün neler yediğini bize anlat."}
          </Text>

          <Text style={styles.label}>
            Hangi öğünü {isEditing ? "düzenliyorsun?" : "ekliyorsun?"}
          </Text>

          <View style={styles.mealTypes}>
            {mealTypes.map((meal) => {
              const active = selectedMeal === meal;

              return (
                <Pressable
                  key={meal}
                  onPress={() => setSelectedMeal(meal)}
                  style={[
                    styles.mealTypeButton,
                    active && styles.mealTypeActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.mealTypeText,
                      active && styles.mealTypeTextActive,
                    ]}
                  >
                    {meal}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.inputCard}>
            <Text style={styles.label}>Neler yedin?</Text>

            <Text style={styles.inputHint}>
              Yiyecekleri ve miktarlarını mümkün olduğunca açık yaz.
            </Text>

            <TextInput
              style={styles.textInput}
              value={foodText}
              onChangeText={setFoodText}
              placeholder="Örn. 2 yumurta, 1 dilim beyaz peynir, 5 zeytin..."
              placeholderTextColor="#A2A99F"
              multiline
              textAlignVertical="top"
              maxLength={1000}
              scrollEnabled
              blurOnSubmit={false}
            />

            <Text style={styles.characterCount}>
              {foodText.length}/1000
            </Text>
          </View>

          {unknownFoods.length > 0 && (
            <View style={styles.warningCard}>
              <Text style={styles.warningTitle}>
                ⚠ Tanınmayan yiyecekler
              </Text>

              <Text style={styles.warningText}>
                Bu yiyecekler henüz besin veritabanımızda bulunmuyor:
              </Text>

              {unknownFoods.map((food, index) => (
                <Text
                  key={`${food}-${index}`}
                  style={styles.warningFood}
                >
                  • {food}
                </Text>
              ))}

              <Text style={styles.warningHint}>
                Eksik hesaplama yapılmaması için bu öğünü şimdilik
                kaydedemezsin.
              </Text>
            </View>
          )}

          <View style={styles.analysisCard}>
            <View style={styles.analysisHeader}>
              <View>
                <Text style={styles.analysisEyebrow}>
                  BESLENME ANALİZİ
                </Text>
                <Text style={styles.analysisTitle}>
                  Tahmini besin değerleri
                </Text>
              </View>

              <Text style={styles.analysisIcon}>✦</Text>
            </View>

            <View style={styles.calorieArea}>
              <Text style={styles.calorieNumber}>
                {nutrition.calories}
              </Text>
              <Text style={styles.calorieUnit}>kcal</Text>
            </View>

            <View style={styles.macroGrid}>
              <View style={styles.macroItem}>
                <Text style={styles.macroValue}>
                  {nutrition.protein} g
                </Text>
                <Text style={styles.macroLabel}>Protein</Text>
              </View>

              <View style={styles.macroItem}>
                <Text style={styles.macroValue}>
                  {nutrition.carbs} g
                </Text>
                <Text style={styles.macroLabel}>Karbonhidrat</Text>
              </View>

              <View style={styles.macroItem}>
                <Text style={styles.macroValue}>
                  {nutrition.fat} g
                </Text>
                <Text style={styles.macroLabel}>Yağ</Text>
              </View>
            </View>

            <Text style={styles.analysisNote}>
              {foodText.trim()
                ? unknownFoods.length > 0
                  ? "Bazı yiyecekler tanınamadığı için bu hesaplama eksik olabilir."
                  : hasNutrition
                    ? "Değerler mevcut besin veri tabanımıza göre tahmin edilmiştir."
                    : "Henüz tanınan bir yiyecek bulunamadı. Miktarlarıyla birlikte bilinen yiyecekleri yazabilirsin."
                : "Yiyeceklerini yazdığında besin değerlerin burada hesaplanacak."}
            </Text>
          </View>

          <Pressable
            onPress={saveMeal}
            disabled={saving}
            style={[
              styles.saveButton,
              saving && styles.disabledButton,
            ]}
          >
            <Text style={styles.saveButtonText}>
              {saving
                ? "Kaydediliyor..."
                : isEditing
                  ? "Değişiklikleri kaydet"
                  : "Öğünü kaydet"}
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 45,
  },
  backButton: {
    alignSelf: "flex-start",
    paddingVertical: 8,
    paddingRight: 15,
    marginBottom: 28,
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
    fontSize: 31,
    fontWeight: "800",
    marginTop: 8,
    letterSpacing: -1,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 7,
    marginBottom: 32,
  },
  label: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "800",
  },
  mealTypes: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
    marginTop: 14,
    marginBottom: 28,
  },
  mealTypeButton: {
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 13,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: "#E8E8DF",
  },
  mealTypeActive: {
    backgroundColor: COLORS.green,
    borderColor: COLORS.green,
  },
  mealTypeText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "600",
  },
  mealTypeTextActive: {
    color: COLORS.white,
  },
  inputCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
  },
  inputHint: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 7,
    lineHeight: 17,
  },
  textInput: {
    minHeight: 155,
    marginTop: 18,
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 22,
    padding: 0,
  },
  characterCount: {
    color: COLORS.muted,
    fontSize: 10,
    textAlign: "right",
  },
  warningCard: {
    backgroundColor: "#FFF4E5",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E8C994",
    padding: 16,
    marginTop: 16,
  },
  warningTitle: {
    color: "#8A5A19",
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 8,
  },
  warningText: {
    color: "#765D3B",
    fontSize: 11,
    lineHeight: 18,
  },
  warningFood: {
    color: "#8A5A19",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 5,
  },
  warningHint: {
    color: "#765D3B",
    fontSize: 10,
    lineHeight: 16,
    marginTop: 10,
  },
  analysisCard: {
    backgroundColor: COLORS.green,
    borderRadius: 20,
    padding: 19,
    marginTop: 20,
  },
  analysisHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  analysisEyebrow: {
    color: "#B8C8B8",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.8,
  },
  analysisTitle: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "700",
    marginTop: 6,
  },
  analysisIcon: {
    color: "#D8C49B",
    fontSize: 25,
  },
  calorieArea: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 23,
    marginBottom: 20,
  },
  calorieNumber: {
    color: COLORS.white,
    fontSize: 43,
    fontWeight: "800",
    letterSpacing: -1.5,
  },
  calorieUnit: {
    color: "#D8C49B",
    fontSize: 14,
    fontWeight: "700",
    marginLeft: 8,
  },
  macroGrid: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.09)",
    borderRadius: 14,
    paddingVertical: 15,
  },
  macroItem: {
    flex: 1,
    alignItems: "center",
  },
  macroValue: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },
  macroLabel: {
    color: "#C4D0C4",
    fontSize: 10,
    marginTop: 6,
  },
  analysisNote: {
    color: "#D5DFD5",
    fontSize: 10,
    lineHeight: 16,
    marginTop: 14,
  },
  saveButton: {
    backgroundColor: COLORS.green,
    paddingVertical: 17,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 25,
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 12,
  },
});
