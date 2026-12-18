import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Recipe = {
  id: string;
  name: string;
  category: string;
  ingredients: string;
  steps: string;
  time: string;
  notes: string;
  favorite: boolean;
  createdAt: string;
};

const STORAGE_KEY = '@brewnotes_recipes_v1';
const CATEGORIES = ['Espresso', 'Latte', 'Manual Brew', 'Cold Coffee', 'Lainnya'];

const starterRecipes: Recipe[] = [
  {
    id: 'sample-1',
    name: 'Iced Coffee Milk',
    category: 'Cold Coffee',
    ingredients: '15 g kopi, 100 ml air, 120 ml susu, es batu, gula aren secukupnya',
    steps: '1. Seduh kopi dengan air panas.\n2. Masukkan gula aren dan aduk.\n3. Tambahkan es batu dan susu.\n4. Tuang seduhan kopi, lalu sajikan.',
    time: '5 menit',
    notes: 'Contoh resep. Silakan edit atau hapus.',
    favorite: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sample-2',
    name: 'Hot Cafe Latte',
    category: 'Latte',
    ingredients: '1 shot espresso, 180 ml susu segar',
    steps: '1. Siapkan espresso.\n2. Panaskan dan steam susu.\n3. Tuang susu ke espresso secara perlahan.',
    time: '7 menit',
    notes: 'Gunakan susu dingin agar mudah di-steam.',
    favorite: false,
    createdAt: new Date().toISOString(),
  },
];

const emptyForm = {
  name: '',
  category: 'Espresso',
  ingredients: '',
  steps: '',
  time: '',
  notes: '',
};

type FormState = typeof emptyForm;

