import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { decode } from 'base64-arraybuffer';
import DateTimePicker from '@react-native-community/datetimepicker';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Address } from '../../types/database.types';
import { colors } from '../../constants/colors';

type Props = {
  navigation: NativeStackNavigationProp<any>;
};

const speciesOptions = [
  { id: 'dog', label: 'Cachorro', icon: 'paw' as const },
  { id: 'cat', label: 'Gato', icon: 'paw' as const },
  { id: 'bird', label: 'Pássaro', icon: 'leaf' as const },
  { id: 'other', label: 'Outro', icon: 'ellipse' as const },
];

const generatePetId = (): string => {
  const part1 = Math.floor(100 + Math.random() * 900);
  const part2 = Math.floor(100 + Math.random() * 900);
  return `Pet-${part1}-${part2}`;
};

export default function NewPetScreen({ navigation }: Props) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [birthDate, setBirthDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [complement, setComplement] = useState('');
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [customSpecies, setCustomSpecies] = useState('');
  const [validatingSpecies, setValidatingSpecies] = useState(false);
  const [speciesValidationResult, setSpeciesValidationResult] = useState<'valid' | 'invalid' | null>(null);
  const [validationTimeout, setValidationTimeout] = useState<NodeJS.Timeout | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    species: 'dog' as 'dog' | 'cat' | 'bird' | 'other',
    breed: '',
    ownerName: '',
    ownerPhone: '',
    ownerEmail: '',
    notes: '',
  });

  useEffect(() => {
    fetchSavedAddresses();
  }, []);

  const fetchSavedAddresses = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', user.id)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false });

    if (data) {
      setSavedAddresses(data as any);
      // Auto-seleciona o endereço padrão
      const defaultAddr = (data as any[]).find((addr: any) => addr.is_default);
      if (defaultAddr) {
        handleSelectAddress(defaultAddr);
      }
    }
  };

  const handleSelectAddress = (address: Address) => {
    setSelectedAddressId(address.id);
    setStreet(address.street);
    setNumber(address.number);
    setComplement(address.complement || '');
    setShowAddressModal(false);
  };

  const handleClearAddress = () => {
    setSelectedAddressId(null);
    setStreet('');
    setNumber('');
    setComplement('');
  };

  const validateCustomSpeciesDebounced = (species: string) => {
    // Limpa timeout anterior
    if (validationTimeout) {
      clearTimeout(validationTimeout);
    }

    setSpeciesValidationResult(null);
    
    if (!species || species.trim().length < 2) {
      setSpeciesValidationResult(null);
      return;
    }

    // Aguarda 800ms após usuário parar de digitar
    const timeout = setTimeout(async () => {
      const isValid = await validateCustomSpecies(species);
      setSpeciesValidationResult(isValid ? 'valid' : 'invalid');
    }, 800);

    setValidationTimeout(timeout);
  };

  const validateCustomSpecies = async (species: string): Promise<boolean> => {
    if (!species || species.trim().length < 2) return false;
    
    setValidatingSpecies(true);
    try {
      // Lista COMPLETA de animais aceitos (validação rigorosa)
      const validAnimals = [
        // Roedores e pequenos mamíferos
        'coelho', 'hamster', 'porquinho da índia', 'chinchila', 'ferret', 'furão',
        'rato', 'camundongo', 'gerbil', 'esquilo', 'twister',
        // Répteis
        'tartaruga', 'jabuti', 'iguana', 'camaleão', 'cobra', 'lagarto', 'gecko', 'dragão barbudo',
        // Peixes
        'peixe', 'beta', 'goldfish', 'kinguio', 'guppy', 'neon', 'oscar', 'koi',
        // Aves
        'periquito', 'papagaio', 'calopsita', 'canário', 'agapornis', 'cacatua', 'arara',
        'galinha', 'pato', 'ganso', 'codorna', 'faisão',
        // Animais de fazenda
        'cavalo', 'égua', 'pônei', 'burro', 'jumento',
        'cabra', 'ovelha', 'porco', 'mini pig', 'lhama', 'alpaca',
        'vaca', 'boi', 'búfalo',
        // Outros
        'porquinho', 'ouriço', 'sugar glider', 'miniporco',
      ];

      const normalized = species.toLowerCase().trim();
      
      // Verificação estrita: deve estar na lista OU ser uma variação clara
      const isInList = validAnimals.some(animal => {
        // Aceita palavra exata ou palavra contida (para variações como "mini porco")
        return normalized === animal || normalized.includes(animal) || animal.includes(normalized);
      });

      if (!isInList) {
        return false;
      }

      // Validações de formato
      const invalidPatterns = [
        /\d{3,}/, // números longos
        /[!@#$%^&*()+=\[\]{};':"\\|,.<>?]/g, // caracteres especiais
        /^[a-z]$/i, // apenas uma letra
        /[0-9]/g, // qualquer número
      ];

      if (invalidPatterns.some(pattern => pattern.test(normalized))) {
        return false;
      }

      // Limite de tamanho
      if (normalized.length < 3 || normalized.length > 30) {
        return false;
      }

      return true;
    } finally {
      setValidatingSpecies(false);
    }
  };

  const calculateAge = (birthDate: Date | null): string => {
    if (!birthDate) return '';
    
    const today = new Date();
    const birth = new Date(birthDate);
    
    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    let days = today.getDate() - birth.getDate();
    
    if (days < 0) {
      months--;
      const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += lastMonth.getDate();
    }
    
    if (months < 0) {
      years--;
      months += 12;
    }
    
    if (years > 0) {
      return years === 1 ? '1 ano' : `${years} anos`;
    } else if (months > 0) {
      return months === 1 ? '1 mês' : `${months} meses`;
    } else {
      return days === 1 ? '1 dia' : `${days} dias`;
    }
  };

  const formatDateForDB = (date: Date | null): string | null => {
    if (!date) return null;
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const formatDateDisplay = (date: Date | null): string => {
    if (!date) return '';
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const buildFullAddress = (street: string, number: string, complement: string): string => {
    if (!street) return '';
    let address = street;
    if (number) address += `, ${number}`;
    if (complement) address += ` - ${complement}`;
    return address;
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    if (selectedDate) {
      setBirthDate(selectedDate);
    }
    // Não fecha o picker automaticamente no iOS, deixa o usuário clicar OK/Cancelar
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Precisamos de acesso à galeria.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Precisamos de acesso à câmera.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const showPhotoOptions = () => {
    Alert.alert('Adicionar Foto', 'Como você deseja adicionar a foto?', [
      { text: 'Câmera', onPress: takePhoto },
      { text: 'Galeria', onPress: pickImage },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  const uploadPhoto = async (uri: string): Promise<string | null> => {
    try {
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: 'base64',
      });
      
      const fileExt = uri.split('.').pop()?.toLowerCase() || 'jpg';
      const fileName = `${user?.id}/${Date.now()}.${fileExt}`;
      const contentType = fileExt === 'png' ? 'image/png' : 'image/jpeg';

      const { error: uploadError } = await supabase.storage
        .from('pet-photos')
        .upload(fileName, decode(base64), {
          contentType,
          upsert: true,
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        return null;
      }

      const { data } = supabase.storage.from('pet-photos').getPublicUrl(fileName);
      return data.publicUrl;
    } catch (error) {
      console.error('Photo upload failed:', error);
      return null;
    }
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.ownerName || !formData.ownerPhone) {
      Alert.alert('Campos obrigatórios', 'Preencha nome do pet, nome do tutor e telefone.');
      return;
    }

    if (formData.species === 'other' && !customSpecies.trim()) {
      Alert.alert('Espécie necessária', 'Por favor, especifique a espécie do seu pet.');
      return;
    }

    if (formData.species === 'other') {
      if (speciesValidationResult === 'invalid') {
        Alert.alert('Espécie inválida', 'Por favor, verifique o nome da espécie e tente novamente.');
        return;
      }
      if (speciesValidationResult !== 'valid') {
        const isValid = await validateCustomSpecies(customSpecies);
        if (!isValid) {
          Alert.alert('Espécie inválida', 'Por favor, verifique o nome da espécie e tente novamente.');
          return;
        }
      }
    }

    setLoading(true);

    try {
      let photoUrl = null;
      if (photoUri) {
        photoUrl = await uploadPhoto(photoUri);
      }

      const fullAddress = buildFullAddress(street, number, complement);
      const petId = generatePetId();

      const { error } = await supabase.from('pets').insert({
        user_id: user!.id,
        pet_id: petId,
        name: formData.name,
        species: formData.species,
        custom_species: formData.species === 'other' ? customSpecies.trim() : null,
        breed: formData.breed || null,
        birth_date: formatDateForDB(birthDate),
        photo_url: photoUrl,
        qr_code: petId,
        owner_name: formData.ownerName,
        owner_phone: formData.ownerPhone,
        owner_email: formData.ownerEmail || null,
        address: fullAddress || null,
        notes: formData.notes || null,
      } as any);

      if (error) {
        console.error(error);
        Alert.alert('Erro', 'Não foi possível cadastrar o pet.');
      } else {
        Alert.alert('Sucesso', 'Pet cadastrado com sucesso!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Ocorreu um erro ao cadastrar o pet.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Novo Pet</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Foto do Pet */}
        <View style={styles.photoSection}>
          <TouchableOpacity style={styles.photoContainer} onPress={showPhotoOptions}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.photo} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Ionicons name="camera" size={40} color={colors.gray500} />
                <Text style={styles.photoText}>Adicionar foto</Text>
              </View>
            )}
            <View style={styles.addPhotoButton}>
              <Ionicons name="add" size={20} color="#fff" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Seleção de Espécie */}
        <Text style={styles.sectionTitle}>Espécie</Text>
        <View style={styles.speciesContainer}>
          {speciesOptions.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.speciesOption,
                formData.species === option.id && styles.speciesOptionActive,
              ]}
              onPress={() => setFormData({ ...formData, species: option.id as any })}
            >
              <View style={[
                styles.speciesIconContainer,
                formData.species === option.id && styles.speciesIconContainerActive
              ]}>
                <Ionicons
                  name={option.icon}
                  size={24}
                  color={formData.species === option.id ? '#fff' : colors.primary}
                />
              </View>
              <Text
                style={[
                  styles.speciesLabel,
                  formData.species === option.id && styles.speciesLabelActive,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Campo de espécie customizada */}
        {formData.species === 'other' && (
          <View style={styles.customSpeciesContainer}>
            <View style={styles.inputContainer}>
              <Ionicons name="create-outline" size={20} color={colors.gray500} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Qual é a espécie? (ex: Coelho, Hamster, Tartaruga)"
                placeholderTextColor={colors.gray500}
                value={customSpecies}
                onChangeText={(text) => {
                  setCustomSpecies(text);
                  validateCustomSpeciesDebounced(text);
                }}
                autoCapitalize="words"
              />
              {validatingSpecies && (
                <ActivityIndicator size="small" color={colors.primary} style={{ marginLeft: 8 }} />
              )}
              {!validatingSpecies && speciesValidationResult === 'valid' && (
                <Ionicons name="checkmark-circle" size={24} color="#10B981" style={{ marginLeft: 8 }} />
              )}
              {!validatingSpecies && speciesValidationResult === 'invalid' && (
                <Ionicons name="close-circle" size={24} color="#EF4444" style={{ marginLeft: 8 }} />
              )}
            </View>
          </View>
        )}

        {/* Dados do Pet */}
        <Text style={styles.sectionTitle}>Dados do Pet</Text>
        <View style={styles.inputGroup}>
          <View style={styles.inputContainer}>
            <Ionicons name="paw-outline" size={20} color={colors.gray500} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Nome do pet"
              placeholderTextColor={colors.gray500}
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="heart-outline" size={20} color={colors.gray500} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Raça"
              placeholderTextColor={colors.gray500}
              value={formData.breed}
              onChangeText={(text) => setFormData({ ...formData, breed: text })}
            />
          </View>

          {/* DatePicker */}
          <TouchableOpacity
            style={styles.inputContainer}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar-outline" size={20} color={colors.gray500} style={styles.inputIcon} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.input, styles.dateText, !birthDate && styles.placeholderText, { paddingVertical: 8 }]}>
                {birthDate ? formatDateDisplay(birthDate) : 'Data de nascimento'}
              </Text>
              {birthDate && (
                <Text style={styles.ageText}>
                  {calculateAge(birthDate)}
                </Text>
              )}
            </View>
            <Ionicons name="chevron-down" size={20} color={colors.gray500} />
          </TouchableOpacity>
        </View>

        {/* DatePicker Modal para iOS */}
        {Platform.OS === 'ios' && (
          <Modal
            visible={showDatePicker}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setShowDatePicker(false)}
          >
            <TouchableOpacity 
              style={styles.modalOverlay}
              activeOpacity={1}
              onPress={() => setShowDatePicker(false)}
            >
              <TouchableOpacity 
                activeOpacity={1} 
                onPress={(e) => e.stopPropagation()}
              >
                <View style={styles.datePickerModal}>
                  <View style={styles.datePickerHeader}>
                    <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                      <Text style={styles.datePickerCancel}>Cancelar</Text>
                    </TouchableOpacity>
                    <Text style={styles.datePickerTitle}>Data de Nascimento</Text>
                    <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                      <Text style={styles.datePickerDone}>OK</Text>
                    </TouchableOpacity>
                  </View>
                  <DateTimePicker
                    value={birthDate || new Date()}
                    mode="date"
                    display="spinner"
                    onChange={onDateChange}
                    maximumDate={new Date()}
                    locale="pt-BR"
                  />
                </View>
              </TouchableOpacity>
            </TouchableOpacity>
          </Modal>
        )}

        {/* DatePicker para Android */}
        {Platform.OS === 'android' && showDatePicker && (
          <DateTimePicker
            value={birthDate || new Date()}
            mode="date"
            display="default"
            onChange={onDateChange}
            maximumDate={new Date()}
          />
        )}

        {/* Dados do Tutor */}
        <Text style={styles.sectionTitle}>Dados do Tutor</Text>
        <View style={styles.inputGroup}>
          <View style={styles.inputContainer}>
            <Ionicons name="person-outline" size={20} color={colors.gray500} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Nome do tutor"
              placeholderTextColor={colors.gray500}
              value={formData.ownerName}
              onChangeText={(text) => setFormData({ ...formData, ownerName: text })}
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="call-outline" size={20} color={colors.gray500} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Telefone"
              placeholderTextColor={colors.gray500}
              value={formData.ownerPhone}
              onChangeText={(text) => setFormData({ ...formData, ownerPhone: text })}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={20} color={colors.gray500} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="E-mail"
              placeholderTextColor={colors.gray500}
              value={formData.ownerEmail}
              onChangeText={(text) => setFormData({ ...formData, ownerEmail: text })}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
        </View>

        {/* Endereço - Seletor de endereços salvos */}
        <View style={styles.addressHeader}>
          <Text style={styles.sectionTitle}>Endereço</Text>
          {savedAddresses.length > 0 && (
            <TouchableOpacity
              style={styles.selectAddressButton}
              onPress={() => setShowAddressModal(true)}
            >
              <Ionicons name="location" size={18} color={colors.primary} />
              <Text style={styles.selectAddressText}>
                {selectedAddressId ? 'Trocar endereço' : 'Selecionar endereço'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {selectedAddressId && (
          <View style={styles.selectedAddressBanner}>
            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
            <Text style={styles.selectedAddressText}>
              Usando: {savedAddresses.find(a => a.id === selectedAddressId)?.label}
            </Text>
            <TouchableOpacity onPress={handleClearAddress}>
              <Ionicons name="close-circle" size={20} color="#EF4444" />
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.inputGroup}>
          <View style={styles.inputContainer}>
            <Ionicons name="location-outline" size={20} color={colors.gray500} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Rua / Logradouro"
              placeholderTextColor={colors.gray500}
              value={street}
              onChangeText={setStreet}
              editable={!selectedAddressId}
            />
          </View>

          {street.length > 0 && (
            <View style={styles.rowInputs}>
              <View style={[styles.inputContainer, { flex: 1 }]}>
                <Ionicons name="home-outline" size={20} color={colors.gray500} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Número"
                  placeholderTextColor={colors.gray500}
                  value={number}
                  onChangeText={setNumber}
                  keyboardType="numeric"
                  editable={!selectedAddressId}
                />
              </View>
              
              <View style={[styles.inputContainer, { flex: 1.5 }]}>
                <Ionicons name="business-outline" size={20} color={colors.gray500} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Complemento"
                  placeholderTextColor={colors.gray500}
                  value={complement}
                  onChangeText={setComplement}
                  editable={!selectedAddressId}
                />
              </View>
            </View>
          )}
        </View>

        {/* Observações */}
        <Text style={styles.sectionTitle}>Observações</Text>
        <View style={[styles.inputContainer, styles.textAreaContainer]}>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Informações adicionais..."
            placeholderTextColor={colors.gray500}
            value={formData.notes}
            onChangeText={(text) => setFormData({ ...formData, notes: text })}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Botão de Cadastrar */}
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <Text style={styles.submitButtonText}>Cadastrando...</Text>
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={22} color="#fff" />
              <Text style={styles.submitButtonText}>Cadastrar Pet</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Modal de Seleção de Endereços */}
      <Modal 
        visible={showAddressModal} 
        transparent 
        animationType="slide"
        onRequestClose={() => setShowAddressModal(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowAddressModal(false)}
        >
          <TouchableOpacity 
            activeOpacity={1} 
            onPress={(e) => e.stopPropagation()}
            style={{ flex: 1, justifyContent: 'flex-end' }}
          >
            <View style={styles.addressModalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Selecionar Endereço</Text>
                <TouchableOpacity onPress={() => setShowAddressModal(false)}>
                  <Ionicons name="close" size={24} color={colors.gray600} />
                </TouchableOpacity>
              </View>

              <ScrollView 
                style={styles.addressList} 
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled={true}
              >
              {savedAddresses.map((address) => (
                <TouchableOpacity
                  key={address.id}
                  style={[
                    styles.addressItem,
                    selectedAddressId === address.id && styles.addressItemSelected,
                  ]}
                  onPress={() => handleSelectAddress(address)}
                >
                  <View style={styles.addressItemHeader}>
                    <View style={styles.addressLabelContainer}>
                      <Ionicons
                        name="location"
                        size={20}
                        color={selectedAddressId === address.id ? colors.primary : colors.gray600}
                      />
                      <Text
                        style={[
                          styles.addressLabel,
                          selectedAddressId === address.id && styles.addressLabelSelected,
                        ]}
                      >
                        {address.label}
                      </Text>
                      {address.is_default && (
                        <View style={styles.defaultBadge}>
                          <Text style={styles.defaultBadgeText}>Padrão</Text>
                        </View>
                      )}
                    </View>
                    {selectedAddressId === address.id && (
                      <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                    )}
                  </View>
                  <Text style={styles.addressItemText}>
                    {address.street}, {address.number}
                    {address.complement && ` - ${address.complement}`}
                  </Text>
                  <Text style={styles.addressItemCep}>CEP: {address.cep}</Text>
                </TouchableOpacity>
              ))}

              <TouchableOpacity
                style={styles.manualAddressOption}
                onPress={() => {
                  handleClearAddress();
                  setShowAddressModal(false);
                }}
              >
                <Ionicons name="create-outline" size={20} color={colors.primary} />
                <Text style={styles.manualAddressText}>Digitar endereço manualmente</Text>
              </TouchableOpacity>
              </ScrollView>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundLight,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 24,
    backgroundColor: colors.primary,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  content: {
    flex: 1,
    padding: 24,
  },
  photoSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  photoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: 'visible',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  photo: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  photoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.gray200,
    borderRadius: 60,
  },
  photoText: {
    fontSize: 12,
    color: colors.gray500,
    marginTop: 4,
  },
  addPhotoButton: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 12,
    marginTop: 8,
  },
  speciesContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  speciesOption: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderRadius: 16,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: colors.gray300,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  speciesOptionActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  speciesLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.gray600,
    textAlign: 'center',
  },
  speciesLabelActive: {
    color: '#fff',
  },
  speciesIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  speciesIconContainerActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  customSpeciesContainer: {
    marginBottom: 16,
  },
  inputGroup: {
    gap: 12,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray300,
    paddingHorizontal: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 15,
    color: colors.textPrimary,
  },
  dateText: {
    color: colors.textPrimary,
  },
  placeholderText: {
    color: colors.gray500,
  },
  ageText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
    marginTop: -8,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  selectAddressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.tertiary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  selectAddressText: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: '600',
  },
  selectedAddressBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  selectedAddressText: {
    flex: 1,
    fontSize: 14,
    color: '#15803D',
    fontWeight: '500',
  },
  useAddressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  useAddressText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 12,
  },
  textAreaContainer: {
    alignItems: 'flex-start',
    paddingVertical: 12,
    marginBottom: 24,
  },
  textArea: {
    height: 100,
    paddingVertical: 0,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  datePickerModal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  datePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  datePickerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  datePickerCancel: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.gray600,
  },
  datePickerDone: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  submitButton: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 40,
  },
  addressModalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '70%',
    paddingTop: 24,
    paddingBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  addressList: {
    paddingHorizontal: 24,
    maxHeight: 400,
  },
  addressItem: {
    backgroundColor: colors.backgroundLight,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  addressItemSelected: {
    backgroundColor: colors.tertiary,
    borderColor: colors.primary,
  },
  addressItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  addressLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  addressLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  addressLabelSelected: {
    color: colors.primary,
  },
  defaultBadge: {
    backgroundColor: '#fff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  defaultBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.primary,
  },
  addressItemText: {
    fontSize: 14,
    color: colors.gray700,
    marginBottom: 4,
  },
  addressItemCep: {
    fontSize: 12,
    color: colors.gray500,
  },
  manualAddressOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: colors.gray300,
    marginTop: 8,
  },
  manualAddressText: {
    fontSize: 15,
    color: colors.primary,
    fontWeight: '600',
  },
});
