import React, { useState } from 'react';

export default function CnpjConsultar() {
  const [cnpj, setCnpj] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);
  const [showRawJson, setShowRawJson] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCnpjChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 14) value = value.slice(0, 14);
    if (value.length > 12) {
      value = value.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
    } else if (value.length > 8) {
      value = value.replace(/^(\d{2})(\d{3})(\d{3})(\d{0,4})$/, "$1.$2.$3/$4");
    } else if (value.length > 5) {
      value = value.replace(/^(\d{2})(\d{3})(\d{0,3})$/, "$1.$2.$3");
    } else if (value.length > 2) {
      value = value.replace(/^(\d{2})(\d{0,3})$/, "$1.$2");
    }
    setCnpj(value);
  };

  const consultarCNPJ = async (e) => {
    e.preventDefault();
    const cleanCnpj = cnpj.replace(/\D/g, '');
    if (cleanCnpj.length !== 14) {
      setError('Por favor, insira um CNPJ válido com 14 dígitos.');
      return;
    }
    setLoading(true);
    setError('');
    setData(null);
    try {
      const response = await fetch(`https://publica.cnpj.ws/cnpj/${cleanCnpj}`);
      if (!response.ok) throw new Error('CNPJ não encontrado ou erro na API.');
      const json = await response.json();
      setData(json);
    } catch (err) {
      setError(err.message || 'Erro ao consultar o CNPJ. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const contarCamposPreenchidos = (obj) => {
    if (!obj) return 0;
    let contagem = 0;
    const preenchido = (val) => {
      if (val === null || val === undefined || val === '') return false;
      if (Array.isArray(val)) return val.length > 0;
      if (typeof val === 'object') return Object.keys(val).length > 0;
      return true;
    };
    Object.values(obj).forEach(value => { if (preenchido(value)) contagem++; });
    return contagem;
  };

  const formatarValor = (chave, valor) => {
    if (valor === null || valor === undefined || valor === '') return 'Não informado';
    if (typeof valor === 'boolean') return valor ? 'Sim' : 'Não';
    const keyLower = chave.toLowerCase();
    if (keyLower.includes('capital_social')) {
      return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
    }
    if (keyLower.includes('data') && typeof valor === 'string' && valor.includes('-')) {
      return valor.split('-').reverse().join('/');
    }
    if (keyLower === 'cep') return valor.replace(/^(\d{5})(\d{3})$/, "$1-$2");
    if (keyLower === 'cnpj') return valor.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
    return String(valor);
  };

  const renderItemDinamico = (chave, valor, index = 0) => {
    const label = chave.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

    if (Array.isArray(valor)) {
      if (valor.length === 0) return null;
      return (
        <div key={chave + index} className="col-span-full mt-1">
          <div className="flex items-center gap-2 mb-3">
            <span className="h-px flex-1 bg-slate-700/60" />
            <span className="text-xxs font-bold text-slate-500 uppercase tracking-widest px-2">{label} ({valor.length})</span>
            <span className="h-px flex-1 bg-slate-700/60" />
          </div>
          <div className="space-y-2">
            {valor.map((item, idx) => (
              <div key={idx} className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-3 text-sm">
                {typeof item === 'object'
                  ? <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">{Object.entries(item).map(([k, v]) => renderItemDinamico(k, v, idx))}</div>
                  : <span className="text-slate-300">{String(item)}</span>
                }
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (typeof valor === 'object' && valor !== null) {
      if (Object.keys(valor).length === 0) return null;
      return (
        <div key={chave + index} className="col-span-full border-l-2 border-indigo-500/40 pl-3 my-1">
          <span className="text-xxs font-bold text-indigo-400 uppercase tracking-wider block mb-2">{label}</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
            {Object.entries(valor).map(([k, v]) => renderItemDinamico(k, v, index))}
          </div>
        </div>
      );
    }

    return (
      <div key={chave + index} className="flex items-start justify-between gap-3 py-1.5 px-2 rounded-lg hover:bg-slate-700/30 transition-colors">
        <span className="text-xxs font-semibold text-slate-500 uppercase tracking-tight pt-0.5 shrink-0 w-28 leading-tight">{label}</span>
        <span className="text-sm text-slate-200 text-right break-all">{formatarValor(chave, valor)}</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased p-4 md:p-8 selection:bg-indigo-500 selection:text-white">
      <div className="max-w-5xl mx-auto space-y-6">

        <header className="text-center py-6">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Consultor de CNPJ Profissional
          </h1>
          <p className="text-slate-400 mt-2 text-sm md:text-base">
            Consulte dados cadastrais da Receita Federal em tempo real
          </p>
        </header>

        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-xl max-w-xl mx-auto">
          <form onSubmit={consultarCNPJ} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <input
                type="text"
                value={cnpj}
                onChange={handleCnpjChange}
                placeholder="00.000.000/0000-00"
                className="w-full bg-slate-950 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg tracking-widest text-center"
                disabled={loading}
              />
            </div>
            <button
              type="submit"
              disabled={loading || !cnpj}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold px-6 py-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 text-base active:scale-95 shadow-lg shadow-indigo-600/20"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Consultando...
                </>
              ) : (
                <>
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Consultar
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-3 bg-red-950/50 border border-red-500/50 text-red-200 rounded-xl text-sm flex items-center gap-2">
              <svg className="h-5 w-5 text-red-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>{error}</span>
            </div>
          )}
        </div>

        {data && (
          <div className="space-y-5">

            {/* ── Banner da Empresa ─────────────────────────────── */}
            <div className="rounded-2xl overflow-hidden shadow-2xl border border-slate-700/60">
              {/* Header colorido */}
              <div className="relative bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 px-6 pt-8 pb-6">
                <div className="absolute inset-0 opacity-10"
                  style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #6366f1 0%, transparent 60%), radial-gradient(circle at 80% 20%, #a855f7 0%, transparent 50%)' }} />
                <div className="relative flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-indigo-400 text-xxs font-bold uppercase tracking-widest mb-1">Razão Social</p>
                    <h2 className="text-2xl md:text-3xl font-extrabold text-white leading-tight truncate">{data.razao_social || 'Não informada'}</h2>
                    {data.estabelecimento?.nome_fantasia && (
                      <p className="text-slate-400 text-sm mt-1.5 flex items-center gap-1.5">
                        <svg className="h-3.5 w-3.5 text-indigo-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>
                        <span className="text-slate-200 font-medium">{data.estabelecimento.nome_fantasia}</span>
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-lg ${data.estabelecimento?.situacao_cadastral === 'Ativa' ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40' : 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${data.estabelecimento?.situacao_cadastral === 'Ativa' ? 'bg-emerald-400' : 'bg-amber-400'} animate-pulse`} />
                      {data.estabelecimento?.situacao_cadastral || 'Desconhecida'}
                    </span>
                    <span className="text-slate-400 text-xs font-mono bg-slate-800/60 px-2 py-1 rounded-lg border border-slate-700">
                      {formatarValor('cnpj', data.cnpj)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Grid de info */}
              <div className="bg-slate-800/90 border-t border-slate-700/60 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-700/40">
                {/* Telefone */}
                <div className="flex items-start gap-3 p-5">
                  <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20 shrink-0">
                    <svg className="h-4 w-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xxs font-bold text-slate-500 uppercase tracking-widest">Telefone</p>
                    <p className="text-sm font-semibold text-slate-100 mt-0.5">
                      {data.estabelecimento ? `(${data.estabelecimento.ddd1}) ${data.estabelecimento.telefone1}` : 'Não informado'}
                    </p>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-3 p-5">
                  <div className="p-2 bg-purple-500/10 rounded-lg border border-purple-500/20 shrink-0">
                    <svg className="h-4 w-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xxs font-bold text-slate-500 uppercase tracking-widest">E-mail</p>
                    <p className="text-sm font-semibold text-slate-100 mt-0.5 break-all">{data.estabelecimento?.email || 'Não informado'}</p>
                  </div>
                </div>

                {/* Cidade / UF */}
                <div className="flex items-start gap-3 p-5">
                  <div className="p-2 bg-sky-500/10 rounded-lg border border-sky-500/20 shrink-0">
                    <svg className="h-4 w-4 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xxs font-bold text-slate-500 uppercase tracking-widest">Cidade / UF</p>
                    <p className="text-sm font-semibold text-slate-100 mt-0.5">
                      {data.estabelecimento?.municipio?.nome || 'Desconhecido'} / {data.estabelecimento?.estado?.sigla || '--'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Endereço + CNAE */}
              <div className="bg-slate-800/60 border-t border-slate-700/40 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-700/40">
                <div className="flex items-start gap-3 p-5">
                  <div className="p-2 bg-teal-500/10 rounded-lg border border-teal-500/20 shrink-0 mt-0.5">
                    <svg className="h-4 w-4 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xxs font-bold text-slate-500 uppercase tracking-widest">Endereço</p>
                    <p className="text-sm text-slate-200 mt-0.5 leading-relaxed">
                      {data.estabelecimento
                        ? `${data.estabelecimento.tipo_logradouro} ${data.estabelecimento.logradouro}, Nº ${data.estabelecimento.numero}${data.estabelecimento.complemento ? ` - ${data.estabelecimento.complemento}` : ''}`
                        : 'Não informado'}
                    </p>
                    {data.estabelecimento && (
                      <p className="text-xs text-slate-400 mt-1">
                        {data.estabelecimento.bairro} — CEP {formatarValor('cep', data.estabelecimento.cep)}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-start gap-3 p-5">
                  <div className="p-2 bg-orange-500/10 rounded-lg border border-orange-500/20 shrink-0 mt-0.5">
                    <svg className="h-4 w-4 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xxs font-bold text-slate-500 uppercase tracking-widest">CNAE Principal</p>
                    {data.estabelecimento?.cnae_fiscal ? (
                      <>
                        <p className="text-sm font-semibold text-orange-300 mt-0.5">{data.estabelecimento.cnae_fiscal.id}</p>
                        <p className="text-xs text-slate-300 mt-0.5 leading-snug">{data.estabelecimento.cnae_fiscal.descricao}</p>
                      </>
                    ) : <p className="text-sm text-slate-400 mt-0.5">Não informado</p>}
                  </div>
                </div>
              </div>

              {/* Inscrições Estaduais */}
              {data.estabelecimento?.inscricoes_estaduais?.length > 0 && (
                <div className="bg-slate-800/40 border-t border-slate-700/40 px-5 py-4">
                  <p className="text-xxs font-bold text-slate-500 uppercase tracking-widest mb-2">Inscrições Estaduais</p>
                  <div className="flex flex-wrap gap-2">
                    {data.estabelecimento.inscricoes_estaduais.map((ie, i) => (
                      <span key={i} className="bg-slate-700/60 text-slate-200 text-xs font-mono px-3 py-1 rounded-lg border border-slate-600/60">
                        {ie.inscricao_estadual} <span className="text-indigo-400">({ie.estado?.sigla})</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ── Toolbar ───────────────────────────────────────── */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <span className="bg-emerald-500/15 text-emerald-400 px-2.5 py-1 rounded-lg font-mono font-bold text-base border border-emerald-500/20">
                  {contarCamposPreenchidos(data)}
                </span>
                <span>campos retornados pela API</span>
              </div>
              <div className="flex gap-2">
                <button onClick={copyToClipboard} className="bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 text-xs text-slate-300 px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all">
                  {copied
                    ? <><svg className="h-4 w-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg><span className="text-emerald-400">Copiado!</span></>
                    : <><svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>Copiar JSON</>
                  }
                </button>
                <button onClick={() => setShowRawJson(!showRawJson)} className={`border text-xs px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all ${showRawJson ? 'bg-indigo-600/30 border-indigo-500/50 text-indigo-300' : 'bg-slate-800 border-slate-700 hover:border-slate-600 text-slate-300 hover:bg-slate-700'}`}>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
                  {showRawJson ? 'Ocultar JSON' : 'Ver JSON Bruto'}
                </button>
              </div>
            </div>

            {/* ── JSON Bruto ────────────────────────────────────── */}
            {showRawJson && (
              <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl max-h-96 overflow-auto font-mono text-xs text-indigo-300 shadow-inner">
                <pre>{JSON.stringify(data, null, 2)}</pre>
              </div>
            )}

            {/* ── Dados Dinâmicos Completos ─────────────────────── */}
            <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl overflow-hidden shadow-xl">
              <div className="px-5 py-4 border-b border-slate-700/60 flex items-center gap-3">
                <div className="p-1.5 bg-indigo-500/15 rounded-lg border border-indigo-500/25">
                  <svg className="h-4 w-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" /></svg>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Estrutura Completa de Dados</h3>
                  <p className="text-xxs text-slate-500 mt-0.5">Todos os campos retornados pela API para este CNPJ</p>
                </div>
              </div>
              <div className="p-4 space-y-1">
                {Object.entries(data).map(([key, value]) => renderItemDinamico(key, value))}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
