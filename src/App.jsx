import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ReferenceLine, Legend
} from 'recharts';
import {
  TrendingUp, TrendingDown, DollarSign, Wallet, Calendar,
  Activity, ArrowRight, RefreshCw, BarChart2, Info, Search, Filter, Clock,
  Wifi, WifiOff, Server
} from 'lucide-react';

// --- CONFIGURACIÓN Y SIMULACIÓN DE DATOS ---

const PAYMENT_METHODS = [
  { id: 'all', name: 'Todos los métodos', spread: 0, category: 'General', tradeMethods: [] },
  { id: 'pagomovil', name: 'Pago Móvil', spread: 0.015, category: 'Banco', tradeMethods: ['PAGO_MOVIL'] },
  { id: 'venezuela', name: 'Banco de Venezuela', spread: 0.01, category: 'Banco', tradeMethods: ['BANK', 'SPECIFIC_BANK'] },
  { id: 'banesco', name: 'Banesco', spread: 0.02, category: 'Banco', tradeMethods: ['BANESCO'] },
  { id: 'mercantil', name: 'Mercantil', spread: 0.015, category: 'Banco', tradeMethods: ['MERCANTIL'] },
  { id: 'provincial', name: 'BBVA Provincial', spread: 0.015, category: 'Banco', tradeMethods: ['PROVINCIAL'] },
  { id: 'bnc', name: 'BNC', spread: 0.02, category: 'Banco', tradeMethods: ['BANK'] },
  { id: 'bancamiga', name: 'Bancamiga', spread: 0.02, category: 'Banco', tradeMethods: ['BANK'] },
  { id: 'binance', name: 'Binance Pay', spread: -0.005, category: 'Wallet', tradeMethods: ['BINANCE_PAY'] },
  { id: 'zinli', name: 'Zinli', spread: 0.045, category: 'Wallet', tradeMethods: ['ZINLI'] },
  { id: 'wally', name: 'Wally Tech', spread: 0.05, category: 'Wallet', tradeMethods: ['WALLY'] },
];

const TIME_RANGES = [
  { id: '15m', label: '15m', points: 15, interval: 1 },
  { id: '30m', label: '30m', points: 30, interval: 1 },
  { id: '1h', label: '1H', points: 60, interval: 5 },
  { id: '2h', label: '2H', points: 48, interval: 5 },
  { id: '4h', label: '4H', points: 48, interval: 10 },
  { id: '6h', label: '6H', points: 36, interval: 10 },
  { id: '12h', label: '12H', points: 48, interval: 15 },
  { id: '24h', label: '24H', points: 24, interval: 60 },
  { id: '2d', label: '2D', points: 48, interval: 60 },
  { id: '5d', label: '5D', points: 5, interval: 'day' },
  { id: '7d', label: '7D', points: 7, interval: 'day' },
  { id: '15d', label: '15D', points: 15, interval: 'day' },
  { id: '30d', label: '30D', points: 30, interval: 'day' },
];

// --- SERVICIO DE DATOS (MOCK vs REAL) ---

// Función para simular datos históricos (Ya que las APIs P2P no dan histórico público)
const generateMockHistory = (rangeId, currentPrice, currentBcv) => {
  const rangeConfig = TIME_RANGES.find(r => r.id === rangeId) || TIME_RANGES[7];
  const data = [];
  const points = rangeConfig.points;
  const isIntraday = rangeConfig.interval !== 'day';

  let simPrice = currentPrice || 58.50;
  let simBcv = currentBcv || 56.50;

  // Generamos hacia atrás
  for (let i = 0; i < points; i++) {
    const volatilityFactor = isIntraday ? 0.05 : 0.4;
    const volatility = (Math.random() - 0.5) * volatilityFactor; // Variación

    // Vamos ajustando el precio "hacia atrás" para que el último punto coincida con el precio actual
    if (i > 0) {
      simPrice -= volatility;
      if (i % 5 === 0) simBcv -= (volatility * 0.2);
    }

    let label = '';
    const now = new Date();
    if (isIntraday) {
      const minutesToSubtract = i * (rangeConfig.interval === 60 ? 60 : rangeConfig.interval);
      now.setMinutes(now.getMinutes() - minutesToSubtract);
      label = now.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' });
    } else {
      now.setDate(now.getDate() - i);
      label = now.toLocaleDateString('es-VE', { day: '2-digit', month: 'short' });
    }

    data.unshift({ // Añadir al principio para orden cronológico
      name: label,
      usdt_sell: parseFloat((simPrice * 1.01).toFixed(2)),
      usdt_buy: parseFloat((simPrice * 0.99).toFixed(2)),
      bcv: parseFloat(simBcv.toFixed(2)),
    });
  }
  return data;
};

