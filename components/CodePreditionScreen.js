import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  StatusBar,
  Platform,
  StyleSheet,
  Linking,
  Alert,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import API from "../config/API";

/* ================= PROVIDER → URL MAP ================= */
const PROVIDER_URLS = {
  BETWAY: "https://www.betway.co.za",
  SPORTINGBET: "https://www.sportingbet.co.za",
  HOLLYWOOD: "https://www.hollywoodbets.net",
  SUPABETS: "https://www.supabets.com",
  BET365: "https://www.bet365.com",
};

const { width, height } = Dimensions.get("window");
const CARD_MARGIN = 12;
const NUM_COLUMNS = 3;
const BOX_WIDTH = (width - CARD_MARGIN * (NUM_COLUMNS + 1)) / NUM_COLUMNS;
const SLIDER_HEIGHT = 180;

const sliderImages = [
  require("../assets/slide1.jpg"),
  require("../assets/slide2.jpg"),
  require("../assets/slide3.jpg"),
];

const CodePredictionScreen = ({ navigation }) => {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  /* ================= FETCH CODE PREDICTIONS ================= */
  const fetchPredictions = async () => {
    setLoading(true);
    try {
      const response = await API.get("/services/code");
      setPredictions(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Fetch code predictions error:", err);
      setPredictions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPredictions();
  }, []);

  /* ================= AUTO SLIDER ================= */
  useEffect(() => {
    const interval = setInterval(() => {
      const nextIndex = (currentIndex + 1) % sliderImages.length;
      setCurrentIndex(nextIndex);
      scrollRef.current?.scrollTo({
        x: nextIndex * width,
        animated: true,
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [currentIndex]);

  /* ================= OPEN PROVIDER ================= */
  const openProvider = async (provider) => {
    if (!provider) {
      Alert.alert("Unavailable", "No provider linked to this code");
      return;
    }

    const url = PROVIDER_URLS[provider.toUpperCase()];

    if (!url) {
      Alert.alert("Unsupported Provider", `No link for ${provider}`);
      return;
    }

    const supported = await Linking.canOpenURL(url);
    if (supported) {
      Linking.openURL(url);
    } else {
      Alert.alert("Error", "Cannot open provider site");
    }
  };

  /* ================= RENDER GRID ================= */
  const renderPredictionBoxes = () =>
    predictions.map((pred) => (
      <TouchableOpacity
        key={pred.id}
        style={styles.predictionBox}
        activeOpacity={0.8}
        onPress={() => openProvider(pred.provider)}
      >
        <Text style={styles.code}>{pred.code}</Text>

        {pred.provider && (
          <Text style={styles.provider}>{pred.provider}</Text>
        )}

        {pred.description && (
          <Text style={styles.description}>{pred.description}</Text>
        )}

        <Text style={styles.tapHint}>Tap to open provider</Text>

        <Text style={styles.date}>
          {pred.dateCreated
            ? new Date(pred.dateCreated).toLocaleDateString()
            : "N/A"}
        </Text>
      </TouchableOpacity>
    ));

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0b0b0b" />
      <View style={styles.container}>
        {/* ===== SLIDER ===== */}
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          ref={scrollRef}
          style={styles.sliderContainer}
        >
          {sliderImages.map((img, idx) => (
            <Image
              key={idx}
              source={img}
              style={styles.sliderImage}
              resizeMode="cover"
            />
          ))}
        </ScrollView>

        {/* ===== CREATE BUTTON ===== */}
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => navigation.navigate("CreateCode")}
        >
          <Ionicons name="add-circle-outline" size={24} color="#FFD700" />
          <Text style={styles.createButtonText}>Create Code Prediction</Text>
        </TouchableOpacity>

        {/* ===== STATES ===== */}
        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color="#FFD700" />
            <Text style={{ color: "#fff", marginTop: 10 }}>
              Loading predictions...
            </Text>
          </View>
        ) : predictions.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="sad-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No code predictions available</Text>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.predictionGrid}
            showsVerticalScrollIndicator={false}
          >
            {renderPredictionBoxes()}
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
};

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop:
      Platform.OS === "android"
        ? (StatusBar.currentHeight || 24) + 10
        : 16,
    backgroundColor: "#0b0b0b",
  },
  container: {
    flex: 1,
    backgroundColor: "#111",
  },

  sliderContainer: {
    height: SLIDER_HEIGHT,
    marginBottom: 14,
  },
  sliderImage: {
    width: width - 20,
    height: SLIDER_HEIGHT,
    borderRadius: 12,
    marginHorizontal: CARD_MARGIN / 2,
  },

  createButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1c1c1c",
    marginHorizontal: 10,
    marginVertical: 14,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FFD700",
  },
  createButtonText: {
    color: "#FFD700",
    fontWeight: "700",
    fontSize: 18,
    marginLeft: 8,
  },

  loadingWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 50,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 50,
  },
  emptyText: {
    fontSize: 16,
    color: "#ccc",
    marginTop: 16,
  },

  predictionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingBottom: 20,
    minHeight: height - SLIDER_HEIGHT - 120,
  },
  predictionBox: {
    width: BOX_WIDTH,
    height: BOX_WIDTH * 1.6,
    backgroundColor: "#2a2a2a",
    borderRadius: 12,
    padding: 10,
    margin: CARD_MARGIN / 2,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },

  code: {
    fontSize: 20,
    fontWeight: "800",
    color: "#FFD700",
    textAlign: "center",
    marginBottom: 6,
  },
  provider: {
    fontSize: 13,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 4,
    textAlign: "center",
  },
  description: {
    fontSize: 12,
    color: "#ddd",
    textAlign: "center",
    marginBottom: 4,
  },
  tapHint: {
    fontSize: 10,
    color: "#aaa",
    marginTop: 4,
    fontStyle: "italic",
  },
  date: {
    fontSize: 11,
    color: "#bbb",
    textAlign: "center",
    marginTop: 4,
  },
});

export default CodePredictionScreen;
