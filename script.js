/**
 * 
  * script.js - Funcionalidades interativas:
 * Funcionalidades:
 *  1. Alternância de tema claro/escuro
 *  2. Menu hamburguer responsivo
 *  3. Destaque do link ativo no menu ao fazer scroll
 *  4. Sombra no header ao rolar a página
 *  5. Animação de entrada dos elementos (Intersection Observer)
 *  6. Animação das barras de idiomas ao entrar na viewport
 *  7. Filtros de categoria no portfólio
 *  8. Validação do formulário de contato (nome, e-mail, mensagem)
 *  9. Simulação de envio com modal de confirmação
 */

/* ============================================================
   1. TEMA CLARO / ESCURO
   ============================================================ */
const themeToggle = document.getElementById('theme-toggle');
const themeIcon   = themeToggle.querySelector('.theme-icon');
const body        = document.body;

// Lê preferência salva (ou usa claro como padrão)
const savedTheme = localStorage.getItem('sara-portfolio-theme') || 'light';
applyTheme(savedTheme);

themeToggle.addEventListener('click', () => {
  const currentTheme = body.classList.contains('dark-theme') ? 'dark' : 'light';
  const nextTheme    = currentTheme === 'dark' ? 'light' : 'dark';
  applyTheme(nextTheme);
  localStorage.setItem('sara-portfolio-theme', nextTheme);
});

/**
 * Aplica o tema ao <body> e atualiza o ícone do botão
 * @param {string} theme - 'light' ou 'dark'
 */
function applyTheme(theme) {
  if (theme === 'dark') {
    body.classList.add('dark-theme');
    body.classList.remove('light-theme');
    themeIcon.textContent = '☾';   // ícone lua para tema escuro
    themeToggle.setAttribute('aria-label', 'Alternar para tema claro');
  } else {
    body.classList.add('light-theme');
    body.classList.remove('dark-theme');
    themeIcon.textContent = '☀';   // ícone sol para tema claro
    themeToggle.setAttribute('aria-label', 'Alternar para tema escuro');
  }
}


/* ============================================================
   2. MENU HAMBURGUER (mobile)
   ============================================================ */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');

hamburger.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
});

// Fecha o menu ao clicar em qualquer link de navegação
navLinks.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  });
});


/* ============================================================
   3. SOMBRA NO HEADER AO ROLAR + LINK ATIVO NO MENU
   ============================================================ */
const header        = document.getElementById('site-header');
const allNavLinks   = document.querySelectorAll('.nav-link');
const sections      = document.querySelectorAll('section[id]');

// Observador para determinar qual seção está visível
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // Remove "active" de todos os links e adiciona ao correspondente
      allNavLinks.forEach(link => link.classList.remove('active'));
      const activeLink = document.querySelector(`.nav-link[data-section="${entry.target.id}"]`);
      if (activeLink) activeLink.classList.add('active');
    }
  });
}, {
  rootMargin: '-30% 0px -60% 0px'   // considera ativo quando no terço superior da tela
});

sections.forEach(sec => sectionObserver.observe(sec));

// Sombra no header ao rolar
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 8);
}, { passive: true });


/* ============================================================
   4. ANIMAÇÃO DE ENTRADA (Intersection Observer)
   ============================================================ */
const animateObserver = new IntersectionObserver(entries => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Adiciona pequeno delay escalonado para filhos de grids
      const delay = entry.target.dataset.delay || 0;
      entry.target.style.transitionDelay = `${delay}ms`;
      entry.target.classList.add('is-visible');
      animateObserver.unobserve(entry.target);  // remove após animar (performance)
    }
  });
}, { threshold: 0.12 });

// Observa todos os elementos marcados com [data-animate]
document.querySelectorAll('[data-animate]').forEach((el, index) => {
  el.dataset.delay = index * 60;   // escalonamento leve
  animateObserver.observe(el);
});


/* ============================================================
   5. ANIMAÇÃO DAS BARRAS DE IDIOMAS
   ============================================================ */
const progressFills = document.querySelectorAll('.progress-fill');

const barObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const targetWidth = entry.target.dataset.width + '%';
      // Aplica a largura (a transição CSS cuida da animação)
      entry.target.style.width = targetWidth;
      barObserver.unobserve(entry.target);   // anima apenas uma vez
    }
  });
}, { threshold: 0.5 });

progressFills.forEach(bar => barObserver.observe(bar));


/* ============================================================
   6. FILTROS DE PORTFÓLIO
   ============================================================ */
const filterButtons  = document.querySelectorAll('.filter-btn');
const projectCards   = document.querySelectorAll('.project-card');

filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    // Atualiza botão ativo
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;

    // Mostra / esconde cards conforme categoria
    projectCards.forEach(card => {
      const matchesAll      = filter === 'all';
      const matchesCategory = card.dataset.category === filter;

      if (matchesAll || matchesCategory) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
  });
});


/* ============================================================
   7. VALIDAÇÃO DO FORMULÁRIO DE CONTATO
   ============================================================ */
const contactForm   = document.getElementById('contact-form');
const nomeInput     = document.getElementById('nome');
const emailInput    = document.getElementById('email');
const mensagemInput = document.getElementById('mensagem');
const submitBtn     = document.getElementById('submit-btn');

// Mensagens de erro por campo
const erros = {
  nome:     document.getElementById('erro-nome'),
  email:    document.getElementById('erro-email'),
  mensagem: document.getElementById('erro-mensagem'),
};

/**
 * Valida o formato de e-mail usando Regex
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Exibe ou limpa a mensagem de erro de um campo
 * @param {HTMLElement} input  - o campo de formulário
 * @param {HTMLElement} erroEl - o elemento de mensagem de erro
 * @param {string|null} msg    - mensagem de erro (null = limpa o erro)
 */
function setFieldError(input, erroEl, msg) {
  if (msg) {
    input.classList.add('is-error');
    erroEl.textContent = msg;
  } else {
    input.classList.remove('is-error');
    erroEl.textContent = '';
  }
}

/**
 * Valida todos os campos e retorna true se tudo estiver OK
 * @returns {boolean}
 */
function validateForm() {
  let isValid = true;

  // Validação do nome (mínimo 3 caracteres)
  if (nomeInput.value.trim().length < 3) {
    setFieldError(nomeInput, erros.nome, 'Informe seu nome completo (mínimo 3 caracteres).');
    isValid = false;
  } else {
    setFieldError(nomeInput, erros.nome, null);
  }

  // Validação do e-mail
  if (!emailInput.value.trim()) {
    setFieldError(emailInput, erros.email, 'O e-mail é obrigatório.');
    isValid = false;
  } else if (!isValidEmail(emailInput.value)) {
    setFieldError(emailInput, erros.email, 'Informe um e-mail válido (ex: usuario@dominio.com).');
    isValid = false;
  } else {
    setFieldError(emailInput, erros.email, null);
  }

  // Validação da mensagem (mínimo 10 caracteres)
  if (mensagemInput.value.trim().length < 10) {
    setFieldError(mensagemInput, erros.mensagem, 'A mensagem deve ter ao menos 10 caracteres.');
    isValid = false;
  } else {
    setFieldError(mensagemInput, erros.mensagem, null);
  }

  return isValid;
}

// Remove erros em tempo real (ao digitar)
[nomeInput, emailInput, mensagemInput].forEach(input => {
  input.addEventListener('input', () => {
    input.classList.remove('is-error');
    erros[input.id].textContent = '';
  });
});

// Envio do formulário
contactForm.addEventListener('submit', event => {
  // Impede o envio padrão (recarregamento de página)
  event.preventDefault();

  // Valida antes de prosseguir
  if (!validateForm()) return;

  // Simulação de envio: desabilita o botão e exibe loading
  submitBtn.disabled   = true;
  submitBtn.textContent = 'Enviando…';

  // Simula uma requisição de rede com setTimeout
  setTimeout(() => {
    // Limpa o formulário
    contactForm.reset();
    // Remove classes de erro residuais
    [nomeInput, emailInput, mensagemInput].forEach(input => {
      input.classList.remove('is-error');
    });
    Object.values(erros).forEach(el => (el.textContent = ''));

    // Restaura o botão
    submitBtn.disabled    = false;
    submitBtn.textContent = 'Enviar mensagem';

    // Exibe o modal de sucesso
    showModal();
  }, 1200);
});


/* ============================================================
   8. MODAL DE SUCESSO
   ============================================================ */
const successModal = document.getElementById('success-modal');
const modalClose   = document.getElementById('modal-close');

/**
 * Exibe o modal de confirmação de envio
 */
function showModal() {
  successModal.hidden = false;
  // Foco no botão de fechar (acessibilidade)
  modalClose.focus();
}

/**
 * Fecha o modal de confirmação
 */
function closeModal() {
  successModal.hidden = true;
}

// Botão "Fechar" dentro do modal
modalClose.addEventListener('click', closeModal);

// Fecha modal ao clicar fora da caixa (no overlay)
successModal.addEventListener('click', event => {
  if (event.target === successModal) closeModal();
});

// Fecha modal com a tecla Escape
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !successModal.hidden) closeModal();
});


/* ============================================================
   9. SCROLL SUAVE PARA ÂNCORAS (garantia extra)
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', event => {
    const targetId = anchor.getAttribute('href').slice(1);
    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      event.preventDefault();
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