// --- API REAL (LOGICA DE BINANCE CON PROXY) ---
// El proxy en puerto 3001 evita problemas de CORS
// Detectar si estamos en localhost o en red local
const PROXY_HOST = window.location.hostname === 'localhost'
  ? 'localhost'
  : '192.168.1.108';

const fetchBinanceP2P = async (tradeType = "BUY", payTypes = []) => {
  try {
    // Usar el proxy local en lugar de la API directa
    const response = await fetch(`http://${PROXY_HOST}:3001/api/binance-p2p`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        "asset": "USDT",
        "fiat": "VES",
        "merchantCheck": false,
        "page": 1,
        "payTypes": payTypes.length > 0 ? payTypes : [],
        "publisherType": null,
        "rows": 5, // Solo necesitamos los primeros para sacar el promedio top
        "tradeType": tradeType, // "BUY" (El usuario compra, el anuncio vende) o "SELL"
      })
    });

    if (!response.ok) throw new Error("Network response was not ok");

    const json = await response.json();
    if (!json.data || json.data.length === 0) return null;

    // Calcular promedio de los primeros 5 resultados
    const prices = json.data.map(item => parseFloat(item.adv.price));
    const avg = prices.reduce((a, b) => a + b, 0) / prices.length;

    return avg;

  } catch (error) {
    console.log("Error conectando al proxy (¿Está corriendo?):", error.message);
    return null; // Retornar null activa el modo simulación
  }
};

// Función para obtener la tasa oficial del BCV
const fetchBCV = async () => {
  try {
    const response = await fetch(`http://${PROXY_HOST}:3001/api/bcv`);
    if (!response.ok) throw new Error("Failed to fetch BCV");

    const json = await response.json();
    if (json.rate && json.rate > 0) {
      return json.rate;
    }
    return null;
  } catch (error) {
    console.log("Error obteniendo BCV real, usando estimación:", error.message);
    return null;
  }
};

// --- COMPONENTES UI ---

const PriceDisplay = ({ title, price, subtitle, color, icon: Icon, isLoading }) => (
  <div className={`relative overflow-hidden rounded-2xl p-5 border border-slate-700/50 bg-slate-800/60 backdrop-blur-sm group hover:border-${color}-500/50 transition-all`}>
    <div className={`absolute -right-4 -top-4 opacity-10 text-${color}-400 group-hover:scale-110 transition-transform`}>
      <Icon size={80} />
    </div>
    <div className="relative z-10">
      <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full bg-${color}-500`}></span>
        {title}
      </p>
      <div className="flex items-baseline gap-1">
        {isLoading ? (
          <div className="h-10 w-32 bg-slate-700/50 animate-pulse rounded"></div>
        ) : (
          <span className="text-3xl md:text-4xl font-mono font-bold text-white tracking-tight">{price}</span>
        )}
        <span className="text-sm text-slate-500 font-medium">VES</span>
      </div>
      <p className="text-xs text-slate-400 mt-2 border-t border-slate-700/50 pt-2">{subtitle}</p>
    </div>
  </div>
);

const ConnectionStatus = ({ isRealData, isLoading }) => (
  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border ${isLoading ? 'bg-slate-800 border-slate-700 text-slate-400' :
    isRealData
      ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400'
      : 'bg-amber-500/10 border-amber-500/50 text-amber-400'
    }`}>
    {isLoading ? <RefreshCw size={12} className="animate-spin" /> :
      isRealData ? <Wifi size={12} /> : <WifiOff size={12} />}
    <span>
      {isLoading ? "Conectando..." :
        isRealData ? "Datos Binance (Live)" : "Modo Simulado (Demo)"
      }
    </span>
  </div>
);

