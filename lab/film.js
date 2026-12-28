/* A local continuity review. Approving the match creates a handoff, never a release. */
(() => {
  const el = id => document.getElementById(id);
  const frames = el('frames');
  const note = el('film-note');
  const result = el('film-result');
  const action = el('film-action');
  const answers = el('answers');
  let stage = 'inspect';
  const steps = {
    inspect:['What changed in the cut?', ''],
    found:['Good catch. The mug stays still, but its handle jumps from right to left. Match the pickup to the master shot.', 'Match the handle →'],
    fixed:['The handle now stays on the right. Check the corrected pickup against shot 03 before signing off.', 'Approve this match'],
    ready:['Match approved. The shot list and revision note are ready for the editor.', '']
  };
  function show(next) {
    stage = next;
    const [line, label] = steps[stage];
    note.textContent = line;
    answers.hidden = next !== 'inspect';
    action.textContent = label;
    action.hidden = !label;
    el('film-again').hidden = next === 'inspect';
    frames.dataset.stage = stage;
    const corrected = next === 'fixed' || next === 'ready';
    el('frame-b').setAttribute('aria-label', 'Close-up. The handle points '+(corrected?'right.':'left.'));
    el('take').textContent = corrected ? '04B · Matched' : '04A · Pickup';
    result.hidden = next !== 'ready';
    if (next === 'ready') {Lab.complete(); result.focus();}
    else if(label) action.focus({preventScroll:true});
    else el('handle').focus({preventScroll:true});
  }
  el('handle').onclick = () => show('found');
  el('level').onclick = () => {note.textContent='The coffee is the same distance below the rim. Check the silhouette.';};
  el('sky').onclick = () => {note.textContent='The sun is still on the left. Compare the two sides of the mug.';};
  action.onclick = () => {
    if (stage === 'found') show('fixed');
    else if(stage === 'fixed') show('ready');
  };
  el('film-again').onclick = () => show('inspect');
})();
