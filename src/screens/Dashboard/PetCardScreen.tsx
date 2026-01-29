import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Share,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import QRCode from 'react-native-qrcode-svg';
import * as Clipboard from 'expo-clipboard';
import { Pet } from '../../types/database.types';
import { colors } from '../../constants/colors';

type Props = {
  navigation: NativeStackNavigationProp<any>;
  route: RouteProp<{ params: { pet: Pet } }, 'params'>;
};

export default function PetCardScreen({ navigation, route }: Props) {
  const { pet } = route.params;
  const qrRef = useRef<any>(null);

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

  const handleShare = async () => {
    try {
      const message = `
🐾 Carteira do Pet - e-Pet

📋 ID: ${pet.pet_id}
🐕 Nome: ${pet.name}
🏷 Espécie: ${getSpeciesLabel(pet.species)}
🐾 Raça: ${pet.breed || 'Não informado'}

👤 Tutor: ${pet.owner_name}
📞 Telefone: ${pet.owner_phone}
${pet.owner_email ? `📧 E-mail: ${pet.owner_email}` : ''}
${pet.address ? `📍 Endereço: ${pet.address}` : ''}

Se encontrar este pet, entre em contato com o tutor!
      `.trim();

      await Share.share({
        message,
        title: `Carteira do Pet - ${pet.name}`,
      });
    } catch (error) {
      console.error(error);
    }
  };

  const copyPetId = async () => {
    await Clipboard.setStringAsync(pet.pet_id);
    Alert.alert('Copiado!', 'ID do pet copiado para a área de transferência.');
  };

  const qrValue = JSON.stringify({
    id: pet.pet_id,
    name: pet.name,
    owner: pet.owner_name,
    phone: pet.owner_phone,
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Carteira do Pet</Text>
        <TouchableOpacity onPress={() => navigation.navigate('EditPet', { pet })} style={styles.headerButton}>
          <Ionicons name="create-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Card Principal */}
        <View style={styles.card}>
          {/* Foto e Info Principal */}
          <View style={styles.mainInfo}>
            {pet.photo_url ? (
              <Image source={{ uri: pet.photo_url }} style={styles.petPhoto} />
            ) : (
              <View style={styles.petPhotoPlaceholder}>
                <Ionicons name={getSpeciesIcon(pet.species)} size={48} color={colors.primary} />
              </View>
            )}
            <Text style={styles.petName}>{pet.name}</Text>
            
            <TouchableOpacity style={styles.petIdBadge} onPress={copyPetId}>
              <Ionicons name="id-card" size={16} color={colors.primary} />
              <Text style={styles.petIdText}>{pet.pet_id}</Text>
              <Ionicons name="copy-outline" size={14} color={colors.gray500} />
            </TouchableOpacity>
          </View>

          {/* QR Code */}
          <View style={styles.qrSection}>
            <View style={styles.qrContainer}>
              <QRCode
                value={qrValue}
                size={160}
                color={colors.textPrimary}
                backgroundColor="#fff"
                getRef={(ref) => (qrRef.current = ref)}
              />
            </View>
            <Text style={styles.qrHint}>Escaneie para ver as informações do pet</Text>
          </View>

          {/* Informações do Pet */}
          <View style={styles.infoSection}>
            <Text style={styles.sectionTitle}>Informações do Pet</Text>
            
            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <View style={styles.infoIcon}>
                  <Ionicons name={getSpeciesIcon(pet.species)} size={18} color={colors.primary} />
                </View>
                <View>
                  <Text style={styles.infoLabel}>Espécie</Text>
                  <Text style={styles.infoValue}>{getSpeciesLabel(pet.species)}</Text>
                </View>
              </View>
              <View style={styles.infoItem}>
                <View style={styles.infoIcon}>
                  <Ionicons name="heart" size={18} color={colors.primary} />
                </View>
                <View>
                  <Text style={styles.infoLabel}>Raça</Text>
                  <Text style={styles.infoValue}>{pet.breed || 'Não informado'}</Text>
                </View>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <View style={styles.infoIcon}>
                  <Ionicons name="calendar" size={18} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoLabel}>Nascimento</Text>
                  <Text style={styles.infoValue}>{formatDate(pet.birth_date)}</Text>
                  {pet.birth_date && (
                    <Text style={styles.ageText}>{calculateAge(pet.birth_date)}</Text>
                  )}
                </View>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Informações do Tutor */}
          <View style={styles.infoSection}>
            <Text style={styles.sectionTitle}>Dados do Tutor</Text>
            
            <View style={styles.contactItem}>
              <View style={styles.contactIcon}>
                <Ionicons name="person" size={18} color="#10B981" />
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>Nome</Text>
                <Text style={styles.contactValue}>{pet.owner_name}</Text>
              </View>
            </View>

            <View style={styles.contactItem}>
              <View style={styles.contactIcon}>
                <Ionicons name="call" size={18} color="#10B981" />
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>Telefone</Text>
                <Text style={styles.contactValue}>{pet.owner_phone}</Text>
              </View>
            </View>

            {pet.owner_email && (
              <View style={styles.contactItem}>
                <View style={styles.contactIcon}>
                  <Ionicons name="mail" size={18} color="#10B981" />
                </View>
                <View style={styles.contactInfo}>
                  <Text style={styles.contactLabel}>E-mail</Text>
                  <Text style={styles.contactValue}>{pet.owner_email}</Text>
                </View>
              </View>
            )}

            {pet.address && (
              <View style={styles.contactItem}>
                <View style={styles.contactIcon}>
                  <Ionicons name="location" size={18} color="#10B981" />
                </View>
                <View style={styles.contactInfo}>
                  <Text style={styles.contactLabel}>Endereço</Text>
                  <Text style={styles.contactValue}>{pet.address}</Text>
                </View>
              </View>
            )}
          </View>

          {pet.notes && (
            <>
              <View style={styles.divider} />
              <View style={styles.infoSection}>
                <Text style={styles.sectionTitle}>Observações</Text>
                <Text style={styles.notesText}>{pet.notes}</Text>
              </View>
            </>
          )}
        </View>

        {/* Botão de Compartilhar */}
        <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
          <Ionicons name="share-social" size={22} color="#fff" />
          <Text style={styles.shareButtonText}>Compartilhar Carteira</Text>
        </TouchableOpacity>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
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
  headerButton: {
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
    padding: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  mainInfo: {
    alignItems: 'center',
    marginBottom: 24,
  },
  petPhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
  },
  petPhotoPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  petName: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  petIdBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.tertiary,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  petIdText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  qrSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  qrContainer: {
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.gray300,
  },
  qrHint: {
    fontSize: 12,
    color: colors.gray500,
    marginTop: 12,
  },
  infoSection: {
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray600,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  infoItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    color: colors.gray500,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  ageText: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: '600',
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: colors.gray300,
    marginVertical: 20,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  contactIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contactInfo: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 12,
    color: colors.gray500,
    marginBottom: 2,
  },
  contactValue: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  notesText: {
    fontSize: 14,
    color: colors.gray700,
    lineHeight: 22,
  },
  shareButton: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 20,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  shareButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 40,
  },
});