const AnalysisGauge = ({ currentPrice, avgPrice }) => {
  const diff = avgPrice > 0 ? ((currentPrice - avgPrice) / avgPrice) * 100 : 0;
  let status = "NEUTRO";
  let color = "text-slate-300";
  let barColor = "bg-slate-500";
  let advice = "Calculando...";

  if (diff < -1.0) { status = "COMPRA FUERTE"; color = "text-emerald-400"; barColor = "bg-emerald-500"; advice = "Precio excelente."; }
  else if (diff < -0.3) { status = "COMPRA"; color = "text-emerald-300"; barColor = "bg-emerald-400"; advice = "Zona de compra favorable."; }
  else if (diff > 1.0) { status = "VENTA FUERTE"; color = "text-rose-500"; barColor = "bg-rose-500"; advice = "Precio sobrevalorado."; }
  else if (diff > 0.3) { status = "VENTA"; color = "text-rose-400"; barColor = "bg-rose-400"; advice = "Zona de venta."; }
  else { advice = "Mercado estable, esperar."; }

  return (
    <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 shadow-xl">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-white text-sm flex items-center gap-2">
          <Activity size={16} className="text-blue-400" />
          Termómetro
        </h3>
        <span className={`text-[10px] px-2 py-0.5 rounded font-bold bg-slate-900 border border-slate-700 ${color}`}>
          {status}
        </span>
      </div>
      <div className="relative h-3 bg-slate-900 rounded-full overflow-hidden mb-2">
        <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-slate-600 z-10"></div>
        <div
          className={`h-full transition-all duration-1000 ${barColor}`}
          style={{
            width: `${Math.min(Math.abs(diff) * 10, 50)}%`,
            marginLeft: diff >= 0 ? '50%' : `calc(50% - ${Math.min(Math.abs(diff) * 10, 50)}%)`
          }}
        ></div>
      </div>
      <p className="text-xs text-slate-400">{advice}</p>
    </div>
  );
};

// --- APP PRINCIPAL ---

