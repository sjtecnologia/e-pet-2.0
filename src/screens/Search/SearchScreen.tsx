import React, { useState } from 'react';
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
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { colors } from '../../constants/colors';

export default function SearchScreen() {
  const [searchId, setSearchId] = useState('');
  const [loading, setLoading] = useState(false);
  const [petData, setPetData] = useState<any>(null);
  const [notFound, setNotFound] = useState(false);

  const handleSearch = async () => {
    if (!searchId.trim()) {
      Alert.alert('Atenção', 'Digite o ID do pet para buscar.');
      return;
    }

    setLoading(true);
    setNotFound(false);
    setPetData(null);

    try {
      // Normaliza o ID: remove espaços e mantém o formato original (case-sensitive)
      const normalizedId = searchId.trim();
      
      console.log('Buscando ID:', normalizedId);

      // Busca case-insensitive usando ilike
      const { data, error } = await supabase
        .from('pets')
        .select('*')
        .ilike('pet_id', normalizedId)
        .maybeSingle();

      console.log('Resultado da busca:', { data, error });

      if (error) {
        console.error('Erro na busca:', error);
        Alert.alert('Erro', 'Ocorreu um erro ao buscar o pet. Tente novamente.');
        setNotFound(false);
      } else if (!data) {
        console.log('Pet não encontrado com ID:', normalizedId);
        setNotFound(true);
      } else {
        console.log('Pet encontrado:', (data as any).name);
        setPetData(data);
      }
    } catch (error) {
      console.error('Erro na busca:', error);
      Alert.alert('Erro', 'Ocorreu um erro ao buscar o pet. Tente novamente.');
      setNotFound(false);
    } finally {
      setLoading(false);
    }
  };

  const getSpeciesLabel = (species: string) => {
    switch (species) {
      case 'dog': return 'Cachorro';
      case 'cat': return 'Gato';
      case 'bird': return 'Pássaro';
      default: return 'Outro';
    }
  };

  const getSpeciesIcon = (species: string): keyof typeof Ionicons.glyphMap => {
    switch (species) {
      case 'dog': return 'paw';
      case 'cat': return 'paw';
      case 'bird': return 'leaf';
      default: return 'paw';
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Não informado';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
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
              </View>

              {/* Pet Info */}
              <View style={styles.petSection}>
                <View style={styles.petHeader}>
                  {petData.photo_url ? (
                    <Image source={{ uri: petData.photo_url }} style={styles.petPhoto} />
                  ) : (
                    <View style={styles.petPhotoPlaceholder}>
                      <Ionicons name={getSpeciesIcon(petData.species)} size={40} color={colors.primary} />
                    </View>
                  )}
                  <View style={styles.petHeaderInfo}>
                    <Text style={styles.petName}>{petData.name}</Text>
                    <Text style={styles.petId}>ID: {petData.pet_id}</Text>
                  </View>
                </View>

                <View style={styles.petDetails}>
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
