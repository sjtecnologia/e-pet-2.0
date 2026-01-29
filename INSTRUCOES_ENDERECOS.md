# Instruções para Configurar Sistema de Múltiplos Endereços

## 1. Criar a Tabela de Endereços no Supabase

Acesse o Supabase Dashboard e execute o SQL abaixo:

### Abra o SQL Editor:
1. Vá para https://hzpmndynjtaurlljjdel.supabase.co
2. Clique em "SQL Editor" no menu lateral
3. Clique em "New Query"
4. Cole o SQL do arquivo `supabase-addresses-migration.sql`
5. Clique em "Run" para executar

O SQL criará:
- ✅ Tabela `addresses` com todos os campos necessários
- ✅ Índices para performance
- ✅ Restrição para garantir apenas 1 endereço padrão por usuário
- ✅ Políticas RLS (Row Level Security) para segurança
- ✅ Trigger para updated_at automático

## 2. Testar o Sistema

Após executar o SQL, teste o fluxo completo:

### 2.1 Adicionar Endereços
1. Abra o app
2. Vá em **Perfil** → **Meus Endereços**
3. Clique no botão **+** (adicionar)
4. Preencha:
   - Nome: "Casa"
   - CEP: Digite um CEP válido
   - Clique na lupa para buscar automaticamente
   - Complete com número e complemento
5. Salve o endereço

### 2.2 Adicionar Mais Endereços
Repita o processo para criar:
- "Trabalho"
- "Casa dos Pais"
- "Clínica do Veterinário"
- Etc.

### 2.3 Definir Endereço Padrão
- Na lista de endereços, clique em "Definir como padrão" em qualquer endereço
- Apenas um pode ser padrão por vez

### 2.4 Usar no Cadastro de Pet
1. Vá em **Novo Pet**
2. Na seção "Endereço", clique em **"Selecionar endereço"**
3. Escolha um dos endereços salvos
4. O endereço será preenchido automaticamente
5. Você pode trocar de endereço ou editar manualmente

## 3. Funcionalidades Implementadas

### ✅ Gerenciamento de Endereços
- **Lista de endereços**: Visualize todos os seus endereços salvos
- **Adicionar**: Crie novos endereços com nomes personalizados
- **Editar**: Modifique endereços existentes
- **Excluir**: Remova endereços não utilizados
- **Padrão**: Marque um endereço como padrão (auto-selecionado)
- **Busca CEP**: Integração com ViaCEP para preenchimento automático

### ✅ Seleção ao Cadastrar Pet (NewPetScreen)
- **Dropdown de endereços**: Botão "Selecionar endereço" no topo da seção
- **Modal bonito**: Lista de endereços com design moderno
- **Badge "Padrão"**: Indica qual é o endereço principal
- **Auto-seleção**: Endereço padrão é selecionado automaticamente
- **Preenchimento**: Campos preenchidos ao selecionar endereço
- **Opção manual**: Botão para digitar endereço manualmente
- **Troca fácil**: Botão "Trocar endereço" quando já selecionado
- **Campos bloqueados**: Não pode editar campos quando endereço está selecionado

### ✅ Seleção ao Editar Pet (EditPetScreen)
- Mesmas funcionalidades do NewPetScreen
- Pode trocar o endereço do pet facilmente

### ✅ Design Consistente
- **Banner verde**: Mostra qual endereço está usando
- **Ícones visuais**: Checkmark verde, X vermelho para limpar
- **Modal bottom sheet**: Design moderno e intuitivo
- **Cards destacados**: Endereço selecionado com borda azul
- **Feedback visual**: Estado selecionado bem visível

## 4. Estrutura da Tabela Addresses

```typescript
interface Address {
  id: string;                 // UUID automático
  user_id: string;            // Referência ao usuário
  label: string;              // Nome do endereço (Casa, Trabalho, etc)
  cep: string;                // CEP do endereço
  street: string;             // Rua/Logradouro
  number: string;             // Número
  complement: string | null;  // Complemento (opcional)
  is_default: boolean;        // Se é o endereço padrão
  created_at: string;         // Data de criação
  updated_at: string;         // Data de atualização
}
```

## 5. Segurança (RLS)

As políticas implementadas garantem que:
- ✅ Usuários só veem seus próprios endereços
- ✅ Usuários só podem criar endereços para si mesmos
- ✅ Usuários só podem editar seus próprios endereços
- ✅ Usuários só podem deletar seus próprios endereços

## 6. Testes Recomendados

1. **Teste de CRUD completo**:
   - Criar 3+ endereços
   - Editar um endereço
   - Deletar um endereço
   - Definir padrão

2. **Teste de seleção**:
   - Cadastrar novo pet com endereço salvo
   - Trocar endereço durante cadastro
   - Editar pet existente e mudar endereço
   - Usar opção "manual" para digitar endereço

3. **Teste de validação**:
   - Tentar salvar endereço sem nome
   - Tentar salvar endereço sem CEP
   - Buscar CEP inválido
   - Definir dois endereços como padrão (deve permitir apenas 1)

## 7. Próximas Melhorias Opcionais

Se quiser expandir no futuro:
- 📍 Mapa para visualizar endereços
- 🔍 Busca de endereços por nome
- 📊 Estatísticas de pets por endereço
- 🏠 Agrupar pets por endereço
- 🔄 Migração em massa dos endereços antigos do profile

## 8. Solução de Problemas

### Erro: "relation addresses does not exist"
- **Causa**: Tabela não foi criada
- **Solução**: Execute o SQL no Supabase SQL Editor

### Erro: "permission denied for table addresses"
- **Causa**: Políticas RLS não foram aplicadas
- **Solução**: Execute novamente a parte de políticas do SQL

### Modal não abre
- **Causa**: Nenhum endereço cadastrado ainda
- **Solução**: Vá em Perfil → Meus Endereços e adicione ao menos 1 endereço

### Endereço padrão não é auto-selecionado
- **Causa**: Nenhum endereço marcado como padrão
- **Solução**: Na lista de endereços, clique em "Definir como padrão"

---

**Status**: ✅ Sistema Completo e Pronto para Uso

Depois de executar o SQL, tudo estará funcionando!
