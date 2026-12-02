
// ============================================================
// TELA DE ESTUDOS — LIFESTYLE
// Responsável por registrar sessões, calcular o tempo estudado
// e apresentar o histórico de atividades.
// ============================================================

// Hooks do React para controlar estados e memorizar cálculos.
import { useMemo, useState } from "react";

// Componentes e recursos visuais do React Native.
import {
    Alert,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

// Área segura para evitar sobreposição com elementos do aparelho.
import { SafeAreaView } from "react-native-safe-area-context";

// Navegação entre as telas do aplicativo.
import { router } from "expo-router";

// Contexto que disponibiliza os dados e as funções do LifeStyle.
import { useLifestyle } from "../context/LifestyleContext";

// Cores e medidas padronizadas da identidade visual do aplicativo.
import {
    arredondamento,
    cores,
    espacamento,
} from "../styles/tema";

// ============================================================
// FUNÇÕES AUXILIARES
// ============================================================

// Converte minutos em um formato mais fácil de visualizar.
// Exemplos: 30 min, 1h ou 1h 30min.
function formatarDuracao(minutos: number) {
  const horas = Math.floor(minutos / 60);
  const minutosRestantes = minutos % 60;

  if (horas === 0) {
    return `${minutosRestantes} min`;
  }

  if (minutosRestantes === 0) {
    return `${horas}h`;
  }

  return `${horas}h ${minutosRestantes}min`;
}

// Converte a data e a hora do registro para o padrão brasileiro.
function formatarData(dataHora: string) {
  const data = new Date(dataHora);

  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Compara a data de um registro com a data atual.
// É utilizada para calcular o resumo diário de estudos.
function registroEhDeHoje(dataHora: string) {
  const data = new Date(dataHora);
  const hoje = new Date();

  return (
    data.getDate() === hoje.getDate() &&
    data.getMonth() === hoje.getMonth() &&
    data.getFullYear() === hoje.getFullYear()
  );
}

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export default function EstudosScreen() {
  // Recupera os dados, o estado de carregamento e as funções
  // disponibilizadas pelo contexto global do LifeStyle.
  const {
    dados,
    carregando,
    erro,
    registrarEstudo,
    excluirEstudo,
  } = useLifestyle();

  // Estados utilizados pelo formulário de registro.
  const [materia, setMateria] = useState("");
  const [duracao, setDuracao] = useState("30");
  const [observacao, setObservacao] = useState("");

  // Filtra os registros realizados na data atual.
  // useMemo evita refazer o cálculo sem necessidade.
  const estudosDeHoje = useMemo(() => {
    return dados.estudos.filter((estudo) =>
      registroEhDeHoje(estudo.dataHora)
    );
  }, [dados.estudos]);

  // Soma a duração de todas as sessões realizadas hoje.
  const totalMinutos = estudosDeHoje.reduce(
    (total, estudo) => total + estudo.duracaoMinutos,
    0
  );

  // Organiza o histórico do registro mais recente para o mais antigo.
  const estudosOrdenados = useMemo(() => {
    return [...dados.estudos].sort(
      (a, b) =>
        new Date(b.dataHora).getTime() -
        new Date(a.dataHora).getTime()
    );
  }, [dados.estudos]);

  // ==========================================================
  // CADASTRO DE UMA SESSÃO DE ESTUDOS
  // ==========================================================

  function salvarEstudo() {
    const materiaLimpa = materia.trim();
    const duracaoNumerica = Number(duracao);

    // Impede o cadastro sem informar a matéria.
    if (!materiaLimpa) {
      const mensagem = "Informe a matéria estudada.";

      if (Platform.OS === "web") {
        window.alert(mensagem);
      } else {
        Alert.alert("Atenção", mensagem);
      }

      return;
    }

    // Verifica se a duração é um número válido e positivo.
    if (
      !Number.isFinite(duracaoNumerica) ||
      duracaoNumerica <= 0
    ) {
      const mensagem = "Informe uma duração válida em minutos.";

      if (Platform.OS === "web") {
        window.alert(mensagem);
      } else {
        Alert.alert("Atenção", mensagem);
      }

      return;
    }

    // Envia os dados para o contexto, que realiza o registro.
    registrarEstudo(
      materiaLimpa,
      duracaoNumerica,
      observacao.trim()
    );

    // Limpa os campos após o cadastro.
    setMateria("");
    setDuracao("30");
    setObservacao("");
  }

  // ==========================================================
  // EXCLUSÃO DE UMA SESSÃO
  // ==========================================================

  function confirmarExclusao(id: string) {
    // Na versão web, utiliza a confirmação do navegador.
    if (Platform.OS === "web") {
      const confirmar = window.confirm(
        "Deseja realmente excluir este registro?"
      );

      if (confirmar) {
        excluirEstudo(id);
      }

      return;
    }

    // No celular, utiliza a caixa de diálogo nativa.
    Alert.alert(
      "Excluir estudo",
      "Deseja realmente excluir este registro?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => excluirEstudo(id),
        },
      ]
    );
  }

  // ==========================================================
  // ESTRUTURA VISUAL DA TELA
  // ==========================================================

  return (
    <SafeAreaView style={estilos.container}>
      <ScrollView
        contentContainerStyle={estilos.conteudo}
        showsVerticalScrollIndicator={false}
      >
        {/* CABEÇALHO: identificação da tela e navegação. */}
        <View style={estilos.cabecalho}>
          <View>
            <Text style={estilos.subtitulo}>SUA EVOLUÇÃO</Text>
            <Text style={estilos.titulo}>Estudos</Text>
            <Text style={estilos.descricao}>
              Cada sessão é um passo a mais na sua jornada.
            </Text>
          </View>

          <Pressable
            style={estilos.botaoVoltar}
            onPress={() => router.back()}
          >
            <Text style={estilos.textoVoltar}>Voltar</Text>
          </Pressable>
        </View>

        {/* RESUMO: apresenta o tempo e as sessões do dia. */}
        <View style={estilos.cardResumo}>
          <Text style={estilos.rotuloResumo}>
            TEMPO DE ESTUDO HOJE
          </Text>

          <Text style={estilos.valorResumo}>
            {formatarDuracao(totalMinutos)}
          </Text>

          <View style={estilos.linhaResumo}>
            <View style={estilos.itemResumo}>
              <Text style={estilos.numeroResumo}>
                {estudosDeHoje.length}
              </Text>

              <Text style={estilos.textoResumo}>
                {estudosDeHoje.length === 1
                  ? "sessão"
                  : "sessões"}
              </Text>
            </View>

            <View style={estilos.divisorResumo} />

            <View style={estilos.itemResumo}>
              <Text style={estilos.numeroResumo}>
                {estudosDeHoje.length > 0
                  ? new Set(
                      estudosDeHoje.map((estudo) =>
                        estudo.materia.toLowerCase()
                      )
                    ).size
                  : 0}
              </Text>

              <Text style={estilos.textoResumo}>
                matérias
              </Text>
            </View>
          </View>
        </View>

        {/* FORMULÁRIO: permite registrar uma nova sessão. */}
        <View style={estilos.secao}>
          <Text style={estilos.tituloSecao}>
            Registrar estudo
          </Text>

          <Text style={estilos.label}>
            Matéria ou assunto
          </Text>

          <TextInput
            style={estilos.input}
            placeholder="Ex.: JavaScript, Banco de Dados..."
            placeholderTextColor={cores.textoSecundario}
            value={materia}
            onChangeText={setMateria}
            maxLength={80}
          />

          <Text style={estilos.label}>
            Duração em minutos
          </Text>

          {/* Atalhos para selecionar durações frequentes. */}
          <View style={estilos.atalhosDuracao}>
            {[30, 60, 90].map((valor) => (
              <Pressable
                key={valor}
                style={[
                  estilos.botaoDuracao,
                  Number(duracao) === valor &&
                    estilos.botaoDuracaoAtivo,
                ]}
                onPress={() => setDuracao(String(valor))}
              >
                <Text
                  style={[
                    estilos.textoDuracao,
                    Number(duracao) === valor &&
                      estilos.textoDuracaoAtivo,
                  ]}
                >
                  {valor} min
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Campo que também permite informar outros valores. */}
          <TextInput
            style={estilos.input}
            placeholder="Ou digite a duração em minutos"
            placeholderTextColor={cores.textoSecundario}
            value={duracao}
            onChangeText={setDuracao}
            keyboardType="numeric"
          />

          <Text style={estilos.label}>
            Observações (opcional)
          </Text>

          <TextInput
            style={[
              estilos.input,
              estilos.inputObservacao,
            ]}
            placeholder="O que você estudou hoje?"
            placeholderTextColor={cores.textoSecundario}
            value={observacao}
            onChangeText={setObservacao}
            multiline
            textAlignVertical="top"
            maxLength={300}
          />

          <Pressable
            style={estilos.botaoSalvar}
            onPress={salvarEstudo}
          >
            <Text style={estilos.textoBotaoSalvar}>
              Registrar sessão
            </Text>
          </Pressable>
        </View>

        {/* HISTÓRICO: apresenta todas as sessões cadastradas. */}
        <View style={estilos.secao}>
          <Text style={estilos.tituloSecao}>
            Histórico de estudos
          </Text>

          {carregando ? (
            <Text style={estilos.mensagem}>
              Carregando seus estudos...
            </Text>
          ) : erro ? (
            <Text style={estilos.mensagemErro}>
              {erro}
            </Text>
          ) : estudosOrdenados.length === 0 ? (
            // Estado vazio exibido quando ainda não há registros.
            <View style={estilos.cardVazio}>
              <Text style={estilos.textoVazio}>
                Nenhum estudo registrado ainda.
              </Text>

              <Text style={estilos.detalheVazio}>
                Sua próxima sessão pode começar agora!
              </Text>
            </View>
          ) : (
            // Cada registro é apresentado em um cartão individual.
            estudosOrdenados.map((estudo) => (
              <View
                key={estudo.id}
                style={estilos.cardEstudo}
              >
                <View style={estilos.informacoesEstudo}>
                  <Text style={estilos.nomeMateria}>
                    {estudo.materia}
                  </Text>

                  <Text style={estilos.dataEstudo}>
                    {formatarData(estudo.dataHora)}
                  </Text>

                  {estudo.observacao ? (
                    <Text style={estilos.observacao}>
                      {estudo.observacao}
                    </Text>
                  ) : null}

                  <Text style={estilos.duracaoEstudo}>
                    {formatarDuracao(estudo.duracaoMinutos)}
                  </Text>
                </View>

                <Pressable
                  style={estilos.botaoExcluir}
                  onPress={() =>
                    confirmarExclusao(estudo.id)
                  }
                >
                  <Text style={estilos.textoExcluir}>
                    Excluir
                  </Text>
                </Pressable>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ============================================================
// ESTILIZAÇÃO
// ============================================================

// Os estilos seguem a identidade visual do LifeStyle:
// fundo escuro, cartões em tons de verde e textos claros.
// As medidas utilizam os valores centralizados no tema do app.

const estilos = StyleSheet.create({

  // TELA E ÁREA DE CONTEÚDO
  container: {
    flex: 1, // Ocupa toda a área disponível.
    backgroundColor: cores.fundo, // Fundo principal da tela.
  },

  conteudo: {
    padding: espacamento.grande, // Espaço interno nas laterais.
    paddingBottom: 50, // Evita que o último item fique encostado no fim.
  },

  // CABEÇALHO
  cabecalho: {
    flexDirection: "row", // Organiza texto e botão lado a lado.
    justifyContent: "space-between", // Separa os elementos.
    alignItems: "center", // Alinha os elementos verticalmente.
    marginBottom: espacamento.grande,
  },

  subtitulo: {
    color: cores.verdeClaro, // Destaque em verde claro.
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2, // Espaçamento entre as letras.
    marginBottom: 6,
  },

  titulo: {
    color: cores.texto,
    fontSize: 30,
    fontWeight: "700",
  },

  descricao: {
    color: cores.textoSecundario,
    fontSize: 14,
    marginTop: 6,
  },

  // BOTÃO DE VOLTAR
  botaoVoltar: {
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: arredondamento.pequeno,
    backgroundColor: cores.superficieClara,
  },

  textoVoltar: {
    color: cores.verdeClaro,
    fontSize: 12,
    fontWeight: "600",
  },

  // CARTÃO DE RESUMO DIÁRIO
  cardResumo: {
    backgroundColor: cores.superficie,
    borderRadius: arredondamento.grande,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: espacamento.grande,
    marginBottom: espacamento.grande,
  },

  rotuloResumo: {
    color: cores.textoSecundario,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
  },

  valorResumo: {
    color: cores.verdeClaro,
    fontSize: 36,
    fontWeight: "700",
    marginTop: 10,
    marginBottom: 20,
  },

  // ORGANIZAÇÃO DOS INDICADORES DO RESUMO
  linhaResumo: {
    flexDirection: "row",
    alignItems: "center",
  },

  itemResumo: {
    flex: 1, // Divide o espaço entre os indicadores.
  },

  numeroResumo: {
    color: cores.texto,
    fontSize: 20,
    fontWeight: "700",
  },

  textoResumo: {
    color: cores.textoSecundario,
    fontSize: 12,
    marginTop: 3,
  },

  divisorResumo: {
    width: 1,
    height: 35,
    backgroundColor: cores.borda,
    marginHorizontal: espacamento.medio,
  },

  // SEÇÕES E TÍTULOS
  secao: {
    marginBottom: espacamento.grande,
  },

  tituloSecao: {
    color: cores.texto,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: espacamento.medio,
  },

  // CAMPOS DO FORMULÁRIO
  label: {
    color: cores.texto,
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
    marginTop: 12,
  },

  input: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.pequeno,
    color: cores.texto,
    padding: 14,
    fontSize: 14,
  },

  // Campo de observação com mais altura para textos maiores.
  inputObservacao: {
    minHeight: 90,
    paddingTop: 14,
  },

  // ATALHOS DE DURAÇÃO
  atalhosDuracao: {
    flexDirection: "row",
    gap: 10, // Espaçamento entre os botões.
    marginBottom: 10,
  },

  botaoDuracao: {
    flex: 1, // Os três botões possuem a mesma largura.
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: arredondamento.pequeno,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },

  // Aparência do atalho selecionado.
  botaoDuracaoAtivo: {
    backgroundColor: cores.verde,
    borderColor: cores.verde,
  },

  textoDuracao: {
    color: cores.textoSecundario,
    fontSize: 13,
    fontWeight: "600",
  },

  textoDuracaoAtivo: {
    color: cores.branco,
  },

  // BOTÃO PRINCIPAL DO FORMULÁRIO
  botaoSalvar: {
    backgroundColor: cores.verde,
    borderRadius: arredondamento.pequeno,
    padding: 16,
    alignItems: "center",
    marginTop: espacamento.grande,
  },

  textoBotaoSalvar: {
    color: cores.branco,
    fontSize: 15,
    fontWeight: "700",
  },

  // MENSAGENS DE CARREGAMENTO E ERRO
  mensagem: {
    color: cores.textoSecundario,
    fontSize: 14,
  },

  mensagemErro: {
    color: cores.erro,
    fontSize: 14,
  },

  // ESTADO VAZIO DO HISTÓRICO
  cardVazio: {
    backgroundColor: cores.superficie,
    borderRadius: arredondamento.medio,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: espacamento.grande,
    alignItems: "center",
  },

  textoVazio: {
    color: cores.texto,
    fontSize: 14,
    fontWeight: "600",
  },

  detalheVazio: {
    color: cores.textoSecundario,
    fontSize: 12,
    marginTop: 8,
    textAlign: "center",
  },

  // CARTÕES INDIVIDUAIS DO HISTÓRICO
  cardEstudo: {
    flexDirection: "row", // Informações e botão ficam lado a lado.
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.medio,
    padding: espacamento.medio,
    marginBottom: 10,
  },

  informacoesEstudo: {
    flex: 1, // Permite que as informações ocupem o espaço disponível.
    paddingRight: 10,
  },

  nomeMateria: {
    color: cores.texto,
    fontSize: 15,
    fontWeight: "700",
  },

  dataEstudo: {
    color: cores.textoSecundario,
    fontSize: 11,
    marginTop: 5,
  },

  observacao: {
    color: cores.textoSecundario,
    fontSize: 12,
    marginTop: 8,
  },

  duracaoEstudo: {
    color: cores.verdeClaro,
    fontSize: 13,
    fontWeight: "700",
    marginTop: 8,
  },

  // BOTÃO DE EXCLUSÃO DO REGISTRO
  botaoExcluir: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: arredondamento.pequeno,
    backgroundColor: cores.superficieClara,
  },

  textoExcluir: {
    color: cores.erro,
    fontSize: 11,
    fontWeight: "600",
  },
});
