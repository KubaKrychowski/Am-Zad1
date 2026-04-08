import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SectionList,
  Modal,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';

const PURPLE = '#6C63FF';
const LIGHT_GRAY = '#F4F4F8';
const DARK = '#1A1A2E';

const SHOPS = ['Biedronka', 'Lidl', 'Żabka', 'Carrefour', 'Aldi', 'Inny'];

const initialProducts = [
  { id: '1', name: 'Mleko', price: '3.99', shop: 'Biedronka', bought: false },
  { id: '2', name: 'Chleb', price: '4.50', shop: 'Lidl', bought: false },
  { id: '3', name: 'Masło', price: '8.99', shop: 'Biedronka', bought: true },
];

// ── Własny dropdown (bez natywnych modułów) ──────────────────────────────────
function Dropdown({ options, value, onChange, placeholder }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TouchableOpacity
        style={styles.dropdownBtn}
        onPress={() => setOpen(true)}
        activeOpacity={0.8}
      >
        <Text style={styles.dropdownBtnText}>{value || placeholder}</Text>
        <Text style={styles.dropdownArrow}>▾</Text>
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade">
        <TouchableOpacity
          style={styles.dropdownOverlay}
          activeOpacity={1}
          onPress={() => setOpen(false)}
        >
          <View style={styles.dropdownMenu}>
            <ScrollView>
              {options.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[
                    styles.dropdownItem,
                    opt === value && styles.dropdownItemActive,
                  ]}
                  onPress={() => {
                    onChange(opt);
                    setOpen(false);
                  }}
                >
                  <Text
                    style={[
                      styles.dropdownItemText,
                      opt === value && styles.dropdownItemTextActive,
                    ]}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}
// ────────────────────────────────────────────────────────────────────────────

export default function App() {
  const [products, setProducts] = useState(initialProducts);

  // stan modala dodawania
  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [shop, setShop] = useState(SHOPS[0]);

  // filtry
  const [filterShop, setFilterShop] = useState('Wszystkie');
  const [filterMaxPrice, setFilterMaxPrice] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // ── Filtrowanie ────────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return products.filter((p) => {
      const shopMatch = filterShop === 'Wszystkie' || p.shop === filterShop;
      const priceMatch =
        filterMaxPrice === '' ||
        parseFloat(p.price) <= parseFloat(filterMaxPrice);
      return shopMatch && priceMatch;
    });
  }, [products, filterShop, filterMaxPrice]);

  // ── Sekcje SectionList ─────────────────────────────────────────────────────
  const sections = useMemo(() => {
    const toBuy = filtered.filter((p) => !p.bought);
    const bought = filtered.filter((p) => p.bought);
    const result = [];
    if (toBuy.length > 0) result.push({ title: 'Do kupienia', data: toBuy });
    if (bought.length > 0) result.push({ title: 'Kupione ✓', data: bought });
    return result;
  }, [filtered]);

  // ── Dodawanie ──────────────────────────────────────────────────────────────
  const addProduct = () => {
    if (!name.trim()) {
      Alert.alert('Błąd', 'Podaj nazwę produktu.');
      return;
    }
    const parsedPrice = parseFloat(price.replace(',', '.'));
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      Alert.alert('Błąd', 'Podaj prawidłową cenę (np. 3.99).');
      return;
    }
    const newProduct = {
      id: Date.now().toString(),
      name: name.trim(),
      price: parsedPrice.toFixed(2),
      shop,
      bought: false,
    };
    setProducts((prev) => [newProduct, ...prev]);
    setName('');
    setPrice('');
    setShop(SHOPS[0]);
    setModalVisible(false);
  };

  // ── Usuwanie ───────────────────────────────────────────────────────────────
  const deleteProduct = (id) => {
    Alert.alert('Usuń produkt', 'Czy na pewno chcesz usunąć ten produkt?', [
      { text: 'Anuluj', style: 'cancel' },
      {
        text: 'Usuń',
        style: 'destructive',
        onPress: () => setProducts((prev) => prev.filter((p) => p.id !== id)),
      },
    ]);
  };

  // ── Zaznaczanie jako kupione ───────────────────────────────────────────────
  const toggleBought = (id) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, bought: !p.bought } : p))
    );
  };

  // ── Render elementu listy ──────────────────────────────────────────────────
  const renderItem = ({ item }) => (
    <View style={[styles.item, item.bought && styles.itemBought]}>
      <TouchableOpacity
        style={[styles.checkBox, item.bought && styles.checkBoxDone]}
        onPress={() => toggleBought(item.id)}
      >
        <Text style={styles.checkMark}>{item.bought ? '✓' : ''}</Text>
      </TouchableOpacity>

      <View style={styles.itemInfo}>
        <Text style={[styles.itemName, item.bought && styles.itemNameBought]}>
          {item.name}
        </Text>
        <Text style={styles.itemDetails}>
          {item.shop} • {parseFloat(item.price).toFixed(2)} zł
        </Text>
      </View>

      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() => deleteProduct(item.id)}
      >
        <Text style={styles.deleteBtnText}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  const renderSectionHeader = ({ section }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>{section.title}</Text>
    </View>
  );

  // ── Render główny ──────────────────────────────────────────────────────────
  return (
    <SafeAreaProvider>
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar style="light" />

      {/* ── Nagłówek ── */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Lista Zakupów</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.filterToggleBtn}
            onPress={() => setShowFilters((v) => !v)}
          >
            <Text style={styles.filterToggleBtnText}>
              {showFilters ? 'Ukryj' : 'Filtry'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.addBtnText}>+ Dodaj</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Panel filtrów ── */}
      {showFilters && (
        <View style={styles.filtersPanel}>
          <Text style={styles.filterLabel}>Sklep:</Text>
          <Dropdown
            options={['Wszystkie', ...SHOPS]}
            value={filterShop}
            onChange={setFilterShop}
            placeholder="Wybierz sklep"
          />

          <Text style={styles.filterLabel}>Maks. cena (zł):</Text>
          <TextInput
            style={styles.filterInput}
            placeholder="np. 10.00"
            keyboardType="numeric"
            value={filterMaxPrice}
            onChangeText={setFilterMaxPrice}
          />

          <TouchableOpacity
            style={styles.clearBtn}
            onPress={() => {
              setFilterShop('Wszystkie');
              setFilterMaxPrice('');
            }}
          >
            <Text style={styles.clearBtnText}>Wyczyść filtry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ── SectionList ── */}
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Brak produktów. Dodaj pierwszy!</Text>
        }
        contentContainerStyle={sections.length === 0 && styles.emptyContainer}
      />

      {/* ── Modal: dodaj produkt ── */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Nowy produkt</Text>

            <Text style={styles.inputLabel}>Nazwa</Text>
            <TextInput
              style={styles.input}
              placeholder="np. Mleko"
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.inputLabel}>Cena (zł)</Text>
            <TextInput
              style={styles.input}
              placeholder="np. 3.99"
              keyboardType="numeric"
              value={price}
              onChangeText={setPrice}
            />

            <Text style={styles.inputLabel}>Sklep</Text>
            <Dropdown
              options={SHOPS}
              value={shop}
              onChange={setShop}
              placeholder="Wybierz sklep"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.cancelBtn]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Anuluj</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.confirmBtn]}
                onPress={addProduct}
              >
                <Text style={styles.confirmBtnText}>Dodaj</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
    </SafeAreaProvider>
  );
}

