/**
 * SearchScreen — tela de busca pública de pets por ID ou QR Code.
 *
 * Permite localizar qualquer pet cadastrado no e-Pet (Firestore coleção 'pets') ou no 4YouPet
 * (Firestore) a partir do seu ID único no formato PET-XXXX-XXXX.
 * O usuário pode digitar o ID manualmente ou escanear o QR Code do pet
 * usando a câmera do dispositivo via expo-camera.
 *
 * Caso o pet seja encontrado, exibe seus dados públicos e as informações
 * de contato do tutor para facilitar a devolução em caso de perda.
 */
import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Linking,
  Modal,
} from 'react-native';
import { Alert } from '../../lib/alert';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { firestore } from '../../lib/firebase';
import { colors } from '../../constants/colors';

export default function SearchScreen() {
  const [searchId, setSearchId] = useState('');          // ID digitado pelo usuário
  const [loading, setLoading] = useState(false);          // indica busca em andamento
  const [petData, setPetData] = useState<any>(null);      // dados do pet encontrado
  const [notFound, setNotFound] = useState(false);        // true quando nenhum pet foi encontrado
  const [showScanner, setShowScanner] = useState(false);  // exibe o modal com a câmera
  const [scanned, setScanned] = useState(false);          // evita múltiplas leituras do QR Code
  const [permission, requestPermission] = useCameraPermissions(); // permissão de câmera
  const [is4YouPet, setIs4YouPet] = useState(false);      // indica se o resultado veio do Firestore

  /**
   * searchPetById — busca um pet pelo ID em duas fontes:
   * 1º) Firestore coleção 'pets' (e-Pet); se não encontrar,
   * 2º) Firestore coleção 'pet' (4YouPet), ignorando documentos deletados.
   */
  const searchPetById = async (id: string) => {
    setLoading(true);
    setNotFound(false);
    setPetData(null);
    setIs4YouPet(false);

    try {
      const normalizedId = id.trim();

      // 1. Busca na coleção 'pets' do e-Pet
      const epetSnapshot = await getDocs(
        query(collection(firestore, 'pets'), where('pet_id', '==', normalizedId))
      );

      if (!epetSnapshot.empty) {
        const epetDoc = epetSnapshot.docs[0];
        setPetData({ id: epetDoc.id, ...epetDoc.data() });
        setIs4YouPet(false);
        return;
      }

      // 2. Se não achou, busca no Firestore (4YouPet)
      const q = query(
        collection(firestore, 'pet'),
        where('pet_id', '==', normalizedId)
      );
      const snapshot = await getDocs(q);
      const found = snapshot.docs.find(doc => !doc.data().deleted);

      if (found) {
        const fourYouPetData = { id: found.id, ...found.data() };
        setPetData(fourYouPetData);
        setIs4YouPet(true);
      } else {
        setNotFound(true);
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Erro', 'Ocorreu um erro ao buscar o pet. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  /** Valida o campo de busca e dispara a pesquisa */
  const handleSearch = async () => {
    if (!searchId.trim()) {
      Alert.alert('Atenção', 'Digite o ID do pet para buscar.');
      return;
    }
    await searchPetById(searchId);
  };

  /** Solicita permissão de câmera e abre o scanner de QR Code */
  const handleOpenScanner = async () => {
    setScanned(false);
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert('Permissão negada', 'Acesse as configurações para permitir o uso da câmera.');
        return;
      }
    }
    setShowScanner(true);
  };

  /** Callback chamado quando o QR Code é lido pela câmera; usa setScanned para evitar leituras duplicadas */
  const handleBarCodeScanned = ({ data }: { data: string }) => {
    if (scanned) return;
    setScanned(true);
    setShowScanner(false);
    const scannedId = data.trim();
    setSearchId(scannedId);
    searchPetById(scannedId);
  };

  /** Retorna o rótulo da espécie em português */
  const getSpeciesLabel = (species: string) => {
    switch (species) {
      case 'dog': return 'Cachorro';
      case 'cat': return 'Gato';
      case 'bird': return 'Pássaro';
      default: return 'Outro';
    }
  };

  /** Retorna o nome do ícone Ionicons para a espécie */
  const getSpeciesIcon = (species: string): keyof typeof Ionicons.glyphMap => {
    switch (species) {
      case 'dog': return 'paw';
      case 'cat': return 'paw';
      case 'bird': return 'leaf';
      default: return 'paw';
    }
  };

  /** Formata uma data ISO para exibição no padrão DD/MM/AAAA */
  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Não informado';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
  };

  const formatFirestoreDate = (timestamp: any): string => {
    if (!timestamp) return 'Não informado';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleDateString('pt-BR');
    } catch {
      return 'Não informado';
    }
  };

  const calculateAge = (dateString: string | null): string => {
    if (!dateString) return '';
    
    const today = new Date();
    const birth = new Date(dateString);
    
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

  const calculateAgeFromTimestamp = (timestamp: any): string => {
    if (!timestamp) return '';
    try {
      const birth = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      const today = new Date();
      let years = today.getFullYear() - birth.getFullYear();
      let months = today.getMonth() - birth.getMonth();
      if (months < 0) { years--; months += 12; }
      if (years > 0) return `${years} ano${years > 1 ? 's' : ''}`;
      if (months > 0) return `${months} mês${months > 1 ? 'es' : ''}`;
      return 'Filhote';
    } catch {
      return '';
    }
  };

  const handleWhatsApp = () => {
    if (petData?.owner_phone) {
      const phone = petData.owner_phone.replace(/\D/g, '');
      Linking.openURL(`whatsapp://send?phone=55${phone}&text=Olá! Encontrei seu pet ${petData.name}.`);
    }
  };

  const handleEmail = () => {
    if (petData?.owner_email) {
      Linking.openURL(`mailto:${petData.owner_email}?subject=Encontrei seu pet ${petData.name}`);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Busca-Pet</Text>
        <Text style={styles.headerSubtitle}>Digite o ID para encontrar o tutor</Text>
      </View>

      <View style={styles.content}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Ionicons name="search" size={20} color={colors.gray500} />
            <TextInput
              style={styles.searchInput}
              placeholder="Digite o ID do pet (ex: PET-ABC123)"
              value={searchId}
              onChangeText={setSearchId}
              autoCapitalize="characters"
              onSubmitEditing={handleSearch}
              returnKeyType="search"
            />
            {searchId.length > 0 && (
              <TouchableOpacity onPress={() => setSearchId('')}>
                <Ionicons name="close-circle" size={20} color={colors.gray400} />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            style={styles.qrButton}
            onPress={handleOpenScanner}
            disabled={loading}
          >
            <Ionicons name="qr-code" size={22} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.searchButton}
            onPress={handleSearch}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Ionicons name="search" size={22} color="#fff" />
            )}
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Instructions */}
          {!petData && !notFound && !loading && (
            <View style={styles.instructionsCard}>
              <Ionicons name="information-circle" size={48} color={colors.primary} />
              <Text style={styles.instructionsTitle}>Como funciona?</Text>
              <Text style={styles.instructionsText}>
                Digite o ID que está na coleira ou documento do pet para encontrar as informações do tutor e entrar em contato.
              </Text>
            </View>
          )}

          {/* Not Found */}
          {notFound && (
            <View style={styles.notFoundCard}>
              <Ionicons name="sad-outline" size={64} color={colors.gray400} />
              <Text style={styles.notFoundTitle}>Pet não encontrado</Text>
              <Text style={styles.notFoundText}>
                Não encontramos nenhum pet com o ID "{searchId}". Verifique se digitou corretamente.
              </Text>
            </View>
          )}

          {/* Pet Found */}
          {petData && (
            <View style={styles.resultCard}>
              <View style={styles.resultHeader}>
                <Ionicons name="checkmark-circle" size={32} color="#10B981" />
                <Text style={styles.resultHeaderText}>Pet Encontrado!</Text>
                {is4YouPet && (
                  <View style={styles.badge4YouPet}>
                    <Text style={styles.badge4YouPetText}>4YouPet</Text>
                  </View>
                )}
              </View>

              {/* Pet Info */}
              <View style={styles.petSection}>
                <View style={styles.petHeader}>
                  {is4YouPet ? (
                    petData.images && petData.images.length > 0 ? (
                      <Image source={{ uri: petData.images[0] }} style={styles.petPhoto} />
                    ) : (
                      <View style={styles.petPhotoPlaceholder}>
                        <Ionicons name="paw" size={40} color={colors.primary} />
                      </View>
                    )
                  ) : (
                    petData.photo_url ? (
                      <Image source={{ uri: petData.photo_url }} style={styles.petPhoto} />
                    ) : (
                      <View style={styles.petPhotoPlaceholder}>
                        <Ionicons name={getSpeciesIcon(petData.species)} size={40} color={colors.primary} />
                      </View>
                    )
                  )}
                  <View style={styles.petHeaderInfo}>
                    <Text style={styles.petName}>{petData.name}</Text>
                    <Text style={styles.petId}>ID: {petData.pet_id}</Text>
                  </View>
                </View>

                <View style={styles.petDetails}>
                  {is4YouPet ? (
                    <>
                      {petData.breed && (
                        <View style={styles.detailRow}>
                          <Ionicons name="heart" size={18} color={colors.primary} />
                          <Text style={styles.detailLabel}>Raça:</Text>
                          <Text style={styles.detailValue}>{petData.breed}</Text>
                        </View>
                      )}
                      {petData.size && (
                        <View style={styles.detailRow}>
                          <Ionicons name="resize" size={18} color={colors.primary} />
                          <Text style={styles.detailLabel}>Porte:</Text>
                          <Text style={styles.detailValue}>{petData.size}</Text>
                        </View>
                      )}
                      {petData.birth && (
                        <View style={styles.detailRow}>
                          <Ionicons name="calendar" size={18} color={colors.primary} />
                          <Text style={styles.detailLabel}>Idade:</Text>
                          <Text style={styles.detailValue}>{calculateAgeFromTimestamp(petData.birth)}</Text>
                        </View>
                      )}
                      {petData.color && (
                        <View style={styles.detailRow}>
                          <Ionicons name="color-palette" size={18} color={colors.primary} />
                          <Text style={styles.detailLabel}>Cor:</Text>
                          <Text style={styles.detailValue}>{petData.color}</Text>
                        </View>
                      )}
                    </>
                  ) : (
                    <>
                      <View style={styles.detailRow}>
                        <Ionicons name={getSpeciesIcon(petData.species)} size={18} color={colors.primary} />
                        <Text style={styles.detailLabel}>Espécie:</Text>
                        <Text style={styles.detailValue}>{getSpeciesLabel(petData.species)}</Text>
                      </View>
                      {petData.breed && (
                        <View style={styles.detailRow}>
                          <Ionicons name="heart" size={18} color={colors.primary} />
                          <Text style={styles.detailLabel}>Raça:</Text>
                          <Text style={styles.detailValue}>{petData.breed}</Text>
                        </View>
                      )}
                      {petData.birth_date && (
                        <View style={styles.detailRow}>
                          <Ionicons name="calendar" size={18} color={colors.primary} />
                          <Text style={styles.detailLabel}>Idade:</Text>
                          <Text style={styles.detailValue}>{calculateAge(petData.birth_date)}</Text>
                        </View>
                      )}
                      {petData.notes && (
                        <View style={styles.notesSection}>
                          <Text style={styles.notesLabel}>Observações:</Text>
                          <Text style={styles.notesText}>{petData.notes}</Text>
                        </View>
                      )}
                    </>
                  )}
                </View>
              </View>

              <View style={styles.divider} />

              {/* Info Message */}
              <View style={styles.infoMessage}>
                <Ionicons name="information-circle" size={24} color={colors.primary} />
                <Text style={styles.infoMessageText}>
                  Por questões de privacidade, os dados do tutor não são exibidos publicamente.
                </Text>
              </View>
            </View>
          )}

          <View style={styles.bottomPadding} />
        </ScrollView>
      </View>

      {/* Modal do Scanner de QR Code */}
      <Modal
        visible={showScanner}
        animationType="slide"
        onRequestClose={() => setShowScanner(false)}
      >
        <View style={{ flex: 1, backgroundColor: '#000' }}>
          <CameraView
            style={{ flex: 1 }}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
          />
          {/* Header - positioned absolute */}
          <View style={{ 
            position: 'absolute', 
            top: 0, 
            left: 0, 
            right: 0,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: 'rgba(0,0,0,0.6)',
            zIndex: 10,
            paddingHorizontal: 16,
            paddingTop: 16,
            paddingBottom: 16,
          }}>
            <TouchableOpacity
              style={{ width: 44, height: 44, justifyContent: 'center', alignItems: 'center' }}
              onPress={() => setShowScanner(false)}
            >
              <Ionicons name="close" size={28} color="#fff" />
            </TouchableOpacity>
            <Text style={{ fontSize: 18, fontWeight: '600', color: '#fff' }}>Escanear QR Code</Text>
            <View style={{ width: 44 }} />
          </View>

          {/* Center Frame - positioned absolute */}
          <View style={{ 
            position: 'absolute',
            top: '50%',
            left: '50%',
            marginTop: -120,
            marginLeft: -120,
            width: 240, 
            height: 240, 
            borderWidth: 2, 
            borderColor: '#fff', 
            borderRadius: 16,
            backgroundColor: 'transparent',
            zIndex: 8
          }} />

          {/* Hint Text - positioned absolute */}
          <View style={{ position: 'absolute', bottom: 80, left: 0, right: 0, paddingHorizontal: 32 }}>
            <Text style={{ textAlign: 'center', color: '#fff', fontSize: 14 }}>
              Aponte a câmera para o QR Code da carteira do pet
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundLight,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    height: 50,
    fontSize: 16,
    color: colors.textPrimary,
  },
  searchButton: {
    width: 50,
    height: 50,
    backgroundColor: colors.primary,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  qrButton: {
    width: 50,
    height: 50,
    backgroundColor: '#fff',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  instructionsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  instructionsText: {
    fontSize: 14,
    color: colors.gray600,
    textAlign: 'center',
    lineHeight: 22,
  },
  notFoundCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  notFoundText: {
    fontSize: 14,
    color: colors.gray600,
    textAlign: 'center',
    lineHeight: 22,
  },
  resultCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  resultHeaderText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#10B981',
    flex: 1,
  },
  badge4YouPet: {
    backgroundColor: '#ff6b35',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badge4YouPetText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  petSection: {
    marginBottom: 8,
  },
  petHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 20,
  },
  petPhoto: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  petPhotoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  petHeaderInfo: {
    flex: 1,
  },
  petName: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  petId: {
    fontSize: 13,
    color: colors.gray600,
    fontWeight: '500',
  },
  petDetails: {
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  detailLabel: {
    fontSize: 14,
    color: colors.gray600,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  notesSection: {
    marginTop: 16,
    padding: 12,
    backgroundColor: colors.backgroundLight,
    borderRadius: 8,
  },
  notesLabel: {
    fontSize: 12,
    color: colors.gray600,
    fontWeight: '600',
    marginBottom: 6,
  },
  notesText: {
    fontSize: 14,
    color: colors.gray700,
    lineHeight: 20,
  },
  divider: {
    height: 1,
    backgroundColor: colors.gray300,
    marginVertical: 20,
  },
  infoMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.tertiary,
    padding: 16,
    borderRadius: 12,
  },
  infoMessageText: {
    flex: 1,
    fontSize: 14,
    color: colors.gray700,
    lineHeight: 20,
  },
  ownerSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  ownerInfo: {
    gap: 16,
  },
  ownerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ownerRowContent: {
    flex: 1,
  },
  ownerLabel: {
    fontSize: 12,
    color: colors.gray500,
    marginBottom: 2,
  },
  ownerValue: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  bottomPadding: {
    height: 40,
  },
});
