import React, { useState, useEffect, useRef } from 'react';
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
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import API from '../config/API';

const { width, height } = Dimensions.get('window');
const CARD_MARGIN = 12;
const NUM_COLUMNS = 3; // three boxes per row
const BOX_WIDTH = (width - CARD_MARGIN * (NUM_COLUMNS + 1)) / NUM_COLUMNS;
const SLIDER_HEIGHT = 180;

const sliderImages = [
  require('../assets/slide1.jpg'),
  require('../assets/slide2.jpg'),
  require('../assets/slide3.jpg'),
];

const NumbersPredictionScreen = ({ navigation }) => {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  // ===== Fetch Predictions =====
  const fetchPredictions = async () => {
    setLoading(true);
    try {
      const response = await API.get('/services/number');
      setPredictions(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Fetch predictions error:', err);
      setPredictions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPredictions();
  }, []);

  // ===== Slider Auto Scroll =====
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

  // ===== Render prediction boxes =====
  const renderPredictionBoxes = () => {
    return predictions.map(pred => (
      <View key={pred.id} style={styles.predictionBox}>
        <Text style={styles.provider}>{pred.provider || '-'}</Text>
        <Text style={styles.numbers}>{pred.numbers}</Text>
        {pred.description ? (
          <Text style={styles.description}>{pred.description}</Text>
        ) : null}
        <Text style={styles.date}>
          {pred.dateCreated
            ? new Date(pred.dateCreated).toLocaleDateString()
            : 'N/A'}
        </Text>
      </View>
    ));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0b0b0b" />
      <View style={styles.container}>
        {/* ===== Slider ===== */}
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

        {/* ===== Create Prediction Button ===== */}
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => navigation.navigate('CreateNumberPrediction')}
        >
          <Ionicons name="add-circle-outline" size={24} color="#FFD700" />
          <Text style={styles.createButtonText}>Create Prediction</Text>
        </TouchableOpacity>

        {/* ===== Loading / Empty States ===== */}
        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color="#FFD700" />
            <Text style={{ color: '#fff', marginTop: 10 }}>
              Loading predictions...
            </Text>
          </View>
        ) : predictions.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="sad-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No predictions available</Text>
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

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop:
      Platform.OS === 'android'
        ? (StatusBar.currentHeight || 24) + 10
        : 16,
    backgroundColor: '#0b0b0b',
  },
  container: {
    flex: 1,
    backgroundColor: '#111',
  },

  // ===== Slider =====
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

  // ===== Create Button =====
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1c1c1c',
    marginHorizontal: 10,
    marginVertical: 14,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  createButtonText: {
    color: '#FFD700',
    fontWeight: '700',
    fontSize: 18,
    marginLeft: 8,
  },

  // ===== Loading & Empty States =====
  loadingWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#ccc',
    marginTop: 16,
  },

  // ===== Prediction Grid =====
  predictionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    paddingBottom: 20,
    minHeight: height - SLIDER_HEIGHT - 120, // fill full page height
  },
  predictionBox: {
    width: BOX_WIDTH,
    height: BOX_WIDTH * 1.5,
    backgroundColor: '#888888',
    borderRadius: 12,
    padding: 10,
    margin: CARD_MARGIN / 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },

  // ===== Text =====
  provider: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFD700',
    marginBottom: 6,
    textAlign: 'center',
  },
  numbers: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 6,
  },
  description: {
    fontSize: 12,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
    color: '#ccc',
    textAlign: 'center',
  },
});

export default NumbersPredictionScreen;