// ── Style ────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: LIGHT_GRAY },

  // Header
  header: {
    backgroundColor: PURPLE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  headerButtons: { flexDirection: 'row', gap: 8 },
  filterToggleBtn: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  filterToggleBtnText: { color: '#fff', fontWeight: '600' },
  addBtn: {
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addBtnText: { color: PURPLE, fontWeight: '700' },

  // Filtry
  filtersPanel: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  filterLabel: { fontSize: 13, fontWeight: '600', color: '#555', marginTop: 8, marginBottom: 4 },
  filterInput: {
    borderWidth: 1,
    borderColor: '#CCC',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: LIGHT_GRAY,
    fontSize: 14,
  },
  clearBtn: { marginTop: 10, alignSelf: 'flex-end' },
  clearBtnText: { color: PURPLE, fontWeight: '600' },

  // Section header
  sectionHeader: {
    backgroundColor: '#E8E6FF',
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginTop: 8,
  },
  sectionHeaderText: { fontWeight: '700', color: PURPLE, fontSize: 13 },

  // Produkt
  item: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
    marginTop: 8,
    borderRadius: 12,
    padding: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  itemBought: { opacity: 0.5 },
  checkBox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: PURPLE,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkBoxDone: { backgroundColor: PURPLE },
  checkMark: { color: '#fff', fontWeight: '700', fontSize: 14 },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 16, fontWeight: '600', color: DARK },
  itemNameBought: { textDecorationLine: 'line-through', color: '#999' },
  itemDetails: { fontSize: 12, color: '#777', marginTop: 2 },
  deleteBtn: {
    padding: 6,
    backgroundColor: '#FFE5E5',
    borderRadius: 8,
    marginLeft: 8,
  },
  deleteBtnText: { color: '#E53935', fontWeight: '700' },

  // Pusty stan
  emptyContainer: { flex: 1, justifyContent: 'center' },
  emptyText: { textAlign: 'center', color: '#999', fontSize: 16, marginTop: 60 },

  // Modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: DARK,
    marginBottom: 16,
    textAlign: 'center',
  },
  inputLabel: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#CCC',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
    fontSize: 15,
    backgroundColor: LIGHT_GRAY,
  },
  modalButtons: { flexDirection: 'row', gap: 12, marginTop: 16 },
  modalBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelBtn: { backgroundColor: LIGHT_GRAY },
  cancelBtnText: { color: '#555', fontWeight: '600', fontSize: 15 },
  confirmBtn: { backgroundColor: PURPLE },
  confirmBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  // Dropdown
  dropdownBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CCC',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
    backgroundColor: LIGHT_GRAY,
  },
  dropdownBtnText: { fontSize: 15, color: DARK },
  dropdownArrow: { fontSize: 14, color: '#888' },
  dropdownOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  dropdownMenu: {
    backgroundColor: '#fff',
    borderRadius: 14,
    maxHeight: 280,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
  dropdownItem: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  dropdownItemActive: { backgroundColor: '#F0EEFF' },
  dropdownItemText: { fontSize: 15, color: DARK },
  dropdownItemTextActive: { color: PURPLE, fontWeight: '700' },
});
