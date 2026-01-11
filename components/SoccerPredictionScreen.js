import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Dimensions,
  Image,
  TouchableOpacity,
  Platform,
  StatusBar,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import API from '../config/API';

const { width } = Dimensions.get('window');
const CARD_MARGIN = 10;
const SLIDER_HEIGHT = 200;

/* ✅ MAKE SURE THESE IMAGES EXIST */
const sliderImages = [
  require('../assets/slide1.jpg'),
  require('../assets/slide2.jpg'),
  require('../assets/slide3.jpg'),
];

const SoccerPredictionScreen = ({ navigation }) => {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  console.log('⚽ SoccerPredictionScreen loaded');

  /* ======================
     FETCH PREDICTIONS
  ====================== */
  const fetchPredictions = async () => {
    setLoading(true);
    try {
      const response = await API.get('/services/soccer');
      setPredictions(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('❌ Fetch soccer predictions error:', error);
      setPredictions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPredictions();
  }, []);

  /* ======================
     AUTO SLIDER
  ====================== */
  useEffect(() => {
    if (!sliderImages.length) return;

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

  const totalCards = predictions.length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#111" />

      <View style={styles.container}>
        {/* ================= IMAGE SLIDER ================= */}
        {sliderImages.length > 0 && (
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            ref={scrollRef}
            style={styles.imageSlider}
          >
            {sliderImages.map((img, index) => (
              <Image
                key={index}
                source={img}
                style={styles.sliderImage}
                resizeMode="cover"
              />
            ))}
          </ScrollView>
        )}

        {/* ===== CREATE PREDICTION BUTTON ===== */}
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => navigation.navigate('CreatePrediction')}
        >
          <Ionicons name="add-circle-outline" size={24} color="#FFD700" />
          <Text style={styles.createButtonText}>Create Prediction</Text>
        </TouchableOpacity>

        {/* ================= TOTAL COUNT ================= */}
        {!loading && totalCards > 0 && (
          <Text style={styles.globalTotal}>
            Total Predictions: {totalCards}
          </Text>
        )}

        {/* ================= LOADING / CONTENT ================= */}
        {loading ? (
          <ActivityIndicator
            size="large"
            color="#4B7BEC"
            style={{ marginTop: 50 }}
          />
        ) : predictions.length > 0 ? (
          <ScrollView contentContainerStyle={styles.content}>
            {predictions.map((item) => (
              <View key={item.id} style={styles.card}>
                {/* DATE */}
                <Text style={styles.date}>
                  {item.dateCreated
                    ? new Date(item.dateCreated).toLocaleDateString()
                    : 'N/A'}
                </Text>

                {/* TOTAL MATCHES */}
                <Text style={styles.totalCount}>
                  Total Predictions:{' '}
                  {Array.isArray(item.entries) ? item.entries.length : 0}
                </Text>

                {/* TABLE HEADER */}
                <View style={styles.tableHeader}>
                  <Text style={styles.tableHeaderText}>Match</Text>
                  <Text style={styles.tableHeaderText}>Prediction</Text>
                  <Text style={styles.tableHeaderText}>Code</Text>
                </View>

                {/* MATCH ROWS */}
                {Array.isArray(item.entries) && item.entries.length > 0 ? (
                  item.entries.map((match, i) => (
                    <View key={i} style={styles.matchRow}>
                      <Text style={styles.matchName}>
                        {match.matchName || '-'}
                      </Text>
                      <Text style={styles.score}>
                        {match.scorePrediction || '-'}
                      </Text>
                      <Text style={styles.code}>
                        {match.soccerCode || '-'}
                      </Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.emptyInner}>
                    No matches in this prediction
                  </Text>
                )}
              </View>
            ))}
          </ScrollView>
        ) : (
          /* ================= EMPTY STATE ================= */
          <View style={styles.emptyState}>
            <Ionicons name="sad-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>
              No soccer predictions available
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

export default SoccerPredictionScreen;

/* ======================
        STYLES
====================== */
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
    marginHorizontal: 10,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#111',
    paddingBottom: 20,
  },

  imageSlider: {
    height: SLIDER_HEIGHT,
    marginBottom: 12,
  },

  sliderImage: {
    width: width - 20,
    height: SLIDER_HEIGHT,
    borderRadius: 10,
  },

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

  globalTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
    textAlign: 'center',
    marginVertical: 8,
  },

  content: {
    paddingBottom: 20,
  },

  card: {
    width: width - 20,
    marginVertical: 6,
    borderRadius: 12,
    padding: 15,
    backgroundColor: '#000',
    borderLeftWidth: 3,
    borderLeftColor: '#4B7BEC',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    alignSelf: 'center',
  },

  date: {
    fontSize: 10,
    color: '#888',
    textAlign: 'center',
    marginBottom: 4,
  },

  totalCount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFD700',
    textAlign: 'center',
    marginBottom: 6,
  },

  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    marginBottom: 4,
  },

  tableHeaderText: {
    flex: 1,
    fontWeight: 'bold',
    color: '#ccc',
    textAlign: 'center',
    fontSize: 10,
  },

  matchRow: {
    flexDirection: 'row',
    paddingVertical: 2,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },

  matchName: {
    flex: 1,
    color: '#fff',
    textAlign: 'center',
    fontSize: 11,
  },

  score: {
    flex: 1,
    fontWeight: 'bold',
    color: '#4B7BEC',
    textAlign: 'center',
    fontSize: 11,
  },

  code: {
    flex: 1,
    fontWeight: 'bold',
    color: '#FFD700',
    textAlign: 'center',
    fontSize: 11,
  },

  emptyInner: {
    textAlign: 'center',
    color: '#888',
    marginTop: 6,
    fontSize: 12,
  },

  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 100,
  },

  emptyText: {
    fontSize: 16,
    color: '#ccc',
    marginTop: 16,
  },
});
