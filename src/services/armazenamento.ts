
import AsyncStorage from "@react-native-async-storage/async-storage";

import { DadosLifeStyle, PerfilUsuario } from "../types";

/*
 * Chave utilizada para localizar os dados do LifeStyle
 * no armazenamento interno do dispositivo.
 */
const CHAVE_DADOS = "@lifestyle:dados";

/*
 * Gera um identificador para o perfil criado na
 * primeira utilização ou durante a migração dos dados.
 */
function gerarIdPerfil(): string {
  const parteAleatoria = Math.random().toString(36).slice(2, 8);

  return `USR-${Date.now()}-${parteAleatoria}`;
}

/*
 * Cria um perfil inicial quando ainda não existe
 * nenhuma identificação cadastrada.
 */
function criarPerfilInicial(): PerfilUsuario {
  return {
    id: gerarIdPerfil(),
    nome: "Meu perfil",
    fotoUri: null,
  };
}

/*
 * Estrutura inicial utilizada quando o aplicativo
 * ainda não possui informações salvas.
 */
export const dadosIniciais: DadosLifeStyle = {
  perfil: criarPerfilInicial(),
  agua: [],
  cafes: [],
  estudos: [],
  metas: [],
};

/*
 * Verifica se os dados recebidos possuem os quatro
 * grupos de registros esperados.
 *
 * Essa verificação também permite reconhecer a
 * estrutura antiga, que ainda não possuía perfil.
 */
function dadosPossuemEstruturaValida(
  dados: unknown
): dados is {
  agua: DadosLifeStyle["agua"];
  cafes: DadosLifeStyle["cafes"];
  estudos: DadosLifeStyle["estudos"];
  metas: DadosLifeStyle["metas"];
} {
  if (typeof dados !== "object" || dados === null) {
    return false;
  }

  const objeto = dados as Record<string, unknown>;

  return (
    Array.isArray(objeto.agua) &&
    Array.isArray(objeto.cafes) &&
    Array.isArray(objeto.estudos) &&
    Array.isArray(objeto.metas)
  );
}

/*
 * Confere se o perfil salvo possui os campos necessários.
 */
function perfilPossuiEstruturaValida(
  perfil: unknown
): perfil is PerfilUsuario {
  if (typeof perfil !== "object" || perfil === null) {
    return false;
  }

  const objeto = perfil as Record<string, unknown>;

  return (
    typeof objeto.id === "string" &&
    typeof objeto.nome === "string" &&
    (typeof objeto.fotoUri === "string" ||
      objeto.fotoUri === null)
  );
}

/*
 * Recupera os dados armazenados no dispositivo.
 *
 * Se encontrar dados de uma versão anterior do aplicativo,
 * acrescenta um perfil inicial sem apagar os registros.
 */
export async function carregarDados(): Promise<DadosLifeStyle> {
  const dadosSalvos = await AsyncStorage.getItem(CHAVE_DADOS);

  if (dadosSalvos === null) {
    return dadosIniciais;
  }

  try {
    const dadosConvertidos: unknown = JSON.parse(dadosSalvos);

    if (!dadosPossuemEstruturaValida(dadosConvertidos)) {
      throw new Error("Os dados armazenados possuem formato inválido.");
    }

    /*
     * Recupera o perfil existente.
     * Se o aplicativo ainda não tinha perfil, cria um novo.
     */
    const objeto = dadosConvertidos as Record<string, unknown>;

    const perfil = perfilPossuiEstruturaValida(objeto.perfil)
      ? objeto.perfil
      : criarPerfilInicial();

    return {
      perfil,
      agua: dadosConvertidos.agua,
      cafes: dadosConvertidos.cafes,
      estudos: dadosConvertidos.estudos,
      metas: dadosConvertidos.metas,
    };
  } catch (erro) {
    console.error("Erro ao interpretar os dados salvos:", erro);

    throw new Error(
      "Não foi possível recuperar os dados do LifeStyle."
    );
  }
}

/*
 * Salva a estrutura completa de dados no dispositivo.
 */
export async function salvarDados(
  dados: DadosLifeStyle
): Promise<void> {
  const dadosConvertidos = JSON.stringify(dados);

  await AsyncStorage.setItem(CHAVE_DADOS, dadosConvertidos);
}
