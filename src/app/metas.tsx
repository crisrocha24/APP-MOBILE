
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useLifestyle } from "../context/LifestyleContext";
import type { CategoriaMeta, Meta } from "../types";

/*
 * Cores utilizadas na identidade visual do LifeStyle.
 */
const CORES = {
  fundo: "#0B0F0C",
  superficie: "#121A13",
  superficieClara: "#1B241E",
  verde: "#6B8E23",
  verdeClaro: "#A5C98C",
  texto: "#EAF2E3",
  textoSecundario: "#A0AA9A",
  borda: "#29352A",
  vermelho: "#D97777",
};

/*
 * Categorias disponíveis para organizar as metas.
 */
const CATEGORIAS: {
  valor: CategoriaMeta;
  titulo: string;
}[] = [
  { valor: "agua", titulo: "Água" },
  { valor: "cafe", titulo: "Café" },
  { valor: "estudos", titulo: "Estudos" },
  { valor: "geral", titulo: "Geral" },
];

/*
 * Retorna a quantidade sugerida para cada atualização
 * de progresso, de acordo com a categoria da meta.
 */
function obterIncremento(categoria: CategoriaMeta): number {
  switch (categoria) {
    case "agua":
      return 250;
    case "cafe":
      return 1;
    case "estudos":
      return 15;
    default:
      return 1;
  }
}

/*
 * Formata a data de criação da meta.
 */
function formatarData(data: string): string {
  const dataFormatada = new Date(data);

  if (Number.isNaN(dataFormatada.getTime())) {
    return "Data não disponível";
  }

  return dataFormatada.toLocaleDateString("pt-BR");
}

/*
 * Tela responsável pelo cadastro e acompanhamento das metas.
 */
