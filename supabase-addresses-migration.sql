-- Tabela de endereços
CREATE TABLE addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  cep TEXT NOT NULL,
  street TEXT NOT NULL,
  number TEXT NOT NULL,
  complement TEXT,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índice para buscar endereços do usuário
CREATE INDEX idx_addresses_user_id ON addresses(user_id);

-- Índice único para garantir apenas um endereço padrão por usuário
CREATE UNIQUE INDEX unique_default_address ON addresses(user_id) WHERE is_default = true;

-- Habilitar RLS
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Usuários podem ver seus próprios endereços"
  ON addresses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem inserir seus próprios endereços"
  ON addresses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar seus próprios endereços"
  ON addresses FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem deletar seus próprios endereços"
  ON addresses FOR DELETE
  USING (auth.uid() = user_id);

-- Migrar endereços existentes do profiles para addresses (se houver dados)
-- ATENÇÃO: Execute isso apenas se quiser migrar os dados atuais
-- Comente esta seção se for uma instalação nova

-- INSERT INTO addresses (user_id, label, cep, street, number, complement, is_default)
-- SELECT 
--   id as user_id,
--   'Principal' as label,
--   cep,
--   street,
--   number,
--   complement,
--   true as is_default
-- FROM profiles
-- WHERE cep IS NOT NULL AND street IS NOT NULL AND number IS NOT NULL;
