# 🌿 LifeStyle
### Cuide de você. Conquiste mais.

O **LifeStyle** é um aplicativo desenvolvido para auxiliar no acompanhamento de hábitos diários, organização de metas pessoais e controle da evolução individual.

A proposta é reunir, em um único lugar, ferramentas simples e intuitivas para registrar atividades, acompanhar objetivos e visualizar o próprio progresso.

Desenvolvido com **React Native, Expo e TypeScript**, o projeto tem foco em organização, usabilidade, componentização e persistência local de dados.

## 🚀 Demonstração online

**Acesse o LifeStyle:**  
https://crisrocha24.github.io/APP-MOBILE/

**Repositório:**  
https://github.com/crisrocha24/APP-MOBILE

A versão web foi construída utilizando o Expo e publicada por meio do GitHub Pages.

## 📌 Sobre o projeto

O LifeStyle surgiu da ideia de criar uma ferramenta prática para acompanhar hábitos e incentivar uma rotina mais organizada.

O aplicativo possui interface com tema escuro e tons de verde, navegação entre telas e armazenamento local das informações cadastradas.

O desenvolvimento também representa uma oportunidade de aplicar, na prática, conceitos de programação, organização de código e desenvolvimento de aplicações mobile.

## ✨ Funcionalidades

- **Painel inicial:** visualização de informações e resumos dos registros diários.
- **Controle de água:** registro da quantidade de água consumida.
- **Controle de café:** acompanhamento do consumo de café.
- **Estudos:** registro de matérias, duração e observações das sessões de estudo.
- **Metas:** criação, edição, acompanhamento de progresso e exclusão de objetivos.
- **Histórico:** consulta, filtragem e exclusão de registros anteriores.
- **Perfil:** edição do nome, inclusão e remoção de foto e identificação do perfil.
- **Persistência de dados:** armazenamento local para manter as informações entre as sessões.

## 🛠️ Tecnologias utilizadas

| Tecnologia | Aplicação |
|---|---|
| React Native | Construção da interface mobile |
| Expo | Ambiente de desenvolvimento e exportação web |
| TypeScript | Tipagem e organização do código |
| Expo Router | Navegação entre telas |
| AsyncStorage | Armazenamento local |
| React Hooks | Gerenciamento de estados e efeitos |
| Expo Image Picker | Seleção de imagens |
| Expo Image Manipulator | Manipulação de imagens |
| Expo Clipboard | Cópia de informações |

## 📂 Estrutura do projeto

```text
APP-MOBILE/
│
├── assets/
│   └── images/
│
├── scripts/
│   └── gh-pages-before-add.js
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
├── package-lock.json
├── tsconfig.json
└── README.md
```

## ⚙️ Como executar o projeto

### 1. Pré-requisitos

- Node.js instalado.
- npm instalado.
- Git instalado.
- Editor de código, como Visual Studio Code.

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

### 5. Executar no navegador

```bash
npm run web
```

Para iniciar o ambiente de desenvolvimento Expo:

```bash
npx expo start
```

## 🏗️ Organização e arquitetura

O projeto utiliza uma organização por responsabilidades, facilitando a manutenção e evolução do código.

- **app:** concentra as telas e a navegação da aplicação.
- **context:** centraliza o estado compartilhado entre as telas.
- **services:** reúne as operações de armazenamento.
- **styles:** mantém as definições visuais, cores e espaçamentos.
- **types:** define os tipos utilizados na aplicação.
- **assets:** armazena os recursos visuais.
- **scripts:** contém o auxiliar utilizado no processo de publicação.

## 💾 Persistência de dados

O LifeStyle utiliza **AsyncStorage** para armazenar localmente as informações cadastradas.

Essa abordagem permite manter os registros entre as sessões no mesmo ambiente de armazenamento, sem depender de um banco de dados remoto.

A aplicação não possui, nesta versão, sincronização de dados entre dispositivos.

## 🌐 Publicação web

A versão web é gerada por meio do comando:

```bash
npm run build
```

A publicação no GitHub Pages é realizada com:

```bash
npm run deploy
```

O processo utiliza o pacote `gh-pages` e uma configuração auxiliar para incluir os recursos necessários à publicação.

## 📍 Status do projeto

**Em desenvolvimento.**

O LifeStyle já possui uma versão web publicada e continua em evolução, com melhorias de interface, implementação de funcionalidades, organização do código e documentação.

## 🎯 Objetivos de desenvolvimento

Este projeto faz parte da minha jornada de aprendizado em Ciência da Computação e desenvolvimento de software.

Sua construção permite aplicar na prática conhecimentos relacionados a:

- Desenvolvimento de aplicações mobile e web.
- Componentização e reutilização de código.
- TypeScript e tipagem.
- Gerenciamento de estados.
- Navegação entre telas.
- Persistência local de dados.
- Organização e manutenção de projetos.
- Controle de versão com Git e GitHub.
- Publicação de aplicações web.

---

**LifeStyle — Cuide de você. Conquiste mais.** 🌿
