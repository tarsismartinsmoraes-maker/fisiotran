const $ = (s) => document.querySelector(s);
const raiz = document.documentElement;

// menu
const botaoMenu = $('#abre-menu');
const menu = $('#menu');
function mostraMenu(abrir) {
  menu.hidden = !abrir;
  botaoMenu.setAttribute('aria-expanded', abrir);
}
botaoMenu.addEventListener('click', () => mostraMenu(menu.hidden));
document.addEventListener('click', (e) => {
  if (!botaoMenu.contains(e.target)) mostraMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') mostraMenu(false);
});

// acessibilidade
for (const [id, classe] of [['#fonte', 'grande'], ['#contraste', 'contraste']]) {
  $(id).addEventListener('click', (e) => {
    e.currentTarget.setAttribute('aria-pressed', raiz.classList.toggle(classe));
  });
}

// busca de serviços (filtra os cartões na própria página, não envia dados)
const busca = $('#busca');
const limpa = (t) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/-/g, ' ');
const servicos = [...document.querySelectorAll('.servico')].map((el) => [el, limpa(el.dataset.busca)]);

const trilho = $('#trilho');
const anterior = $('#anterior');
const proximo = $('#proximo');
const filtros = [...document.querySelectorAll('[data-filtro]')];
let categoria = 'todos';

// quantos cartões cabem na tela e em qual deles estamos
function atualizaSetas() {
  const visiveis = servicos.map(([el]) => el).filter((el) => !el.hidden);
  const total = visiveis.length;
  const vao = parseFloat(getComputedStyle(trilho).columnGap) || 0;
  const passo = total ? visiveis[0].offsetWidth + vao : 1;
  const porTela = Math.max(1, Math.floor((trilho.clientWidth + vao) / passo));
  const noFim = trilho.scrollLeft >= trilho.scrollWidth - trilho.clientWidth - 4;
  const primeiro = noFim ? Math.max(0, total - porTela) : Math.round(trilho.scrollLeft / passo);
  const ultimo = Math.min(total, primeiro + porTela);
  $('#posicao').textContent = porTela > 1 ? `${primeiro + 1}–${ultimo} de ${total}` : `${primeiro + 1} de ${total}`;
  anterior.disabled = trilho.scrollLeft <= 4;
  proximo.disabled = noFim;
  $('.setas').hidden = total <= porTela;
}

function anda(sentido) {
  trilho.scrollBy({ left: sentido * trilho.clientWidth * 0.9, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
anterior.addEventListener('click', () => anda(-1));
proximo.addEventListener('click', () => anda(1));
trilho.addEventListener('scroll', atualizaSetas, { passive: true });
new ResizeObserver(atualizaSetas).observe(trilho);

function filtra() {
  const termos = limpa(busca.value).split(/\s+/).filter(Boolean);
  let achados = 0;
  for (const [el, texto] of servicos) {
    const ok = (categoria === 'todos' || el.dataset.cat === categoria) && termos.every((t) => texto.includes(t));
    el.hidden = !ok;
    if (ok) achados++;
  }
  $('#sem-resultado').hidden = achados > 0;
  trilho.scrollLeft = 0;
  atualizaSetas();
}

function escolhe(nova) {
  categoria = nova;
  filtros.forEach((b) => b.setAttribute('aria-pressed', b.dataset.filtro === nova));
}
filtros.forEach((b) => b.addEventListener('click', () => {
  busca.value = '';
  escolhe(b.dataset.filtro);
  filtra();
}));
busca.addEventListener('input', () => {
  escolhe('todos'); // a busca procura em todas as categorias
  filtra();
});
busca.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') $('#servicos').scrollIntoView();
});
atualizaSetas();

// só um vídeo toca por vez
const videos = document.querySelectorAll('video');
videos.forEach((v) => v.addEventListener('play', () => videos.forEach((o) => o !== v && o.pause())));

$('#ano').textContent = new Date().getFullYear();
