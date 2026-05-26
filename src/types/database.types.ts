/**
 * Tipos TypeScript que espelham as coleções do Firestore e os dados do app e-Pet.
 *
 * Estes tipos são usados em todo o app para garantir que as operações de
 * leitura e escrita no banco sejam verificadas em tempo de compilação.
 */

/** Documento da coleção 'pets' no Firestore — representa um pet cadastrado no e-Pet */
export type Pet = {
  id: string;               // ID do documento Firestore
  user_id: string;          // Firebase UID do dono do pet
  pet_id: string;           // ID legível no formato PET-XXXX-XXXX (usado no QR Code)
  name: string;             // Nome do pet
  species: 'dog' | 'cat' | 'bird' | 'other';
  custom_species: string | null;
  breed: string | null;
  birth_date: string | null; // Formato YYYY-MM-DD
  photo_url: string | null;  // URL pública no Firebase Storage
  qr_code: string;
  owner_name: string;
  owner_phone: string;
  owner_email: string | null;
  address: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

/** Documento da coleção 'users' no Firestore — dados do usuário autenticado */
export type Profile = {
  id: string;               // Firebase UID do usuário
  name: string | null;
  phone: string | null;
  celular: string | null;   // Alias de phone (compatibilidade com 4YouPet)
  avatar_url: string | null; // URL pública no Firebase Storage
  email: string | null;
  created_at?: string;
  updated_at?: string;
};

/** Representa uma aplicação (dose) de vacina no Firestore do 4YouPet */
export type FourYouPetAplic = {
  aplicated: boolean;
  dataaplicacao: any;        // Firestore Timestamp
  lote: string | null;
  marca: string | null;
  scheduleid: number;
};

/** Representa uma vacina (com múltiplas doses) no Firestore do 4YouPet */
export type FourYouPetVacina = {
  aplic: FourYouPetAplic[];
};

/** Documento da coleção 'pet' no Firestore — pets cadastrados no 4YouPet */
export type FourYouPet = {
  id: string;               // ID do documento no Firestore
  pet_id?: string;          // ID legível PET-XXXX-XXXX
  epet_id?: string;         // ID do documento correspondente na coleção 'pets' do e-Pet
  name: string;
  breed: string | null;
  birth: any;               // Firestore Timestamp
  size: string | null;
  color: string | null;
  castrado: boolean;
  images: string[];
  vacinas: FourYouPetVacina[];
  user_id: string;          // Firebase UID do dono
};

/** Documento da subcoleção 'users/{uid}/addresses' no Firestore */
export type Address = {
  id: string;               // ID do documento Firestore
  user_id: string;          // Firebase UID do dono
  label: string;
  cep: string;
  street: string;
  number: string;
  complement: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
};

/** Documento da subcoleção 'pets/{petId}/vaccines' no Firestore */
export type Vaccine = {
  id: string;               // ID do documento Firestore
  pet_id: string;           // ID do pet relacionado
  name: string;
  date_applied: string;     // Formato YYYY-MM-DD
  next_due_date: string | null;
  veterinarian: string | null;
  batch: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

 *
 * Estes tipos são usados em todo o app para garantir que as operações de
 * leitura e escrita no banco sejam verificadas em tempo de compilação.
 */

/** Linha da tabela 'pets' no Supabase — representa um pet cadastrado no e-Pet */
export type Pet = {
  id: string;               // UUID único gerado pelo Supabase
  user_id: string;          // ID do usuário dono do pet
  pet_id: string;           // ID legível no formato PET-XXXX-XXXX (usado no QR Code)
  name: string;             // Nome do pet
  species: 'dog' | 'cat' | 'bird' | 'other'; // Espécie principal
  custom_species: string | null; // Espécie personalizada quando species === 'other'
  breed: string | null;     // Raça
  birth_date: string | null; // Data de nascimento no formato YYYY-MM-DD
  photo_url: string | null; // URL pública da foto no bucket 'pet-photos' do Supabase
  qr_code: string;          // Conteúdo codificado no QR Code (igual ao pet_id)
  owner_name: string;       // Nome do tutor
  owner_phone: string;      // Telefone do tutor (exibido em caso do pet ser encontrado)
  owner_email: string | null; // E-mail do tutor (opcional)
  address: string | null;   // Endereço formatado do tutor
  notes: string | null;     // Observações gerais sobre o pet
  created_at: string;       // Data/hora de criação (gerado automaticamente)
  updated_at: string;       // Data/hora da última atualização
};

/** Linha da tabela 'profiles' no Supabase — dados do usuário autenticado */
export type Profile = {
  id: string;               // Mesmo ID do Supabase Auth (user_id)
  name: string | null;      // Nome completo do usuário
  phone: string | null;     // Telefone do usuário
  cep: string | null;       // CEP do endereço principal (legado)
  street: string | null;    // Rua (legado)
  number: string | null;    // Número (legado)
  complement: string | null; // Complemento (legado)
  avatar_url: string | null; // URL pública da foto de perfil no bucket 'avatars'
  firebase_uid: string | null; // UID do usuário no Firebase (usado para sincronizar com o 4YouPet)
  created_at: string;
  updated_at: string;
};

/** Representa uma aplicação (dose) de vacina no Firestore do 4YouPet */
export type FourYouPetAplic = {
  aplicated: boolean;            // Se a dose já foi aplicada
  dataaplicacao: any;            // Data de aplicação (Firestore Timestamp)
  lote: string | null;           // Número do lote da vacina
  marca: string | null;          // Marca do fabricante
  scheduleid: number;            // ID de agendamento interno do 4YouPet
};

/** Representa uma vacina (com múltiplas doses) no Firestore do 4YouPet */
export type FourYouPetVacina = {
  aplic: FourYouPetAplic[];      // Lista de doses/aplicações desta vacina
};

/** Documento da coleção 'pet' no Firestore — pets cadastrados no 4YouPet */
export type FourYouPet = {
  id: string;               // ID do documento no Firestore
  pet_id?: string;          // ID legível no formato PET-XXXX-XXXX (pode ser null em pets antigos)
  epet_id?: string;         // UUID do Supabase correspondente (preenchido ao sincronizar com e-Pet)
  name: string;             // Nome do pet
  breed: string | null;     // Raça
  birth: any;               // Data de nascimento (Firestore Timestamp)
  size: string | null;      // Porte (ex: "Pequeno", "Médio")
  color: string | null;     // Cor / pelagem
  castrado: boolean;        // Se o pet é castrado
  images: string[];         // Lista de URLs de imagens do pet
  vacinas: FourYouPetVacina[]; // Registro de vacinas do pet no 4YouPet
  user_id: string;          // UID do Firebase do dono (usado para filtrar os pets na query)
};

/** Linha da tabela 'addresses' no Supabase — endereços cadastrados pelo usuário */
export type Address = {
  id: string;               // UUID único
  user_id: string;          // ID do usuário dono do endereço
  label: string;            // Nome do endereço (ex: "Casa", "Trabalho")
  cep: string;              // CEP
  street: string;           // Rua / Logradouro
  number: string;           // Número
  complement: string | null; // Complemento (apartamento, bloco, etc.)
  is_default: boolean;      // Se é o endereço padrão do usuário
  created_at: string;
  updated_at: string;
};

/** Linha da tabela 'pet_vaccines' no Supabase — vacinas de um pet no e-Pet */
export type Vaccine = {
  id: string;               // UUID único
  pet_id: string;           // ID do pet relacionado (FK para pets.id)
  name: string;             // Nome da vacina (ex: "Antirrábica")
  date_applied: string;     // Data de aplicação no formato YYYY-MM-DD
  next_due_date: string | null; // Data do próximo reforço (null se dose única)
  veterinarian: string | null;  // Nome do veterinário que aplicou
  batch: string | null;     // Número do lote
  notes: string | null;     // Observações
  created_at: string;
  updated_at: string;
};

/** Tipo simplés de usuário — usado apenas em tipagens mais básicas */
export type User = {
  id: string;
  email: string;
  created_at: string;
};

/**
 * Definição completa do schema do Supabase para o cliente tipado.
 * Usado por createClient<Database>() em src/lib/supabase.ts para
 * habilitar autocompletar e verificação de tipos nas queries.
 */
export type Database = {
  public: {
    Tables: {
      // Tabela de pets do e-Pet
      pets: {
        Row: Pet;
        Insert: Omit<Pet, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Pet, 'id' | 'created_at' | 'updated_at'>>;
      };
      // Tabela de perfis de usuário
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Profile, 'created_at' | 'updated_at'>>;
      };
      // Tabela de endereços
      addresses: {
        Row: Address;
        Insert: Omit<Address, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Address, 'id' | 'created_at' | 'updated_at'>>;
      };
      pet_vaccines: {
        Row: Vaccine;
        Insert: Omit<Vaccine, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Vaccine, 'id' | 'created_at' | 'updated_at'>>;
      };
    };
  };
};
