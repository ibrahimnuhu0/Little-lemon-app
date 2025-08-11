import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  Image, 
  TouchableOpacity, 
  StyleSheet, 
  ActivityIndicator 
} from 'react-native';
import * as SQLite from 'expo-sqlite';
import { useNavigation } from '@react-navigation/native';

const db = SQLite.openDatabase('little_lemon.db');
const MENU_API_URL = 'https://raw.githubusercontent.com/Meta-Mobile-Developer-PC/Working-With-Data-API/main/capstone.json';
const IMAGE_BASE_URL = 'https://github.com/Meta-Mobile-Developer-PC/Working-With-Data-API/blob/main/images/';

export default function Home() {
  const navigation = useNavigation();

  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const createTable = () => {
    db.transaction(tx => {
      tx.executeSql(
        `CREATE TABLE IF NOT EXISTS menu (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT,
          price REAL,
          description TEXT,
          image TEXT
        );`
      );
    });
  };

  // Insert items into the SQLite table
  const insertMenuItems = (items) => {
    db.transaction(tx => {
      items.forEach(item => {
        tx.executeSql(
          `INSERT INTO menu (name, price, description, image) VALUES (?, ?, ?, ?)`,
          [item.name, item.price, item.description, item.image],
          () => {}, 
          (txObj, error) => { console.log('Insert error', error); }
        );
      });
    });
  };

  // Load menu items from the SQLite DB
  const loadMenuFromDb = () => {
    db.transaction(tx => {
      tx.executeSql(
        'SELECT * FROM menu;',
        [],
        (_, { rows }) => {
          if (rows.length > 0) {
            setMenuItems(rows._array);
            setLoading(false);
          } else {
            // No data, fetch from API
            fetchMenuFromApi();
          }
        },
        (txObj, error) => {
          console.error('Failed to query DB:', error);
          setLoading(false);
        }
      );
    });
  };

  // Fetch menu from remote API
  const fetchMenuFromApi = async () => {
    try {
      const response = await fetch(MENU_API_URL);
      const json = await response.json();
      const items = json.menu;
      setMenuItems(items);
      insertMenuItems(items);
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Run once on component mount
  useEffect(() => {
    createTable();
    loadMenuFromDb();
  }, []);

  // Render each menu item
  const renderMenuItem = ({ item }) => {
    const imageUrl = `${IMAGE_BASE_URL}${item.image}?raw=true`;

    return (
      <View style={styles.menuItem}>
        <Image source={{ uri: imageUrl }} style={styles.image} />
        <View style={styles.menuDetails}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.description}>{item.description}</Text>
          <Text style={styles.price}>${item.price.toFixed(2)}</Text>
        </View>
      </View>
    );
  };

  // Header with logo and avatar
  const Header = () => (
    <View style={styles.header}>
      <Text style={styles.logoText}>Little Lemon</Text>
      <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
        <Image 
          source={{ uri: 'https://upload.wikimedia.org/wikipedia/commons/6/6a/Little_lemon_logo.png' }} 
          style={styles.avatar} 
        />
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#495E57" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header />
      <FlatList
        data={menuItems}
        keyExtractor={(item, index) => item.name + index}
        renderItem={renderMenuItem}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 15 },
  center: { justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
  },
  logoText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#495E57',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  menuItem: {
    flexDirection: 'row',
    marginBottom: 15,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 10,
    overflow: 'hidden',
  },
  image: {
    width: 100,
    height: 100,
  },
  menuDetails: {
    flex: 1,
    padding: 10,
    justifyContent: 'space-between',
  },
  name: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  description: { fontSize: 14, color: '#666' },
  price: { fontSize: 16, color: '#495E57', fontWeight: '600' },
});
