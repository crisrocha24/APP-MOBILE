# LifeStyle

**Cuide de você. Conquiste mais.**

O LifeStyle é um aplicativo desenvolvido para ajudar no acompanhamento de hábitos diários, organização de metas pessoais e controle da evolução individual.

A proposta é reunir, em um único lugar, ferramentas simples para registrar atividades, acompanhar objetivos e visualizar o próprio progresso.

O projeto está sendo desenvolvido com React Native, Expo e TypeScript, com foco em organização, usabilidade e persistência de dados.

---

## Sobre o projeto

O LifeStyle surgiu da ideia de criar uma ferramenta prática para acompanhar hábitos e incentivar uma rotina mais organizada.

O aplicativo possui uma interface com tema escuro e tons de verde, navegação entre telas e armazenamento local das informações cadastradas.

## Funcionalidades

- **Painel inicial:** visualização de informações e resumos dos registros diários.
- **Controle de água:** registro da quantidade de água consumida.
- **Controle de café:** acompanhamento do consumo de café.
- **Estudos:** registro de matérias, duração e observações das sessões de estudo.
- **Metas:** criação, edição, acompanhamento de progresso e exclusão de objetivos.
- **Histórico:** consulta, filtragem e exclusão de registros anteriores.
- **Perfil:** edição do nome, inclusão e remoção de foto e identificação do perfil.
- **Persistência de dados:** armazenamento local para manter as informações entre as sessões.

## Tecnologias utilizadas

| Tecnologia | Aplicação |
|---|---|
| React Native | Construção da interface mobile |
| Expo | Ambiente de desenvolvimento |
| TypeScript | Tipagem e organização do código |
| Expo Router | Navegação entre telas |
| AsyncStorage | Armazenamento local |
| React Hooks | Gerenciamento de estados e efeitos |
| Expo Image Picker | Seleção de imagens |
| Expo Image Manipulator | Manipulação de imagens |
| Expo Clipboard | Cópia de informações |

## Estrutura do projeto

```text
APP-MOBILE/
│
├── assets/
│   └── images/
│
├── src/
│   ├── app/
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   ├── agua.tsx
│   │   ├── cafe.tsx
│   │   ├── estudos.tsx
│   │   ├── historico.tsx
│   │   ├── metas.tsx
│   │   └── perfil.tsx
│   │
│   ├── context/
│   │   └── LifestyleContext.tsx
│   │
│   ├── services/
│   │   └── armazenamento.ts
│   │
│   ├── styles/
│   │   └── tema.ts
│   │
│   └── types/
│       └── index.ts
│
├── app.json
├── package.json
├── tsconfig.json
└── README.md
```

## Como executar o projeto

### 1. Pré-requisitos

- Node.js instalado.
- npm instalado.
- Git instalado.
- Editor de código, como Visual Studio Code.

### 2. Clonar o repositório

```bash
git clone URL_DO_REPOSITORIO
```

### 3. Entrar na pasta

```bash
cd APP-MOBILE
```

### 4. Instalar as dependências

```bash
npm install
```

### 5. Executar no navegador

```bash
npm run web
```

Para iniciar o ambiente Expo:

```bash
npx expo start
```

## Organização e arquitetura

O projeto utiliza uma organização por responsabilidades:

- `app`: concentra as telas e a navegação.
- `context`: centraliza o estado compartilhado entre as telas.
- `services`: reúne as operações de armazenamento.
- `styles`: mantém as definições visuais e cores do aplicativo.
- `types`: define os tipos utilizados na aplicação.

O armazenamento local é realizado com AsyncStorage, permitindo manter os registros no dispositivo sem depender de um banco de dados remoto.

## Status do projeto

<em>Em desenvolvimento.</em>

O LifeStyle está em evolução contínua, com implementação de funcionalidades, melhorias de interface, organização do código e documentação.

## Objetivo de desenvolvimento

Este projeto faz parte da minha jornada de aprendizado em Ciência da Computação e desenvolvimento de software.

A construção do LifeStyle permite aplicar na prática conceitos de:

- Desenvolvimento de aplicações mobile.
- Componentização e reutilização de código.
- TypeScript e tipagem.
- Gerenciamento de estados.
- Navegação entre telas.
- Persistência de dados.
- Organização e manutenção de projetos.

---

**LifeStyle — Cuide de você. Conquiste mais.**