export default function App() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [ready, setReady] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Semua');
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);

  useEffect(() => {
    const loadRecipes = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          setRecipes(JSON.parse(saved) as Recipe[]);
        } else {
          setRecipes(starterRecipes);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(starterRecipes));
        }
      } catch {
        Alert.alert('Oops', 'Data resep belum bisa dibaca dari penyimpanan.');
        setRecipes(starterRecipes);
      } finally {
        setReady(true);
      }
    };
    loadRecipes();
  }, []);

  useEffect(() => {
    if (ready) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(recipes)).catch(() => {
        Alert.alert('Penyimpanan gagal', 'Perubahan resep belum berhasil disimpan.');
      });
    }
  }, [recipes, ready]);

  const visibleRecipes = useMemo(() => {
    const query = search.trim().toLowerCase();
    return recipes.filter((recipe) => {
      const matchesSearch =
        recipe.name.toLowerCase().includes(query) ||
        recipe.category.toLowerCase().includes(query) ||
        recipe.ingredients.toLowerCase().includes(query);
      const matchesFilter =
        filter === 'Semua' ||
        (filter === 'Favorit' ? recipe.favorite : recipe.category === filter);
      return matchesSearch && matchesFilter;
    });
  }, [recipes, search, filter]);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalVisible(true);
  };

  const showDetail = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    setDetailVisible(true);
  };

  const editSelectedRecipe = () => {
    if (selectedRecipe) {
      const recipe = selectedRecipe;
      setDetailVisible(false);
      openEdit(recipe);
    }
  };

  const openEdit = (recipe: Recipe) => {
    setEditingId(recipe.id);
    setForm({
      name: recipe.name,
      category: recipe.category,
      ingredients: recipe.ingredients,
      steps: recipe.steps,
      time: recipe.time,
      notes: recipe.notes,
    });
    setModalVisible(true);
  };

  const saveRecipe = () => {
    if (!form.name.trim() || !form.ingredients.trim() || !form.steps.trim()) {
      Alert.alert('Lengkapi resep', 'Nama, bahan-bahan, dan langkah pembuatan wajib diisi.');
      return;
    }

    if (editingId) {
      setRecipes((current) =>
        current.map((recipe) =>
          recipe.id === editingId
            ? { ...recipe, ...form, name: form.name.trim() }
            : recipe
        )
      );
    } else {
      const newRecipe: Recipe = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        ...form,
        name: form.name.trim(),
        favorite: false,
        createdAt: new Date().toISOString(),
      };
      setRecipes((current) => [newRecipe, ...current]);
    }
    setModalVisible(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const deleteRecipe = (recipe: Recipe) => {
    Alert.alert('Hapus resep?', `Resep "${recipe.name}" akan dihapus.`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => setRecipes((current) => current.filter((item) => item.id !== recipe.id)),
      },
    ]);
  };

  const toggleFavorite = (id: string) => {
    setRecipes((current) =>
      current.map((recipe) =>
        recipe.id === id ? { ...recipe, favorite: !recipe.favorite } : recipe
      )
    );
  };

  const updateField = (key: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const renderRecipe = ({ item }: { item: Recipe }) => (
    <View style={styles.recipeCard}>
      <View style={styles.cardTop}>
        <View style={styles.categoryPill}>
          <Text style={styles.categoryText}>{item.category}</Text>
        </View>
        <Pressable onPress={() => toggleFavorite(item.id)} hitSlop={10}>
          <Text style={styles.heart}>{item.favorite ? '♥' : '♡'}</Text>
        </Pressable>
      </View>
      <Text style={styles.recipeName}>{item.name}</Text>
      <Text style={styles.recipeMeta}>☕  {item.time.trim() || 'Waktu tidak diisi'}</Text>
      <Text style={styles.ingredientsPreview} numberOfLines={2}>{item.ingredients}</Text>
      <View style={styles.cardActions}>
        <Pressable style={styles.detailButton} onPress={() => showDetail(item)}>
          <Text style={styles.detailButtonText}>Detail</Text>
        </Pressable>
        <Pressable style={styles.editButton} onPress={() => openEdit(item)}>
          <Text style={styles.editButtonText}>Edit</Text>
        </Pressable>
        <Pressable style={styles.deleteButton} onPress={() => deleteRecipe(item)}>
          <Text style={styles.deleteButtonText}>Hapus</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F4ED" />
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.eyebrow}>YOUR PERSONAL COFFEE JOURNAL</Text>
            <Text style={styles.title}>BrewNotes<Text style={styles.titleDot}>.</Text></Text>
          </View>
          <View style={styles.logoCircle}><Text style={styles.logo}>☕</Text></View>
        </View>

        <View style={styles.hero}>
          <Text style={styles.heroKicker}>BREW • TASTE • REMEMBER</Text>
          <Text style={styles.heroTitle}>Setiap cangkir punya cerita.</Text>
          <Text style={styles.heroSubtitle}>Simpan racikan kopi favoritmu dalam satu tempat.</Text>
          <View style={styles.statsRow}>
            <View>
              <Text style={styles.statNumber}>{recipes.length}</Text>
              <Text style={styles.statLabel}>TOTAL RESEP</Text>
            </View>
            <View style={styles.statDivider} />
            <View>
              <Text style={styles.statNumber}>{recipes.filter((r) => r.favorite).length}</Text>
              <Text style={styles.statLabel}>FAVORIT</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Koleksi Resep</Text>
            <Text style={styles.sectionSubtitle}>Racikan andalanmu, tersimpan rapi.</Text>
          </View>
          <Pressable style={styles.addButton} onPress={openAdd}>
            <Text style={styles.addButtonText}>＋ Tambah</Text>
          </Pressable>
        </View>

        <TextInput
          style={styles.searchInput}
          placeholder="Cari nama atau bahan kopi..."
          placeholderTextColor="#A99B8C"
          value={search}
          onChangeText={setSearch}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
          {['Semua', 'Favorit', ...CATEGORIES].map((item) => (
            <Pressable
              key={item}
              onPress={() => setFilter(item)}
              style={[styles.filterChip, filter === item && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, filter === item && styles.filterTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <FlatList
          data={visibleRecipes}
          keyExtractor={(item) => item.id}
          renderItem={renderRecipe}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🫘</Text>
              <Text style={styles.emptyTitle}>Belum ada resep di sini</Text>
              <Text style={styles.emptyText}>Tekan “Tambah” untuk menyimpan racikan kopi pertamamu.</Text>
            </View>
          }
        />
        <Text style={styles.footer}>MADE WITH ♥ FOR COFFEE LOVERS</Text>
      </View>

      <Modal visible={modalVisible} animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <SafeAreaView style={styles.modalSafe}>
          <KeyboardAvoidingView
            style={styles.modalSafe}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.eyebrow}>BREWNOTES COLLECTION</Text>
                <Text style={styles.modalTitle}>{editingId ? 'Edit Resep' : 'Resep Baru'}</Text>
              </View>
              <Pressable onPress={() => setModalVisible(false)} style={styles.closeButton}>
                <Text style={styles.closeText}>×</Text>
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={styles.formContent} keyboardShouldPersistTaps="handled">
              <Text style={styles.fieldLabel}>NAMA RESEP *</Text>
              <TextInput style={styles.input} placeholder="Contoh: Iced Americano" value={form.name} onChangeText={(v) => updateField('name', v)} />

              <Text style={styles.fieldLabel}>KATEGORI</Text>
              <View style={styles.categoryOptions}>
                {CATEGORIES.map((category) => (
                  <Pressable
                    key={category}
                    onPress={() => updateField('category', category)}
                    style={[styles.option, form.category === category && styles.optionActive]}
                  >
                    <Text style={[styles.optionText, form.category === category && styles.optionTextActive]}>{category}</Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.fieldLabel}>BAHAN-BAHAN *</Text>
              <TextInput
                style={[styles.input, styles.multiline]}
                placeholder={'Contoh:\n18 g biji kopi\n150 ml air panas'}
                value={form.ingredients}
                onChangeText={(v) => updateField('ingredients', v)}
                multiline
                textAlignVertical="top"
              />

              <Text style={styles.fieldLabel}>LANGKAH PEMBUATAN *</Text>
              <TextInput
                style={[styles.input, styles.multiline]}
                placeholder={'Tuliskan langkah demi langkah...'}
                value={form.steps}
                onChangeText={(v) => updateField('steps', v)}
                multiline
                textAlignVertical="top"
              />

              <Text style={styles.fieldLabel}>WAKTU PEMBUATAN</Text>
              <TextInput style={styles.input} placeholder="Contoh: 5 menit" value={form.time} onChangeText={(v) => updateField('time', v)} />

              <Text style={styles.fieldLabel}>CATATAN TAMBAHAN</Text>
              <TextInput
                style={[styles.input, styles.multilineSmall]}
                placeholder="Tips, tingkat kemanisan, atau catatan rasa..."
                value={form.notes}
                onChangeText={(v) => updateField('notes', v)}
                multiline
                textAlignVertical="top"
              />

              <Pressable style={styles.saveButton} onPress={saveRecipe}>
                <Text style={styles.saveButtonText}>{editingId ? 'Simpan Perubahan' : 'Simpan Resep'}</Text>
              </Pressable>
              <Pressable style={styles.cancelButton} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Batal</Text>
              </Pressable>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>

      <Modal visible={detailVisible} animationType="slide" onRequestClose={() => setDetailVisible(false)}>
        <SafeAreaView style={styles.modalSafe}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.eyebrow}>COFFEE RECIPE DETAILS</Text>
              <Text style={styles.modalTitle}>Detail Resep</Text>
            </View>
            <Pressable onPress={() => setDetailVisible(false)} style={styles.closeButton}>
              <Text style={styles.closeText}>×</Text>
            </Pressable>
          </View>
          {selectedRecipe && (
            <ScrollView contentContainerStyle={styles.detailContent}>
              <View style={styles.detailHero}>
                <Text style={styles.detailCategory}>{selectedRecipe.category}</Text>
                <Text style={styles.detailRecipeName}>{selectedRecipe.name}</Text>
                <Text style={styles.detailTime}>☕  {selectedRecipe.time.trim() || 'Waktu tidak diisi'}</Text>
              </View>
              <Text style={styles.detailSectionTitle}>BAHAN-BAHAN</Text>
              <Text style={styles.detailBody}>{selectedRecipe.ingredients}</Text>
              <Text style={styles.detailSectionTitle}>LANGKAH PEMBUATAN</Text>
              <Text style={styles.detailBody}>{selectedRecipe.steps}</Text>
              <Text style={styles.detailSectionTitle}>CATATAN TAMBAHAN</Text>
              <Text style={styles.detailBody}>{selectedRecipe.notes.trim() || 'Belum ada catatan tambahan.'}</Text>
              <Pressable style={styles.saveButton} onPress={editSelectedRecipe}>
                <Text style={styles.saveButtonText}>Edit Resep Ini</Text>
              </Pressable>
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F4ED' },
  container: { flex: 1, paddingHorizontal: 22, paddingTop: 12 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  eyebrow: { color: '#A17B58', fontSize: 9, fontWeight: '800', letterSpacing: 2 },
  title: { color: '#39291F', fontSize: 34, fontWeight: '900', letterSpacing: -1.2, marginTop: 4 },
  titleDot: { color: '#B77B4A' },
  logoCircle: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#EDE1D2', alignItems: 'center', justifyContent: 'center' },
  logo: { fontSize: 24 },
  hero: { backgroundColor: '#493326', borderRadius: 22, padding: 22, marginBottom: 25 },
  heroKicker: { color: '#D6B99B', fontSize: 9, fontWeight: '800', letterSpacing: 2 },
  heroTitle: { color: '#FFF8EE', fontSize: 25, fontWeight: '800', marginTop: 12, lineHeight: 31 },
  heroSubtitle: { color: '#DCCABB', fontSize: 12, marginTop: 7, lineHeight: 19 },
  statsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 22 },
  statNumber: { color: '#FFF8EE', fontSize: 22, fontWeight: '800' },
  statLabel: { color: '#D6B99B', fontSize: 8, fontWeight: '800', letterSpacing: 1.4, marginTop: 3 },
  statDivider: { width: 1, height: 34, backgroundColor: '#806653', marginHorizontal: 25 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { color: '#39291F', fontSize: 21, fontWeight: '800' },
  sectionSubtitle: { color: '#9A897A', fontSize: 11, marginTop: 4 },
  addButton: { backgroundColor: '#A66F43', paddingHorizontal: 14, paddingVertical: 11, borderRadius: 12 },
  addButtonText: { color: '#FFFFFF', fontWeight: '800', fontSize: 12 },
  searchInput: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EEE5DA', borderRadius: 13, paddingHorizontal: 15, paddingVertical: 12, color: '#39291F', fontSize: 13 },
  filters: { flexGrow: 0, marginTop: 13, marginBottom: 12 },
  filterChip: { borderWidth: 1, borderColor: '#E6DACE', paddingHorizontal: 13, paddingVertical: 8, borderRadius: 20, marginRight: 7, backgroundColor: '#FDFBF8' },
  filterChipActive: { backgroundColor: '#493326', borderColor: '#493326' },
  filterText: { color: '#806D5D', fontSize: 10, fontWeight: '700' },
  filterTextActive: { color: '#FFFFFF' },
  listContent: { paddingBottom: 12, flexGrow: 1 },
  recipeCard: { backgroundColor: '#FFFFFF', borderRadius: 17, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#F0E8DE' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  categoryPill: { backgroundColor: '#F4EADF', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  categoryText: { color: '#94663F', fontSize: 9, fontWeight: '800' },
  heart: { color: '#B36D51', fontSize: 23 },
  recipeName: { color: '#3D2B20', fontSize: 17, fontWeight: '800', marginTop: 10 },
  recipeMeta: { color: '#A08061', fontSize: 10, marginTop: 5 },
  ingredientsPreview: { color: '#88796D', fontSize: 11, lineHeight: 17, marginTop: 10 },
  cardActions: { flexDirection: 'row', marginTop: 14, alignItems: 'center' },
  detailButton: { backgroundColor: '#F2E8DC', paddingHorizontal: 13, paddingVertical: 9, borderRadius: 9 },
  detailButtonText: { color: '#63452F', fontWeight: '800', fontSize: 10 },
  editButton: { backgroundColor: '#F8F4ED', paddingHorizontal: 13, paddingVertical: 9, borderRadius: 9, marginLeft: 7 },
  editButtonText: { color: '#806D5D', fontWeight: '800', fontSize: 10 },
  deleteButton: { paddingHorizontal: 13, paddingVertical: 9, marginLeft: 8 },
  deleteButtonText: { color: '#B65D50', fontWeight: '700', fontSize: 10 },
  emptyState: { alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 17, padding: 28, marginTop: 5 },
  emptyIcon: { fontSize: 34 },
  emptyTitle: { color: '#493326', fontSize: 15, fontWeight: '800', marginTop: 10 },
  emptyText: { color: '#9A897A', fontSize: 11, textAlign: 'center', marginTop: 6, lineHeight: 17 },
  footer: { textAlign: 'center', color: '#B2A293', fontSize: 8, letterSpacing: 2, fontWeight: '800', paddingVertical: 9 },
  modalSafe: { flex: 1, backgroundColor: '#F8F4ED' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 22, paddingTop: 16, paddingBottom: 14 },
  modalTitle: { color: '#39291F', fontSize: 27, fontWeight: '900', marginTop: 4 },
  closeButton: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#EDE1D2', alignItems: 'center', justifyContent: 'center' },
  closeText: { color: '#493326', fontSize: 27, lineHeight: 30 },
  formContent: { paddingHorizontal: 22, paddingBottom: 35 },
  detailContent: { paddingHorizontal: 22, paddingBottom: 35 },
  detailHero: { backgroundColor: '#493326', borderRadius: 18, padding: 20, marginBottom: 12 },
  detailCategory: { color: '#D6B99B', fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  detailRecipeName: { color: '#FFF8EE', fontSize: 25, fontWeight: '900', marginTop: 9 },
  detailTime: { color: '#E4D2C0', fontSize: 12, marginTop: 9 },
  detailSectionTitle: { color: '#876849', fontSize: 9, fontWeight: '900', letterSpacing: 1.5, marginTop: 20, marginBottom: 8 },
  detailBody: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E9DFD4', borderRadius: 12, padding: 15, color: '#594536', fontSize: 13, lineHeight: 21 },
  fieldLabel: { color: '#876849', fontSize: 9, fontWeight: '900', letterSpacing: 1.5, marginTop: 17, marginBottom: 8 },
  input: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E9DFD4', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, color: '#39291F', fontSize: 13 },
  multiline: { minHeight: 100, paddingTop: 12 },
  multilineSmall: { minHeight: 75, paddingTop: 12 },
  categoryOptions: { flexDirection: 'row', flexWrap: 'wrap' },
  option: { borderWidth: 1, borderColor: '#E5D8CA', borderRadius: 18, paddingHorizontal: 11, paddingVertical: 8, marginRight: 7, marginBottom: 7, backgroundColor: '#FFFFFF' },
  optionActive: { backgroundColor: '#493326', borderColor: '#493326' },
  optionText: { color: '#806D5D', fontSize: 10, fontWeight: '700' },
  optionTextActive: { color: '#FFFFFF' },
  saveButton: { backgroundColor: '#A66F43', padding: 15, borderRadius: 13, alignItems: 'center', marginTop: 25 },
  saveButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '900' },
  cancelButton: { padding: 13, alignItems: 'center', marginTop: 5 },
  cancelButtonText: { color: '#806D5D', fontWeight: '700', fontSize: 12 },
});
