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
import { RouteProp } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { decode } from 'base64-arraybuffer';
import DateTimePicker from '@react-native-community/datetimepicker';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Pet, Address } from '../../types/database.types';
import { colors } from '../../constants/colors';

type Props = {
  navigation: NativeStackNavigationProp<any>;
  route: RouteProp<{ params: { pet: Pet } }, 'params'>;
};

const speciesOptions = [
  { id: 'dog', label: 'Cachorro', icon: 'paw' as const },
  { id: 'cat', label: 'Gato', icon: 'paw' as const },
  { id: 'bird', label: 'Pássaro', icon: 'leaf' as const },
  { id: 'other', label: 'Outro', icon: 'ellipse' as const },
];

// Parse date from various formats
const parseDate = (dateString: string | null): Date => {
  if (!dateString) return new Date();
  
  // Try YYYY-MM-DD format (from database)
  if (dateString.includes('-')) {
    const date = new Date(dateString + 'T12:00:00');
    if (!isNaN(date.getTime())) return date;
  }
  
  // Try DD/MM/YYYY format (from display)
  if (dateString.includes('/')) {
    const parts = dateString.split('/');
    if (parts.length === 3) {
      const date = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]), 12, 0, 0);
      if (!isNaN(date.getTime())) return date;
    }
  }
  
  return new Date();
};

// Parse address into separate fields
const parseAddress = (address: string | null): { street: string; number: string; complement: string } => {
  if (!address) return { street: '', number: '', complement: '' };
  
  // Try to parse "Rua, Número - Complemento" or "Rua, Número, Complemento" format
  const parts = address.split(/[,-]/).map(p => p.trim());
  
  if (parts.length >= 3) {
    return { street: parts[0], number: parts[1], complement: parts.slice(2).join(', ') };
  } else if (parts.length === 2) {
    return { street: parts[0], number: parts[1], complement: '' };
  }
  
  return { street: address, number: '', complement: '' };
};

