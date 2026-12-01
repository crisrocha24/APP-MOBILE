
import { useMemo } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, type Href } from "expo-router";

import { useLifestyle } from "../context/LifestyleContext";
import { cores, espacamento, arredondamento } from "../styles/tema";

/*
 * Metas diárias iniciais do LifeStyle.
 * Posteriormente, vamos permitir que o usuário personalize esses valores.
 */
const META_AGUA = 2000;
const META_CAFE = 3;
const META_ESTUDOS = 120;

/*
 * Verifica se uma data pertence ao dia atual.
 * A comparação considera o horário local do dispositivo.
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
 * Limita o progresso entre 0% e 100%.
 * Assim, os indicadores não ultrapassam o tamanho da barra.
 */
function calcularPercentual(valor: number, meta: number): number {
  if (meta <= 0) return 0;

  return Math.min(Math.round((valor / meta) * 100), 100);
}

/*
 * Formata os minutos de estudo para uma leitura mais simples.
 * Exemplo: 90 minutos se tornam "1h 30min".
 */
function formatarDuracao(minutos: number): string {
  const horas = Math.floor(minutos / 60);
  const minutosRestantes = minutos % 60;

  if (horas === 0) {
    return `${minutosRestantes}min`;
  }

  return minutosRestantes === 0
    ? `${horas}h`
    : `${horas}h ${minutosRestantes}min`;
}

/*
 * Cartão reutilizável para apresentar os indicadores do dia.
 */
function CartaoIndicador({
  titulo,
  valor,
  descricao,
  percentual,
  destaque,
}: {
  titulo: string;
  valor: string;
  descricao: string;
  percentual: number;
  destaque: string;
}) {
  return (
    <View style={estilos.cartaoIndicador}>
      <View style={estilos.linhaTitulo}>
        <Text style={estilos.tituloIndicador}>{titulo}</Text>
        <Text style={estilos.destaqueIndicador}>{destaque}</Text>
      </View>

      <Text style={estilos.valorIndicador}>{valor}</Text>
      <Text style={estilos.descricaoIndicador}>{descricao}</Text>

      {/* Barra visual do progresso da atividade. */}
      <View style={estilos.trilhoProgresso}>
        <View
          style={[
            estilos.barraProgresso,
            { width: `${percentual}%` },
          ]}
        />
      </View>

      <Text style={estilos.percentualIndicador}>
        {percentual}% da referência diária
      </Text>
    </View>
  );
}

/*
 * Atalho para acessar as páginas do aplicativo.
 * As rotas serão implementadas nas próximas etapas.
 */
function Atalho({
  titulo,
  descricao,
  rota,
}: {
  titulo: string;
  descricao: string;
  rota: Href;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        estilos.atalho,
        pressed && estilos.atalhoPressionado,
      ]}
      onPress={() => router.push(rota)}
    >
      <View style={estilos.atalhoTexto}>
        <Text style={estilos.tituloAtalho}>{titulo}</Text>
        <Text style={estilos.descricaoAtalho}>{descricao}</Text>
      </View>

      <Text style={estilos.setaAtalho}>›</Text>
    </Pressable>
  );
}

/*
 * Tela principal do LifeStyle.
 * Reúne os dados registrados e apresenta um resumo diário.
 */
