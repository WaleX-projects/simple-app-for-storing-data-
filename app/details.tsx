import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker'; // Added ImagePicker
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as SQLite from 'expo-sqlite';
import React, { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'; // Added Image

export default function DetailScreen() {
  const { clientId } = useLocalSearchParams();
  const router = useRouter();  
  const [db, setDb] = useState(null);
  const [client, setClient] = useState(null);
  const [metadata, setMetadata] = useState({});
  const [image, setImage] = useState(null); // Added state for image
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');

  useEffect(() => {
    async function init() {
      const database = await SQLite.openDatabaseAsync('travel_agent.db');
      setDb(database);
      const result = await database.getFirstAsync('SELECT * FROM clients WHERE id = ?', [clientId]);
      if (result) {
        setClient(result);
        setMetadata(JSON.parse(result.metadata || '{}'));
        setImage(result.image_uri); // Load image from DB
      }
    }
    init();
  }, [clientId]);

  // --- NEW: Camera Logic ---
  const pickImage = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      alert('We need camera permissions to make this work!');
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setImage(uri);
      await db.runAsync('UPDATE clients SET image_uri = ? WHERE id = ?', [uri, clientId]);
    }
  };

  const saveMetadata = async (updated) => {
    await db.runAsync('UPDATE clients SET metadata = ? WHERE id = ?', [JSON.stringify(updated), clientId]);
    setMetadata(updated);
  };

  const addField = () => {
    if (!newKey || !newValue) return;
    saveMetadata({ ...metadata, [newKey]: newValue });
    setNewKey(''); setNewValue('');
  };

  const removeField = (key) => {
    const updated = { ...metadata };
    delete updated[key];
    saveMetadata(updated);
  };

  if (!client) return null;

  return (
    <View style={styles.container}>
      {/* Header with Back Button */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>
        <Text style={styles.clientName}>{client.name}</Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* NEW: Profile Image Section */}
        <View style={styles.imageSection}>
          <View style={styles.imageWrapper}>
            {image ? (
              <Image source={{ uri: image }} style={styles.profileImage} />
            ) : (
              <Ionicons name="person" size={60} color="#cbd5e1" />
            )}
          </View>
          <TouchableOpacity style={styles.cameraCircle} onPress={pickImage}>
            <Ionicons name="camera" size={20} color="white" />
          </TouchableOpacity>
        </View>

        <View style={{ padding: 20 }}>
          <Text style={styles.sectionTitle}>Client Details</Text>
          {Object.entries(metadata).map(([key, val]) => (
            <View key={key} style={styles.kvRow}>
              <View>
                <Text style={styles.keyLabel}>{key}</Text>
                <Text style={styles.valueText}>{val}</Text>
              </View>
              <TouchableOpacity onPress={() => removeField(key)}>
                <Ionicons name="trash" color="#ef4444" size={18}/>
              </TouchableOpacity>
            </View>
          ))}

          <View style={styles.addFieldBox}>
            <Text style={styles.addTitle}>Add Custom Information</Text>
            <TextInput placeholder="Label (e.g. Passport)" value={newKey} onChangeText={setNewKey} style={styles.input} />
            <TextInput placeholder="Value" value={newValue} onChangeText={setNewValue} style={styles.input} />
            <TouchableOpacity onPress={addField} style={styles.addBtn}>
              <Text style={{color:'white', fontWeight: 'bold'}}>Add to Profile</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20, backgroundColor: 'white' },
  clientName: { fontSize: 22, fontWeight: 'bold', marginLeft: 15 },
  
  // Image Styles
  imageSection: { alignItems: 'center', marginTop: 20 },
  imageWrapper: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#e2e8f0', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', borderWidth: 3, borderColor: 'white' },
  profileImage: { width: '100%', height: '100%' },
  cameraCircle: { position: 'absolute', bottom: 0, right: '35%', backgroundColor: '#3b82f6', width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: 'white' },

  sectionTitle: { fontSize: 14, fontWeight: 'bold', color: '#64748b', marginBottom: 10, textTransform: 'uppercase' },
  kvRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'white', padding: 15, borderRadius: 12, marginBottom: 10, elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05 },
  keyLabel: { fontSize: 11, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 'bold' },
  valueText: { fontSize: 16, color: '#1e293b' },
  
  addFieldBox: { marginTop: 20, padding: 15, backgroundColor: '#eff6ff', borderRadius: 15, borderWidth: 1, borderColor: '#dbeafe' },
  addTitle: { fontSize: 14, fontWeight: 'bold', color: '#1e40af', marginBottom: 10 },
  input: { backgroundColor: 'white', padding: 12, borderRadius: 8, marginBottom: 10, borderWidth: 1, borderColor: '#bfdbfe' },
  addBtn: { backgroundColor: '#3b82f6', padding: 14, borderRadius: 8, alignItems: 'center' }
});