export default function App() {
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('all');
  const [timeRange, setTimeRange] = useState('24h');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Estado de Datos
  const [marketData, setMarketData] = useState([]);
  const [currentPrices, setCurrentPrices] = useState({ buy: 0, sell: 0, bcv: 0 });
  const [isLoading, setIsLoading] = useState(false);
  const [isRealData, setIsRealData] = useState(false);

  // 1. Efecto Principal: Intentar Fetch Real -> Fallback Simulación
  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setIsLoading(true);

      const selectedMethodObj = PAYMENT_METHODS.find(m => m.id === method);
      const tradeMethods = selectedMethodObj?.tradeMethods || [];
      const spread = selectedMethodObj?.spread || 0;

      // 1. Intentar API Real de Binance y BCV
      // NOTA: "BUY" en API es anuncios de venta (Tú Compras). "SELL" es anuncios de compra (Tú Vendes).
      const [realBuyPrice, realSellPrice, realBcvRate] = await Promise.all([
        fetchBinanceP2P("BUY", tradeMethods),  // Precio al que venden los comerciantes (Tu precio de compra)
        fetchBinanceP2P("SELL", tradeMethods),  // Precio al que compran los comerciantes (Tu precio de venta)
        fetchBCV()  // Tasa oficial del BCV
      ]);

      if (isMounted) {
        if (realBuyPrice && realSellPrice) {
          // ÉXITO: Usamos datos reales
          setIsRealData(true);
          // Usar BCV real si está disponible, sino estimar
          const bcv = realBcvRate || (realBuyPrice * 0.96);

          setCurrentPrices({
            buy: realBuyPrice,
            sell: realSellPrice,
            bcv: bcv
          });

          // Generamos histórico "dummy" pero anclado al precio real actual
          setMarketData(generateMockHistory(timeRange, realBuyPrice, bcv));

        } else {
          // FALLO (CORS/Network): Usamos Simulación
          setIsRealData(false);

          // Simulación base
          const base = 58.50 + (Math.random() * 0.5);
          const methodFactor = base * spread;

          const simBuy = base + 0.5 + methodFactor;
          const simSell = base - 0.5 + methodFactor;
          const simBcv = base * 0.96;

          setCurrentPrices({
            buy: parseFloat(simBuy.toFixed(2)),
            sell: parseFloat(simSell.toFixed(2)),
            bcv: parseFloat(simBcv.toFixed(2))
          });

          setMarketData(generateMockHistory(timeRange, simBuy, simBcv));
        }
        setIsLoading(false);
      }
    };

    fetchData();

    // Polling cada 60s si es real, sino solo al cambiar filtros
    const interval = setInterval(() => {
      if (isRealData) fetchData();
    }, 60000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };

  }, [method, timeRange, selectedDate]); // Re-ejecutar si cambian filtros

  // Valores calculados
  const selectedMethodName = PAYMENT_METHODS.find(m => m.id === method)?.name;
  const spreadSell = currentPrices.bcv > 0 ? ((currentPrices.sell - currentPrices.bcv) / currentPrices.bcv) * 100 : 0;
  const spreadBuy = currentPrices.bcv > 0 ? ((currentPrices.buy - currentPrices.bcv) / currentPrices.bcv) * 100 : 0;

  // Promedio para el gráfico
  const periodAvg = useMemo(() => {
    if (marketData.length === 0) return 0;
    return marketData.reduce((acc, curr) => acc + curr.usdt_sell, 0) / marketData.length;
  }, [marketData]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-blue-500/30 pb-12">

      {/* HEADER */}
      <header className="bg-slate-900/80 backdrop-blur border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-tr from-blue-600 to-blue-500 p-1.5 rounded-lg text-white shadow-lg shadow-blue-900/50">
              <BarChart2 size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white leading-none tracking-tight">Vzla <span className="text-blue-500">Trader</span></h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ConnectionStatus isRealData={isRealData} isLoading={isLoading} />
            <div className="hidden sm:block text-right border-l border-slate-700 pl-3">
              <span className="text-[10px] text-slate-400 block uppercase font-bold">BCV Oficial</span>
              <span className="text-sm font-mono font-bold text-yellow-400">{currentPrices.bcv.toFixed(2)} Bs</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">

        {/* INFO BANNER SI ES SIMULADO */}
        {!isRealData && !isLoading && (
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 text-xs text-amber-200 flex items-start gap-2">
            <Server size={14} className="mt-0.5 flex-shrink-0" />
            <p>
              <strong>Nota Técnica: </strong> Estás viendo datos simulados.
              Para ver datos reales, este código debe ejecutarse en un entorno sin restricciones CORS o usar un Proxy Backend.
              El código para conectar con Binance está incluido en el archivo (función <code>fetchBinanceP2P</code>).
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* SIDEBAR */}
          <div className="lg:col-span-3 space-y-4">

            <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 shadow-lg">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Search size={14} /> Calculadora P2P
              </h2>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-500">Monto (Bs)</label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Ej: 1000.00"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:ring-1 focus:ring-blue-500 outline-none font-mono"
                  />
                </div>
                {amount && (
                  <div className="bg-slate-950/50 rounded-lg p-3 border border-slate-800 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-400">Recibes (Venta):</span>
                      <span className="text-sm font-bold text-emerald-400 font-mono">
                        {currentPrices.sell > 0 ? ((parseFloat(amount) / currentPrices.sell)).toFixed(2) : "0.00"} USDT
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-slate-800">
                      <span className="text-xs text-slate-400">Pagas (Compra):</span>
                      <span className="text-sm font-bold text-blue-400 font-mono">
                        {currentPrices.buy > 0 ? ((parseFloat(amount) / currentPrices.buy)).toFixed(2) : "0.00"} USDT
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-slate-900 rounded-xl p-5 border border-slate-800 shadow-lg flex flex-col h-[400px]">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Filter size={14} /> Métodos de Pago
              </h2>
              <div className="flex-1 overflow-y-auto pr-1 space-y-1 custom-scrollbar">
                {PAYMENT_METHODS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setMethod(m.id)}
                    className={`w-full px-3 py-2.5 rounded-lg text-xs font-medium transition-all text-left flex items-center justify-between group ${method === m.id
                      ? 'bg-blue-600/10 border border-blue-500/50 text-blue-400'
                      : 'bg-slate-950/50 border border-slate-800 text-slate-400 hover:bg-slate-800'
                      }`}
                  >
                    <span className="flex items-center gap-2">
                      {m.category === 'Banco' && <div className="w-1.5 h-1.5 rounded-full bg-yellow-500/50"></div>}
                      {m.category === 'Wallet' && <div className="w-1.5 h-1.5 rounded-full bg-purple-500/50"></div>}
                      {m.category === 'General' && <div className="w-1.5 h-1.5 rounded-full bg-slate-500/50"></div>}
                      {m.name}
                    </span>
                    {method === m.id && <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* MAIN CONTENT */}
          <div className="lg:col-span-9 space-y-6">

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <PriceDisplay
                title={`Venta ${selectedMethodName}`}
                price={currentPrices.sell.toFixed(2)}
                subtitle="El mejor precio si vendes tus USDT"
                color="emerald"
                icon={TrendingUp}
                isLoading={isLoading}
              />
              <PriceDisplay
                title={`Compra ${selectedMethodName}`}
                price={currentPrices.buy.toFixed(2)}
                subtitle="El costo promedio si compras USDT"
                color="blue"
                icon={Wallet}
                isLoading={isLoading}
              />
            </div>

            <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-lg overflow-hidden">
              <div className="p-4 border-b border-slate-800 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <BarChart2 size={18} className="text-blue-500" />
                  <span className="font-bold">Tendencia {isRealData ? "(Histórico Estimado)" : "(Simulada)"}</span>
                </div>
                <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
                  <div className="flex-1 overflow-x-auto pb-1 xl:pb-0">
                    <div className="flex space-x-1 min-w-max">
                      {TIME_RANGES.map((range) => (
                        <button
                          key={range.id}
                          onClick={() => setTimeRange(range.id)}
                          className={`px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all ${timeRange === range.id
                            ? 'bg-blue-600 text-white shadow shadow-blue-900/40'
                            : 'bg-slate-800 text-slate-500 hover:text-slate-300 border border-slate-700 hover:border-slate-600'
                            }`}
                        >
                          {range.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="h-[350px] w-full p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={marketData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSell" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorBuy" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis
                      dataKey="name"
                      stroke="#475569"
                      fontSize={10}
                      tickMargin={10}
                      minTickGap={30}
                    />
                    <YAxis stroke="#475569" fontSize={11} domain={['auto', 'auto']} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                      itemStyle={{ fontSize: '11px', fontWeight: 'bold' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                    <Area type="monotone" dataKey="usdt_sell" name="P2P Venta" stroke="#10b981" strokeWidth={2} fill="url(#colorSell)" activeDot={{ r: 4 }} />
                    <Area type="monotone" dataKey="usdt_buy" name="P2P Compra" stroke="#3b82f6" strokeWidth={2} fill="url(#colorBuy)" activeDot={{ r: 4 }} />
                    <Area type="step" dataKey="bcv" name="Tasa BCV" stroke="#fbbf24" strokeWidth={2} fill="none" strokeDasharray="4 4" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 border-t border-slate-800 divide-x divide-slate-800">
                <div className="p-4 flex items-center justify-between bg-slate-950/30 hover:bg-slate-900/50 transition-colors">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-emerald-500/80 uppercase font-bold tracking-wider flex items-center gap-1">
                      Brecha Venta vs BCV
                    </span>
                    <span className="text-lg font-mono font-bold text-emerald-400">+{spreadSell.toFixed(2)} %</span>
                  </div>
                </div>
                <div className="p-4 flex items-center justify-between bg-slate-950/30 hover:bg-slate-900/50 transition-colors">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-blue-500/80 uppercase font-bold tracking-wider flex items-center gap-1">
                      Brecha Compra vs BCV
                    </span>
                    <span className="text-lg font-mono font-bold text-blue-400">+{spreadBuy.toFixed(2)} %</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-1">
                <AnalysisGauge currentPrice={currentPrices.sell} avgPrice={periodAvg} />
              </div>

              <div className="md:col-span-2 bg-slate-900 rounded-xl p-4 border border-slate-800 flex items-center justify-between">
                <div className="flex gap-4">
                  <div className="p-3 bg-slate-800 rounded-lg text-center min-w-[80px]">
                    <div className="text-[10px] text-slate-500 uppercase font-bold">Máximo</div>
                    <div className="text-white font-mono font-bold">
                      {marketData.length > 0 ? Math.max(...marketData.map(d => d.usdt_sell)).toFixed(2) : "0.00"}
                    </div>
                  </div>
                  <div className="p-3 bg-slate-800 rounded-lg text-center min-w-[80px]">
                    <div className="text-[10px] text-slate-500 uppercase font-bold">Mínimo</div>
                    <div className="text-white font-mono font-bold">
                      {marketData.length > 0 ? Math.min(...marketData.map(d => d.usdt_sell)).toFixed(2) : "0.00"}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500">Volatilidad ({timeRange})</div>
                  <div className="text-emerald-400 font-bold text-lg">
                    {marketData.length > 0
                      ? ((Math.max(...marketData.map(d => d.usdt_sell)) - Math.min(...marketData.map(d => d.usdt_sell))) / Math.min(...marketData.map(d => d.usdt_sell)) * 100).toFixed(2)
                      : "0.00"
                    } %
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
