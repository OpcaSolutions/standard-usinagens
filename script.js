// =========================================
// CONTROLE DO FORMULÁRIO DE CONTATO
// =========================================

document.addEventListener("DOMContentLoaded", () => {
  const formulario = document.getElementById("form-contato");
  const feedback = document.getElementById("form-feedback");

  // Se a página aberta não tiver o formulário, encerra com segurança
  if (!formulario || !feedback) return;

  const campoNome = document.getElementById("nome");
  const campoEmpresa = document.getElementById("empresa");
  const campoEmail = document.getElementById("email");
  const campoAssunto = document.getElementById("assunto");
  const botaoEnvio = formulario.querySelector('button[type="submit"]');

  function mostrarMensagem(texto, tipo = "info") {
    feedback.textContent = texto;
    feedback.dataset.status = tipo;
  }

  function emailValido(valorEmail) {
    // Validação simples de estrutura básica de e-mail
    const padraoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return padraoEmail.test(valorEmail);
  }

  function validarCampos(dados) {
    if (!dados.nome) {
      return { valido: false, mensagem: "Por favor, informe o seu nome.", foco: campoNome };
    }

    if (!dados.empresa) {
      return { valido: false, mensagem: "Por favor, informe a empresa que você representa.", foco: campoEmpresa };
    }

    if (!dados.email) {
      return { valido: false, mensagem: "Por favor, informe um e-mail para contato.", foco: campoEmail };
    }

    if (!emailValido(dados.email)) {
      return { valido: false, mensagem: "Digite um endereço de e-mail válido (ex.: nome@empresa.com.br).", foco: campoEmail };
    }

    if (!dados.assunto) {
      return { valido: false, mensagem: "Por favor, informe o assunto do contato.", foco: campoAssunto };
    }

    return { valido: true };
  }

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const dadosContato = {
      nome: campoNome.value.trim(),
      empresa: campoEmpresa.value.trim(),
      email: campoEmail.value.trim(),
      assunto: campoAssunto.value.trim(),
    };

    const resultadoValidacao = validarCampos(dadosContato);

    if (!resultadoValidacao.valido) {
      mostrarMensagem(resultadoValidacao.mensagem, "erro");
      if (resultadoValidacao.foco) {
        resultadoValidacao.foco.focus();
      }
      return;
    }

    // Bloqueia o botão temporariamente durante o envio
    if (botaoEnvio) {
      botaoEnvio.disabled = true;
      botaoEnvio.textContent = "Enviando...";
    }
    mostrarMensagem("Enviando solicitação...", "enviando");

    try {
      // Endpoint pronto para quando o back-end estiver conectado
      const resposta = await fetch("/api/contato", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dadosContato),
      });

      if (!resposta.ok) {
        throw new Error("Servidor ainda não respondeu à rota /api/contato.");
      }

      mostrarMensagem(
        "Solicitação enviada com sucesso. Em breve entraremos em contato.",
        "sucesso"
      );
      formulario.reset();
    } catch (erro) {
      // Enquanto o back-end ainda não está ativo no ambiente local/estático,
      // mantemos os dados validados e o fluxo pronto para integração futura
      console.warn("Integração de back-end pendente:", erro.message);
      mostrarMensagem(
        "Dados validados e prontos para envio. Assim que o back-end e o e-mail forem vinculados, as mensagens chegarão diretamente por aqui.",
        "pendente-backend"
      );
    } finally {
      if (botaoEnvio) {
        botaoEnvio.disabled = false;
        botaoEnvio.textContent = "Enviar solicitação";
      }
    }
  });
});