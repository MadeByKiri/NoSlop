// Lista padrão de palavras do Filtro Anti-IA.
// Uma por linha. Linhas começando com // são ignoradas.
// Com "=" na frente: só conta escrita exatamente assim (maiúsculas).
// Sem "=": não importa maiúscula/minúscula nem acento.
var AFI_PALAVRAS_PADRAO = `// Siglas (só em maiúsculas, pra não pegar "eu ia")
=IA
=IAs
=AI
=AIs
=A.I.
=I.A.
=LLM
=LLMs
=GPT
=AGI

// Termos gerais
inteligência artificial
inteligenciaartificial
artificial intelligence
artificialintelligence
ia generativa
generative ai
machine learning
aprendizado de máquina
deep learning
rede neural
redes neurais
neural network
prompt
prompts
engenharia de prompt
prompt engineering
chatbot
chatbots
deepfake
deep fake
ai generated
ai-generated
made with ai
agente de ia
agentes de ia
ai agent
ai agents

// Etiquetas oficiais de conteúdo gerado/alterado por IA
conteúdo alterado ou sintético
conteudo sintetico
altered or synthetic content
synthetic content
gerado por inteligência artificial
conteúdo gerado por ia
ai-generated content
creator labeled as ai-generated

// Vídeos, animações e imagens feitos com IA
ai animation
ai animated
animação ia
animação com ia
animação feita com ia
ai video
ai videos
vídeo com ia
vídeo feito com ia
ai art
ai artwork
ai music
ai song
ai cover
ai slop
aiart
aivideo
aivideos
aianimation
aigenerated
aimusic
aiartwork
aiartcommunity
midjourneyart
sora ai
sora 2
kling
hailuo
minimax ai
pika labs
luma ai
dream machine
seedance
vidu ai
hedra
flux ai
comfyui
udio

// Empresas e ferramentas
chatgpt
chat gpt
gpt-4
gpt-4o
gpt-5
gpt4
gpt5
openai
open ai
anthropic
claude ai
claude code
=Claude
claude opus
claude sonnet
claude haiku
opus 4
opus 5
sonnet 4
sonnet 5
google gemini
gemini ai
gemini pro
gemini 2
gemini 3
gemini flash
qwen
mistral ai
llama 3
llama 4
n8n
automacao com ia
vibe coding
copilot
midjourney
stable diffusion
dall-e
dalle
openai sora
sora 2
runway ml
elevenlabs
heygen
synthesia
perplexity
deepseek
grok
nano banana
veo 3
veo3
kling ai
leonardo ai
suno ai
`;
