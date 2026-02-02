import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import * as SQLite from 'expo-sqlite';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  Image,
  Modal, SafeAreaView, StyleSheet,
  Text, TextInput, TouchableOpacity, View
} from 'react-native';


const { width } = Dimensions.get('window');
const COLUMN_WIDTH = (width - 48) / 2; // Calculate width for 2 columns

export default function IndexScreen() {
  const router = useRouter();
  const [db, setDb] = useState(null);
  const [clients, setClients] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [newName, setNewName] = useState('');


// This runs every time you navigate back to the Index screen
useFocusEffect(
  useCallback(() => {
    if (db) loadClients();
  }, [db])
);
  useEffect(() => {

    async function setup() {

      const database = await SQLite.openDatabaseAsync('travel_agent.db');

      await database.execAsync(`

        CREATE TABLE IF NOT EXISTS clients (

          id INTEGER PRIMARY KEY AUTOINCREMENT,

          name TEXT NOT NULL,

          image_uri TEXT,

          metadata TEXT

        );

      `);

      setDb(database);

    }

    setup();

  }, []);



  useEffect(() => { if (db) loadClients(); }, [db]);

  const loadClients = async () => {
    const allRows = await db.getAllAsync('SELECT * FROM clients ORDER BY id DESC');
    setClients(allRows);
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddClient = async () => {
    if (!newName.trim() || !db) return;
    await db.runAsync('INSERT INTO clients (name, metadata) VALUES (?, ?)', [newName, '{}']);
    setNewName('');
    setModalVisible(false);
    loadClients();
  };
  const deleteClient = async (id, name) => {
  Alert.alert(
    "Delete Client",
    `Are you sure you want to delete ${name}? This will remove all their data and photos.`,
    [
      { text: "Cancel", style: "cancel" },
      { 
        text: "Delete", 
        style: "destructive", 
        onPress: async () => {
          await db.runAsync('DELETE FROM clients WHERE id = ?', [id]);
          loadClients(); // Refresh the list
        } 
      }
    ]
  );
};

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Clients</Text>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color="#94a3b8" />
          <TextInput 
            style={styles.searchInput} 
            placeholder="Search..." 
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <FlatList
        data={filteredClients}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2} // 🔥 Sets the grid to 2 columns
        columnWrapperStyle={styles.row}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.clientCard} 
            onPress={() => router.push({
              pathname: '/details',
              params: { clientId: item.id }

            })
            }
            onLongPress={() => deleteClient(item.id, item.name)} // 2. Add the Long Press trigger
  delayLongPress={500} // Optional: user must hold for half a second
            >
            
            {/* Image Box */}
            <View style={styles.imageBox}>
              {item.image_uri ? (
                <Image source={{ uri: item.image_uri }} style={styles.clientImage} />
              ) : (
                <View style={styles.placeholderImage}>
                   <Text style={styles.avatarText}>{item.name[0].toUpperCase()}</Text>
                </View>
              )}
            </View>

            <View style={styles.infoBox}>
              <Text style={styles.clientName} numberOfLines={1}>{item.name}</Text>
              <Ionicons name="chevron-forward-circle" size={18} color="#3b82f6" />
            </View>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Ionicons name="add" size={32} color="white" />
      </TouchableOpacity>

      {/* Modal remains same as your snippet */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TextInput style={styles.input} placeholder="Client Name" value={newName} onChangeText={setNewName} autoFocus />
            <TouchableOpacity style={styles.addBtn} onPress={handleAddClient}><Text style={{color:'white', fontWeight:'bold'}}>Create Client</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => setModalVisible(false)}><Text style={{textAlign:'center', marginTop:15, color:'gray'}}>Cancel</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { padding: 20, paddingTop: 60, backgroundColor: '#fff' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 15 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f1f5f9', paddingHorizontal: 15, borderRadius: 10, height: 40 },
  searchInput: { flex: 1, marginLeft: 8 },
  
  // Grid Styles
  row: { justifyContent: 'space-between' },
  clientCard: { 
    backgroundColor: '#fff', 
    width: COLUMN_WIDTH, 
    borderRadius: 15, 
    marginTop: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1
  },
  imageBox: { width: '100%', height: 120, backgroundColor: '#e2e8f0' },
  clientImage: { width: '100%', height: '100%' },
  placeholderImage: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center', backgroundColor: '#dbeafe' },
  avatarText: { fontSize: 30, fontWeight: 'bold', color: '#3b82f6' },
  
  infoBox: { padding: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  clientName: { fontSize: 16, fontWeight: '600', flex: 1, marginRight: 5 },

  fab: { position: 'absolute', bottom: 30, right: 30, width: 60, height: 60, borderRadius: 30, backgroundColor: '#3b82f6', justifyContent: 'center', alignItems: 'center', elevation: 5 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', backgroundColor: 'white', padding: 25, borderRadius: 25 },
  input: { borderBottomWidth: 1, borderColor: '#e2e8f0', marginBottom: 25, padding: 10, fontSize: 18 },
  addBtn: { backgroundColor: '#3b82f6', padding: 15, borderRadius: 12, alignItems: 'center' }
});