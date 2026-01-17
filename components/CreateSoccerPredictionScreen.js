import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../config/API";
import { AuthContext } from "../config/AuthContext";

const BASE_URL = "/services/soccer";

export default function CreateSoccerPredictionsScreen() {
  const { user } = useContext(AuthContext);
  const userId = user?.userId || user?.id;

  const [formData, setFormData] = useState([
    { matchName: "", scorePrediction: "", soccerCode: "" },
  ]);
  const [predictions, setPredictions] = useState([]);
  const [editingPrediction, setEditingPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchPredictions = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const res = await API.get(`${BASE_URL}/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPredictions(res.data || []);
    } catch {
      Alert.alert("Error loading predictions");
    }
  };

  useEffect(() => {
    if (userId) fetchPredictions();
  }, [userId]);

  const startEditing = (prediction) => {
    setEditingPrediction(prediction);
    setFormData(prediction.entries.map((e) => ({ ...e })));
  };

  const deletePrediction = (id) => {
    Alert.alert("Delete?", "This cannot be undone", [
      { text: "Cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const token = await AsyncStorage.getItem("token");
            await API.delete(`${BASE_URL}/${id}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            setPredictions((prev) => prev.filter((p) => p.id !== id));
          } catch {
            Alert.alert("Delete failed");
          }
        },
      },
    ]);
  };

  const handleSubmit = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const payload = { userId, entries: formData };

      if (editingPrediction) {
        const res = await API.put(
          `${BASE_URL}/${editingPrediction.id}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setPredictions((prev) =>
          prev.map((p) => (p.id === editingPrediction.id ? res.data : p))
        );
      } else {
        const res = await API.post(BASE_URL, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPredictions((prev) => [res.data, ...prev]);
      }

      setFormData([{ matchName: "", scorePrediction: "", soccerCode: "" }]);
      setEditingPrediction(null);
    } catch {
      Alert.alert("Save failed");
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* WHITE FORM */}
      <View style={styles.formCard}>
        <Text style={styles.formTitle}>
          {editingPrediction ? "Edit Prediction" : "Create Prediction"}
        </Text>

        {formData.map((f, i) => (
          <View key={i}>
            <TextInput
              style={styles.input}
              placeholder="Match Name"
              placeholderTextColor="#666"
              value={f.matchName}
              onChangeText={(t) => {
                const copy = [...formData];
                copy[i].matchName = t;
                setFormData(copy);
              }}
            />

            <TextInput
              style={styles.input}
              placeholder="Score Prediction"
              placeholderTextColor="#666"
              value={f.scorePrediction}
              onChangeText={(t) => {
                const copy = [...formData];
                copy[i].scorePrediction = t;
                setFormData(copy);
              }}
            />

            <TextInput
              style={styles.input}
              placeholder="Bet Code (optional)"
              placeholderTextColor="#666"
              value={f.soccerCode}
              onChangeText={(t) => {
                const copy = [...formData];
                copy[i].soccerCode = t;
                setFormData(copy);
              }}
            />
          </View>
        ))}

        {/* ADD ENTRY BUTTON */}
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: "#17a2b8", marginTop: 0 }]}
          onPress={() =>
            setFormData((prev) => [
              ...prev,
              { matchName: "", scorePrediction: "", soccerCode: "" },
            ])
          }
        >
          <Text style={styles.saveText}>+ ADD ENTRY</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.saveBtn} onPress={handleSubmit}>
          <Text style={styles.saveText}>
            {editingPrediction ? "UPDATE" : "SAVE"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* PREDICTIONS - ONE PER ROW */}
      {predictions.map((p) => (
        <View key={p.id} style={styles.predictionCard}>
          {p.entries.map((e, i) => (
            <View key={i} style={styles.entryContainer}>
              <Text style={styles.predictionText}>{e.matchName}</Text>
              <Text style={styles.scoreText}>{e.scorePrediction}</Text>
              {e.soccerCode ? (
                <Text style={styles.betCodeText}>Code: {e.soccerCode}</Text>
              ) : null}
            </View>
          ))}

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => startEditing(p)}
            >
              <Text style={styles.actionText}>EDIT</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => deletePrediction(p.id)}
            >
              <Text style={styles.actionText}>DELETE</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: "#0b0b0b", padding: 14 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  /* WHITE FORM */
  formCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 18,
    marginBottom: 20,
  },
  formTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#000",
    textAlign: "center",
    marginBottom: 16,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: "#000",
    marginBottom: 12,
  },
  saveBtn: {
    backgroundColor: "#007bff",
    padding: 16,
    borderRadius: 12,
    marginTop: 10,
  },
  saveText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },

  /* DARK CARDS - NOW ONE PER ROW */
  predictionCard: {
    backgroundColor: "#222",
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    width: "100%",
  },
  entryContainer: {
    marginBottom: 8,
  },
  predictionText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  scoreText: {
    color: "#4CAF50",
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 4,
  },
  betCodeText: {
    color: "#FFD700",
    fontSize: 14,
    fontStyle: "italic",
    backgroundColor: "rgba(255, 215, 0, 0.1)",
    padding: 4,
    borderRadius: 4,
    marginTop: 2,
  },
  actions: {
    flexDirection: "row",
    marginTop: 12,
  },
  editBtn: {
    backgroundColor: "#28a745",
    padding: 12,
    borderRadius: 8,
    marginRight: 8,
    flex: 1,
  },
  deleteBtn: {
    backgroundColor: "#dc3545",
    padding: 12,
    borderRadius: 8,
    marginLeft: 8,
    flex: 1,
  },
  actionText: {
    color: "#fff",
    fontWeight: "700",
    textAlign: "center",
    fontSize: 14,
  },
});