export default function HomeScreen() {
  const { dados, carregando, erro } = useLifestyle();

  /*
   * Calcula os totais usando somente os registros de hoje.
   * useMemo evita repetir os cálculos quando os dados não mudarem.
   */
  const resumo = useMemo(() => {
    const aguaHoje = dados.agua.filter((registro) =>
      registroEhDeHoje(registro.dataHora)
    );

    const cafesHoje = dados.cafes.filter((registro) =>
      registroEhDeHoje(registro.dataHora)
    );

    const estudosHoje = dados.estudos.filter((registro) =>
      registroEhDeHoje(registro.dataHora)
    );

    const totalAgua = aguaHoje.reduce(
      (total, registro) => total + registro.quantidadeMl,
      0
    );

    const totalCafe = cafesHoje.reduce(
      (total, registro) => total + registro.quantidade,
      0
    );

    const totalEstudos = estudosHoje.reduce(
      (total, registro) => total + registro.duracaoMinutos,
      0
    );

    const metasAtivas = dados.metas.filter(
      (meta) => !meta.concluida
    ).length;

    const progressoAgua = calcularPercentual(totalAgua, META_AGUA);
    const progressoCafe = calcularPercentual(totalCafe, META_CAFE);
    const progressoEstudos = calcularPercentual(
      totalEstudos,
      META_ESTUDOS
    );

    // Média dos três hábitos para formar o indicador geral do dia.
    const progressoGeral = Math.round(
      (progressoAgua + progressoCafe + progressoEstudos) / 3
    );

    return {
      totalAgua,
      totalCafe,
      totalEstudos,
      metasAtivas,
      progressoAgua,
      progressoCafe,
      progressoEstudos,
      progressoGeral,
    };
  }, [dados]);

  // Data apresentada no cabeçalho da tela.
  const dataAtual = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  /*
   * Enquanto os dados são recuperados do armazenamento,
   * evita mostrar indicadores temporariamente zerados.
   */
  if (carregando) {
    return (
      <SafeAreaView style={estilos.telaCarregamento}>
        <Text style={estilos.textoCarregamento}>
          Preparando seu LifeStyle...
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
        {/* Cabeçalho e identificação do aplicativo. */}
        <View style={estilos.cabecalho}>
          <View>
            <Text style={estilos.nomeAplicativo}>LifeStyle</Text>
            <Text style={estilos.subtituloAplicativo}>
              ÁGUA, CAFÉ E DISCIPLINA
            </Text>
          </View>

          <Pressable
  style={estilos.botaoPerfil}
  onPress={() => router.push("/perfil" as Href)}
>
  {/* Mostra a foto cadastrada ou a letra L como alternativa. */}
  {dados.perfil.fotoUri ? (
    <Image
      source={{ uri: dados.perfil.fotoUri }}
      style={estilos.imagemPerfil}
      resizeMode="cover"
    />
  ) : (
    <Text style={estilos.letraPerfil}>L</Text>
  )}
</Pressable>
        </View>

        {/* Saudação e data atual. */}
        <View style={estilos.blocoSaudacao}>
          <Text style={estilos.dataAtual}>{dataAtual}</Text>
          <Text style={estilos.tituloPrincipal}>
            Seu dia, no seu ritmo.
          </Text>
          <Text style={estilos.textoAuxiliar}>
            Acompanhe seus hábitos e valorize cada progresso.
          </Text>
        </View>

        {/* Resumo geral dos hábitos registrados hoje. */}
        <View style={estilos.cartaoResumo}>
          <View style={estilos.linhaResumo}>
            <View>
              <Text style={estilos.rotuloResumo}>
                PROGRESSO DO DIA
              </Text>
              <Text style={estilos.valorResumo}>
                {resumo.progressoGeral}%
              </Text>
            </View>

            <View style={estilos.seloResumo}>
              <Text style={estilos.textoSelo}>
                {resumo.progressoGeral === 100
                  ? "Dia completo"
                  : "Em andamento"}
              </Text>
            </View>
          </View>

          <View style={estilos.trilhoResumo}>
            <View
              style={[
                estilos.barraResumo,
                { width: `${resumo.progressoGeral}%` },
              ]}
            />
          </View>

          <Text style={estilos.legendaResumo}>
            Média do progresso de água, café e estudos.
          </Text>
        </View>

        {/* Indicadores individuais dos três hábitos. */}
        <View style={estilos.secao}>
          <Text style={estilos.tituloSecao}>Seus hábitos</Text>
          <Text style={estilos.textoSecao}>
            Acompanhamento de hoje
          </Text>

          <View style={estilos.gradeIndicadores}>
            <CartaoIndicador
              titulo="ÁGUA"
              valor={`${resumo.totalAgua.toLocaleString("pt-BR")} ml`}
              descricao={`Meta: ${META_AGUA.toLocaleString("pt-BR")} ml`}
              percentual={resumo.progressoAgua}
              destaque="Hidratação"
            />

            <CartaoIndicador
              titulo="CAFÉ"
              valor={`${resumo.totalCafe} ${
                resumo.totalCafe === 1 ? "xícara" : "xícaras"
              }`}
              descricao={`Referência: até ${META_CAFE} xícaras`}
              percentual={resumo.progressoCafe}
              destaque="Consumo"
            />

            <CartaoIndicador
              titulo="ESTUDOS"
              valor={formatarDuracao(resumo.totalEstudos)}
              descricao={`Objetivo: ${formatarDuracao(META_ESTUDOS)}`}
              percentual={resumo.progressoEstudos}
              destaque="Aprendizado"
            />

            <View style={estilos.cartaoMetas}>
              <Text style={estilos.tituloIndicador}>METAS</Text>
              <Text style={estilos.valorMetas}>
                {resumo.metasAtivas}
              </Text>
              <Text style={estilos.descricaoIndicador}>
                {resumo.metasAtivas === 1
                  ? "Meta em andamento"
                  : "Metas em andamento"}
              </Text>
              <Text style={estilos.linkMetas}>Acompanhar metas ›</Text>
            </View>
          </View>
        </View>

        {/* Acessos às funcionalidades do aplicativo. */}
        <View style={estilos.secao}>
          <Text style={estilos.tituloSecao}>Acessos rápidos</Text>
          <Text style={estilos.textoSecao}>
            Registre suas atividades e acompanhe sua evolução.
          </Text>

          <View style={estilos.listaAtalhos}>
            <Atalho
              titulo="Registrar água"
              descricao="Acompanhe sua hidratação"
              rota={"/agua" as Href}
            />

            <Atalho
              titulo="Registrar café"
              descricao="Registre seu consumo"
              rota={"/cafe" as Href}
            />

            <Atalho
              titulo="Registrar estudos"
              descricao="Guarde suas sessões de estudo"
              rota={"/estudos" as Href}
            />

            <Atalho
              titulo="Minhas metas"
              descricao="Acompanhe seus objetivos"
              rota={"/metas" as Href}
            />

            <Atalho
              titulo="Histórico"
              descricao="Consulte seus registros anteriores"
              rota={"/historico" as Href}
            />
          </View>
        </View>

        {/* Aviso de falha no armazenamento, caso aconteça. */}
        {erro !== null && (
          <View style={estilos.avisoErro}>
            <Text style={estilos.textoErro}>{erro}</Text>
          </View>
        )}

        <Text style={estilos.rodape}>
          Consistência se constrói um dia de cada vez.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

/*
 * Estilos da tela inicial.
 * Os valores utilizam o tema centralizado do projeto.
 */
const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.fundo,
  },

  telaCarregamento: {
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  nomeAplicativo: {
    color: cores.texto,
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: 0.5,
  },

  subtituloAplicativo: {
    color: cores.verdeClaro,
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 2,
    marginTop: 4,
  },

  botaoPerfil: {
  width: 43,
  height: 43,
  borderRadius: 22,
  backgroundColor: cores.superficieClara,
  borderWidth: 1,
  borderColor: cores.borda,
  justifyContent: "center",
  alignItems: "center",
  overflow: "hidden",
},

imagemPerfil: {
  width: "100%",
  height: "100%",
  borderRadius: 22,
},

  letraPerfil: {
    color: cores.verdeClaro,
    fontSize: 18,
    fontWeight: "700",
  },

  blocoSaudacao: {
    marginTop: 36,
    marginBottom: 24,
  },

  dataAtual: {
    color: cores.verdeClaro,
    fontSize: 13,
    textTransform: "capitalize",
    marginBottom: 9,
  },

  tituloPrincipal: {
    color: cores.texto,
    fontSize: 27,
    fontWeight: "800",
    lineHeight: 34,
  },

  textoAuxiliar: {
    color: cores.textoSecundario,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
  },

  cartaoResumo: {
    backgroundColor: cores.superficie,
    borderRadius: arredondamento.grande,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: espacamento.grande,
  },

  linhaResumo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  rotuloResumo: {
    color: cores.textoSecundario,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
  },

  valorResumo: {
    color: cores.verdeClaro,
    fontSize: 36,
    fontWeight: "800",
    marginTop: 5,
  },

  seloResumo: {
    backgroundColor: cores.superficieClara,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },

  textoSelo: {
    color: cores.verdeClaro,
    fontSize: 11,
    fontWeight: "600",
  },

  trilhoResumo: {
    height: 9,
    backgroundColor: cores.borda,
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 18,
  },

  barraResumo: {
    height: "100%",
    backgroundColor: cores.verde,
    borderRadius: 10,
  },

  legendaResumo: {
    color: cores.textoSecundario,
    fontSize: 11,
    marginTop: 11,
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
    fontSize: 12,
    marginTop: 5,
    marginBottom: 16,
  },

  gradeIndicadores: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },

  cartaoIndicador: {
    width: "48.3%",
    minHeight: 155,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.medio,
    padding: 14,
  },

  linhaTitulo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  tituloIndicador: {
    color: cores.verdeClaro,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },

  destaqueIndicador: {
    color: cores.textoSecundario,
    fontSize: 9,
  },

  valorIndicador: {
    color: cores.texto,
    fontSize: 21,
    fontWeight: "800",
    marginTop: 17,
  },

  descricaoIndicador: {
    color: cores.textoSecundario,
    fontSize: 10,
    marginTop: 5,
  },

  trilhoProgresso: {
    height: 5,
    backgroundColor: cores.borda,
    borderRadius: 5,
    overflow: "hidden",
    marginTop: 15,
  },

  barraProgresso: {
    height: "100%",
    backgroundColor: cores.verde,
    borderRadius: 5,
  },

  percentualIndicador: {
    color: cores.textoSecundario,
    fontSize: 9,
    marginTop: 7,
  },

  cartaoMetas: {
    width: "48.3%",
    minHeight: 155,
    backgroundColor: cores.superficieClara,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.medio,
    padding: 14,
  },

  valorMetas: {
    color: cores.texto,
    fontSize: 30,
    fontWeight: "800",
    marginTop: 15,
  },

  linkMetas: {
    color: cores.verdeClaro,
    fontSize: 10,
    fontWeight: "700",
    marginTop: 13,
  },

  listaAtalhos: {
    gap: 10,
  },

  atalho: {
    minHeight: 68,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: arredondamento.medio,
    paddingHorizontal: 16,
    paddingVertical: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  atalhoPressionado: {
    backgroundColor: cores.superficieClara,
    opacity: 0.8,
  },

  atalhoTexto: {
    flex: 1,
  },

  tituloAtalho: {
    color: cores.texto,
    fontSize: 13,
    fontWeight: "700",
  },

  descricaoAtalho: {
    color: cores.textoSecundario,
    fontSize: 11,
    marginTop: 4,
  },

  setaAtalho: {
    color: cores.verdeClaro,
    fontSize: 27,
    marginLeft: 12,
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
    marginBottom: 10,
  },
});
