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
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../config/API";
import { AuthContext } from "../config/AuthContext";

const CreateCodePredictionScreen = () => {
  const { user, loading: authLoading } = useContext(AuthContext);
  const userId = user?.id;

  const [provider, setProvider] = useState("BETWAY");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingPrediction, setEditingPrediction] = useState(null);

  /* ================= AUTH LOADING ================= */
  if (authLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!userId) {
    return (
      <View style={styles.center}>
        <Text>Please log in to manage predictions.</Text>
      </View>
    );
  }

  /* ================= FETCH PREDICTIONS ================= */
  const fetchPredictions = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem("token");
      const { data } = await API.get(`/services/code/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPredictions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch error:", err);
      Alert.alert("Error", "Failed to load predictions");
      setPredictions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPredictions();
  }, [userId]);

  /* ================= VALIDATION ================= */
  const validateForm = () => {
    if (!provider) {
      Alert.alert("Validation", "Please select a provider");
      return false;
    }
    if (!code.trim()) {
      Alert.alert("Validation", "Please enter a code");
      return false;
    }
    return true;
  };

  /* ================= CREATE / UPDATE ================= */
  const handleSubmit = async () => {
    if (!validateForm()) return;

    const payload = {
      userId,
      provider,
      code: code.trim(),
      description: description || null,
    };

    try {
      setSubmitting(true);
      const token = await AsyncStorage.getItem("token");
      let res;

      if (editingPrediction) {
        res = await API.put(
          `/services/code/${editingPrediction.id}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setPredictions((prev) =>
          prev.map((p) => (p.id === editingPrediction.id ? res.data : p))
        );

        Alert.alert("Success", "Prediction updated successfully");
      } else {
        res = await API.post("/services/code", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setPredictions((prev) => [res.data, ...prev]);
        Alert.alert("Success", "Prediction created successfully");
      }

      resetForm();
    } catch (err) {
      console.error("Submit error:", err);
      Alert.alert(
        "Error",
        err?.response?.data?.message || "Failed to save prediction"
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* ================= DELETE ================= */
  const deletePrediction = (id) => {
    Alert.alert("Delete?", "This cannot be undone", [
      { text: "Cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const token = await AsyncStorage.getItem("token");
            await API.delete(`/services/code/${id}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            setPredictions((prev) => prev.filter((p) => p.id !== id));
            Alert.alert("Deleted", "Prediction removed");
          } catch (err) {
            Alert.alert("Error", "Failed to delete");
          }
        },
      },
    ]);
  };

  /* ================= EDIT ================= */
  const startEditing = (prediction) => {
    setEditingPrediction(prediction);
    setProvider(prediction.provider);
    setCode(prediction.code);
    setDescription(prediction.description || "");
  };

  const resetForm = () => {
    setProvider("BETWAY");
    setCode("");
    setDescription("");
    setEditingPrediction(null);
  };

  /* ================= RENDER CARD ================= */
  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.provider}>{item.provider}</Text>
        <Text style={styles.date}>
          {item.dateCreated
            ? new Date(item.dateCreated).toLocaleDateString()
            : ""}
        </Text>
      </View>

      <Text style={styles.code}>{item.code}</Text>

      {item.description ? (
        <Text style={styles.description}>{item.description}</Text>
      ) : null}

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionBtn, styles.editBtn]}
          onPress={() => startEditing(item)}
        >
          <Text style={styles.actionText}>EDIT</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.deleteBtn]}
          onPress={() => deletePrediction(item.id)}
        >
          <Text style={styles.actionText}>DELETE</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  /* ================= LOADING ================= */
  if (loading && predictions.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  /* ================= UI ================= */
  return (
    <ScrollView style={styles.container}>
      {/* FORM */}
      <View style={styles.form}>
        <Text style={styles.title}>
          {editingPrediction ? "✏️ Edit Code Prediction" : "➕ Create Code Prediction"}
        </Text>

        <Text style={styles.label}>Provider*</Text>
        <View style={styles.pickerWrap}>
          <Picker selectedValue={provider} onValueChange={setProvider}>
            <Picker.Item label="Betway" value="BETWAY" />
            <Picker.Item label="Sportingbet" value="SPORTINGBET" />
            <Picker.Item label="Hollywoodbets" value="HOLLYWOOD" />
            <Picker.Item label="Supabets" value="SUPABETS" />
            <Picker.Item label="Bet365" value="BET365" />
      
           
          </Picker>
        </View>

        <Text style={styles.label}>Code*</Text>
        <TextInput
          style={styles.input}
          value={code}
          onChangeText={setCode}
          placeholder="Enter betting code"
        />

        <Text style={styles.label}>Description (optional)</Text>
        <TextInput
          style={[styles.input, { height: 80 }]}
          value={description}
          onChangeText={setDescription}
          multiline
          placeholder="Notes or description"
        />

        <TouchableOpacity
          style={[styles.saveBtn, submitting && styles.disabled]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveText}>Save</Text>
          )}
        </TouchableOpacity>

        {editingPrediction && (
          <TouchableOpacity style={styles.cancelBtn} onPress={resetForm}>
            <Text style={styles.cancelText}>Cancel Edit</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* LIST */}
      <Text style={styles.listTitle}>
        My Predictions ({predictions.length})
      </Text>

      {predictions.length === 0 ? (
        <Text style={styles.empty}>No predictions yet</Text>
      ) : (
        <FlatList
          data={predictions}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          scrollEnabled={false}
        />
      )}
    </ScrollView>
  );
};

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f4f4", padding: 16 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  form: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  title: { fontSize: 20, fontWeight: "700", marginBottom: 12, textAlign: "center" },
  label: { marginTop: 10, fontWeight: "600" },
  pickerWrap: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    overflow: "hidden",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginTop: 6,
  },

  saveBtn: {
    backgroundColor: "#007bff",
    padding: 14,
    borderRadius: 8,
    marginTop: 16,
    alignItems: "center",
  },
  saveText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  cancelBtn: {
    backgroundColor: "#6c757d",
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: "center",
  },
  cancelText: { color: "#fff", fontWeight: "700" },
  disabled: { opacity: 0.6 },

  listTitle: { fontSize: 18, fontWeight: "700", marginBottom: 10 },
  empty: { textAlign: "center", color: "#666", marginTop: 20 },

  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between" },
  provider: { fontWeight: "700", fontSize: 16 },
  date: { fontSize: 12, color: "#666" },
  code: {
    fontSize: 22,
    fontWeight: "800",
    color: "#007bff",
    marginVertical: 8,
  },
  description: { color: "#555" },

  actions: { flexDirection: "row", marginTop: 12, gap: 8 },
  actionBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  editBtn: { backgroundColor: "#28a745" },
  deleteBtn: { backgroundColor: "#dc3545" },
  actionText: { color: "#fff", fontWeight: "700" },
});

export default CreateCodePredictionScreen;