export default function MetasScreen() {
  const {
    dados,
    carregando,
    adicionarMeta,
    atualizarMeta,
    atualizarProgressoMeta,
    excluirMeta,
  } = useLifestyle();

  /*
   * Estados utilizados no formulário.
   */
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [categoria, setCategoria] = useState<CategoriaMeta>("geral");
  const [objetivo, setObjetivo] = useState("");
  const [unidade, setUnidade] = useState("");

  /*
   * Guarda o identificador da meta que está sendo editada.
   * Quando estiver vazio, o formulário será utilizado para cadastro.
   */
  const [metaEmEdicao, setMetaEmEdicao] = useState<string | null>(null);

  /*
   * Recupera as metas cadastradas no contexto.
   */
  const metas = dados.metas;

  const totalMetas = metas.length;
  const metasConcluidas = metas.filter((meta) => meta.concluida).length;
  const metasPendentes = totalMetas - metasConcluidas;

  /*
   * Limpa os campos e encerra o modo de edição.
   */
  function limparFormulario() {
    setTitulo("");
    setDescricao("");
    setCategoria("geral");
    setObjetivo("");
    setUnidade("");
    setMetaEmEdicao(null);
  }

  /*
   * Valida os dados e cadastra ou atualiza uma meta.
   */
  function salvarMeta() {
    const tituloLimpo = titulo.trim();
    const unidadeLimpa = unidade.trim();
    const objetivoNumerico = Number(objetivo.replace(",", "."));

    if (!tituloLimpo) {
      Alert.alert("Atenção", "Informe um título para sua meta.");
      return;
    }

    if (!Number.isFinite(objetivoNumerico) || objetivoNumerico <= 0) {
      Alert.alert("Atenção", "Informe um objetivo maior que zero.");
      return;
    }

    if (!Number.isInteger(objetivoNumerico)) {
      Alert.alert("Atenção", "Informe um objetivo em número inteiro.");
      return;
    }

    if (!unidadeLimpa) {
      Alert.alert("Atenção", "Informe a unidade da sua meta.");
      return;
    }

    const dadosMeta = {
      titulo: tituloLimpo,
      descricao: descricao.trim(),
      categoria,
      objetivo: objetivoNumerico,
      unidade: unidadeLimpa,
    };

    if (metaEmEdicao) {
      atualizarMeta(metaEmEdicao, dadosMeta);
      Alert.alert("Meta atualizada", "Suas alterações foram salvas.");
    } else {
      adicionarMeta(dadosMeta);
      Alert.alert("Meta cadastrada", "Sua nova meta foi adicionada.");
    }

    limparFormulario();
  }

  /*
   * Preenche o formulário com os dados da meta selecionada.
   */
  function iniciarEdicao(meta: Meta) {
    setMetaEmEdicao(meta.id);
    setTitulo(meta.titulo);
    setDescricao(meta.descricao);
    setCategoria(meta.categoria);
    setObjetivo(String(meta.objetivo));
    setUnidade(meta.unidade);
  }

  /*
   * Solicita confirmação antes de excluir uma meta.
   */
  function confirmarExclusao(meta: Meta) {
    Alert.alert(
      "Excluir meta",
      `Deseja realmente excluir "${meta.titulo}"?`,
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => {
            excluirMeta(meta.id);

            if (metaEmEdicao === meta.id) {
              limparFormulario();
            }
          },
        },
      ]
    );
  }

  /*
   * Atualiza o progresso sem ultrapassar o objetivo
   * ou permitir valores negativos.
   */
  function alterarProgresso(meta: Meta, operacao: "adicionar" | "remover") {
    const incremento = obterIncremento(meta.categoria);

    const novoProgresso =
      operacao === "adicionar"
        ? meta.progresso + incremento
        : meta.progresso - incremento;

    atualizarProgressoMeta(meta.id, novoProgresso);
  }

  /*
   * Exibe uma mensagem enquanto os dados são carregados.
   */
  if (carregando) {
    return (
      <SafeAreaView style={estilos.carregando}>
        <Text style={estilos.textoCarregando}>
          Carregando suas metas...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={estilos.container} edges={["top"]}>
      <KeyboardAvoidingView
        style={estilos.teclado}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={estilos.conteudo}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Cabeçalho da tela */}
          <View style={estilos.cabecalho}>
            <Text style={estilos.subtitulo}>ORGANIZAÇÃO E CONSTÂNCIA</Text>

            <Text style={estilos.tituloPagina}>Minhas metas</Text>

            <Text style={estilos.textoApresentacao}>
              Acompanhe seus objetivos e avance um passo de cada vez.
            </Text>
          </View>

          {/* Resumo geral das metas */}
          <View style={estilos.resumo}>
            <View style={estilos.itemResumo}>
              <Text style={estilos.numeroResumo}>{totalMetas}</Text>
              <Text style={estilos.rotuloResumo}>Total</Text>
            </View>

            <View style={estilos.divisorResumo} />

            <View style={estilos.itemResumo}>
              <Text style={estilos.numeroResumo}>{metasPendentes}</Text>
              <Text style={estilos.rotuloResumo}>Em andamento</Text>
            </View>

            <View style={estilos.divisorResumo} />

            <View style={estilos.itemResumo}>
              <Text style={estilos.numeroResumo}>{metasConcluidas}</Text>
              <Text style={estilos.rotuloResumo}>Concluídas</Text>
            </View>
          </View>

          {/* Formulário de cadastro e edição */}
          <View style={estilos.cartaoFormulario}>
            <Text style={estilos.tituloSecao}>
              {metaEmEdicao ? "Editar meta" : "Nova meta"}
            </Text>

            <Text style={estilos.rotuloCampo}>Título</Text>

            <TextInput
              style={estilos.campo}
              placeholder="Ex.: Beber mais água"
              placeholderTextColor={CORES.textoSecundario}
              value={titulo}
              onChangeText={setTitulo}
              maxLength={60}
            />

            <Text style={estilos.rotuloCampo}>Descrição</Text>

            <TextInput
              style={[estilos.campo, estilos.campoMultilinha]}
              placeholder="Descreva seu objetivo..."
              placeholderTextColor={CORES.textoSecundario}
              value={descricao}
              onChangeText={setDescricao}
              multiline
              maxLength={180}
              textAlignVertical="top"
            />

            <Text style={estilos.rotuloCampo}>Categoria</Text>

            <View style={estilos.listaCategorias}>
              {CATEGORIAS.map((item) => {
                const selecionada = categoria === item.valor;

                return (
                  <Pressable
                    key={item.valor}
                    style={[
                      estilos.botaoCategoria,
                      selecionada && estilos.categoriaSelecionada,
                    ]}
                    onPress={() => setCategoria(item.valor)}
                  >
                    <Text
                      style={[
                        estilos.textoCategoria,
                        selecionada && estilos.textoCategoriaSelecionada,
                      ]}
                    >
                      {item.titulo}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={estilos.linhaCampos}>
              <View style={estilos.campoMetade}>
                <Text style={estilos.rotuloCampo}>Objetivo</Text>

                <TextInput
                  style={estilos.campo}
                  placeholder="Ex.: 2000"
                  placeholderTextColor={CORES.textoSecundario}
                  value={objetivo}
                  onChangeText={setObjetivo}
                  keyboardType="number-pad"
                />
              </View>

              <View style={estilos.campoMetade}>
                <Text style={estilos.rotuloCampo}>Unidade</Text>

                <TextInput
                  style={estilos.campo}
                  placeholder="Ex.: ml, horas..."
                  placeholderTextColor={CORES.textoSecundario}
                  value={unidade}
                  onChangeText={setUnidade}
                  maxLength={15}
                />
              </View>
            </View>

            <Pressable
              style={estilos.botaoSalvar}
              onPress={salvarMeta}
            >
              <Text style={estilos.textoBotaoSalvar}>
                {metaEmEdicao ? "Salvar alterações" : "Cadastrar meta"}
              </Text>
            </Pressable>

            {metaEmEdicao && (
              <Pressable
                style={estilos.botaoCancelar}
                onPress={limparFormulario}
              >
                <Text style={estilos.textoBotaoCancelar}>
                  Cancelar edição
                </Text>
              </Pressable>
            )}
          </View>

          {/* Lista de metas cadastradas */}
          <View style={estilos.secaoMetas}>
            <Text style={estilos.tituloSecao}>Seus objetivos</Text>

            {metas.length === 0 ? (
              <View style={estilos.estadoVazio}>
                <Text style={estilos.tituloVazio}>
                  Nenhuma meta cadastrada
                </Text>

                <Text style={estilos.textoVazio}>
                  Crie sua primeira meta e comece a acompanhar seu progresso.
                </Text>
              </View>
            ) : (
              metas.map((meta) => {
                const percentual =
                  meta.objetivo > 0
                    ? Math.min(
                        100,
                        Math.round((meta.progresso / meta.objetivo) * 100)
                      )
                    : 0;

                const incremento = obterIncremento(meta.categoria);

                return (
                  <View key={meta.id} style={estilos.cartaoMeta}>
                    <View style={estilos.linhaTituloMeta}>
                      <View style={estilos.informacoesMeta}>
                        <Text style={estilos.categoriaMeta}>
                          {CATEGORIAS.find(
                            (item) => item.valor === meta.categoria
                          )?.titulo ?? "Geral"}
                        </Text>

                        <Text style={estilos.tituloMeta}>
                          {meta.titulo}
                        </Text>
                      </View>

                      {meta.concluida && (
                        <View style={estilos.seloConcluida}>
                          <Text style={estilos.textoSelo}>
                            Concluída
                          </Text>
                        </View>
                      )}
                    </View>

                    {!!meta.descricao && (
                      <Text style={estilos.descricaoMeta}>
                        {meta.descricao}
                      </Text>
                    )}

                    <View style={estilos.linhaProgresso}>
                      <Text style={estilos.textoProgresso}>
                        {meta.progresso} / {meta.objetivo} {meta.unidade}
                      </Text>

                      <Text style={estilos.percentual}>
                        {percentual}%
                      </Text>
                    </View>

                    {/* Barra visual de progresso */}
                    <View style={estilos.fundoBarra}>
                      <View
                        style={[
                          estilos.barraProgresso,
                          { width: `${percentual}%` },
                        ]}
                      />
                    </View>

                    {/* Controles para atualizar o progresso */}
                    {!meta.concluida && (
                      <View style={estilos.controlesProgresso}>
                        <Text style={estilos.rotuloControle}>
                          Atualizar progresso
                        </Text>

                        <View style={estilos.botoesProgresso}>
                          <Pressable
                            style={estilos.botaoProgresso}
                            onPress={() =>
                              alterarProgresso(meta, "remover")
                            }
                          >
                            <Text style={estilos.textoBotaoProgresso}>−</Text>
                          </Pressable>

                          <Text style={estilos.incremento}>
                            +{incremento} {meta.unidade}
                          </Text>

                          <Pressable
                            style={estilos.botaoProgresso}
                            onPress={() =>
                              alterarProgresso(meta, "adicionar")
                            }
                          >
                            <Text style={estilos.textoBotaoProgresso}>+</Text>
                          </Pressable>
                        </View>
                      </View>
                    )}

                    {/* Data e ações da meta */}
                    <View style={estilos.rodapeMeta}>
                      <Text style={estilos.dataMeta}>
                        Criada em {formatarData(meta.criadaEm)}
                      </Text>

                      <View style={estilos.acoesMeta}>
                        <Pressable
                          onPress={() => iniciarEdicao(meta)}
                        >
                          <Text style={estilos.acaoEditar}>Editar</Text>
                        </Pressable>

                        <Pressable
                          onPress={() => confirmarExclusao(meta)}
                        >
                          <Text style={estilos.acaoExcluir}>Excluir</Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/*
 * Estilização da tela de Metas.
 * Mantém a identidade visual escura e verde do LifeStyle.
 */
const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },

  teclado: {
    flex: 1,
  },

  conteudo: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },

  carregando: {
    flex: 1,
    backgroundColor: CORES.fundo,
    alignItems: "center",
    justifyContent: "center",
  },

  textoCarregando: {
    color: CORES.texto,
    fontSize: 15,
  },

  /* Cabeçalho */
  cabecalho: {
    marginBottom: 22,
  },

  subtitulo: {
    color: CORES.verdeClaro,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 8,
  },

  tituloPagina: {
    color: CORES.texto,
    fontSize: 29,
    fontWeight: "700",
  },

  textoApresentacao: {
    color: CORES.textoSecundario,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 7,
  },

  /* Resumo */
  resumo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: CORES.superficie,
    borderWidth: 1,
    borderColor: CORES.borda,
    borderRadius: 15,
    paddingVertical: 17,
    marginBottom: 22,
  },

  itemResumo: {
    flex: 1,
    alignItems: "center",
  },

  numeroResumo: {
    color: CORES.verdeClaro,
    fontSize: 23,
    fontWeight: "700",
  },

  rotuloResumo: {
    color: CORES.textoSecundario,
    fontSize: 11,
    marginTop: 4,
    textAlign: "center",
  },

  divisorResumo: {
    width: 1,
    height: 34,
    backgroundColor: CORES.borda,
  },

  /* Formulário */
  cartaoFormulario: {
    backgroundColor: CORES.superficie,
    borderWidth: 1,
    borderColor: CORES.borda,
    borderRadius: 16,
    padding: 17,
    marginBottom: 28,
  },

  tituloSecao: {
    color: CORES.texto,
    fontSize: 19,
    fontWeight: "700",
    marginBottom: 17,
  },

  rotuloCampo: {
    color: CORES.texto,
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
  },

  campo: {
    backgroundColor: CORES.superficieClara,
    borderWidth: 1,
    borderColor: CORES.borda,
    borderRadius: 10,
    color: CORES.texto,
    fontSize: 14,
    paddingHorizontal: 13,
    paddingVertical: 12,
    marginBottom: 15,
  },

  campoMultilinha: {
    minHeight: 75,
  },

  listaCategorias: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },

  botaoCategoria: {
    borderWidth: 1,
    borderColor: CORES.borda,
    backgroundColor: CORES.superficieClara,
    borderRadius: 9,
    paddingHorizontal: 15,
    paddingVertical: 9,
  },

  categoriaSelecionada: {
    backgroundColor: CORES.verde,
    borderColor: CORES.verde,
  },

  textoCategoria: {
    color: CORES.textoSecundario,
    fontSize: 12,
    fontWeight: "600",
  },

  textoCategoriaSelecionada: {
    color: "#FFFFFF",
  },

  linhaCampos: {
    flexDirection: "row",
    gap: 12,
  },

  campoMetade: {
    flex: 1,
  },

  botaoSalvar: {
    backgroundColor: CORES.verde,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    marginTop: 3,
  },

  textoBotaoSalvar: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  botaoCancelar: {
    alignItems: "center",
    paddingVertical: 12,
    marginTop: 5,
  },

  textoBotaoCancelar: {
    color: CORES.textoSecundario,
    fontSize: 13,
    fontWeight: "600",
  },

  /* Lista de metas */
  secaoMetas: {
    marginBottom: 10,
  },

  estadoVazio: {
    backgroundColor: CORES.superficie,
    borderWidth: 1,
    borderColor: CORES.borda,
    borderRadius: 14,
    padding: 22,
    alignItems: "center",
  },

  tituloVazio: {
    color: CORES.texto,
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 7,
  },

  textoVazio: {
    color: CORES.textoSecundario,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
  },

  cartaoMeta: {
    backgroundColor: CORES.superficie,
    borderWidth: 1,
    borderColor: CORES.borda,
    borderRadius: 15,
    padding: 16,
    marginBottom: 13,
  },

  linhaTituloMeta: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },

  informacoesMeta: {
    flex: 1,
  },

  categoriaMeta: {
    color: CORES.verdeClaro,
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 5,
  },

  tituloMeta: {
    color: CORES.texto,
    fontSize: 17,
    fontWeight: "700",
  },

  seloConcluida: {
    backgroundColor: "#243B25",
    borderRadius: 7,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },

  textoSelo: {
    color: CORES.verdeClaro,
    fontSize: 10,
    fontWeight: "700",
  },

  descricaoMeta: {
    color: CORES.textoSecundario,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 9,
  },

  linhaProgresso: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 17,
    marginBottom: 9,
  },

  textoProgresso: {
    color: CORES.textoSecundario,
    fontSize: 12,
  },

  percentual: {
    color: CORES.verdeClaro,
    fontSize: 13,
    fontWeight: "700",
  },

  fundoBarra: {
    height: 8,
    backgroundColor: CORES.superficieClara,
    borderRadius: 10,
    overflow: "hidden",
  },

  barraProgresso: {
    height: "100%",
    backgroundColor: CORES.verde,
    borderRadius: 10,
  },

  /* Controles de progresso */
  controlesProgresso: {
    marginTop: 16,
  },

  rotuloControle: {
    color: CORES.textoSecundario,
    fontSize: 11,
    marginBottom: 9,
  },

  botoesProgresso: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  botaoProgresso: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: CORES.superficieClara,
    borderWidth: 1,
    borderColor: CORES.borda,
    alignItems: "center",
    justifyContent: "center",
  },

  textoBotaoProgresso: {
    color: CORES.verdeClaro,
    fontSize: 22,
    fontWeight: "600",
    lineHeight: 25,
  },

  incremento: {
    color: CORES.textoSecundario,
    fontSize: 12,
  },

  /* Rodapé e ações */
  rodapeMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: CORES.borda,
    marginTop: 16,
    paddingTop: 13,
    gap: 8,
  },

  dataMeta: {
    color: CORES.textoSecundario,
    fontSize: 10,
  },

  acoesMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },

  acaoEditar: {
    color: CORES.verdeClaro,
    fontSize: 12,
    fontWeight: "700",
  },

  acaoExcluir: {
    color: CORES.vermelho,
    fontSize: 12,
    fontWeight: "700",
  },
});
