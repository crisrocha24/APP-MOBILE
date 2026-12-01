
import { useMemo, useState } from "react";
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

import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

import { useLifestyle } from "../context/LifestyleContext";
import {
  cores,
  espacamento,
  arredondamento,
} from "../styles/tema";

/*
 * Meta diária inicial de hidratação.
 * Posteriormente, vamos permitir personalizar esse valor no perfil.
 */
const META_AGUA = 2000;

/*
 * Verifica se o registro foi realizado na data atual.
 */
function registroEhDeHoje(dataHora: string): boolean {
  const dataRegistro = new Date(dataHora);
  const hoje = new Date();

  return (
    dataRegistro.getDate() === hoje.getDate() &&
    dataRegistro.getMonth() === hoje.getMonth() &&
    dataRegistro.getFullYear() === hoje.getFullYear()
  );
}

/*
 * Apresenta a data e o horário de cada lançamento.
 */
function formatarData(dataHora: string): string {
  return new Date(dataHora).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/*
 * Página responsável pelos registros de hidratação.
 */
export default function AguaScreen() {
  const {
    dados,
    carregando,
    erro,
    registrarAgua,
    excluirAgua,
  } = useLifestyle();

  // Guarda a quantidade digitada pelo usuário.
  const [quantidade, setQuantidade] = useState("");

  /*
   * Soma os registros realizados hoje.
   * A lista completa continua disponível para consulta.
   */
  const totalHoje = useMemo(() => {
    return dados.agua
      .filter((registro) => registroEhDeHoje(registro.dataHora))
      .reduce(
        (total, registro) => total + registro.quantidadeMl,
        0
      );
  }, [dados.agua]);

  // Calcula o percentual sem ultrapassar 100%.
  const percentual = Math.min(
    Math.round((totalHoje / META_AGUA) * 100),
    100
  );

  // Organiza os registros do mais recente para o mais antigo.
  const registrosOrdenados = useMemo(() => {
    return [...dados.agua].sort(
      (a, b) =>
        new Date(b.dataHora).getTime() -
        new Date(a.dataHora).getTime()
    );
  }, [dados.agua]);

  /*
   * Valida e registra a quantidade de água.
   * Também é utilizada pelos botões de quantidade rápida.
   */
  function adicionarRegistro(valor: number) {
    if (!Number.isFinite(valor) || valor <= 0) {
      Alert.alert(
        "Quantidade inválida",
        "Informe uma quantidade de água maior que zero."
      );
      return;
    }

    if (!Number.isInteger(valor)) {
      Alert.alert(
        "Quantidade inválida",
        "Informe a quantidade em mililitros usando um número inteiro."
      );
      return;
    }

    if (valor > 5000) {
      Alert.alert(
        "Quantidade muito alta",
        "Confira o valor informado antes de registrar."
      );
      return;
    }

    registrarAgua(valor);
    setQuantidade("");

    Alert.alert(
      "Registro adicionado",
      `${valor} ml foram registrados com sucesso.`
    );
  }

  /*
   * Converte o texto digitado em número e realiza o registro.
   */
  function adicionarQuantidadeDigitada() {
    const valor = Number(quantidade.trim().replace(",", "."));

    adicionarRegistro(valor);
  }

  /*
   * Solicita confirmação antes de excluir um registro.
   * O lançamento só é removido se o usuário confirmar.
   */
 /*
 * Solicita confirmação antes de excluir um registro.
 * Usa a confirmação do navegador na web e o Alert
 * do React Native nos dispositivos móveis.
 */

function confirmarExclusao(id: string, valor: number) {
  const mensagem = `Deseja realmente excluir o lançamento de ${valor} ml?`;

  // Confirmação para a versão web.
  if (Platform.OS === "web") {
    const confirmou = window.confirm(
      `Excluir registro?\n\n${mensagem}`
    );

    if (confirmou) {
      excluirAgua(id);
    }

    return;
  }

  // Confirmação para Android e iOS.
  Alert.alert("Excluir registro?", mensagem, [
    {
      text: "Cancelar",
      style: "cancel",
    },
    {
      text: "Excluir",
      style: "destructive",
      onPress: () => excluirAgua(id),
    },
  ]);
}

  if (carregando) {
    return (
      <SafeAreaView style={estilos.tela}>
        <Text style={estilos.textoCarregamento}>
          Carregando seus registros...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={estilos.tela} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={estilos.conteudo}
      >
        {/* Cabeçalho com botão para voltar ao painel. */}
        <View style={estilos.cabecalho}>
          <Pressable
            onPress={() => router.back()}
            style={estilos.botaoVoltar}
          >
            <Text style={estilos.textoVoltar}>‹ Voltar</Text>
          </Pressable>

          <Text style={estilos.identificacao}>LIFESTYLE</Text>
        </View>

        {/* Apresentação da funcionalidade. */}
        <View style={estilos.apresentacao}>
          <Text style={estilos.etiqueta}>HÁBITOS DIÁRIOS</Text>
          <Text style={estilos.titulo}>Controle de água</Text>
          <Text style={estilos.subtitulo}>
            Acompanhe sua hidratação e mantenha seus registros organizados.
          </Text>
        </View>

        {/* Cartão com o progresso de hidratação do dia. */}
        <View style={estilos.cartaoProgresso}>
          <Text style={estilos.rotulo}>CONSUMO DE HOJE</Text>

          <View style={estilos.linhaConsumo}>
            <Text style={estilos.valorConsumo}>
              {totalHoje.toLocaleString("pt-BR")}
            </Text>
            <Text style={estilos.unidade}>ml</Text>
          </View>

          <Text style={estilos.meta}>
            Meta diária: {META_AGUA.toLocaleString("pt-BR")} ml
          </Text>

          <View style={estilos.trilho}>
            <View
              style={[
                estilos.barra,
                { width: `${percentual}%` },
              ]}
            />
          </View>

          <View style={estilos.linhaPercentual}>
            <Text style={estilos.textoSecundario}>
              {percentual}% concluído
            </Text>

            <Text style={estilos.textoSecundario}>
              {Math.max(META_AGUA - totalHoje, 0).toLocaleString("pt-BR")} ml restantes
            </Text>
          </View>

          {totalHoje >= META_AGUA && (
            <Text style={estilos.mensagemMeta}>
              Você atingiu sua meta diária!
            </Text>
          )}
        </View>

        {/* Botões de registro com quantidades predefinidas. */}
        <View style={estilos.secao}>
          <Text style={estilos.tituloSecao}>
            Adicionar água
          </Text>

          <Text style={estilos.descricaoSecao}>
            Escolha uma quantidade para registrar rapidamente.
          </Text>

          <View style={estilos.gradeBotoes}>
            {[200, 300, 500].map((valor) => (
              <Pressable
                key={valor}
                style={({ pressed }) => [
                  estilos.botaoRapido,
                  pressed && estilos.botaoPressionado,
                ]}
                onPress={() => adicionarRegistro(valor)}
              >
                <Text style={estilos.valorBotaoRapido}>
                  +{valor} ml
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Campo para registrar uma quantidade personalizada. */}
          <Text style={estilos.rotuloCampo}>
            Outra quantidade
          </Text>

          <View style={estilos.linhaEntrada}>
            <TextInput
              style={estilos.campo}
              value={quantidade}
              onChangeText={setQuantidade}
              placeholder="Ex.: 400"
              placeholderTextColor={cores.textoSecundario}
              keyboardType="number-pad"
              maxLength={5}
            />

            <Pressable
              style={({ pressed }) => [
                estilos.botaoAdicionar,
                pressed && estilos.botaoPressionado,
              ]}
              onPress={adicionarQuantidadeDigitada}
            >
              <Text style={estilos.textoBotaoAdicionar}>
                Adicionar
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Lista completa dos registros, inclusive os dias anteriores. */}
        <View style={estilos.secao}>
          <View style={estilos.cabecalhoHistorico}>
            <View>
              <Text style={estilos.tituloSecao}>
                Meus registros
              </Text>
              <Text style={estilos.descricaoSecao}>
                Consulte ou exclua seus lançamentos.
              </Text>
            </View>

            <Text style={estilos.contador}>
              {dados.agua.length}
            </Text>
          </View>

          {registrosOrdenados.length === 0 ? (
            <View style={estilos.estadoVazio}>
              <Text style={estilos.tituloVazio}>
                Nenhum registro ainda
              </Text>
              <Text style={estilos.textoVazio}>
                Seus lançamentos de água aparecerão aqui.
              </Text>
            </View>
          ) : (
            <View style={estilos.listaRegistros}>
              {registrosOrdenados.map((registro) => (
                <View
                  key={registro.id}
                  style={estilos.itemRegistro}
                >
                  <View style={estilos.dadosRegistro}>
                    <Text style={estilos.valorRegistro}>
                      {registro.quantidadeMl.toLocaleString("pt-BR")} ml
                    </Text>

                    <Text style={estilos.dataRegistro}>
                      {formatarData(registro.dataHora)}
                    </Text>
                  </View>

                  {/* Botão individual para excluir este lançamento. */}
                  <Pressable
                    style={estilos.botaoExcluir}
                    onPress={() =>
                      confirmarExclusao(
                        registro.id,
                        registro.quantidadeMl
                      )
                    }
                  >
                    <Text style={estilos.textoExcluir}>
                      Excluir
                    </Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Apresenta falhas de carregamento ou salvamento. */}
        {erro !== null && (
          <View style={estilos.avisoErro}>
            <Text style={estilos.textoErro}>{erro}</Text>
          </View>
        )}

        <Text style={estilos.rodape}>
          Um hábito de cada vez.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

/*
 * Estilos da tela de hidratação.
 * As cores e os espaçamentos vêm do tema central do projeto.
 */
const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.fundo,
  },

  conteudo: {
    paddingHorizontal: espacamento.grande,
    paddingTop: espacamento.medio,
    paddingBottom: 40,
  },

  textoCarregamento: {
    color: cores.texto,
    textAlign: "center",
    marginTop: 50,
  },

  cabecalho: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  botaoVoltar: {
    paddingVertical: 8,
    paddingRight: 12,
  },

  textoVoltar: {
    color: cores.verdeClaro,
    fontSize: 14,
    fontWeight: "700",
  },

  identificacao: {
    color: cores.textoSecundario,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
  },

  apresentacao: {
    marginTop: 30,
    marginBottom: 24,
  },

  etiqueta: {
    color: cores.verdeClaro,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
  },

  titulo: {
    color: cores.texto,
    fontSize: 27,
    fontWeight: "800",
    marginTop: 8,
  },

  subtitulo: {
    color: cores.textoSecundario,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },

  cartaoProgresso: {
    backgroundColor: cores.superficie,
    borderRadius: arredondamento.grande,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: espacamento.grande,
  },

  rotulo: {
    color: cores.textoSecundario,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
  },

  linhaConsumo: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 12,
  },

  valorConsumo: {
    color: cores.verdeClaro,
    fontSize: 43,
    fontWeight: "800",
  },

  unidade: {
    color: cores.textoSecundario,
    fontSize: 16,
    marginLeft: 8,
  },

  meta: {
    color: cores.textoSecundario,
    fontSize: 12,
    marginTop: 3,
  },

  trilho: {
    height: 10,
    backgroundColor: cores.borda,
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 22,
  },

  barra: {
    height: "100%",
    backgroundColor: cores.verde,
    borderRadius: 10,
  },

  linhaPercentual: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    flexWrap: "wrap",
    gap: 5,
  },

  textoSecundario: {
    color: cores.textoSecundario,
    fontSize: 10,
  },

  mensagemMeta: {
    color: cores.verdeClaro,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 15,
  },

  secao: {
    marginTop: 30,
  },

  tituloSecao: {
    color: cores.texto,
    fontSize: 19,
    fontWeight: "700",
  },

  descricaoSecao: {
    color: cores.textoSecundario,
    fontSize: 11,
    marginTop: 6,
    marginBottom: 15,
  },

  gradeBotoes: {
    flexDirection: "row",
    gap: 10,
  },

  botaoRapido: {
    flex: 1,
    minHeight: 52,
    backgroundColor: cores.superficieClara,
    borderRadius: arredondamento.medio,
    borderWidth: 1,
    borderColor: cores.borda,
    justifyContent: "center",
    alignItems: "center",
  },

  valorBotaoRapido: {
    color: cores.verdeClaro,
    fontSize: 14,
    fontWeight: "800",
  },

  botaoPressionado: {
    opacity: 0.7,
  },

  rotuloCampo: {
    color: cores.texto,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 22,
    marginBottom: 9,
  },

  linhaEntrada: {
    flexDirection: "row",
    gap: 10,
  },

  campo: {
    flex: 1,
    height: 50,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.pequeno,
    paddingHorizontal: 15,
    color: cores.texto,
    fontSize: 15,
  },

  botaoAdicionar: {
    minWidth: 105,
    height: 50,
    backgroundColor: cores.verde,
    borderRadius: arredondamento.pequeno,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
  },

  textoBotaoAdicionar: {
    color: cores.branco,
    fontSize: 12,
    fontWeight: "800",
  },

  cabecalhoHistorico: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  contador: {
    color: cores.verdeClaro,
    fontSize: 13,
    fontWeight: "800",
    backgroundColor: cores.superficieClara,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },

  estadoVazio: {
    backgroundColor: cores.superficie,
    borderRadius: arredondamento.medio,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: espacamento.grande,
    alignItems: "center",
  },

  tituloVazio: {
    color: cores.texto,
    fontSize: 14,
    fontWeight: "700",
  },

  textoVazio: {
    color: cores.textoSecundario,
    fontSize: 11,
    textAlign: "center",
    marginTop: 7,
  },

  listaRegistros: {
    gap: 10,
  },

  itemRegistro: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.medio,
    padding: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },

  dadosRegistro: {
    flex: 1,
  },

  valorRegistro: {
    color: cores.texto,
    fontSize: 15,
    fontWeight: "800",
  },

  dataRegistro: {
    color: cores.textoSecundario,
    fontSize: 10,
    marginTop: 5,
  },

  botaoExcluir: {
    backgroundColor: "#351D1D",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: arredondamento.pequeno,
  },

  textoExcluir: {
    color: cores.erro,
    fontSize: 11,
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
  },

  rodape: {
    color: cores.textoSecundario,
    fontSize: 10,
    textAlign: "center",
    marginTop: 30,
  },
});
