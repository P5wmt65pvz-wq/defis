/* L'arrivée, telle qu'on la vit : le prénom, la créature, la promesse, puis la visite.
   {pompes:0} pour ne pas prendre le défi pompes ; {seances:n} (0 par défaut) ; {visite:1} pour ne pas la passer ; {crea:'pepin'}. */
module.exports = async (p, nom, { pompes = 1, seances = 0, visite = 0, crea = '' } = {}) => {
  await p.fill('#bNom', nom); await p.click('#bGo');
  await p.waitForFunction(() => document.getElementById('dBienvenue').dataset.p === '2');
  if (crea) await p.click('#bCrea label:has([value=' + crea + '])');
  await p.click('#bGo');
  await p.waitForFunction(() => document.getElementById('dBienvenue').dataset.p === '3');
  for (let i = 2; i > seances; i--) await p.click('#bMoins');
  for (let i = 2; i < seances; i++) await p.click('#bPlus');
  if (pompes) await p.click('label:has(#bPompes)');
  await p.click('#bGo');
  await p.waitForFunction(() => !document.getElementById('dBienvenue').open);
  if (!visite) await p.click('#gPasser');
};