// Format date for display (DD/MM/YYYY)
const formatDateForDisplay = (date: Date): string => {
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

// Calculate age from birth date
const calculateAge = (birthDate: Date): string => {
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

// Format date for database (YYYY-MM-DD)
const formatDateForDB = (date: Date): string => {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Build full address from fields
const buildFullAddress = (street: string, number: string, complement: string): string => {
  if (!street) return '';
  let address = street;
  if (number) address += `, ${number}`;
  if (complement) address += ` - ${complement}`;
  return address;
};

export default function EditPetScreen({ navigation, route }: Props) {
  const { pet } = route.params;
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(pet.photo_url);
  const [photoChanged, setPhotoChanged] = useState(false);
  
  // DatePicker states
  const [birthDate, setBirthDate] = useState<Date>(parseDate(pet.birth_date));
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  // Address fields
  const parsedAddress = parseAddress(pet.address);
  const [street, setStreet] = useState(parsedAddress.street);
  const [number, setNumber] = useState(parsedAddress.number);
  const [complement, setComplement] = useState(parsedAddress.complement);
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [customSpecies, setCustomSpecies] = useState(pet.custom_species || '');
  const [validatingSpecies, setValidatingSpecies] = useState(false);
  const [speciesValidationResult, setSpeciesValidationResult] = useState<'valid' | 'invalid' | null>(null);
  const [validationTimeout, setValidationTimeout] = useState<NodeJS.Timeout | null>(null);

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
  };
  
  const [formData, setFormData] = useState({
    name: pet.name,
    species: pet.species,
    breed: pet.breed || '',
    ownerName: pet.owner_name,
    ownerPhone: pet.owner_phone,
    ownerEmail: pet.owner_email || '',
    notes: pet.notes || '',
  });

  const onDateChange = (event: any, selectedDate?: Date) => {
    if (selectedDate) {
      setBirthDate(selectedDate);
    }
    // Não fecha o picker automaticamente no iOS, deixa o usuário clicar OK/Cancelar
  };

  const validateCustomSpeciesDebounced = (species: string) => {
    if (validationTimeout) {
      clearTimeout(validationTimeout);
    }

    setSpeciesValidationResult(null);
    
    if (!species || species.trim().length < 2) {
      setSpeciesValidationResult(null);
      return;
    }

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
      const validAnimals = [
        'coelho', 'hamster', 'porquinho da índia', 'chinchila', 'ferret', 'furão',
        'rato', 'camundongo', 'gerbil', 'esquilo', 'twister',
        'tartaruga', 'jabuti', 'iguana', 'camaleão', 'cobra', 'lagarto', 'gecko', 'dragão barbudo',
        'peixe', 'beta', 'goldfish', 'kinguio', 'guppy', 'neon', 'oscar', 'koi',
        'periquito', 'papagaio', 'calopsita', 'canário', 'agapornis', 'cacatua', 'arara',
        'galinha', 'pato', 'ganso', 'codorna', 'faisão',
        'cavalo', 'égua', 'pônei', 'burro', 'jumento',
        'cabra', 'ovelha', 'porco', 'mini pig', 'lhama', 'alpaca',
        'vaca', 'boi', 'búfalo',
        'porquinho', 'ouriço', 'sugar glider', 'miniporco',
      ];

      const normalized = species.toLowerCase().trim();
      
      const isInList = validAnimals.some(animal => {
        return normalized === animal || normalized.includes(animal) || animal.includes(normalized);
      });

      if (!isInList) {
        return false;
      }

      const invalidPatterns = [
        /\d{3,}/,
        /[!@#$%^&*()+=\[\]{};':"\\|,.<>?]/g,
        /^[a-z]$/i,
        /[0-9]/g,
      ];

      if (invalidPatterns.some(pattern => pattern.test(normalized))) {
        return false;
      }

      if (normalized.length < 3 || normalized.length > 30) {
        return false;
      }

      return true;
    } finally {
      setValidatingSpecies(false);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Precisamos de acesso à galeria para adicionar foto do pet.');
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
      setPhotoChanged(true);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Precisamos de acesso à câmera para tirar foto do pet.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
      setPhotoChanged(true);
    }
  };

  const showPhotoOptions = () => {
    Alert.alert('Alterar Foto', 'Como você deseja alterar a foto?', [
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

  const handleUpdate = async () => {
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
      let photoUrl = pet.photo_url;
      if (photoChanged && photoUri && photoUri !== pet.photo_url) {
        photoUrl = await uploadPhoto(photoUri);
      }

      const fullAddress = buildFullAddress(street, number, complement);

      const { error } = await supabase
        .from('pets')
        // @ts-ignore
        .update({
          name: formData.name,
          species: formData.species,
          custom_species: formData.species === 'other' ? customSpecies.trim() : null,
          breed: formData.breed || null,
          birth_date: formatDateForDB(birthDate),
          photo_url: photoUrl,
          owner_name: formData.ownerName,
          owner_phone: formData.ownerPhone,
          owner_email: formData.ownerEmail || null,
          address: fullAddress || null,
          notes: formData.notes || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', pet.id);

      if (error) {
        console.error(error);
        Alert.alert('Erro', 'Não foi possível atualizar o pet. Tente novamente.');
      } else {
        Alert.alert('Sucesso', 'Pet atualizado com sucesso!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Ocorreu um erro ao atualizar o pet.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Excluir Pet',
      `Tem certeza que deseja excluir ${pet.name}? Esta ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            const { error } = await supabase.from('pets').delete().eq('id', pet.id);
            setLoading(false);

            if (error) {
              Alert.alert('Erro', 'Não foi possível excluir o pet.');
            } else {
              navigation.navigate('Dashboard');
            }
          },
        },
      ]
    );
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
        <Text style={styles.headerTitle}>Editar Pet</Text>
        <TouchableOpacity onPress={handleDelete} style={styles.backButton}>
          <Ionicons name="trash-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Pet ID (Não editável) */}
        <View style={styles.petIdContainer}>
          <Ionicons name="id-card" size={18} color={colors.primary} />
          <Text style={styles.petIdLabel}>ID do Pet:</Text>
          <Text style={styles.petIdValue}>{pet.pet_id}</Text>
        </View>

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
            <View style={styles.editPhotoButton}>
              <Ionicons name="pencil" size={14} color="#fff" />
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
              onPress={() => setFormData({ ...formData, species: option.id as 'dog' | 'cat' | 'bird' | 'other' })}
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
              placeholder="Nome do pet *"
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

          {/* DatePicker para Data de Nascimento */}
          <TouchableOpacity
            style={styles.inputContainer}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar-outline" size={20} color={colors.gray500} style={styles.inputIcon} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.input, styles.dateText, { paddingVertical: 8 }]}>
                {formatDateForDisplay(birthDate)}
              </Text>
              <Text style={styles.ageText}>
                {calculateAge(birthDate)}
              </Text>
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
                    value={birthDate}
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
            value={birthDate}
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
              placeholder="Nome do tutor *"
              placeholderTextColor={colors.gray500}
              value={formData.ownerName}
              onChangeText={(text) => setFormData({ ...formData, ownerName: text })}
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="call-outline" size={20} color={colors.gray500} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Telefone *"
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
            <>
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
            </>
          )}
        </View>

        {/* Observações */}
        <Text style={styles.sectionTitle}>Observações</Text>
        <View style={[styles.inputContainer, styles.textAreaContainer]}>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Informações adicionais sobre o pet..."
            placeholderTextColor={colors.gray500}
            value={formData.notes}
            onChangeText={(text) => setFormData({ ...formData, notes: text })}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Botão de Salvar */}
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleUpdate}
          disabled={loading}
        >
          {loading ? (
            <Text style={styles.submitButtonText}>Salvando...</Text>
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={22} color="#fff" />
              <Text style={styles.submitButtonText}>Salvar Alterações</Text>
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
                <Text style={styles.manualAddressText}>Editar endereço manualmente</Text>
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
  petIdContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.tertiary,
    padding: 14,
    borderRadius: 12,
    marginBottom: 20,
    gap: 8,
  },
  petIdLabel: {
    fontSize: 14,
    color: colors.gray600,
  },
  petIdValue: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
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
  editPhotoButton: {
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
  ageText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
    marginTop: -8,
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
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 12,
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
  addressModalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    paddingTop: 24,
    paddingBottom: 40,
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
