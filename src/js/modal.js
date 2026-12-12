import { parseCoords } from './coords';

function createModal(contentEl) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  const box = document.createElement('div');
  box.className = 'modal';
  box.append(contentEl);
  overlay.append(box);
  document.body.append(overlay);
  return () => overlay.remove();
}

export function showMessage(text) {
  return new Promise((resolve) => {
    const c = document.createElement('div');
    const p = document.createElement('p');
    p.textContent = text;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'OK';
    c.append(p, btn);

    const close = createModal(c);
    btn.onclick = () => {
      close();
      resolve();
    };
  });
}

export function askCoords() {
  return new Promise((resolve) => {
    const form = document.createElement('form');
    form.noValidate = true;

    const text = document.createElement('p');
    text.textContent =
      'Не удалось определить местоположение. Введите координаты вручную (широта и долгота через запятую).';

    const input = document.createElement('input');
    input.name = 'coords';
    input.placeholder = '51.50851, -0.12572';
    input.autocomplete = 'off';

    const err = document.createElement('div');
    err.className = 'error';

    const buttons = document.createElement('div');
    buttons.className = 'buttons';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.textContent = 'Отмена';

    const okBtn = document.createElement('button');
    okBtn.type = 'submit';
    okBtn.textContent = 'OK';

    buttons.append(cancelBtn, okBtn);
    form.append(text, input, err, buttons);

    const close = createModal(form);
    input.focus();

    form.onsubmit = (e) => {
      e.preventDefault();
      try {
        const coords = parseCoords(input.value);
        close();
        resolve(coords);
      } catch (ex) {
        input.classList.add('invalid');
        err.textContent = ex.message;
      }
    };

    input.oninput = () => {
      input.classList.remove('invalid');
      err.textContent = '';
    };

    cancelBtn.onclick = () => {
      close();
      resolve(null);
    };
  });
}