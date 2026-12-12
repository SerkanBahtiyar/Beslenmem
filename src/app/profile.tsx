import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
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
};

const PROFILE_KEY = "@beslenmem_profile_v1";

type Gender = "male" | "female";
type Goal = "lose" | "maintain" | "gain";
type Activity =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "very_active";

type Profile = {
  gender: Gender;
  age: string;
  height: string;
  weight: string;
  activity: Activity;
  goal: Goal;
};

const initialProfile: Profile = {
  gender: "male",
  age: "",
  height: "",
  weight: "",
  activity: "sedentary",
  goal: "maintain",
};

const activityOptions: {
  value: Activity;
  label: string;
  description: string;
}[] = [
  {
    value: "sedentary",
    label: "Hareketsiz",
    description: "Çoğunlukla oturarak, az hareket",
  },
  {
    value: "light",
    label: "Az hareketli",
    description: "Haftada 1-3 gün hafif egzersiz",
  },
  {
    value: "moderate",
    label: "Orta hareketli",
    description: "Haftada 3-5 gün egzersiz",
  },
  {
    value: "active",
    label: "Çok hareketli",
    description: "Haftada 6-7 gün yoğun egzersiz",
  },
  {
    value: "very_active",
    label: "İleri düzey hareketli",
    description: "Çok yoğun egzersiz veya fiziksel iş",
  },
];

const goalOptions: {
  value: Goal;
  label: string;
  description: string;
}[] = [
  {
    value: "lose",
    label: "Kilo vermek",
    description: "Yavaş ve sürdürülebilir kilo kaybı",
  },
  {
    value: "maintain",
    label: "Kilomu korumak",
    description: "Mevcut kilonu korumak",
  },
  {
    value: "gain",
    label: "Kilo almak",
    description: "Kontrollü kilo artışı",
  },
];

const activityFactors: Record<Activity, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

function calculateCalorieTarget(profile: Profile) {
  const age = Number(profile.age);
  const height = Number(profile.height);
  const weight = Number(profile.weight);

  const bmr =
    10 * weight +
    6.25 * height -
    5 * age +
    (profile.gender === "male" ? 5 : -161);

  const maintenance = bmr * activityFactors[profile.activity];

  const adjustment =
    profile.goal === "lose"
      ? -300
      : profile.goal === "gain"
        ? 200
        : 0;

  return Math.round(maintenance + adjustment);
}

function calculateMacroTargets(
  profile: Profile,
  calorieTarget: number
) {
  const weight = Number(profile.weight);

  const proteinFactor =
    profile.goal === "lose" ? 1.8 : 1.6;

  const proteinTarget = Math.round(
    Math.min(
      weight * proteinFactor,
      (calorieTarget * 0.35) / 4
    )
  );

  const fatTarget = Math.round(
    Math.min(
      weight * 0.8,
      (calorieTarget * 0.35) / 9
    )
  );

  const remainingCalories =
    calorieTarget -
    proteinTarget * 4 -
    fatTarget * 9;

  const carbsTarget = Math.max(
    0,
    Math.round(remainingCalories / 4)
  );

  return {
    proteinTarget,
    fatTarget,
    carbsTarget,
  };
}

