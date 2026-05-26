const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

// Função 1: Gera a lista completa de frases
export const gerarFrases = async (sentimento: string, gostos: string, quantidade: string) => {
  const prompt = `Atue como um coach motivacional. O usuário está sentindo/passando por: "${sentimento}". Os hobbies dele são: "${gostos}". Gere ${quantidade} frases motivacionais curtas, de impacto, que liguem a situação dele com os hobbies dele. Retorne APENAS um array JSON no formato ["frase 1", "frase 2", ...]. Não inclua aspas no início ou fim da resposta, apenas o JSON puro.`;

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
  });

  if (!response.ok) throw new Error("Aguarde 1 minuto. Servidor ocupado.");

  const data = await response.json();
  let textoResposta = data.candidates[0].content.parts[0].text;
  const inicio = textoResposta.indexOf('['); 
  const fim = textoResposta.lastIndexOf(']') + 1;
  
  textoResposta = textoResposta.substring(inicio, fim);
  return JSON.parse(textoResposta);
};

// Função 2: Refaz apenas uma frase específica
export const refazerUmaFrase = async (fraseRuim: string, sentimento: string, gostos: string) => {
  const prompt = `Atue como coach. O usuário não gostou de: "${fraseRuim}". Contexto: "${sentimento}", hobbies: "${gostos}". Gere UMA NOVA frase diferente. Retorne JSON ["nova frase"].`;
  
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
  });

  const data = await response.json();
  let texto = data.candidates[0].content.parts[0].text;
  texto = texto.substring(texto.indexOf('['), texto.lastIndexOf(']') + 1);
  return JSON.parse(texto)[0];
};