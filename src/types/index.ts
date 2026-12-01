
/*
 * Tipos utilizados para organizar os dados do LifeStyle.
 * Cada registro possui um identificador e uma data de criação.
 */

// Informações pessoais do perfil do usuário.
export type PerfilUsuario = {
  id: string;
  nome: string;
  fotoUri: string | null;
};

export type RegistroAgua = {
  id: string;
  quantidadeMl: number;
  dataHora: string;
};

export type RegistroCafe = {
  id: string;
  quantidade: number;
  dataHora: string;
};

export type RegistroEstudo = {
  id: string;
  materia: string;
  duracaoMinutos: number;
  observacao: string;
  dataHora: string;
};

export type CategoriaMeta = "agua" | "cafe" | "estudos" | "geral";

export type Meta = {
  id: string;
  titulo: string;
  descricao: string;
  categoria: CategoriaMeta;
  objetivo: number;
  progresso: number;
  unidade: string;
  criadaEm: string;
  concluida: boolean;
};

/*
 * Estrutura principal dos dados salvos no aplicativo.
 * O perfil fica junto dos demais dados para que tudo
 * seja recuperado pelo mesmo sistema de armazenamento.
 */
export type DadosLifeStyle = {
  perfil: PerfilUsuario;
  agua: RegistroAgua[];
  cafes: RegistroCafe[];
  estudos: RegistroEstudo[];
  metas: Meta[];
};
