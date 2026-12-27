/* System design section, shared by both views (/ and /particles/).
   Fills #blueprint (architecture explorer) and #failures (what happens when a call goes wrong).
   Everything here is a textbook example: an online shop taking an order. */
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PARTS = [
    { id: 'api', name: 'API', sub: 'answers at once', does: 'Checks the order, saves it and replies straight away. Slow work happens later.', without: 'One slow dependency keeps every customer waiting on a spinner.', ideas: ['Clear contracts', 'Idempotency keys', 'Rate limits'] },
    { id: 'db', name: 'Database', sub: 'order + outbox', does: 'Saves the order and the message about it in one transaction, so they can never disagree.', without: 'An order exists that nobody was told about, or a message goes out for an order that was never saved.', ideas: ['Transactional outbox', 'Tenant isolation', 'Audit trail'] },
    { id: 'queue', name: 'Queue', sub: 'absorbs spikes', does: 'Holds the work until someone is free. A busy minute makes the line longer but breaks nothing.', without: 'A sudden rush hits every service behind the API at the same moment.', ideas: ['Topics and sessions', 'Ordering per customer', 'Back-pressure'] },
    { id: 'workers', name: 'Workers', sub: 'scale out', does: 'Take messages from the queue and do the slow work. Add more when the line grows. Running one message twice is harmless.', without: 'A message delivered twice becomes a customer charged twice.', ideas: ['Idempotent handlers', 'Retry with backoff', 'Horizontal scaling'] },
    { id: 'out', name: 'Outside service', sub: 'will fail one day', does: 'Every call has a time limit. After repeated failures the calls stop for a while, so the other side can recover.', without: 'Someone else\u2019s outage becomes yours.', ideas: ['Timeouts', 'Circuit breaker', 'Signed webhooks'] },
    { id: 'dlq', name: 'Dead-letter queue', sub: 'nothing is lost', does: 'Messages that keep failing are set aside with the reason, then replayed once the cause is fixed.', without: 'One bad message blocks the line, or quietly disappears.', ideas: ['Poison messages', 'Replay', 'Grouped errors'] },
    { id: 'watch', name: 'Monitoring', sub: 'one useful alert', does: 'Watches how old the queue is and how often work fails. It alerts on new problems, not on every failed record.', without: 'You hear about the outage from a customer.', ideas: ['Metrics', 'Structured logs', 'Alert grouping'] },
  ];
  const map = document.getElementById('blueprint');
  if (map) {
    map.innerHTML = `<div class="bp-map" role="group" aria-label="Parts of the system">${PARTS.map((p, i) => `<button type="button" class="bp-node bp-${p.id}" data-i="${i}"><b>${p.name}</b><span>${p.sub}</span></button>`).join('')}
      <i class="bp-line l1"></i><i class="bp-line l2"></i><i class="bp-line l3"></i><i class="bp-line l4"></i><i class="bp-line down l5"></i><i class="bp-line down l6"></i></div>
      <div class="bp-info" aria-live="polite"></div>`;
    const info = map.querySelector('.bp-info'), nodes = [...map.querySelectorAll('.bp-node')];
    const show = i => {
      const p = PARTS[i];
      nodes.forEach((n, k) => n.setAttribute('aria-pressed', String(k === i)));
      info.innerHTML = `<div><h4>${p.name}</h4><p>${p.does}</p></div><div><h4>Without it</h4><p>${p.without}</p></div><div><h4>Ideas used</h4><ul>${p.ideas.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
    };
    map.addEventListener('click', e => { const n = e.target.closest('.bp-node'); if (n) show(+n.dataset.i); });
    show(2);
  }

  const DAYS = [
    { name: 'Everything works', steps: [
      ['Saved', 'The order is written down before anything else happens.', 'idle'],
      ['Sent', 'The shop asks the payment company to charge the card.', 'main'],
      ['Paid', 'The payment company says yes.', 'good'],
      ['Shipped', 'The rest of the shop hears about it.', 'good']], tally: ['Once', 'Once', 'Order ships'] },
    { name: 'The payment company goes silent', steps: [
      ['Saved', 'The order is written down first, as always.', 'idle'],
      ['Sent', 'The request goes out, then nothing comes back.', 'main'],
      ['Wait', 'The charge may have worked. Sending it again could charge the customer twice.', 'warn'],
      ['Check', 'So the shop asks what happened instead of guessing.', 'main'],
      ['Paid', 'It had worked. The order carries on.', 'good']], tally: ['Once', 'Once', 'No double charge'] },
    { name: 'The payment company is too busy', steps: [
      ['Saved', 'The order is written down first, as always.', 'idle'],
      ['Refused', 'The answer is clear: too many requests, nothing was charged.', 'warn'],
      ['Retry', 'Nothing happened, so trying again is safe. The shop waits a little longer each time.', 'main'],
      ['Paid', 'A later attempt goes through.', 'good']], tally: ['Until accepted', 'Once', 'Order ships, a bit late'] },
    { name: 'The same click arrives twice', steps: [
      ['Saved', 'The first click creates the order.', 'idle'],
      ['Seen', 'The second click carries the same order number, so it is recognised.', 'main'],
      ['Paid', 'Both clicks get the same answer.', 'good']], tally: ['Once', 'Once', 'One order, not two'] },
  ];
  const box = document.getElementById('failures');
  if (box) {
    box.innerHTML = `<div class="fl-ask"><h3>Now break it. The shop charges a card, and:</h3><div class="fl-days">${DAYS.map((d, i) => `<button type="button" data-i="${i}">${d.name}</button>`).join('')}</div></div><ol class="fl-steps" aria-live="polite"></ol><dl class="fl-tally"></dl>`;
    const show = n => {
      box.querySelectorAll('.fl-days button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
      box.querySelector('.fl-steps').innerHTML = DAYS[n].steps.map(([s, t, c], i) => `<li class="${c}" style="animation-delay:${calm ? 0 : i * .2}s"><b>${s}</b><span>${t}</span></li>`).join('');
      box.querySelector('.fl-tally').innerHTML = ['Charge requested', 'Customer charged', 'Result'].map((k, i) => `<div><dt>${k}</dt><dd>${DAYS[n].tally[i]}</dd></div>`).join('');
    };
    box.querySelector('.fl-days').addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); });
    show(1);
  }
}