export default function ProfileScreen() {
  const router = useRouter();

  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProfile() {
      try {
        const saved = await AsyncStorage.getItem(PROFILE_KEY);

        if (saved) {
          const parsed = JSON.parse(saved);

          setProfile({
            ...initialProfile,
            ...parsed,
          });
        }
      } catch (error) {
        console.log("Profil yüklenemedi:", error);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  const updateProfile = (key: keyof Profile, value: string) => {
    setProfile((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const saveProfile = async () => {
    const age = Number(profile.age);
    const height = Number(profile.height);
    const weight = Number(profile.weight);

    if (
      !profile.age.trim() ||
      !profile.height.trim() ||
      !profile.weight.trim() ||
      !Number.isFinite(age) ||
      !Number.isFinite(height) ||
      !Number.isFinite(weight) ||
      age < 18 ||
      age > 100 ||
      height < 100 ||
      height > 250 ||
      weight < 30 ||
      weight > 300
    ) {
      Alert.alert(
        "Bilgileri kontrol et",
        "Yaş, boy ve kilo değerlerini geçerli aralıklarda gir."
      );
      return;
    }

    const calorieTarget = calculateCalorieTarget(profile);

    if (!Number.isFinite(calorieTarget) || calorieTarget < 1000) {
      Alert.alert(
        "Hedef hesaplanamadı",
        "Girdiğin bilgileri kontrol et. Bu hesaplama kişisel tıbbi öneri yerine geçmez."
      );
      return;
    }

    const macroTargets = calculateMacroTargets(
      profile,
      calorieTarget
    );

    try {
      await AsyncStorage.setItem(
        PROFILE_KEY,
        JSON.stringify({
          ...profile,
          calorieTarget,
          ...macroTargets,
        })
      );

      Alert.alert(
        "Profil kaydedildi",
        `Kalori: ${calorieTarget} kcal\nProtein: ${macroTargets.proteinTarget} g\nKarbonhidrat: ${macroTargets.carbsTarget} g\nYağ: ${macroTargets.fatTarget} g`
      );
    } catch (error) {
      Alert.alert("Hata", "Profil bilgileri kaydedilemedi.");
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Profil yükleniyor...</Text>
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
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable onPress={() => router.back()}>
            <Text style={styles.back}>‹ Geri</Text>
          </Pressable>

          <Text style={styles.title}>Profilim</Text>
          <Text style={styles.subtitle}>
            Sana uygun günlük beslenme hedeflerini belirleyelim.
          </Text>

          <Pressable
            style={styles.weightTrackingButton}
            onPress={() => router.push("/weight")}
          >
            <View style={styles.weightTrackingContent}>
              <Text style={styles.weightTrackingTitle}>Kilo Takibim</Text>
              <Text style={styles.weightTrackingDescription}>
                Ölçümlerini kaydet ve hedefindeki ilerlemeyi takip et.
              </Text>
            </View>
            <Text style={styles.weightTrackingArrow}>›</Text>
          </Pressable>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cinsiyet</Text>

            <View style={styles.optionRow}>
              <Pressable
                style={[
                  styles.genderOption,
                  profile.gender === "male" && styles.selectedOption,
                ]}
                onPress={() => updateProfile("gender", "male")}
              >
                <Text
                  style={[
                    styles.optionText,
                    profile.gender === "male" && styles.selectedText,
                  ]}
                >
                  Erkek
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.genderOption,
                  profile.gender === "female" && styles.selectedOption,
                ]}
                onPress={() => updateProfile("gender", "female")}
              >
                <Text
                  style={[
                    styles.optionText,
                    profile.gender === "female" && styles.selectedText,
                  ]}
                >
                  Kadın
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Kişisel bilgilerin</Text>

            <View style={styles.inputCard}>
              <Text style={styles.inputLabel}>Yaş</Text>
              <TextInput
                style={styles.input}
                value={profile.age}
                onChangeText={(value) => updateProfile("age", value)}
                placeholder="Örn. 25"
                placeholderTextColor={COLORS.muted}
                keyboardType="number-pad"
                maxLength={3}
              />
            </View>

            <View style={styles.inputCard}>
              <Text style={styles.inputLabel}>Boy (cm)</Text>
              <TextInput
                style={styles.input}
                value={profile.height}
                onChangeText={(value) => updateProfile("height", value)}
                placeholder="Örn. 175"
                placeholderTextColor={COLORS.muted}
                keyboardType="number-pad"
                maxLength={3}
              />
            </View>

            <View style={styles.inputCard}>
              <Text style={styles.inputLabel}>Mevcut kilo (kg)</Text>
              <TextInput
                style={styles.input}
                value={profile.weight}
                onChangeText={(value) => updateProfile("weight", value)}
                placeholder="Örn. 75"
                placeholderTextColor={COLORS.muted}
                keyboardType="decimal-pad"
                maxLength={6}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Aktivite düzeyin</Text>

            {activityOptions.map((option) => (
              <Pressable
                key={option.value}
                style={[
                  styles.choiceCard,
                  profile.activity === option.value &&
                    styles.selectedChoice,
                ]}
                onPress={() => updateProfile("activity", option.value)}
              >
                <View style={styles.choiceContent}>
                  <Text
                    style={[
                      styles.choiceTitle,
                      profile.activity === option.value &&
                        styles.selectedText,
                    ]}
                  >
                    {option.label}
                  </Text>
                  <Text style={styles.choiceDescription}>
                    {option.description}
                  </Text>
                </View>

                <View
                  style={[
                    styles.radio,
                    profile.activity === option.value && styles.radioSelected,
                  ]}
                />
              </Pressable>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Kilo hedefin</Text>

            {goalOptions.map((option) => (
              <Pressable
                key={option.value}
                style={[
                  styles.choiceCard,
                  profile.goal === option.value && styles.selectedChoice,
                ]}
                onPress={() => updateProfile("goal", option.value)}
              >
                <View style={styles.choiceContent}>
                  <Text
                    style={[
                      styles.choiceTitle,
                      profile.goal === option.value && styles.selectedText,
                    ]}
                  >
                    {option.label}
                  </Text>
                  <Text style={styles.choiceDescription}>
                    {option.description}
                  </Text>
                </View>

                <View
                  style={[
                    styles.radio,
                    profile.goal === option.value && styles.radioSelected,
                  ]}
                />
              </Pressable>
            ))}
          </View>

          <View style={styles.noteCard}>
            <Text style={styles.noteTitle}>Bilgilendirme</Text>
            <Text style={styles.noteText}>
              Kalori ve makro hedeflerin yaş, boy, kilo, cinsiyet,
              aktivite düzeyi ve seçtiğin hedefe göre tahmin edilir.
              Gerçek ihtiyaç kişiden kişiye değişebilir. Bu değerler
              tıbbi öneri değildir.
            </Text>
          </View>

          <Pressable style={styles.saveButton} onPress={saveProfile}>
            <Text style={styles.saveButtonText}>Profilimi kaydet</Text>
          </Pressable>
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
    paddingBottom: 40,
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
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
  weightTrackingButton: {
    backgroundColor: COLORS.green,
    borderRadius: 17,
    padding: 17,
    marginTop: 22,
    flexDirection: "row",
    alignItems: "center",
  },
  weightTrackingContent: {
    flex: 1,
  },
  weightTrackingTitle: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "800",
  },
  weightTrackingDescription: {
    color: "#D9E4D9",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
  },
  weightTrackingArrow: {
    color: COLORS.white,
    fontSize: 28,
    marginLeft: 10,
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
  optionRow: {
    flexDirection: "row",
    gap: 10,
  },
  genderOption: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  selectedOption: {
    backgroundColor: COLORS.green,
    borderColor: COLORS.green,
  },
  optionText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "700",
  },
  selectedText: {
    color: COLORS.white,
  },
  inputCard: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 10,
  },
  inputLabel: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: "600",
  },
  input: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "700",
    paddingVertical: 7,
  },
  choiceCard: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 15,
    marginBottom: 9,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  selectedChoice: {
    backgroundColor: COLORS.green,
    borderColor: COLORS.green,
  },
  choiceContent: {
    flex: 1,
  },
  choiceTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "800",
  },
  choiceDescription: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 5,
  },
  radio: {
    width: 19,
    height: 19,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.muted,
    marginLeft: 12,
  },
  radioSelected: {
    backgroundColor: COLORS.peach,
    borderColor: COLORS.peach,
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
  saveButton: {
    backgroundColor: COLORS.green,
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    marginTop: 20,
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },
});