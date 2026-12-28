// Paste your Apps Script web app URL (ends in /exec)
const API_URL = 'https://script.google.com/macros/s/AKfycbyV-V9Iet39Zb5lUPIpx8yNn7zxn-R6fFf9b6lsZveHRhs3de2wRxB5ciRehABZdjm7/exec';

const $ = id => document.getElementById(id);
const driveId = url => (String(url).match(/[-\w]{25,}/) || [])[0];

async function verify(number) {
  $('result').hidden = true;
  $('msg').textContent = 'Checking…';
  $('btn').disabled = true;
  try {
    const res = await fetch(API_URL + '?cert=' + encodeURIComponent(number));
    const data = await res.json();
    if (data.found) show(data.record);
    else $('msg').textContent = 'No record matches ' + number + '. Check the number and try again.';
  } catch (e) {
    $('msg').textContent = 'Could not reach the records. Check your internet connection and try again.';
  }
  $('btn').disabled = false;
}

function show(r) {
  $('msg').textContent = '';
  const valid = r.status.toUpperCase() === 'ACTIVE';
  $('status').textContent = valid ? 'Listed in our internal training register' : 'Record not active: ' + (r.status || 'no status');
  $('status').className = valid ? '' : 'bad';
  $('name').textContent = r.name;
  $('details').replaceChildren();
  [['Record number', r.number], ['Course', r.course], ['Training provider', r.organization], ['Date issued', r.date]]
    .forEach(([k, v]) => {
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = k; dd.textContent = v;
      $('details').append(dt, dd);
    });
  const photo = driveId(r.photo), file = driveId(r.certificate);
  $('photo').hidden = !photo;
  if (photo) $('photo').src = 'https://drive.google.com/thumbnail?id=' + photo + '&sz=w600';
  $('view').hidden = $('frame').hidden = !(file && valid);
  if (file && valid) {
    $('view').href = 'https://drive.google.com/file/d/' + file + '/view';
    $('frame').src = 'https://drive.google.com/file/d/' + file + '/preview';
  }
  $('result').hidden = false;
}

$('search').addEventListener('submit', e => {
  e.preventDefault();
  verify($('cert').value.trim().toUpperCase());
});

// Opens a result directly from a QR code link: index.html?cert=NUMBER
const fromLink = new URLSearchParams(location.search).get('cert');
if (fromLink) { $('cert').value = fromLink; verify(fromLink.trim().toUpperCase()); }
