import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Lista from '../components/Lista';
import ModalDetalheOS from '../components/ModalDetalheOS';
import { COLORS, SIZES } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export default function TelaServicos() {
    const { token } = useAuth();
    const [secaoAberta, setSecaoAberta] = useState('aberto');
    const [modalVisivel, setModalVisivel] = useState(false);
    const [osSelecionada, setOsSelecionada] = useState(null);
    const [ordens, setOrdens] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(null);
    const [salvandoStatus, setSalvandoStatus] = useState(false);

    const carregarOrdens = useCallback(async () => {
        setCarregando(true);
        setErro(null);

        try {
            const resposta = await apiRequest('/api/ordens', { token });
            setOrdens(resposta.dados);
        } catch (error) {
            setErro(error.message);
        } finally {
            setCarregando(false);
        }
    }, [token]);

    useFocusEffect(
        useCallback(() => {
            carregarOrdens();
        }, [carregarOrdens]),
    );

    const ordensAbertas = ordens.filter(o => o.status === 'aberto');
    const ordensAndamento = ordens.filter(o => o.status === 'andamento');
    const ordensEncerradas = ordens.filter(o => o.status === 'encerrado');

    // Alterna abrir/fechar da sanfona
    const toggleSecao = (secao) => {
        setSecaoAberta(secaoAberta === secao ? null : secao);
    };

    // Abre o Modal com os detalhes da OS clicada
    const abrirModalOS = (ordem) => {
        setOsSelecionada(ordem);
        setModalVisivel(true);
    };

    // Fecha o Modal
    const fecharModalOS = () => {
        setModalVisivel(false);
        setOsSelecionada(null);
    };

    const mudarStatusOS = async (id, novoStatus) => {
        setSalvandoStatus(true);

        try {
            const assumindoOrdem =
                novoStatus === 'andamento' && osSelecionada?.status === 'aberto';
            const caminho = assumindoOrdem
                ? `/api/ordens/${id}/pegar`
                : `/api/ordens/${id}/status`;
            const resposta = await apiRequest(caminho, {
                token,
                method: 'PATCH',
                body: assumindoOrdem ? undefined : { status: novoStatus },
            });
            const ordemAtualizada = resposta.dados;

            setOrdens((ordensAnteriores) =>
                ordensAnteriores.map((item) =>
                    item.id === ordemAtualizada.id ? ordemAtualizada : item,
                ),
            );
            setOsSelecionada(ordemAtualizada);
            return true;
        } catch (error) {
            Alert.alert('Não foi possível atualizar a ordem', error.message);
            return false;
        } finally {
            setSalvandoStatus(false);
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* Cabeçalho da Tela */}
                <View style={styles.header}>
                    <Text style={styles.titulo}>Ordens de Serviço</Text>
                    <Text style={styles.subtitulo}>Acompanhe, assuma e encerre seus atendimentos</Text>
                </View>

                {carregando && (
                    <ActivityIndicator style={styles.carregando} color={COLORS.accent} />
                )}
                {!carregando && erro && (
                    <View style={styles.erroContainer}>
                        <Text style={styles.subtitulo}>{erro}</Text>
                        <TouchableOpacity onPress={carregarOrdens}>
                            <Text style={styles.titulo}>Tentar novamente</Text>
                        </TouchableOpacity>
                    </View>
                )}
                {!carregando && !erro && (
                    <>
                {/* ========================================== */}
                {/* 1. SANFONA: EM ABERTO                      */}
                {/* ========================================== */}
                <View style={styles.secaoCard}>
                    <TouchableOpacity
                        style={[styles.cabecalhoSanfona, { borderLeftColor: '#F59E0B' }]}
                        onPress={() => toggleSecao('aberto')}
                        activeOpacity={0.7}
                    >
                        <View style={styles.infoSanfona}>
                            <Text style={styles.iconeStatus}>🟡</Text>
                            <Text style={styles.tituloSanfona}>Em Aberto</Text>
                            <View style={[styles.badgeContador, { backgroundColor: '#FEF3C7' }]}>
                                <Text style={[styles.textoContador, { color: '#D97706' }]}>
                                    {ordensAbertas.length}
                                </Text>
                            </View>
                        </View>
                        <Text style={styles.setaSanfona}>
                            {secaoAberta === 'aberto' ? '▲' : '▼'}
                        </Text>
                    </TouchableOpacity>

                    {secaoAberta === 'aberto' && (
                        <View style={styles.corpoSanfona}>
                            <Lista
                                dados={ordensAbertas}
                                onSelectOS={abrirModalOS}
                                mensagemVazia="Nenhuma OS em aberto no momento."
                            />
                        </View>
                    )}
                </View>

                {/* ========================================== */}
                {/* 2. SANFONA: EM ANDAMENTO                   */}
                {/* ========================================== */}
                <View style={styles.secaoCard}>
                    <TouchableOpacity
                        style={[styles.cabecalhoSanfona, { borderLeftColor: COLORS.accent }]}
                        onPress={() => toggleSecao('andamento')}
                        activeOpacity={0.7}
                    >
                        <View style={styles.infoSanfona}>
                            <Text style={styles.iconeStatus}>🔵</Text>
                            <Text style={styles.tituloSanfona}>Em Andamento</Text>
                            <View style={[styles.badgeContador, { backgroundColor: '#E0F2FE' }]}>
                                <Text style={[styles.textoContador, { color: COLORS.accent }]}>
                                    {ordensAndamento.length}
                                </Text>
                            </View>
                        </View>
                        <Text style={styles.setaSanfona}>
                            {secaoAberta === 'andamento' ? '▲' : '▼'}
                        </Text>
                    </TouchableOpacity>

                    {secaoAberta === 'andamento' && (
                        <View style={styles.corpoSanfona}>
                            <Lista
                                dados={ordensAndamento}
                                onSelectOS={abrirModalOS}
                                mensagemVazia="Você não tem nenhuma OS em andamento."
                            />
                        </View>
                    )}
                </View>

                {/* ========================================== */}
                {/* 3. SANFONA: ENCERRADAS                     */}
                {/* ========================================== */}
                <View style={styles.secaoCard}>
                    <TouchableOpacity
                        style={[styles.cabecalhoSanfona, { borderLeftColor: COLORS.success }]}
                        onPress={() => toggleSecao('encerrado')}
                        activeOpacity={0.7}
                    >
                        <View style={styles.infoSanfona}>
                            <Text style={styles.iconeStatus}>🟢</Text>
                            <Text style={styles.tituloSanfona}>Encerradas</Text>
                            <View style={[styles.badgeContador, { backgroundColor: '#D1FAE5' }]}>
                                <Text style={[styles.textoContador, { color: '#059669' }]}>
                                    {ordensEncerradas.length}
                                </Text>
                            </View>
                        </View>
                        <Text style={styles.setaSanfona}>
                            {secaoAberta === 'encerrado' ? '▲' : '▼'}
                        </Text>
                    </TouchableOpacity>

                    {secaoAberta === 'encerrado' && (
                        <View style={styles.corpoSanfona}>
                            <Lista
                                dados={ordensEncerradas}
                                onSelectOS={abrirModalOS}
                                mensagemVazia="Nenhuma OS encerrada recentemente."
                            />
                        </View>
                    )}
                </View>
                    </>
                )}
            </ScrollView>

            <ModalDetalheOS
                visivel={modalVisivel}
                ordem={osSelecionada}
                onFechar={fecharModalOS}
                onMudarStatus={mudarStatusOS}
                carregando={salvandoStatus}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 40,
    },
    header: {
        marginBottom: 20,
    },
    carregando: {
        marginVertical: 24,
    },
    erroContainer: {
        alignItems: 'center',
        gap: 12,
        paddingVertical: 24,
    },
    titulo: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.textPrimary,
    },
    subtitulo: {
        fontSize: 13,
        color: COLORS.textSecondary,
        marginTop: 4,
    },
    secaoCard: {
        backgroundColor: COLORS.surface,
        borderRadius: SIZES.radius,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
        overflow: 'hidden',
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },
    cabecalhoSanfona: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderLeftWidth: 5, // Destaque visual da cor de status
    },
    infoSanfona: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconeStatus: {
        fontSize: 12,
        marginRight: 8,
    },
    tituloSanfona: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.textPrimary,
        marginRight: 10,
    },
    badgeContador: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
    },
    textoContador: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    setaSanfona: {
        fontSize: 12,
        color: COLORS.textSecondary,
        fontWeight: 'bold',
    },
    corpoSanfona: {
        paddingHorizontal: 14,
        paddingBottom: 10,
        backgroundColor: '#FAFCFE', // Fundo sutilmente diferente para destacar os cartões dentro
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
    },
});