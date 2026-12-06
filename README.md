# LifeStyle

**Água, café e disciplina.**

O LifeStyle é um aplicativo mobile desenvolvido para ajudar no acompanhamento de hábitos e na organização da rotina pessoal. A proposta é reunir, em um único lugar, registros diários, estudos e metas, com uma interface simples e identidade visual própria.

## Funcionalidades

- **Água:** registro e acompanhamento do consumo de água.
- **Café:** registro do consumo de café.
- **Estudos:** registro de matérias, duração e observações das sessões de estudo.
- **Metas:** criação, edição, acompanhamento de progresso e exclusão de metas.
- **Perfil:** edição do nome e seleção de foto pessoal.
- **Histórico:** consulta dos registros realizados no aplicativo.

## Tecnologias utilizadas

- React Native
- Expo SDK 54
- TypeScript
- Expo Router
- AsyncStorage
- Expo Image Picker
- JavaScript
- Git e GitHub

## Organização do projeto

```text
APP-MOBILE/
├── src/
│   ├── app/          # Telas e navegação
│   ├── context/      # Estado compartilhado
│   ├── services/     # Persistência e armazenamento
│   ├── styles/       # Identidade visual e estilos
│   └── types/        # Tipos e estruturas de dados
├── assets/           # Recursos visuais
├── package.json
└── README.md
```

## Arquitetura e armazenamento

O aplicativo utiliza o Expo Router para organizar as telas e a navegação.

O gerenciamento dos dados compartilhados é realizado por meio de Context API, centralizando as informações utilizadas pelas diferentes telas.

A persistência local é feita com AsyncStorage, permitindo recuperar os dados armazenados quando o aplicativo é aberto novamente.

## Identidade visual

O LifeStyle utiliza uma interface de tema escuro, com tons de verde e elementos visuais padronizados.

| Elemento | Cor |
|---|---|
| Fundo principal | `#0B0F0C` |
| Superfície | `#121A13` |
| Verde principal | `#6B8E23` |
| Texto principal | `#EAF2E3` |

## Como executar o projeto

### 1. Pré-requisitos

- Node.js
- npm
- VS Code

### 2. Clonar o repositório

```bash
git clone https://github.com/crisrocha24/APP-MOBILE.git
```

### 3. Entrar na pasta

```bash
cd APP-MOBILE
```

### 4. Instalar as dependências

```bash
npm install
```

### 5. Iniciar o aplicativo

```bash
npx expo start
```

Para executar a versão web:

```bash
npx expo start --web
```

## Status do projeto

Projeto em desenvolvimento, com implementação incremental de funcionalidades e organização da arquitetura.

---

Desenvolvido por **Cristina Rocha**.

GitHub: [@crisrocha24](https://github.com/crisrocha24)