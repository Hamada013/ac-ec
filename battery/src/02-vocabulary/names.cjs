// name -> first كلمة key with that exact name (voc only)
const fs=require('fs');const L=fs.readFileSync(__dirname+'/../lib.tsv','utf8').trim().split('\n').map(l=>l.split('\t'));
module.exports=n=>{const r=L.find(([k,v])=>k.startsWith('voc:')&&v===n);return r?r[0]:null;};
