'use strict';

const chapters = [...document.querySelectorAll('.chapter')];
const navigation = [...document.querySelectorAll('a[data-section]')];
const problems = [...document.querySelectorAll('details.problem')];
const lectures = [...document.querySelectorAll('details.lecture')];
const query = document.querySelector('#query');
const topic = document.querySelector('#topic');
const months = document.querySelector('#months');
const result = document.querySelector('#results');
const labels = new Map(problems.map(row => [row, (row.querySelector('.problem-body')?.firstElementChild?.textContent || '') + ' ' + row.querySelector('summary').textContent + ' ' + row.dataset.topic]));

for (const name of new Set(problems.map(row => row.dataset.topic))) {
  topic.add(new Option(name, name));
}

function filterProblems() {
  const needle = query.value.trim().toLowerCase();
  const number = needle.match(/^(?:第\s*|q)?0*(\d+)\s*题?$/);
  let count = 0;
  for (const row of problems) {
    const matches = number ? Number(row.id.slice(1)) === Number(number[1]) : labels.get(row).toLowerCase().includes(needle);
    row.hidden = (topic.value !== '' && row.dataset.topic !== topic.value) || !matches;
    if (!row.hidden) count++;
  }
  result.textContent = count ? '共 ' + count + ' 道题' : '没有匹配的题目，请更换关键词或专题。';
}
query.addEventListener('input', filterProblems);
topic.addEventListener('change', filterProblems);
filterProblems();

function selectMonth(month) {
  for (const row of lectures) row.hidden = Boolean(month && row.id.slice(13, 15) !== month);
  for (const btn of months.children) btn.setAttribute('aria-pressed', String(btn.dataset.month === month));
}
for (const month of ['', ...new Set(lectures.map(row => row.querySelector('time').dateTime.substring(5, 7)))]) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.dataset.month = month;
  btn.textContent = month ? Number(month) + ' 月' : '全部月份';
  btn.addEventListener('click', () => selectMonth(month));
  months.append(btn);
}
selectMonth('');

function route(move) {
  const anchor = location.hash.slice(1);
  const target = document.getElementById(anchor);
  const section = target?.closest('.chapter') || chapters[0];
  for (const chapter of chapters) chapter.hidden = chapter !== section;
  for (const link of navigation) {
    if (link.dataset.section === section.id) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  if (target instanceof HTMLDetailsElement) {
    if (target.matches('.problem') && target.hidden) {
      topic.value = ''; query.value = ''; filterProblems();
    }
    if (target.matches('.lecture') && target.hidden) selectMonth('');
    target.open = true;
    for (let parent = target.parentElement.closest('details'); parent; parent = parent.parentElement.closest('details')) parent.open = true;
  }
  if (move && target) requestAnimationFrame(() => {
    if (target.id === 'top') window.scrollTo(0, 0);
    else target.scrollIntoView({block:'start'});
  });
}
window.addEventListener('hashchange', () => route(true));
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link && link.hash && link.hash === location.hash) route(true);
});
route(Boolean(location.hash));

document.querySelectorAll('[data-sample]').forEach(btn => {
  btn.addEventListener('click', () => {
    for (const plot of document.querySelectorAll('.plot')) plot.hidden = plot.dataset.n !== btn.dataset.sample;
    for (const other of document.querySelectorAll('[data-sample]')) other.setAttribute('aria-pressed', String(other === btn));
  });
});
