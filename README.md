# 🚀 App Motivacional - Foco e Produtividade com IA

Um aplicativo mobile desenvolvido em React Native e Expo para gerar e gerenciar doses diárias de motivação personalizadas. O sistema utiliza inteligência artificial para criar frases totalmente adaptadas aos sentimentos e hobbies informados pelo usuário.

## 🎯 Visão Geral do Projeto

Este projeto foi construído com foco em **Performance, Experiência do Usuário (UX) e Segurança de Dados**. A interface permite que o usuário receba motivação contextualizada para o seu momento atual, contando com preferências de tema visual e armazenamento offline persistente.

### ✨ Principais Funcionalidades
* **Inteligência Artificial Integrada:** Geração dinâmica de frases utilizando a API do Google Gemini.
* **Sistema de Temas Dinâmicos:** Três perfis de interface (Neon/Escuro, Paz Interior/Claro e Natureza) gerenciados via `Context API`.
* **Persistência Local:** Armazenamento de dados e preferências do usuário com `AsyncStorage` (funcionamento 100% offline após a geração).
* **Micro-interações UI/UX:** Animações fluidas com a biblioteca `Animated` e feedback tátil utilizando `expo-haptics`.
* **CRUD de Frases:** Tela de revisão que permite editar, excluir ou solicitar a refação pontual de uma frase específica antes de salvá-la no banco de dados local.

---

## 🔒 Segurança e Proteção de Propriedade Intelectual (Informações Ocultas)

> ⚠️ **Nota Importante para Recrutadores e Desenvolvedores:**
> Para seguir as melhores práticas de segurança de software e proteger o projeto contra engenharia reversa, plágio ou uso indevido de recursos, **determinados arquivos e lógicas foram omitidos propositalmente deste repositório público**:
>
> 1. **Chaves de Acesso (`.env`):** A credencial privada de comunicação com os servidores do Google (`GEMINI_API_KEY`) foi extraída para variáveis de ambiente locais e blindada via `.gitignore`.
> 2. **Core de Inteligência (`services/geminiApi.ts`):** O arquivo contendo a engenharia de prompt avançada, as regras de negócio complexas e os parâmetros exatos enviados à IA foi ocultado do histórico público do Git.
>
> Para fins de demonstração da arquitetura de dados e do fluxo de código (`fetch`/`Promises`), foi disponibilizado o arquivo **`services/geminiApi.example.ts`**, que serve como um *mock* (modelo estrutural) do ecossistema original.

---

## 🛠️ Tecnologias Utilizadas

* **Framework:** React Native / Expo (Expo Router para navegação baseada em arquivos)
* **Linguagem:** TypeScript
* **Banco de Dados Local:** AsyncStorage
* **Integração com IA:** Google Gemini API (Model: Gemini 2.5 Flash)
* **Ferramentas de Versionamento:** Git e GitHub

---

## 🚀 Como testar a Interface (Modo Local)

1. Clone este repositório:
   ~~~bash
   git clone https://github.com/fp-lucas/app-notificacoes-motivacionais.git
   ~~~
2. Instale as dependências do projeto:
   ~~~bash
   npm install
   ~~~
3. Inicie o servidor de desenvolvimento do Expo:
   ~~~bash
   npx expo start --clear
   ~~~

*(O aplicativo abrirá e permitirá navegar pelas telas e trocar os temas perfeitamente. Contudo, a geração real de novas frases via IA exigirá que você configure sua própria chave de API e arquivo de serviço no ambiente local).*

---
*Desenvolvido com dedicação por Felipe Lucas.*