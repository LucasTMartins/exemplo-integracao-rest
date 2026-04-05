import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
    const [formData, setFormData] = useState({
        nome: '',
        email: '',
        cep: '',
        logradouro: '',
        localidade: '',
        uf: ''
    });
    const [mensagem, setMensagem] = useState({ texto: '', erro: false });
    const [loading, setLoading] = useState(false);
    const [clientesList, setClientesList] = useState([]);

    const API_BASE = 'http://localhost:3000/api';

    const fetchClientes = async () => {
        try {
            const response = await axios.get(`${API_BASE}/clientes`);
            setClientesList(response.data);
        } catch (error) {
            console.error('Erro ao buscar clientes', error);
        }
    };

    useEffect(() => {
        fetchClientes();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleCepBlur = async () => {
        const cepNumerico = formData.cep.replace(/\D/g, '');
        if (cepNumerico.length !== 8) {
            if (cepNumerico.length > 0) {
                setMensagem({ texto: 'CEP inválido, deve ter 8 dígitos', erro: true });
            }
            return;
        }

        setLoading(true);
        setMensagem({ texto: '', erro: false });

        try {
            const response = await axios.get(`https://viacep.com.br/ws/${cepNumerico}/json/`);
            const data = response.data;
            if (data.erro) {
                setMensagem({ texto: 'CEP não encontrado na base do ViaCEP.', erro: true });
                setFormData((prev) => ({ ...prev, logradouro: '', localidade: '', uf: '' }));
            } else {
                setFormData((prev) => ({
                    ...prev,
                    logradouro: data.logradouro,
                    localidade: data.localidade,
                    uf: data.uf
                }));
            }
        } catch (error) {
            setMensagem({ texto: 'API ViaCEP fora do ar ou erro de conexão.', erro: true });
            setFormData((prev) => ({
                ...prev,
                logradouro: '',
                localidade: '',
                uf: ''
            }));
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensagem({ texto: '', erro: false });

        if (!formData.nome || !formData.email || !formData.cep) {
            setMensagem({ texto: 'Preencha os campos obrigatórios (Nome, Email, CEP)', erro: true });
            return;
        }

        try {
            const response = await axios.post(`${API_BASE}/clientes`, formData);
            setMensagem({ texto: response.data.mensagem || 'Cliente salvo com sucesso!', erro: false });
            setFormData({
                nome: '',
                email: '',
                cep: '',
                logradouro: '',
                localidade: '',
                uf: ''
            });
            fetchClientes();
        } catch (error) {
            setMensagem({ texto: 'Erro ao salvar cliente. Tente novamente.', erro: true });
        }
    };

    return (
        <div className="container">
            <div className="card">
                <h1>Cadastro de Cliente</h1>

                {mensagem.texto && (
                    <div className={mensagem.erro ? 'alert error' : 'alert success'}>
                        {mensagem.texto}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Nome *</label>
                        <input
                            type="text"
                            name="nome"
                            value={formData.nome}
                            onChange={handleChange}
                            placeholder="Digite o nome completo"
                        />
                    </div>

                    <div className="form-group">
                        <label>Email *</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Digite o email"
                        />
                    </div>

                    <div className="form-group">
                        <label>CEP *</label>
                        <div className="cep-container">
                            <input
                                type="text"
                                name="cep"
                                value={formData.cep}
                                onChange={handleChange}
                                onBlur={handleCepBlur}
                                placeholder="Apenas números (8 dígitos)"
                                maxLength={8}
                            />
                            {loading && <span className="loader">Consultando...</span>}
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Endereço</label>
                        <input
                            type="text"
                            name="logradouro"
                            value={formData.logradouro}
                            readOnly
                            className="readonly"
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Cidade</label>
                            <input
                                type="text"
                                name="localidade"
                                value={formData.localidade}
                                readOnly
                                className="readonly"
                            />
                        </div>

                        <div className="form-group" style={{ flex: '0 0 100px', width: '100px' }}>
                            <label>Estado</label>
                            <input
                                type="text"
                                name="uf"
                                value={formData.uf}
                                readOnly
                                className="readonly"
                            />
                        </div>
                    </div>

                    <button type="submit" className="btn-primary">Salvar Cliente</button>
                </form>
            </div>

            <div className="card list-card">
                <h2>Clientes Cadastrados</h2>
                {clientesList.length === 0 ? (
                    <p>Nenhum cliente cadastrado ainda.</p>
                ) : (
                    <div className="table-responsive">
                        <table>
                            <thead>
                                <tr>
                                    <th>Nome</th>
                                    <th>Email</th>
                                    <th>CEP</th>
                                    <th>Cidade/UF</th>
                                </tr>
                            </thead>
                            <tbody>
                                {clientesList.map((c) => (
                                    <tr key={c.id}>
                                        <td>{c.nome}</td>
                                        <td>{c.email}</td>
                                        <td>{c.cep}</td>
                                        <td>{c.endereco.localidade}/{c.endereco.uf}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default App;
