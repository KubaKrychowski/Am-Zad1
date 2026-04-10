import React, { useReducer, useMemo } from 'react';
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

const NEON = '#00FFB3';
const BG = '#0A0A0A';
const CARD = '#161616';
const SURFACE = '#1E1E1E';
const TEXT = '#F0F0F0';
const MUTED = '#555555';

const SHOPS = ['Biedronka', 'Lidl', 'Żabka', 'Carrefour', 'Aldi', 'Inny'];

const initialState = {
  products: [],
  modalVisible: false,
  name: '',
  price: '',
  shop: SHOPS[0],
  filterShop: 'Wszystkie',
  filterMinPrice: '',
  filterMaxPrice: '',
  showFilters: false,
};

function reducer(state, action) {
  switch (action.type) {
    case 'ADD_PRODUCT':
      return {
        ...state,
        products: [action.payload, ...state.products],
        modalVisible: false,
        name: '',
        price: '',
        shop: SHOPS[0],
      };
    case 'DELETE_PRODUCT':
      return {
        ...state,
        products: state.products.filter((p) => p.id !== action.payload),
      };
    case 'TOGGLE_BOUGHT':
      return {
        ...state,
        products: state.products.map((p) =>
          p.id === action.payload ? { ...p, bought: !p.bought } : p
        ),
      };
    case 'OPEN_MODAL':
      return { ...state, modalVisible: true };
    case 'CLOSE_MODAL':
      return { ...state, modalVisible: false, name: '', price: '', shop: SHOPS[0] };
    case 'SET_NAME':
      return { ...state, name: action.payload };
    case 'SET_PRICE':
      return { ...state, price: action.payload };
    case 'SET_SHOP':
      return { ...state, shop: action.payload };
    case 'SET_FILTER_SHOP':
      return { ...state, filterShop: action.payload };
    case 'SET_FILTER_MIN_PRICE':
      return { ...state, filterMinPrice: action.payload };
    case 'SET_FILTER_MAX_PRICE':
      return { ...state, filterMaxPrice: action.payload };
    case 'CLEAR_FILTERS':
      return { ...state, filterShop: 'Wszystkie', filterMinPrice: '', filterMaxPrice: '' };
    case 'TOGGLE_FILTERS':
      return { ...state, showFilters: !state.showFilters };
    default:
      return state;
  }
}

