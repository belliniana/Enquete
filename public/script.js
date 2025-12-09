const API_URL = '/api'; // Caminho da API no mesmo servidor

const divOpcoesVoto = document.getElementById('opcoes-voto');
const divListaResultados = document.getElementById('lista-resultados');

async function carregarEnquete() {
    try {
        const response = await fetch(`${API_URL}/votos`);
        if (!response.ok) throw new Error('Falha ao carregar dados da API');

        const votos = await response.json();
        atualizarUI(votos);

    } catch (error) {
        console.error('Erro ao carregar enquete:', error);
        divOpcoesVoto.innerHTML = '<p>Erro ao carregar. Tente novamente mais tarde.</p>';
        divListaResultados.innerHTML = '';
    }
}

function atualizarUI(votos) {
    divOpcoesVoto.innerHTML = '';
    divListaResultados.innerHTML = '';

    votos.forEach(opcao => {
        const botao = document.createElement('button');
        botao.textContent = opcao.opcao_nome;
        botao.addEventListener('click', () => votar(opcao.opcao_nome));
        divOpcoesVoto.appendChild(botao);
    });

    votos
        .sort((a, b) => b.total_votos - a.total_votos)
        .forEach(opcao => {
            const item = document.createElement('div');
            item.className = 'resultados-item';
            item.innerHTML = `${opcao.opcao_nome} <span>${opcao.total_votos} votos</span>`;
            divListaResultados.appendChild(item);
        });
}

async function votar(opcao) {
    divOpcoesVoto.querySelectorAll('button').forEach(b => b.disabled = true);

    try {
        const response = await fetch(`${API_URL}/votar/${opcao}`, { method: 'POST' });
        if (!response.ok) throw new Error('Falha ao registrar voto');
        await carregarEnquete();
    } catch (error) {
        console.error('Erro ao votar:', error);
        alert('Erro ao registrar voto.');
        await carregarEnquete();
    }
}

document.addEventListener('DOMContentLoaded', carregarEnquete);