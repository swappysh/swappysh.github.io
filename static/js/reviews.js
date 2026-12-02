// "What people say": group filters and the feedback form. The form posts to
// the reviews Worker, which keeps each entry pending until the owner approves it.
(function () {
  'use strict';

  var filterButtons = Array.prototype.slice.call(document.querySelectorAll('.reviews-filters [data-filter]'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.review-card'));

  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var filter = button.dataset.filter;
      filterButtons.forEach(function (other) {
        var on = other === button;
        other.classList.toggle('active', on);
        other.setAttribute('aria-pressed', String(on));
      });
      cards.forEach(function (card) {
        var tags = (card.dataset.tags || '').split(' ');
        card.hidden = filter !== 'all' && tags.indexOf(filter) === -1;
      });
    });
  });

  var form = document.getElementById('review-form');
  var status = document.getElementById('review-status');
  if (!form || !status) return;
  var api = (form.dataset.api || '').replace(/\/$/, '');
  var send = form.querySelector('.review-form__send');

  function setStatus(message, state) {
    status.textContent = message;
    if (state) status.dataset.state = state;
    else status.removeAttribute('data-state');
  }

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    var fields = form.elements;
    var relation = fields.relation.value.trim();
    var text = fields.text.value.trim();
    if (!relation || !text) {
      setStatus('Please say how you know me and write a few words.', 'error');
      (relation ? fields.text : fields.relation).focus();
      return;
    }
    if (!api) {
      setStatus('The form is not connected yet.', 'error');
      return;
    }

    var body = {
      name: fields.name.value.trim(),
      anonymous: fields.anonymous.checked,
      relation: relation,
      text: text,
      workAgain: fields.workAgain.checked,
      hangAgain: fields.hangAgain.checked,
      tags: Array.prototype.slice.call(form.querySelectorAll('input[name="tags"]:checked')).map(function (input) {
        return input.value;
      }),
      public: fields.public.checked,
      website: fields.website.value
    };

    send.disabled = true;
    setStatus('sending…');
    try {
      var response = await fetch(api + '/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      var data = await response.json().catch(function () { return {}; });
      if (!response.ok) throw new Error(data.error || 'Sending failed. Try again later.');
      form.reset();
      setStatus(body.public
        ? 'Thank you. It shows here once I approve it.'
        : 'Thank you. Only I will read it.', 'done');
    } catch (error) {
      setStatus(error instanceof TypeError ? 'Could not reach the server. Try again later.' : error.message, 'error');
    } finally {
      send.disabled = false;
    }
  });
})();
