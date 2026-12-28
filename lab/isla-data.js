// One set of fictional observations powers the campaign exercise and the gallery.
(function(root){
  'use strict';
  const ads=[
    {name:'A · The bay',art:'place',spend:9000,views:85000,engagement:7.8,leads:18,stays:3},
    {name:'B · Room 07',art:'detail',spend:6000,views:24000,engagement:4.5,leads:24,stays:4},
    {name:'C · Weekend',art:'end',spend:7200,views:18000,engagement:3.2,leads:12,stays:6}
  ];
  const budget=6000;
  function results(metric){
    if (!['leads','stays'].includes(metric))throw new Error('Unknown campaign objective');
    const rows=ads.map(ad=>{
      const price=ad.spend/ad[metric];
      return {price,estimate:budget/price};
    });
    const lowest=Math.min(...rows.map(r=>r.price));
    return {rows,winner:rows.findIndex(r=>r.price===lowest)};
  }
  const api={budget,ads,results};
  if(typeof module==='object' && module.exports)module.exports=api;
  else root.IslaData=api;
})(globalThis);
