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

function filtra() {
  const termos = limpa(busca.value).split(/\s+/).filter(Boolean);
  let achados = 0;
  for (const [el, texto] of servicos) {
    const ok = termos.every((t) => texto.includes(t));
    el.hidden = !ok;
    if (ok) achados++;
  }
  $('#sem-resultado').hidden = achados > 0;
}
busca.addEventListener('input', filtra);
busca.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') $('#servicos').scrollIntoView();
});

// só um vídeo toca por vez
const videos = document.querySelectorAll('video');
videos.forEach((v) => v.addEventListener('play', () => videos.forEach((o) => o !== v && o.pause())));

$('#ano').textContent = new Date().getFullYear();
