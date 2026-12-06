import { t } from '../lib/i18n.js';

export function initQuiz(root) {
  const qs = t('exercicios.questions');
  let answered = 0;
  let correct = 0;

  const score = document.createElement('div');
  score.className = 'quiz-score';

  function render() {
    root.innerHTML = '';
    answered = 0;
    correct = 0;
    qs.forEach((item, i) => {
      const card = document.createElement('article');
      card.className = 'q';
      card.innerHTML = `<h4><span>${String(i + 1).padStart(2, '0')}</span>${item.q}</h4><div class="opts"></div>`;
      const opts = card.querySelector('.opts');
      item.o.forEach((text, j) => {
        const b = document.createElement('button');
        b.textContent = text;
        b.addEventListener('click', () => {
          const buttons = [...opts.children];
          buttons.forEach((x) => (x.disabled = true));
          buttons[item.a].classList.add('right');
          const ok = j === item.a;
          if (!ok) b.classList.add('wrong');
          const exp = document.createElement('p');
          exp.className = 'exp';
          exp.innerHTML = `<b class="${ok ? 'ok' : 'no'}">${ok ? t('exercicios.right') : t('exercicios.wrong')}</b> ${item.e}`;
          card.appendChild(exp);
          answered++;
          if (ok) correct++;
          updateScore();
        });
        opts.appendChild(b);
      });
      root.appendChild(card);
    });
    root.appendChild(score);
    updateScore();
  }

  function updateScore() {
    score.innerHTML = '';
    if (answered < qs.length) return;
    const s = document.createElement('span');
    s.textContent = t('exercicios.score', { n: correct, total: qs.length });
    const retry = document.createElement('button');
    retry.className = 'btn';
    retry.textContent = t('exercicios.retry');
    retry.addEventListener('click', () => {
      render();
      root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    score.append(s, retry);
  }

  render();
}
