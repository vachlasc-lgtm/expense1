const CATEGORIES = ['ΕΝΟΙΚΙΑ','ΑΔΕΙΑ','ΕΞΟΔΑ ΟΙΚΟΠΕΔΟΥ','ΧΩΜΑΤΟΥΡΓΙΚΑ','ΜΠΕΤΑ ΕΡΓΑΣΙΑ','ΜΠΕΤΑ ΥΛΙΚΑ','ΟΠΛΙΣΜΟΣ ΕΡΓΑΣΙΑ','ΟΠΛΙΣΜΟΣ ΥΛΙΚΑ','ΚΤΙΣΙΜΑΤΑ','ΕΡΓΑΤΕΣ','ΗΛΕΚΤΡΟΛΟΓΙΚΑ ΕΡΓΑΣΙΑ','ΗΛΕΚΤΡΟΛΟΓΙΚΑ ΥΛΙΚΑ','ΥΔΡΑΥΛΙΚΟΣ','ΥΔΡΑΥΛΙΚΟΣ ΕΡΓΑΣΙΑ','ΕΝΔΟΔΑΠΕΔΙΑ','ΤΖΑΚΙΑ','ΣΟΒΑΔΕΣ ΕΡΓΑΣΙΑ','ΘΕΡΜΟΠΡΟΣΟΨΗ','ΠΛΑΚΑΣ','ΠΛΑΚΑΚΙΑ-ΕΙΔΗ ΥΓΙΕΙΝΗΣ','ΜΑΡΜΑΡΑΣ','ΜΑΡΜΑΡΑ ΥΛΙΚΑ','ΠΑΤΩΜΑΤΑ','ΠΑΤΩΜΑΤΑ ΥΛΙΚΑ','ΧΡΩΜΑΤΙΣΜΟΙ','ΧΡΩΜΑΤΙΣΜΟΙ ΥΛΙΚΑ','ΚΕΡΑΙΑ-ΘΥΡΟΤΗΛΕΟΡΑΣΗ','ΓΚΑΡΑΖΟΠΟΡΤΕΣ','ΕΡΓΑΣΙΑ ΣΙΔΕΡΑ','ΠΟΡΤΕΣ ΕΣΩΤΕΡΙΚΕΣ','ΚΟΥΦΩΜΑΤΑ ΕΞΩΤΕΡΙΚΑ','ΚΟΥΖΙΝΕΣ','ΝΤΟΥΛΑΠΕΣ','ΙΚΑ','ΚΑΔΟΙ','ΜΟΝΩΣΕΙΣ','ΠΕΡΙΒΑΛΛΩΝ ΧΩΡΟΣ','ΣΥΜΒΟΛΑΙΑ','ΔΙΑΦΟΡΑ','ΑΡΧΑΙΟΛΟΓΙΑ','ΥΛΙΚΑ ΟΙΚΟΔΟΜΩΝ ΓΕΝΙΚΑ','Ο.Κ.Ω.','ΕΦΟΡΕΙΑ','ΕΛΕΓΧΟΙ','ΑΝΕΛΚΥΣΤΗΡΑΣ','ΛΟΓΙΣΤΗΣ','ΓΥΨΟΣΑΝΙΔΕΣ-ΓΥΨΙΝΑ','ΣΙΔΕΡΑ ΥΛΙΚΑ'];

let projects = JSON.parse(localStorage.getItem('projects')) || ['Πολυκατοικία','Κατοικίες','Ρόδου 2α','Ήβης 14'];
let entries = JSON.parse(localStorage.getItem('entries')) || [];
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const fmt = d => d.split('-').reverse().join('/');
const money = n => n.toLocaleString('el-GR', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' €';

function save() {
  localStorage.setItem('projects', JSON.stringify(projects));
  localStorage.setItem('entries', JSON.stringify(entries));
}

function fill(sel, items, withAll) {
  const keep = sel.value;
  sel.innerHTML = (withAll ? '<option value="">Όλα</option>' : '') + items.map(i => `<option>${esc(i)}</option>`).join('');
  if (keep) sel.value = keep;
}

function fillAll() {
  fill($('project'), projects);
  fill($('category'), CATEGORIES);
  fill($('fProject'), projects, true);
  fill($('fCategory'), CATEGORIES, true);
}

function filtered() {
  const p = $('fProject').value, c = $('fCategory').value;
  return entries.filter(e => (!p || e.project === p) && (!c || e.category === c));
}

function render() {
  let tin = 0, tout = 0;
  $('rows').innerHTML = filtered().map(e => {
    const isIn = e.type === 'Έσοδο';
    if (isIn) tin += e.amount; else tout += e.amount;
    return `<tr class="${isIn ? 'in' : 'out'}"><td>${e.type}</td><td>${esc(e.project)}</td><td>${e.category}</td><td>${fmt(e.date)}</td><td>${esc(e.desc)}</td><td>${money(e.amount)}</td><td><button aria-label="Διαγραφή" onclick="del(${e.id})">x</button></td></tr>`;
  }).join('');
  $('tIn').textContent = money(tin);
  $('tOut').textContent = money(tout);
  $('tBal').textContent = money(tin - tout);
}

function del(id) {
  if (!confirm('Διαγραφή εγγραφής;')) return;
  entries = entries.filter(e => e.id !== id);
  save();
  render();
}

function today() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

$('form').addEventListener('submit', ev => {
  ev.preventDefault();
  entries.push({
    id: Date.now(), type: $('type').value, project: $('project').value,
    category: $('category').value, date: $('date').value,
    desc: $('desc').value, amount: parseFloat($('amount').value)
  });
  save();
  $('desc').value = '';
  $('amount').value = '';
  render();
});

$('addProject').addEventListener('click', () => {
  const name = (prompt('Όνομα νέου έργου:') || '').trim();
  if (name && !projects.includes(name)) {
    projects.push(name);
    save();
    fillAll();
  }
});

$('fProject').addEventListener('change', render);
$('fCategory').addEventListener('change', render);

$('export').addEventListener('click', () => {
  const rows = [['Κατηγορία', 'Έργο', 'Ημερομηνία', 'Αιτιολογία', 'Ποσό']];
  filtered().forEach(e => rows.push([e.category, e.project, fmt(e.date), e.desc, e.type === 'Έσοδο' ? e.amount : -e.amount]));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'Έξοδα');
  XLSX.writeFile(wb, 'exoda-ergon.xlsx');
});

$('date').value = today();
fillAll();
render();
