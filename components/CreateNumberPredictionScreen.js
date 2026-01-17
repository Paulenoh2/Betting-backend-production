import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  Keyboard,
  Platform,
  Dimensions,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../config/API";
import { AuthContext } from "../config/AuthContext";

const { width } = Dimensions.get("window");
const CARD_MARGIN = 8;
const NUM_COLUMNS = 8;
const CARD_WIDTH = (width - CARD_MARGIN * (NUM_COLUMNS + 1)) / NUM_COLUMNS;

const CreateNumberPredictionScreen = () => {
  const { user, loading: authLoading } = useContext(AuthContext);
  const userId = user?.id;

  const [provider, setProvider] = useState("UK49");
  const [numberInput, setNumberInput] = useState("");
  const [numbers, setNumbers] = useState([]);
  const [description, setDescription] = useState("");
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingPrediction, setEditingPrediction] = useState(null);

  // Wait for auth loading
  if (authLoading) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  if (!userId) {
    return (
      <View style={styles.loadingWrap}>
        <Text style={{ color: "#333" }}>Please log in to view predictions.</Text>
      </View>
    );
  }

  // Fetch predictions for logged-in user
  const fetchPredictions = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem("token");
      const { data } = await API.get(`/services/number/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("Fetched predictions for user:", userId, "Data:", data);
      setPredictions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch predictions error:", err);
      setPredictions([]);
      Alert.alert("Error", "Failed to load predictions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPredictions();
  }, [userId]);

  // Add numbers
  const addNumber = () => {
    const trimmed = numberInput.trim();
    if (!trimmed) return Alert.alert("Error", "Enter a number to add.");
    const candidates = trimmed.split(",").map((s) => s.trim()).filter(Boolean);
    const toAdd = [];
    for (const c of candidates) {
      if (!/^\d+$/.test(c)) return Alert.alert("Invalid number", `"${c}" is not valid`);
      const n = parseInt(c, 10);
      if (n < 0 || n > 9999) return Alert.alert("Out of range", `"${n}" must be 0-9999`);
      if (!numbers.includes(n) && !toAdd.includes(n)) toAdd.push(n);
    }
    if (toAdd.length === 0) {
      setNumberInput("");
      return;
    }
    setNumbers((prev) => [...prev, ...toAdd]);
    setNumberInput("");
    Keyboard.dismiss();
  };

  const removeNumber = (val) => setNumbers((prev) => prev.filter((n) => n !== val));

  const validateForm = () => {
    if (!provider) { Alert.alert("Validation", "Please select a provider."); return false; }
    if (numbers.length === 0) { Alert.alert("Validation", "Please add at least one number."); return false; }
    return true;
  };

  // Create or update prediction
  const handleSubmit = async () => {
    if (!validateForm()) return;
    if (!userId) return Alert.alert("Error", "User not logged in");

    const payload = {
      userId,
      provider,
      numbers: numbers.join(","),
      description: description || null,
    };

    try {
      setSubmitting(true);
      const token = await AsyncStorage.getItem("token");
      let res;

      if (editingPrediction) {
        // Update only your own prediction
        res = await API.put(`/services/number/${editingPrediction.id}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPredictions((prev) =>
          prev.map((p) => (p.id === editingPrediction.id ? res.data : p))
        );
        Alert.alert("Success", "Prediction updated successfully");
      } else {
        res = await API.post("/services/number", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPredictions((prev) => [res.data, ...prev]);
        Alert.alert("Success", "Prediction created successfully");
      }

      resetForm();
    } catch (err) {
      console.error("Submit error:", err);
      Alert.alert("Error", `Failed to save prediction: ${err?.response?.data?.message || err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Delete prediction
  const deletePrediction = (id) => {
    Alert.alert("Delete?", "This cannot be undone", [
      { text: "Cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const token = await AsyncStorage.getItem("token");
            await API.delete(`/services/number/${id}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            setPredictions((prev) => prev.filter((p) => p.id !== id));
            Alert.alert("Success", "Prediction deleted successfully");
          } catch (err) {
            Alert.alert("Delete failed", err.message);
          }
        },
      },
    ]);
  };

  // Reset form
  const resetForm = () => {
    setNumbers([]);
    setDescription("");
    setEditingPrediction(null);
    setProvider("UK49");
  };

  // Start editing prediction
  const startEditing = (prediction) => {
    console.log("Starting to edit prediction:", prediction);
    setEditingPrediction(prediction);
    setNumbers(prediction.numbers.split(",").map((n) => parseInt(n, 10)));
    setProvider(prediction.provider || "UK49");
    setDescription(prediction.description || "");
  };

  // Render numbers in a grid
  const renderNumbersGrid = (numbersArray) => {
    const rows = [];
    for (let i = 0; i < numbersArray.length; i += NUM_COLUMNS) {
      const rowNumbers = numbersArray.slice(i, i + NUM_COLUMNS);
      while (rowNumbers.length < NUM_COLUMNS) rowNumbers.push(null);
      rows.push(
        <View key={i} style={styles.numbersRow}>
          {rowNumbers.map((num, index) => (
            <View key={index} style={[styles.numberCard, !num && styles.emptyCard]}>
              {num && <Text style={styles.numberText}>{num}</Text>}
            </View>
          ))}
        </View>
      );
    }
    return rows;
  };

  // Render prediction card - SHOW BUTTONS FOR ALL PREDICTIONS (DEBUG VERSION)
  const renderPredictionItem = ({ item }) => {
    console.log("Rendering prediction item:", item);
    
    return (
      <View style={styles.predictionCard}>
        <View style={styles.predictionHeader}>
          <Text style={styles.providerText}>{item.provider}</Text>
          <Text style={styles.dateText}>
            {item.dateCreated ? new Date(item.dateCreated).toLocaleDateString() : "N/A"}
          </Text>
        </View>

        {renderNumbersGrid(item.numbers.split(",").map((n) => parseInt(n, 10)))}

        {item.description && <Text style={styles.descriptionText}>{item.description}</Text>}

        {/* ALWAYS SHOW BUTTONS FOR DEBUGGING */}
        <View style={styles.actions}>
          <TouchableOpacity 
            style={styles.editBtn} 
            onPress={() => startEditing(item)}
            activeOpacity={0.7}
          >
            <Text style={styles.actionText}>EDIT</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.deleteBtn} 
            onPress={() => deletePrediction(item.id)}
            activeOpacity={0.7}
          >
            <Text style={styles.actionText}>DELETE</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading && predictions.length === 0) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text style={{ marginTop: 12 }}>Loading predictions...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
      {/* FORM */}
      <View style={styles.formCard}>
        <Text style={styles.title}>
          {editingPrediction ? "✏️ Edit Number Prediction" : "🔢 Create Number Prediction"}
        </Text>

        <Text style={styles.label}>Provider*</Text>
        <View style={styles.pickerContainer}>
          <Picker selectedValue={provider} onValueChange={(v) => setProvider(v)}>
            <Picker.Item label="UK49" value="UK49" />
            <Picker.Item label="GosLotto 7/49" value="GosLotto 7/49" />
            <Picker.Item label="PowerBall" value="PowerBall" />
            <Picker.Item label="SA Lotto" value="SA Lotto" />
            <Picker.Item label="EuroMillions" value="EuroMillions" />
          </Picker>
        </View>

        <Text style={styles.label}>Numbers*</Text>
        <View style={styles.row}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            value={numberInput}
            onChangeText={setNumberInput}
            placeholder="Enter a number (or comma-separated)"
            placeholderTextColor="#666"
            keyboardType={Platform.OS === "ios" ? "number-pad" : "numeric"}
            returnKeyType="done"
            onSubmitEditing={addNumber}
          />
          <TouchableOpacity style={styles.addBtn} onPress={addNumber} activeOpacity={0.7}>
            <Text style={styles.addBtnText}>Add</Text>
          </TouchableOpacity>
        </View>

        {numbers.length > 0 && (
          <View style={styles.selectedNumbersContainer}>
            <Text style={styles.selectedNumbersLabel}>Selected Numbers:</Text>
            <View style={styles.numbersGrid}>
              {numbers.map((num, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={styles.selectedNumberCard}
                  onPress={() => removeNumber(num)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.selectedNumberText}>{num}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <Text style={styles.label}>Description (optional)</Text>
        <TextInput
          style={[styles.input, { height: 80 }]}
          value={description}
          onChangeText={setDescription}
          placeholder="Add notes / description"
          placeholderTextColor="#666"
          multiline
        />

        <TouchableOpacity
          style={[styles.saveBtn, submitting && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={submitting}
          activeOpacity={0.7}
        >
          {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Save Prediction</Text>}
        </TouchableOpacity>

        {editingPrediction && (
          <TouchableOpacity 
            style={[styles.cancelBtn, submitting && styles.buttonDisabled]} 
            onPress={resetForm}
            disabled={submitting}
            activeOpacity={0.7}
          >
            <Text style={styles.cancelBtnText}>Cancel Edit</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Predictions List */}
      <Text style={[styles.title, { marginTop: 24, color: "#fff" }]}>
        My Predictions ({predictions.length})
      </Text>
      
      {predictions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No predictions yet. Create one above!</Text>
        </View>
      ) : (
        <FlatList
          data={predictions}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
          renderItem={renderPredictionItem}
          scrollEnabled={false}
          numColumns={1}
          style={{ marginTop: 12 }}
        />
      )}
    </ScrollView>
  );
};

// --- Styles ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0b0b0b", padding: 16 },
  formCard: { backgroundColor: "#fff", borderRadius: 14, padding: 16, marginBottom: 16 },
  title: { fontSize: 20, fontWeight: "700", marginBottom: 12, textAlign: "center", color: "#333" },
  label: { marginTop: 12, marginBottom: 6, fontWeight: "600", color: "#333" },
  pickerContainer: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, overflow: "hidden", backgroundColor: "#fff" },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: "#fff", color: "#333" },
  addBtn: { marginLeft: 8, backgroundColor: "#007bff", paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8, justifyContent: "center", alignItems: "center" },
  addBtnText: { color: "#fff", fontWeight: "600" },
  saveBtn: { marginTop: 20, backgroundColor: "#007bff", paddingVertical: 14, borderRadius: 8, alignItems: "center" },
  cancelBtn: { marginTop: 10, backgroundColor: "#6c757d", paddingVertical: 14, borderRadius: 8, alignItems: "center" },
  cancelBtnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  buttonDisabled: { backgroundColor: "#555", opacity: 0.6 },
  saveText: { color: "#fff", fontWeight: "700", fontSize: 16 },

  selectedNumbersContainer: { marginVertical: 12 },
  selectedNumbersLabel: { fontSize: 14, fontWeight: "600", marginBottom: 8, color: "#333" },
  numbersGrid: { 
    flexDirection: "row", 
    flexWrap: "wrap", 
    gap: 8,
  },
  selectedNumberCard: { 
    backgroundColor: "#333", 
    borderRadius: 8, 
    paddingVertical: 8,
    paddingHorizontal: 12,
    justifyContent: "center", 
    alignItems: "center",
    marginBottom: 8,
  },
  selectedNumberText: { 
    fontSize: 16, 
    fontWeight: "700", 
    color: "#007bff" 
  },

  // For displaying numbers in saved predictions
  numbersRow: { 
    flexDirection: "row", 
    flexWrap: "nowrap", 
    gap: CARD_MARGIN, 
    marginBottom: CARD_MARGIN 
  },
  numberCard: { 
    width: CARD_WIDTH, 
    height: CARD_WIDTH, 
    backgroundColor: "#333", 
    borderRadius: 8, 
    justifyContent: "center", 
    alignItems: "center" 
  },
  emptyCard: { backgroundColor: "transparent" },
  numberText: { fontSize: 16, fontWeight: "700", color: "#007bff" },

  predictionCard: { 
    backgroundColor: "#222", 
    borderRadius: 14, 
    padding: 16, 
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#444",
  },
  predictionHeader: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#444",
  },
  providerText: { fontSize: 18, fontWeight: "700", color: "#FFD700" },
  dateText: { fontSize: 12, color: "#aaa", fontStyle: "italic" },
  descriptionText: { 
    fontSize: 14, 
    color: "#ccc", 
    marginTop: 12, 
    fontStyle: "italic",
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#444",
  },
  actions: { 
    flexDirection: "row", 
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#444",
    gap: 8,
  },
  editBtn: { 
    backgroundColor: "#28a745", 
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8, 
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  deleteBtn: { 
    backgroundColor: "#dc3545", 
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8, 
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  actionText: { 
    color: "#fff", 
    fontWeight: "700", 
    textAlign: "center", 
    fontSize: 16, // Increased font size
    letterSpacing: 1, // Added letter spacing for better visibility
  },
  loadingWrap: { 
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center", 
    backgroundColor: "#fff" 
  },
  emptyContainer: {
    backgroundColor: "#222",
    borderRadius: 12,
    padding: 20,
    marginTop: 12,
    alignItems: "center",
  },
  emptyText: {
    color: "#aaa",
    fontSize: 16,
    textAlign: "center",
    fontStyle: "italic",
  },
});

export default CreateNumberPredictionScreen;