(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const whatsapp = message => `https://wa.me/5511964479438?text=${encodeURIComponent(message)}`;
  const setMessages = () => $$('[data-wa]').forEach(a => { a.href = whatsapp(a.dataset.wa); });
  setMessages();
  $('#year').textContent = new Date().getFullYear();

  const menuButton = $('.menu-toggle');
  const menu = $('#menu');
  function closeMenu() {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Abrir menu');
    menu.classList.remove('open');
  }
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menu.classList.toggle('open', open);
  });
  $$('a', menu).forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('click', e => { if (!e.target.closest('.header')) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  matchMedia('(min-width: 851px)').addEventListener('change', e => { if (e.matches) closeMenu(); });

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('motion-ready');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    $$('.reveal').forEach(el => observer.observe(el));
  }

  const journeys = {
    inicio: { word: 'COMECE.', heading: 'Sua primeira faixa.\nUma nova perspectiva.', description: 'Nunca treinou? A conversa começa pelo básico: como funciona a aula, o que levar e qual turma faz sentido para você. O primeiro passo pode ser mais simples do que parece.', tags: ['Fundamentos', 'Confiança', 'Novos hábitos'], cta: 'Quero dar o primeiro passo', message: 'Olá! Sou iniciante e quero saber como começar no jiu-jitsu na Life Brothers.' },
    kids: { word: 'CRESÇA.', heading: 'Pequenos passos.\nGrandes descobertas.', description: 'Respeitar o colega, aprender a ouvir e descobrir o próprio potencial. Conheça as possibilidades de treino infantil nos projetos da equipe e consulte a turma adequada para cada idade.', tags: ['Respeito', 'Coordenação', 'Aprendizado'], cta: 'Consultar turmas infantis', message: 'Olá! Quero saber sobre aulas de jiu-jitsu para uma criança. Podem informar as escolas, idades atendidas e horários?' },
    evoluir: { word: 'EVOLUA.', heading: 'Novos parceiros.\nNovos desafios.', description: 'Se o tatame já faz parte da sua vida, encontre uma equipe para continuar evoluindo. Converse sobre treinos, desenvolvimento técnico e a trajetória nas competições.', tags: ['Técnica', 'Troca de experiências', 'Superação'], cta: 'Quero conhecer os treinos', message: 'Olá! Já treino jiu-jitsu e quero conhecer a equipe Life Brothers, os treinos e as possibilidades de evolução.' }
  };
  const tabs = $$('[data-journey]');
  function selectJourney(tab, moveFocus = false) {
    const j = journeys[tab.dataset.journey];
    tabs.forEach(t => { const active = t === tab; t.setAttribute('aria-selected', String(active)); t.tabIndex = active ? 0 : -1; });
    $('#journey-panel').setAttribute('aria-labelledby', tab.id);
    $('.journey-word').textContent = j.word;
    $('#journey-heading').replaceChildren(...j.heading.split('\n').flatMap((line, i) => i ? [document.createElement('br'), document.createTextNode(line)] : [document.createTextNode(line)]));
    $('#journey-description').textContent = j.description;
    $('#journey-tags').replaceChildren(...j.tags.map(tag => { const span = document.createElement('span'); span.textContent = tag; return span; }));
    const cta = $('#journey-cta');
    cta.firstChild.textContent = `${j.cta} `;
    cta.dataset.wa = j.message;
    cta.href = whatsapp(j.message);
    if (moveFocus) tab.focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectJourney(tab));
    tab.addEventListener('keydown', e => {
      let next;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (index + 1) % tabs.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { e.preventDefault(); selectJourney(tabs[next], true); }
    });
  });

  let city = 'todas';
  const search = $('#school-search');
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const cards = $$('[data-school]');
  function filterSchools() {
    const term = normalize(search.value);
    let count = 0;
    cards.forEach(card => {
      const match = (city === 'todas' || card.dataset.region === city) && normalize(card.dataset.school).includes(term);
      card.hidden = !match;
      if (match) { count++; card.classList.add('visible'); }
    });
    $('#result-count').textContent = `${count} ${count === 1 ? 'conexão encontrada' : 'conexões encontradas'}`;
    $('#empty-state').hidden = count !== 0;
  }
  $$('[data-city]').forEach(button => button.addEventListener('click', () => {
    city = button.dataset.city;
    $$('[data-city]').forEach(b => { const active = b === button; b.classList.toggle('active', active); b.setAttribute('aria-pressed', String(active)); });
    filterSchools();
  }));
  search.addEventListener('input', filterSchools);
  $('#clear-search').addEventListener('click', () => { search.value = ''; $('[data-city="todas"]').click(); search.focus(); });

  $('#contact-form').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#name').value.trim();
    const location = $('#city').value.trim();
    if (!name || !location) { (!name ? $('#name') : $('#city')).focus(); return; }
    const message = `Olá, Life Brothers! Meu nome é ${name}, falo de ${location}. ${$('#interest').value}. Podem me orientar?`;
    window.open(whatsapp(message), '_blank', 'noopener,noreferrer');
  });

  const dialog = $('#info-dialog');
  $('#network-info').addEventListener('click', () => dialog.showModal());
  $('#close-info').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
})();