function Dropdown({ options, value, onChange, placeholder }) {
  const [open, setOpen] = React.useState(false);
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

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { products, modalVisible, name, price, shop, filterShop, filterMinPrice, filterMaxPrice, showFilters } = state;

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const shopMatch = filterShop === 'Wszystkie' || p.shop === filterShop;
      const val = parseFloat(p.price);
      const minMatch = filterMinPrice === '' || val >= parseFloat(filterMinPrice);
      const maxMatch = filterMaxPrice === '' || val <= parseFloat(filterMaxPrice);
      return shopMatch && minMatch && maxMatch;
    });
  }, [products, filterShop, filterMinPrice, filterMaxPrice]);

  const sections = useMemo(() => {
    const toBuy = filtered.filter((p) => !p.bought);
    const bought = filtered.filter((p) => p.bought);
    const result = [];
    if (toBuy.length > 0) result.push({ title: 'Do kupienia', data: toBuy });
    if (bought.length > 0) result.push({ title: 'Kupione ✓', data: bought });
    return result;
  }, [filtered]);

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
    dispatch({
      type: 'ADD_PRODUCT',
      payload: {
        id: Date.now().toString(),
        name: name.trim(),
        price: parsedPrice.toFixed(2),
        shop,
        bought: false,
      },
    });
  };

  const deleteProduct = (id) => {
    Alert.alert('Usuń produkt', 'Czy na pewno chcesz usunąć ten produkt?', [
      { text: 'Anuluj', style: 'cancel' },
      {
        text: 'Usuń',
        style: 'destructive',
        onPress: () => dispatch({ type: 'DELETE_PRODUCT', payload: id }),
      },
    ]);
  };

  const renderItem = ({ item }) => (
    <View style={[styles.item, item.bought && styles.itemBought]}>
      <TouchableOpacity
        style={[styles.checkBox, item.bought && styles.checkBoxDone]}
        onPress={() => dispatch({ type: 'TOGGLE_BOUGHT', payload: item.id })}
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

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <StatusBar style="light" />

        <View style={styles.header}>
          <Text style={styles.headerTitle}>Lista Zakupów</Text>
          <TouchableOpacity
            style={styles.filterToggleBtn}
            onPress={() => dispatch({ type: 'TOGGLE_FILTERS' })}
          >
            <Text style={styles.filterToggleBtnText}>
              {showFilters ? 'Ukryj' : 'Filtry'}
            </Text>
          </TouchableOpacity>
        </View>

        {showFilters && (
          <View style={styles.filtersPanel}>
            <Text style={styles.filterLabel}>Sklep:</Text>
            <Dropdown
              options={['Wszystkie', ...SHOPS]}
              value={filterShop}
              onChange={(v) => dispatch({ type: 'SET_FILTER_SHOP', payload: v })}
              placeholder="Wybierz sklep"
            />

            <Text style={styles.filterLabel}>Cena (zł):</Text>
            <View style={styles.priceRangeRow}>
              <TextInput
                style={[styles.filterInput, styles.priceRangeInput]}
                placeholder="od"
                placeholderTextColor={MUTED}
                keyboardType="numeric"
                value={filterMinPrice}
                onChangeText={(v) => dispatch({ type: 'SET_FILTER_MIN_PRICE', payload: v })}
              />
              <Text style={styles.priceRangeDash}>—</Text>
              <TextInput
                style={[styles.filterInput, styles.priceRangeInput]}
                placeholder="do"
                placeholderTextColor={MUTED}
                keyboardType="numeric"
                value={filterMaxPrice}
                onChangeText={(v) => dispatch({ type: 'SET_FILTER_MAX_PRICE', payload: v })}
              />
            </View>

            <TouchableOpacity
              style={styles.clearBtn}
              onPress={() => dispatch({ type: 'CLEAR_FILTERS' })}
            >
              <Text style={styles.clearBtnText}>Wyczyść filtry</Text>
            </TouchableOpacity>
          </View>
        )}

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
                onChangeText={(v) => dispatch({ type: 'SET_NAME', payload: v })}
              />

              <Text style={styles.inputLabel}>Cena (zł)</Text>
              <TextInput
                style={styles.input}
                placeholder="np. 3.99"
                keyboardType="numeric"
                value={price}
                onChangeText={(v) => dispatch({ type: 'SET_PRICE', payload: v })}
              />

              <Text style={styles.inputLabel}>Sklep</Text>
              <Dropdown
                options={SHOPS}
                value={shop}
                onChange={(v) => dispatch({ type: 'SET_SHOP', payload: v })}
                placeholder="Wybierz sklep"
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalBtn, styles.cancelBtn]}
                  onPress={() => dispatch({ type: 'CLOSE_MODAL' })}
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

        <TouchableOpacity
          style={styles.fab}
          onPress={() => dispatch({ type: 'OPEN_MODAL' })}
          activeOpacity={0.85}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },

  header: {
    backgroundColor: BG,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1F1F1F',
  },
  headerTitle: { color: TEXT, fontSize: 22, fontWeight: '800', letterSpacing: 1 },
  filterToggleBtn: {
    borderWidth: 1,
    borderColor: MUTED,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 4,
  },
  filterToggleBtnText: { color: MUTED, fontWeight: '600', fontSize: 13 },
  fab: {
    position: 'absolute',
    bottom: 28,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: NEON,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: NEON,
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
  },
  fabText: { color: BG, fontSize: 28, fontWeight: '300', lineHeight: 32 },

  filtersPanel: {
    backgroundColor: CARD,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1F1F1F',
  },
  filterLabel: { fontSize: 11, fontWeight: '700', color: MUTED, marginTop: 10, marginBottom: 6, letterSpacing: 1.5, textTransform: 'uppercase' },
  filterInput: {
    borderBottomWidth: 1,
    borderColor: '#2A2A2A',
    paddingHorizontal: 0,
    paddingVertical: 8,
    backgroundColor: 'transparent',
    fontSize: 15,
    color: TEXT,
  },
  priceRangeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  priceRangeInput: { flex: 1, marginBottom: 0 },
  priceRangeDash: { color: MUTED, fontSize: 16 },
  clearBtn: { marginTop: 14, alignSelf: 'flex-start' },
  clearBtnText: { color: NEON, fontWeight: '600', fontSize: 13 },

  sectionHeader: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionHeaderText: { fontWeight: '700', color: NEON, fontSize: 11, letterSpacing: 2, textTransform: 'uppercase' },

  item: {
    backgroundColor: CARD,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 6,
    borderRadius: 2,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: NEON,
  },
  itemBought: { borderLeftColor: '#2A2A2A', opacity: 0.4 },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 2,
    borderWidth: 1.5,
    borderColor: NEON,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  checkBoxDone: { backgroundColor: NEON, borderColor: NEON },
  checkMark: { color: BG, fontWeight: '900', fontSize: 12 },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 15, fontWeight: '600', color: TEXT },
  itemNameBought: { textDecorationLine: 'line-through', color: MUTED },
  itemDetails: { fontSize: 12, color: MUTED, marginTop: 3 },
  deleteBtn: {
    padding: 6,
    marginLeft: 8,
  },
  deleteBtnText: { color: '#FF4545', fontWeight: '700', fontSize: 16 },

  emptyContainer: { flex: 1, justifyContent: 'center' },
  emptyText: { textAlign: 'center', color: MUTED, fontSize: 14, marginTop: 60, letterSpacing: 0.5 },

  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  modalContent: {
    backgroundColor: CARD,
    borderTopWidth: 1,
    borderTopColor: NEON,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: TEXT,
    marginBottom: 20,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  inputLabel: { fontSize: 11, fontWeight: '700', color: MUTED, marginBottom: 6, letterSpacing: 1.5, textTransform: 'uppercase' },
  input: {
    borderBottomWidth: 1,
    borderColor: '#2A2A2A',
    paddingHorizontal: 0,
    paddingVertical: 10,
    marginBottom: 20,
    fontSize: 15,
    color: TEXT,
    backgroundColor: 'transparent',
  },
  modalButtons: { flexDirection: 'row', gap: 12, marginTop: 8 },
  modalBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 2,
    alignItems: 'center',
  },
  cancelBtn: { borderWidth: 1, borderColor: MUTED },
  cancelBtnText: { color: MUTED, fontWeight: '600', fontSize: 14 },
  confirmBtn: { backgroundColor: NEON },
  confirmBtnText: { color: BG, fontWeight: '800', fontSize: 14 },

  dropdownBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: '#2A2A2A',
    paddingHorizontal: 0,
    paddingVertical: 10,
    marginBottom: 20,
    backgroundColor: 'transparent',
  },
  dropdownBtnText: { fontSize: 15, color: TEXT },
  dropdownArrow: { fontSize: 13, color: NEON },
  dropdownOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  dropdownMenu: {
    backgroundColor: SURFACE,
    borderRadius: 2,
    maxHeight: 300,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  dropdownItem: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1A1A',
  },
  dropdownItemActive: { borderLeftWidth: 3, borderLeftColor: NEON },
  dropdownItemText: { fontSize: 15, color: TEXT },
  dropdownItemTextActive: { color: NEON, fontWeight: '700' },
});
