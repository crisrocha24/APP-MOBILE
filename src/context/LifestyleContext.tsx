
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  carregarDados,
  dadosIniciais,
  salvarDados,
} from "../services/armazenamento";

import {
  DadosLifeStyle,
  RegistroAgua,
  RegistroCafe,
  RegistroEstudo,
  Meta,
} from "../types";

/*
 * Define quais informações podem ser alteradas
 * quando uma meta existente for editada.
 */
type DadosEditaveisMeta = Pick<
  Meta,
  "titulo" | "descricao" | "categoria" | "objetivo" | "unidade"
>;

/*
 * Informações e operações disponibilizadas
 * para todas as telas do aplicativo.
 */
type LifestyleContextData = {
  dados: DadosLifeStyle;
  carregando: boolean;
  erro: string | null;

  registrarAgua: (quantidadeMl: number) => void;
  registrarCafe: (quantidade: number) => void;

  registrarEstudo: (
    materia: string,
    duracaoMinutos: number,
    observacao: string
  ) => void;

  adicionarMeta: (
    meta: DadosEditaveisMeta
  ) => void;

  atualizarMeta: (
    id: string,
    alteracoes: DadosEditaveisMeta
  ) => void;

  atualizarProgressoMeta: (
    id: string,
    progresso: number
  ) => void;

atualizarPerfil: (nome: string, fotoUri: string | null) => void;

  excluirAgua: (id: string) => void;
  excluirCafe: (id: string) => void;
  excluirEstudo: (id: string) => void;
  excluirMeta: (id: string) => void;
};

/*
 * Cria o contexto que compartilha os dados
 * entre todas as telas do aplicativo.
 */
const LifestyleContext = createContext<
  LifestyleContextData | undefined
>(undefined);

/*
 * Gera identificadores únicos para os registros.
 */
function gerarId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/*
 * Provider responsável por compartilhar os dados
 * e as operações entre as telas.
 */
