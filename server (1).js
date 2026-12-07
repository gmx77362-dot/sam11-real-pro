import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();
const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.TWELVE_DATA_API_KEY;
const cache = new Map();
const ALLOWED = new Set(['EUR/USD','GBP/USD','USD/JPY','USD/CHF','AUD/USD','USD/CAD','NZD/USD','EUR/GBP','EUR/JPY','GBP/JPY','AUD/JPY','EUR/CHF']);
const INTERVALS = new Set(['1min','5min','15min','1h','4h','1day']);

app.use(express.static(path.join(__dirname, 'public')));
app.get('/api/health', (_req,res) => res.json({ok:true, provider:'Twelve Data', configured:Boolean(API_KEY), market:'Forex real only'}));

function ema(values, period) {
  if (values.length < period) return null;
  const k=2/(period+1); let v=values.slice(0,period).reduce((a,b)=>a+b,0)/period;
  for(let i=period;i<values.length;i++) v=values[i]*k+v*(1-k);
  return v;
}
function rsi(values, period=14) {
  if(values.length<=period) return null;
  let gains=0, losses=0;
  for(let i=values.length-period;i<values.length;i++) { const d=values[i]-values[i-1]; if(d>0) gains+=d; else losses-=d; }
  if(losses===0) return 100;
  const rs=(gains/period)/(losses/period); return 100-(100/(1+rs));
}
function macd(values) {
  const fast=ema(values,12), slow=ema(values,26);
  if(fast===null||slow===null) return null;
  const macdLine=fast-slow;
  // Signal line approximation from recent EMA spread series.
  const series=[];
  for(let i=25;i<values.length;i++) series.push(ema(values.slice(0,i+1),12)-ema(values.slice(0,i+1),26));
  return {line:macdLine, signal:ema(series,9)};
}
function analyze(candles) {
  const closes=candles.map(c=>Number(c.close)).filter(Number.isFinite);
  if(closes.length<55) throw new Error('At least 55 candles are required for this analysis.');
  const last=closes.at(-1), e20=ema(closes,20), e50=ema(closes,50), rv=rsi(closes), m=macd(closes);
  const mean=closes.slice(-20).reduce((a,b)=>a+b,0)/20;
  const variance=closes.slice(-20).reduce((a,b)=>a+(b-mean)**2,0)/20;
  const sd=Math.sqrt(variance), upper=mean+2*sd, lower=mean-2*sd;
  let score=0;
  if(e20>e50) score++; else if(e20<e50) score--;
  if(m?.signal!==null && m?.signal!==undefined) { if(m.line>m.signal) score++; else if(m.line<m.signal) score--; }
  if(rv!==null) { if(rv>50 && rv<70) score++; else if(rv<50 && rv>30) score--; }
  if(last>e20) score++; else if(last<e20) score--;
  let signal='WAIT';
  if(score>=3) signal='CALL'; else if(score<=-3) signal='PUT';
  const trend=e20>e50?'Bullish':e20<e50?'Bearish':'Neutral';
  return {signal,score,trend,price:last,rsi:rv,ema20:e20,ema50:e50,macd:m?.line??null,macdSignal:m?.signal??null,bollinger:{upper,mid:mean,lower},candles:candles.slice(-100),note:'Rule-based technical indicator summary; not an AI prediction or guarantee.'};
}

app.get('/api/analyze', async (req,res) => {
  const symbol=String(req.query.symbol||'EUR/USD').toUpperCase();
  const interval=String(req.query.interval||'5min');
  if(!ALLOWED.has(symbol)) return res.status(400).json({error:'Unsupported pair. Select a listed major Forex pair.'});
  if(!INTERVALS.has(interval)) return res.status(400).json({error:'Unsupported timeframe.'});
  if(!API_KEY) return res.status(503).json({error:'Market data API is not configured. Add TWELVE_DATA_API_KEY to the server .env file.'});
  const cacheKey=`${symbol}:${interval}`; const old=cache.get(cacheKey);
  if(old && Date.now()-old.time<25000) return res.json({...old.data,cached:true});
  try {
    const url=new URL('https://api.twelvedata.com/time_series');
    url.searchParams.set('symbol',symbol); url.searchParams.set('interval',interval);
    url.searchParams.set('outputsize','120'); url.searchParams.set('apikey',API_KEY);
    const response=await fetch(url,{headers:{accept:'application/json'}});
    const raw=await response.json();
    if(!response.ok || raw.status==='error' || raw.code) return res.status(502).json({error:raw.message||raw.msg||'Market data provider request failed.'});
    if(!Array.isArray(raw.values)) return res.status(502).json({error:'Provider returned no candle data. Check symbol, plan and API quota.'});
    const candles=raw.values.slice().reverse().map(v=>({datetime:v.datetime,open:Number(v.open),high:Number(v.high),low:Number(v.low),close:Number(v.close)}));
    const result=analyze(candles);
    const data={symbol,interval,provider:'Twelve Data',lastUpdated:new Date().toISOString(),...result};
    cache.set(cacheKey,{time:Date.now(),data});
    res.json(data);
  } catch(err) { res.status(500).json({error:err.message||'Unexpected server error'}); }
});

app.listen(PORT,()=>console.log(`Sam11 Real Pro running at http://localhost:${PORT}`));
