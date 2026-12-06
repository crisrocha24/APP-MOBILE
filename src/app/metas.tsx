
import { useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

import { useLifestyle } from "../context/LifestyleContext";
import {
  CategoriaMeta,
  Meta,
} from "../types";
import {
  cores,
  espacamento,
  arredondamento,
} from "../styles/tema";

/*
 * Categorias disponíveis para organizar as metas.
 */
const categorias: {
  valor: CategoriaMeta;
  titulo: string;
}[] = [
  { valor: "agua", titulo: "Água" },
  { valor: "cafe", titulo: "Café" },
  { valor: "estudos", titulo: "Estudos" },
  { valor: "geral", titulo: "Geral" },
];

/*
 * Opções de filtro apresentadas na tela.
 */
const filtros: {
  valor: "todas" | CategoriaMeta;
  titulo: string;
}[] = [
  { valor: "todas", titulo: "Todas" },
  { valor: "agua", titulo: "Água" },
  { valor: "cafe", titulo: "Café" },
  { valor: "estudos", titulo: "Estudos" },
  { valor: "geral", titulo: "Geral" },
];

/*
 * Converte os nomes das categorias em textos
 * mais amigáveis para apresentação.
 */
function nomeCategoria(categoria: CategoriaMeta): string {
  return (
    categorias.find((item) => item.valor === categoria)?.titulo ??
    "Geral"
  );
}

/*
 * Formata a data de criação da meta.
 */
function formatarData(data: string): string {
  const dataConvertida = new Date(data);

  return dataConvertida.toLocaleDateString("pt-BR");
}

/*
 * Tela de gerenciamento das metas pessoais.
 */
export default function Metas() {
  const {
    dados,
    carregando,
    erro,
    adicionarMeta,
    atualizarMeta,
    atualizarProgressoMeta,
    excluirMeta,
  } = useLifestyle();

  /*
   * Controla os filtros, o formulário e os campos editáveis.
   */
  const [filtro, setFiltro] = useState<"todas" | CategoriaMeta>(
    "todas"
  );

  const [modalVisivel, setModalVisivel] = useState(false);
  const [metaEditando, setMetaEditando] = useState<Meta | null>(null);

  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [categoria, setCategoria] = useState<CategoriaMeta>("geral");
  const [objetivo, setObjetivo] = useState("");
  const [unidade, setUnidade] = useState("");
  const [progresso, setProgresso] = useState("0");

  /*
   * Calcula os totais das metas cadastradas.
   */
  const resumo = useMemo(() => {
    const concluidas = dados.metas.filter(
      (meta) => meta.concluida
    ).length;

    return {
      total: dados.metas.length,
      concluidas,
      ativas: dados.metas.length - concluidas,
    };
  }, [dados.metas]);

  /*
   * Aplica o filtro selecionado sem alterar os dados originais.
   */
  const metasFiltradas = useMemo(() => {
    return dados.metas.filter((meta) => {
      return filtro === "todas" || meta.categoria === filtro;
    });
  }, [dados.metas, filtro]);

  /*
   * Limpa os campos do formulário.
   */
  function limparFormulario() {
    setTitulo("");
    setDescricao("");
    setCategoria("geral");
    setObjetivo("");
    setUnidade("");
    setProgresso("0");
    setMetaEditando(null);
  }

  /*
   * Abre o formulário para cadastrar uma nova meta.
   */
  function abrirCadastro() {
    limparFormulario();
    setModalVisivel(true);
  }

  /*
   * Preenche o formulário com os dados da meta selecionada.
   */
  function abrirEdicao(meta: Meta) {
    setMetaEditando(meta);
    setTitulo(meta.titulo);
    setDescricao(meta.descricao);
    setCategoria(meta.categoria);
    setObjetivo(String(meta.objetivo));
    setUnidade(meta.unidade);
    setProgresso(String(meta.progresso));
    setModalVisivel(true);
  }

  /*
   * Valida os campos e salva uma meta nova ou editada.
   */
  function salvarFormulario() {
    const tituloLimpo = titulo.trim();
    const descricaoLimpa = descricao.trim();
    const unidadeLimpa = unidade.trim();

    const objetivoNumerico = Number(objetivo.replace(",", "."));
    const progressoNumerico = Number(progresso.replace(",", "."));

    if (!tituloLimpo) {
      Alert.alert("Campo obrigatório", "Informe o título da meta.");
      return;
    }

    if (!unidadeLimpa) {
      Alert.alert("Campo obrigatório", "Informe a unidade da meta.");
      return;
    }

    if (
      !Number.isFinite(objetivoNumerico) ||
      objetivoNumerico <= 0
    ) {
      Alert.alert(
        "Objetivo inválido",
        "Informe um objetivo numérico maior que zero."
      );
      return;
    }

    if (
      !Number.isFinite(progressoNumerico) ||
      progressoNumerico < 0
    ) {
      Alert.alert(
        "Progresso inválido",
        "Informe um progresso igual ou maior que zero."
      );
      return;
    }

    if (progressoNumerico > objetivoNumerico) {
      Alert.alert(
        "Progresso acima do objetivo",
        "O progresso não pode ultrapassar o objetivo definido."
      );
      return;
    }

    const dadosMeta = {
      titulo: tituloLimpo,
      descricao: descricaoLimpa,
      categoria,
      objetivo: objetivoNumerico,
      unidade: unidadeLimpa,
    };

    if (metaEditando) {
      atualizarMeta(metaEditando.id, dadosMeta);
      atualizarProgressoMeta(
        metaEditando.id,
        progressoNumerico
      );
    } else {
      adicionarMeta(dadosMeta);

      /*
       * A função adicionarMeta inicia o progresso em zero.
       * Caso o usuário tenha informado um progresso inicial,
       * ele poderá atualizá-lo após criar a meta.
       */
    }

    setModalVisivel(false);
    limparFormulario();
  }

  /*
   * Solicita confirmação antes de remover uma meta.
   */
  function confirmarExclusao(meta: Meta) {
    Alert.alert(
      "Excluir meta",
      `Deseja realmente excluir "${meta.titulo}"? Essa ação não poderá ser desfeita.`,
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => excluirMeta(meta.id),
        },
      ]
    );
  }

  /*
   * Permite atualizar o progresso diretamente pelo cartão.
   */
  function alterarProgresso(meta: Meta, direcao: number) {
    const novoProgresso = Math.max(
      0,
      Math.min(meta.progresso + direcao, meta.objetivo)
    );

    atualizarProgressoMeta(meta.id, novoProgresso);
  }

  /*
   * Exibe a tela de carregamento enquanto os dados são recuperados.
   */
  if (carregando) {
    return (
      <SafeAreaView style={estilos.carregamento}>
        <Text style={estilos.textoCarregamento}>
          Preparando suas metas...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={estilos.tela} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={estilos.conteudo}
        keyboardShouldPersistTaps="handled"
      >
        {/* Cabeçalho da tela e botão de retorno. */}
        <View style={estilos.cabecalho}>
          <View style={estilos.linhaCabecalho}>
            <Pressable
              style={estilos.botaoVoltar}
              onPress={() => router.back()}
            >
              <Text style={estilos.textoVoltar}>‹</Text>
            </Pressable>

            <View style={estilos.identificacao}>
              <Text style={estilos.nomeAplicativo}>LifeStyle</Text>
              <Text style={estilos.subtituloAplicativo}>
                ORGANIZE SUA EVOLUÇÃO
              </Text>
            </View>
          </View>

          <Text style={estilos.tituloPrincipal}>
            Minhas metas
          </Text>

          <Text style={estilos.textoAuxiliar}>
            Pequenos passos, grandes conquistas.
          </Text>
        </View>

        {/* Resumo quantitativo das metas. */}
        <View style={estilos.gradeResumo}>
          <View style={estilos.cartaoResumo}>
            <Text style={estilos.rotuloResumo}>EM ANDAMENTO</Text>
            <Text style={estilos.valorResumo}>
              {resumo.ativas}
            </Text>
            <Text style={estilos.legendaResumo}>
              Metas ativas
            </Text>
          </View>

          <View style={estilos.cartaoResumo}>
            <Text style={estilos.rotuloResumo}>CONCLUÍDAS</Text>
            <Text style={estilos.valorResumo}>
              {resumo.concluidas}
            </Text>
            <Text style={estilos.legendaResumo}>
              Objetivos alcançados
            </Text>
          </View>
        </View>

        {/* Filtros para organizar as metas por categoria. */}
        <View style={estilos.secao}>
          <Text style={estilos.tituloSecao}>Categorias</Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={estilos.listaFiltros}
          >
            {filtros.map((item) => {
              const selecionado = filtro === item.valor;

              return (
                <Pressable
                  key={item.valor}
                  style={[
                    estilos.botaoFiltro,
                    selecionado && estilos.filtroSelecionado,
                  ]}
                  onPress={() => setFiltro(item.valor)}
                >
                  <Text
                    style={[
                      estilos.textoFiltro,
                      selecionado && estilos.textoFiltroSelecionado,
                    ]}
                  >
                    {item.titulo}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Lista de metas cadastradas. */}
        <View style={estilos.secao}>
          <View style={estilos.linhaSecao}>
            <View>
              <Text style={estilos.tituloSecao}>Seus objetivos</Text>
              <Text style={estilos.textoSecao}>
                {metasFiltradas.length} meta(s) encontrada(s)
              </Text>
            </View>
          </View>

          {metasFiltradas.length === 0 ? (
            <View style={estilos.estadoVazio}>
              <Text style={estilos.tituloVazio}>
                Nenhuma meta encontrada
              </Text>

              <Text style={estilos.textoVazio}>
                Cadastre um objetivo ou escolha outra categoria.
              </Text>
            </View>
          ) : (
            <View style={estilos.listaMetas}>
              {metasFiltradas.map((meta) => {
                const percentual =
                  meta.objetivo > 0
                    ? Math.min(
                        Math.round(
                          (meta.progresso / meta.objetivo) * 100
                        ),
                        100
                      )
                    : 0;

                return (
                  <View key={meta.id} style={estilos.cartaoMeta}>
                    <View style={estilos.linhaMeta}>
                      <View style={estilos.conteudoMeta}>
                        <Text style={estilos.tituloMeta}>
                          {meta.titulo}
                        </Text>

                        <Text style={estilos.categoriaMeta}>
                          {nomeCategoria(meta.categoria).toUpperCase()}
                        </Text>
                      </View>

                      <View
                        style={[
                          estilos.seloStatus,
                          meta.concluida && estilos.seloConcluido,
                        ]}
                      >
                        <Text style={estilos.textoStatus}>
                          {meta.concluida
                            ? "Concluída"
                            : "Em andamento"}
                        </Text>
                      </View>
                    </View>

                    {meta.descricao.length > 0 && (
                      <Text style={estilos.descricaoMeta}>
                        {meta.descricao}
                      </Text>
                    )}

                    {/* Progresso visual da meta. */}
                    <View style={estilos.trilhoProgresso}>
                      <View
                        style={[
                          estilos.barraProgresso,
                          { width: `${percentual}%` },
                        ]}
                      />
                    </View>

                    <View style={estilos.linhaProgresso}>
                      <Text style={estilos.percentualMeta}>
                        {percentual}% concluído
                      </Text>

                      <Text style={estilos.valorProgresso}>
                        {meta.progresso} / {meta.objetivo}{" "}
                        {meta.unidade}
                      </Text>
                    </View>

                    <Text style={estilos.dataMeta}>
                      Criada em {formatarData(meta.criadaEm)}
                    </Text>

                    {/* Controles para atualizar e administrar a meta. */}
                    <View style={estilos.acoesMeta}>
                      <Pressable
                        style={estilos.botaoAcao}
                        onPress={() => alterarProgresso(meta, 1)}
                        disabled={meta.concluida}
                      >
                        <Text style={estilos.textoAcao}>
                          +1
                        </Text>
                      </Pressable>

                      <Pressable
                        style={estilos.botaoAcao}
                        onPress={() => alterarProgresso(meta, -1)}
                        disabled={meta.progresso <= 0}
                      >
                        <Text style={estilos.textoAcao}>
                          -1
                        </Text>
                      </Pressable>

                      <Pressable
                        style={estilos.botaoAcao}
                        onPress={() => abrirEdicao(meta)}
                      >
                        <Text style={estilos.textoAcao}>
                          Editar
                        </Text>
                      </Pressable>

                      <Pressable
                        style={estilos.botaoExcluir}
                        onPress={() => confirmarExclusao(meta)}
                      >
                        <Text style={estilos.textoExcluir}>
                          Excluir
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* Botão principal para criar uma nova meta. */}
        <Pressable
          style={estilos.botaoAdicionar}
          onPress={abrirCadastro}
        >
          <Text style={estilos.textoBotaoAdicionar}>
            + Criar nova meta
          </Text>
        </Pressable>

        {/* Mensagem de erro do armazenamento, quando existir. */}
        {erro !== null && (
          <View style={estilos.avisoErro}>
            <Text style={estilos.textoErro}>{erro}</Text>
          </View>
        )}

        <Text style={estilos.rodape}>
          Consistência se constrói um dia de cada vez.
        </Text>
      </ScrollView>

      {/* Formulário em janela sobreposta para cadastro e edição. */}
      <Modal
        visible={modalVisivel}
        animationType="slide"
        transparent
        onRequestClose={() => {
          setModalVisivel(false);
          limparFormulario();
        }}
      >
        <KeyboardAvoidingView
          style={estilos.fundoModal}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={estilos.conteudoModal}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <View style={estilos.cabecalhoModal}>
                <Text style={estilos.tituloModal}>
                  {metaEditando ? "Editar meta" : "Nova meta"}
                </Text>

                <Pressable
                  onPress={() => {
                    setModalVisivel(false);
                    limparFormulario();
                  }}
                >
                  <Text style={estilos.fecharModal}>✕</Text>
                </Pressable>
              </View>

              <Text style={estilos.rotuloCampo}>
                Título da meta
              </Text>

              <TextInput
                style={estilos.campo}
                placeholder="Ex.: Estudar programação"
                placeholderTextColor={cores.textoSecundario}
                value={titulo}
                onChangeText={setTitulo}
                maxLength={60}
              />

              <Text style={estilos.rotuloCampo}>
                Descrição
              </Text>

              <TextInput
                style={[estilos.campo, estilos.campoMultilinha]}
                placeholder="Descreva seu objetivo..."
                placeholderTextColor={cores.textoSecundario}
                value={descricao}
                onChangeText={setDescricao}
                multiline
                maxLength={180}
              />

              <Text style={estilos.rotuloCampo}>
                Categoria
              </Text>

              <View style={estilos.opcoesCategoria}>
                {categorias.map((item) => (
                  <Pressable
                    key={item.valor}
                    style={[
                      estilos.opcaoCategoria,
                      categoria === item.valor &&
                        estilos.opcaoCategoriaSelecionada,
                    ]}
                    onPress={() => setCategoria(item.valor)}
                  >
                    <Text
                      style={[
                        estilos.textoOpcaoCategoria,
                        categoria === item.valor &&
                          estilos.textoOpcaoSelecionada,
                      ]}
                    >
                      {item.titulo}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={estilos.rotuloCampo}>
                Objetivo numérico
              </Text>

              <TextInput
                style={estilos.campo}
                placeholder="Ex.: 10"
                placeholderTextColor={cores.textoSecundario}
                value={objetivo}
                onChangeText={setObjetivo}
                keyboardType="decimal-pad"
              />

              <Text style={estilos.rotuloCampo}>
                Unidade de medida
              </Text>

              <TextInput
                style={estilos.campo}
                placeholder="Ex.: horas, litros, dias"
                placeholderTextColor={cores.textoSecundario}
                value={unidade}
                onChangeText={setUnidade}
                maxLength={20}
              />

              {metaEditando !== null && (
                <>
                  <Text style={estilos.rotuloCampo}>
                    Progresso atual
                  </Text>

                  <TextInput
                    style={estilos.campo}
                    placeholder="Ex.: 5"
                    placeholderTextColor={cores.textoSecundario}
                    value={progresso}
                    onChangeText={setProgresso}
                    keyboardType="decimal-pad"
                  />
                </>
              )}

              <Pressable
                style={estilos.botaoSalvar}
                onPress={salvarFormulario}
              >
                <Text style={estilos.textoBotaoSalvar}>
                  {metaEditando
                    ? "Salvar alterações"
                    : "Cadastrar meta"}
                </Text>
              </Pressable>

              <Pressable
                style={estilos.botaoCancelar}
                onPress={() => {
                  setModalVisivel(false);
                  limparFormulario();
                }}
              >
                <Text style={estilos.textoCancelar}>
                  Cancelar
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

/*
 * Estilos da tela de metas.
 * Todas as cores e medidas utilizam o tema central do aplicativo.
 */
const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.fundo,
  },

  carregamento: {
    flex: 1,
    backgroundColor: cores.fundo,
    justifyContent: "center",
    alignItems: "center",
  },

  textoCarregamento: {
    color: cores.texto,
    fontSize: 16,
  },

  conteudo: {
    paddingHorizontal: espacamento.grande,
    paddingTop: espacamento.medio,
    paddingBottom: 40,
  },

  cabecalho: {
    marginBottom: espacamento.grande,
  },

  linhaCabecalho: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 30,
  },

  botaoVoltar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  textoVoltar: {
    color: cores.verdeClaro,
    fontSize: 30,
    lineHeight: 34,
  },

  identificacao: {
    flex: 1,
  },

  nomeAplicativo: {
    color: cores.texto,
    fontSize: 20,
    fontWeight: "800",
  },

  subtituloAplicativo: {
    color: cores.verdeClaro,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginTop: 3,
  },

  tituloPrincipal: {
    color: cores.texto,
    fontSize: 29,
    fontWeight: "800",
  },

  textoAuxiliar: {
    color: cores.textoSecundario,
    fontSize: 13,
    marginTop: 7,
  },

  gradeResumo: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },

  cartaoResumo: {
    flex: 1,
    backgroundColor: cores.superficieClara,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.grande,
    padding: espacamento.medio,
  },

  rotuloResumo: {
    color: cores.textoSecundario,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
  },

  valorResumo: {
    color: cores.verdeClaro,
    fontSize: 34,
    fontWeight: "800",
    marginTop: 8,
  },

  legendaResumo: {
    color: cores.textoSecundario,
    fontSize: 10,
    marginTop: 3,
  },

  secao: {
    marginTop: 30,
  },

  tituloSecao: {
    color: cores.texto,
    fontSize: 19,
    fontWeight: "700",
  },

  textoSecao: {
    color: cores.textoSecundario,
    fontSize: 11,
    marginTop: 5,
  },

  listaFiltros: {
    gap: 8,
    paddingVertical: 14,
  },

  botaoFiltro: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 20,
    paddingHorizontal: 17,
    paddingVertical: 10,
  },

  filtroSelecionado: {
    backgroundColor: cores.verde,
    borderColor: cores.verde,
  },

  textoFiltro: {
    color: cores.textoSecundario,
    fontSize: 11,
    fontWeight: "600",
  },

  textoFiltroSelecionado: {
    color: cores.branco,
  },

  linhaSecao: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  listaMetas: {
    gap: 13,
    marginTop: 15,
  },

  cartaoMeta: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.grande,
    padding: espacamento.medio,
  },

  linhaMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },

  conteudoMeta: {
    flex: 1,
  },

  tituloMeta: {
    color: cores.texto,
    fontSize: 16,
    fontWeight: "700",
  },

  categoriaMeta: {
    color: cores.verdeClaro,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
    marginTop: 7,
  },

  seloStatus: {
    backgroundColor: cores.superficieClara,
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  seloConcluido: {
    borderWidth: 1,
    borderColor: cores.verde,
  },

  textoStatus: {
    color: cores.verdeClaro,
    fontSize: 9,
    fontWeight: "700",
  },

  descricaoMeta: {
    color: cores.textoSecundario,
    fontSize: 11,
    lineHeight: 18,
    marginTop: 12,
  },

  trilhoProgresso: {
    height: 8,
    backgroundColor: cores.borda,
    borderRadius: 8,
    overflow: "hidden",
    marginTop: 20,
  },

  barraProgresso: {
    height: "100%",
    backgroundColor: cores.verde,
    borderRadius: 8,
  },

  linhaProgresso: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 9,
  },

  percentualMeta: {
    color: cores.verdeClaro,
    fontSize: 10,
    fontWeight: "700",
  },

  valorProgresso: {
    color: cores.textoSecundario,
    fontSize: 10,
  },

  dataMeta: {
    color: cores.textoSecundario,
    fontSize: 9,
    marginTop: 12,
  },

  acoesMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    marginTop: 15,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
  },

  botaoAcao: {
    backgroundColor: cores.superficieClara,
    borderRadius: arredondamento.pequeno,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },

  textoAcao: {
    color: cores.verdeClaro,
    fontSize: 11,
    fontWeight: "700",
  },

  botaoExcluir: {
    backgroundColor: "#351D1D",
    borderRadius: arredondamento.pequeno,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },

  textoExcluir: {
    color: cores.erro,
    fontSize: 11,
    fontWeight: "700",
  },

  estadoVazio: {
    backgroundColor: cores.superficie,
    borderRadius: arredondamento.grande,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: 25,
    alignItems: "center",
    marginTop: 15,
  },

  tituloVazio: {
    color: cores.texto,
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
  },

  textoVazio: {
    color: cores.textoSecundario,
    fontSize: 11,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 8,
  },

  botaoAdicionar: {
    backgroundColor: cores.verde,
    borderRadius: arredondamento.medio,
    padding: 17,
    alignItems: "center",
    marginTop: 25,
  },

  textoBotaoAdicionar: {
    color: cores.branco,
    fontSize: 13,
    fontWeight: "800",
  },

  avisoErro: {
    backgroundColor: "#351D1D",
    borderRadius: arredondamento.pequeno,
    padding: espacamento.medio,
    marginTop: 20,
  },

  textoErro: {
    color: cores.erro,
    fontSize: 12,
    lineHeight: 18,
  },

  rodape: {
    color: cores.textoSecundario,
    fontSize: 10,
    textAlign: "center",
    marginTop: 30,
  },

  fundoModal: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.78)",
    justifyContent: "flex-end",
  },

  conteudoModal: {
    backgroundColor: cores.superficie,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    borderWidth: 1,
    borderColor: cores.borda,
    paddingHorizontal: espacamento.grande,
    paddingTop: 25,
    paddingBottom: 35,
    maxHeight: "90%",
  },

  cabecalhoModal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },

  tituloModal: {
    color: cores.texto,
    fontSize: 22,
    fontWeight: "800",
  },

  fecharModal: {
    color: cores.textoSecundario,
    fontSize: 22,
    padding: 5,
  },

  rotuloCampo: {
    color: cores.verdeClaro,
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 8,
    marginTop: 16,
  },

  campo: {
    backgroundColor: cores.fundo,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.pequeno,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: cores.texto,
    fontSize: 13,
  },

  campoMultilinha: {
    minHeight: 85,
    textAlignVertical: "top",
  },

  opcoesCategoria: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  opcaoCategoria: {
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.fundo,
    borderRadius: 18,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },

  opcaoCategoriaSelecionada: {
    backgroundColor: cores.verde,
    borderColor: cores.verde,
  },

  textoOpcaoCategoria: {
    color: cores.textoSecundario,
    fontSize: 11,
    fontWeight: "600",
  },

  textoOpcaoSelecionada: {
    color: cores.branco,
  },

  botaoSalvar: {
    backgroundColor: cores.verde,
    borderRadius: arredondamento.medio,
    padding: 16,
    alignItems: "center",
    marginTop: 28,
  },

  textoBotaoSalvar: {
    color: cores.branco,
    fontSize: 13,
    fontWeight: "800",
  },

  botaoCancelar: {
    padding: 14,
    alignItems: "center",
  },

  textoCancelar: {
    color: cores.textoSecundario,
    fontSize: 12,
    fontWeight: "600",
  },
});