export function LifestyleProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [dados, setDados] = useState<DadosLifeStyle>(dadosIniciais);
  const [carregando, setCarregando] = useState(true);
  const [prontoParaSalvar, setProntoParaSalvar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  /*
   * Recupera os dados existentes quando o aplicativo abre.
   */
  useEffect(() => {
    async function iniciarAplicativo() {
      try {
        const dadosSalvos = await carregarDados();

        setDados(dadosSalvos);
        setProntoParaSalvar(true);
      } catch (erroCarregamento) {
        console.error("Erro ao carregar o LifeStyle:", erroCarregamento);

        setErro(
          "Não foi possível carregar seus dados. Tente reiniciar o aplicativo."
        );
      } finally {
        setCarregando(false);
      }
    }

    iniciarAplicativo();
  }, []);

  /*
   * Salva automaticamente os dados sempre que houver alterações.
   * Aguarda o carregamento inicial para evitar sobrescrever
   * informações que já estavam armazenadas.
   */
  useEffect(() => {
    if (!prontoParaSalvar) {
      return;
    }

    async function persistirDados() {
      try {
        await salvarDados(dados);
        setErro(null);
      } catch (erroSalvamento) {
        console.error("Erro ao salvar os dados:", erroSalvamento);

        setErro("Não foi possível salvar suas alterações.");
      }
    }

    persistirDados();
  }, [dados, prontoParaSalvar]);

  /*
   * Registra uma nova quantidade de água.
   */
  const registrarAgua = useCallback((quantidadeMl: number) => {
    const registro: RegistroAgua = {
      id: gerarId(),
      quantidadeMl,
      dataHora: new Date().toISOString(),
    };

    setDados((atual) => ({
      ...atual,
      agua: [...atual.agua, registro],
    }));
  }, []);

  /*
   * Registra uma nova quantidade de café.
   */
  const registrarCafe = useCallback((quantidade: number) => {
    const registro: RegistroCafe = {
      id: gerarId(),
      quantidade,
      dataHora: new Date().toISOString(),
    };

    setDados((atual) => ({
      ...atual,
      cafes: [...atual.cafes, registro],
    }));
  }, []);

  /*
   * Registra uma sessão de estudos.
   */
  const registrarEstudo = useCallback((
    materia: string,
    duracaoMinutos: number,
    observacao: string
  ) => {
    const registro: RegistroEstudo = {
      id: gerarId(),
      materia,
      duracaoMinutos,
      observacao,
      dataHora: new Date().toISOString(),
    };

    setDados((atual) => ({
      ...atual,
      estudos: [...atual.estudos, registro],
    }));
  }, []);

  /*
   * Cria uma nova meta com identificador, data de criação
   * e progresso inicial zerado.
   */
  const adicionarMeta = useCallback((
    meta: DadosEditaveisMeta
  ) => {
    const novaMeta: Meta = {
      ...meta,
      id: gerarId(),
      criadaEm: new Date().toISOString(),
      concluida: false,
      progresso: 0,
    };

    setDados((atual) => ({
      ...atual,
      metas: [...atual.metas, novaMeta],
    }));
  }, []);

  /*
   * Atualiza as informações de uma meta existente.
   * Se o novo objetivo for menor que o progresso atual,
   * ajusta o progresso para não ultrapassar o objetivo.
   */
  const atualizarMeta = useCallback((
    id: string,
    alteracoes: DadosEditaveisMeta
  ) => {
    setDados((atual) => ({
      ...atual,
      metas: atual.metas.map((meta) => {
        if (meta.id !== id) {
          return meta;
        }

        const novoObjetivo = Math.max(0, alteracoes.objetivo);
        const novoProgresso = Math.min(meta.progresso, novoObjetivo);

        return {
          ...meta,
          ...alteracoes,
          objetivo: novoObjetivo,
          progresso: novoProgresso,
          concluida: novoObjetivo > 0 && novoProgresso >= novoObjetivo,
        };
      }),
    }));
  }, []);

  /*
   * Atualiza o progresso de uma meta.
   * Impede valores negativos ou maiores que o objetivo.
   * A meta é marcada como concluída quando o objetivo
   * é alcançado.
   */
  const atualizarProgressoMeta = useCallback((
    id: string,
    progresso: number
  ) => {
    setDados((atual) => ({
      ...atual,
      metas: atual.metas.map((meta) => {
        if (meta.id !== id) {
          return meta;
        }

        const novoProgresso = Math.min(
          Math.max(0, progresso),
          Math.max(0, meta.objetivo)
        );

        return {
          ...meta,
          progresso: novoProgresso,
          concluida:
            meta.objetivo > 0 && novoProgresso >= meta.objetivo,
        };
      }),
    }));
  }, []);

/*
 * Atualiza o nome e a foto do perfil.
 * Mantém o identificador original do usuário.
 */
const atualizarPerfil = useCallback((
  nome: string,
  fotoUri: string | null
) => {
  setDados((atual) => ({
    ...atual,
    perfil: {
      ...atual.perfil,
      nome: nome.trim(),
      fotoUri,
    },
  }));
}, []);

  /*
   * Remove um registro de água pelo identificador.
   */
  const excluirAgua = useCallback((id: string) => {
    setDados((atual) => ({
      ...atual,
      agua: atual.agua.filter((registro) => registro.id !== id),
    }));
  }, []);

  /*
   * Remove um registro de café pelo identificador.
   */
  const excluirCafe = useCallback((id: string) => {
    setDados((atual) => ({
      ...atual,
      cafes: atual.cafes.filter((registro) => registro.id !== id),
    }));
  }, []);

  /*
   * Remove um registro de estudo pelo identificador.
   */
  const excluirEstudo = useCallback((id: string) => {
    setDados((atual) => ({
      ...atual,
      estudos: atual.estudos.filter((registro) => registro.id !== id),
    }));
  }, []);

  /*
   * Remove uma meta pelo identificador.
   */
  const excluirMeta = useCallback((id: string) => {
    setDados((atual) => ({
      ...atual,
      metas: atual.metas.filter((meta) => meta.id !== id),
    }));
  }, []);

  /*
   * Disponibiliza os dados e as funções para todas as telas.
   */
  return (
    <LifestyleContext.Provider
      value={{
        dados,
        carregando,
        erro,
        registrarAgua,
        registrarCafe,
        registrarEstudo,
        adicionarMeta,
        atualizarMeta,
        atualizarProgressoMeta,
	atualizarPerfil,
        excluirAgua,
        excluirCafe,
        excluirEstudo,
        excluirMeta,
      }}
    >
      {children}
    </LifestyleContext.Provider>
  );
}

/*
 * Hook utilizado pelas telas para acessar o contexto.
 * Também verifica se está sendo usado dentro do Provider.
 */
export function useLifestyle(): LifestyleContextData {
  const contexto = useContext(LifestyleContext);

  if (!contexto) {
    throw new Error(
      "useLifestyle precisa ser utilizado dentro de LifestyleProvider."
    );
  }

  return contexto;
}
