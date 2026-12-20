const $ = (id) => document.getElementById(id);
const cgpa = $('cgpa'), scale = $('scale'), result = $('result'), note = $('result-note');
const methodInputs = [...document.querySelectorAll('input[name="method"]')];
const directionInputs = [...document.querySelectorAll('input[name="direction"]')];
const STORAGE_KEY = 'cgpa-converter-profiles-v1';
let profiles = loadProfiles();

function loadProfiles(){ try { const v=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]'); return Array.isArray(v)?v:[]; } catch { return []; } }
function persist(){ localStorage.setItem(STORAGE_KEY,JSON.stringify(profiles)); }
function selectedMethod(){ return methodInputs.find(x=>x.checked)?.value || 'general'; }
function selectedDirection(){ return directionInputs.find(x=>x.checked)?.value || 'forward'; }
function getMax(){ return scale.value==='other' ? Number($('custom-scale').value) : Number(scale.value); }
function refreshProfileSelect(){
  const select=$('profile-select'); select.innerHTML='';
  if(!profiles.length){ const opt=document.createElement('option');opt.value='';opt.textContent='No saved profiles — add one below';select.append(opt); }
  profiles.forEach((p,i)=>{const opt=document.createElement('option');opt.value=String(i);opt.textContent=p.name;select.append(opt);});
}
function setMethodUI(){
  const rev=selectedDirection()==='reverse';
  if(rev && selectedMethod()==='german') methodInputs[0].checked=true; // German grade only works from CGPA
  const m=selectedMethod();
  document.querySelectorAll('.method[data-method]').forEach(el=>el.classList.toggle('active',el.dataset.method===m));
  document.querySelectorAll('.method[data-dir]').forEach(el=>el.classList.toggle('active',el.dataset.dir===(rev?'reverse':'forward')));
  const germanCard=document.querySelector('.method[data-method="german"]');
  if(germanCard) germanCard.classList.toggle('hidden',rev);
  $('university-panel').classList.toggle('hidden',m!=='university');
  $('custom-panel').classList.toggle('hidden',m!=='custom');
  $('german-panel').classList.toggle('hidden',m!=='german');
  $('result-label').textContent = rev ? 'YOUR ESTIMATED CGPA' : (m==='german' ? 'YOUR ESTIMATED GERMAN GRADE' : 'YOUR CONVERTED PERCENTAGE');
  $('result-symbol').textContent = rev ? 'CG' : (m==='german' ? 'DE' : '%');
  $('cgpa-label').textContent = rev ? 'Your percentage' : 'Your CGPA';
  cgpa.placeholder = rev ? 'e.g. 87.5' : 'e.g. 3.50';
  calculate();
}
function calculate(){
  const rev=selectedDirection()==='reverse', method=selectedMethod();
  const unit = (rev || method==='german') ? '' : '%';
  const dash=(msg)=>{ result.innerHTML=`—<span>${unit}</span>`; note.textContent=msg; };
  $('error').textContent='';
  const customScale = scale.value==='other';
  $('custom-scale-field').classList.toggle('hidden',!customScale);
  const max=getMax(), value=Number(cgpa.value);
  const maxValid=Number.isFinite(max) && max>0 && max<=100;
  cgpa.max = rev ? '100' : (maxValid ? String(max) : '');
  $('cgpa-help').textContent = rev ? 'Enter a percentage from 0 to 100.' : (maxValid ? `Enter a value from 0 to ${max}.` : 'Enter your maximum CGPA first.');
  if(!maxValid){ dash('Enter the maximum CGPA of your scale (more than 0 and up to 100).'); return; }
  if(cgpa.value.trim()===''){ dash(rev ? 'Enter your percentage to see the result.' : 'Enter your CGPA to see the result.'); return; }
  if(!Number.isFinite(value) || value<0 || value>(rev?100:max)){
    dash(rev ? 'Enter a valid percentage from 0 to 100.' : 'Enter a valid CGPA within the selected scale.'); return;
  }

  if(!rev && method==='german'){
    const minInput=$('german-min').value.trim(), min=Number(minInput);
    if(minInput==='' || !Number.isFinite(min) || min<0 || min>=max){ dash('Enter the minimum passing CGPA (it must be below the maximum).'); return; }
    if(value<min){ dash('This CGPA is below the minimum passing CGPA you entered.'); return; }
    // Modified Bavarian formula: German grade = 1 + 3 × (max − your grade) / (max − minimum passing grade)
    const grade=1+3*(max-value)/(max-min);
    const truncated=Math.floor(grade*10+1e-9)/10; // cut after one decimal place, not rounded
    result.innerHTML=`${truncated.toFixed(1)}<span>${unit}</span>`;
    const rounded=Math.round(grade*10+1e-9)/10;
    note.textContent = rounded!==truncated
      ? `Modified Bavarian formula. This tool cuts the second decimal; if your university rounds instead, it is ${rounded.toFixed(1)}. An estimate, not official.`
      : 'Modified Bavarian formula — an estimate, not an official conversion.';
    return;
  }

  let multiplier,offset,label;
  if(method==='general'){multiplier=100/max;offset=0;label='General proportional estimate — not an official equivalence.';}
  else if(method==='custom'){multiplier=Number($('custom-mult').value);offset=Number($('custom-offset').value);label='Custom formula entered by you.';}
  else{
    const idx=Number($('profile-select').value), p=profiles[idx];
    if(!p){ dash('Add or select a university profile to continue.'); return; }
    multiplier=p.multiplier;offset=p.offset;label=`Profile: ${p.name} — user-entered rule, not verified.`;
  }
  if(!Number.isFinite(multiplier)||!Number.isFinite(offset)){ dash('Enter valid numeric formula values.'); return; }

  if(rev){
    if(multiplier===0){ dash('The multiplier cannot be 0 when converting a percentage to a CGPA.'); return; }
    const grade=(value-offset)/multiplier;
    if(!Number.isFinite(grade) || grade<0 || grade>max){ dash(`This formula gives a CGPA outside 0–${max}. Check the formula.`); return; }
    result.innerHTML=`${grade.toFixed(2)}<span>${unit}</span>`;note.textContent=label;
    return;
  }

  const percentage=value*multiplier+offset;
  if(percentage<0 || percentage>100){ dash('This formula gives a result outside 0–100%. Check the formula.'); return; }
  result.innerHTML=`${percentage.toFixed(2)}<span>%</span>`;note.textContent=label;
}
methodInputs.forEach(x=>x.addEventListener('change',setMethodUI));
directionInputs.forEach(x=>x.addEventListener('change',()=>{cgpa.value='';setMethodUI();}));
[cgpa,scale,$('custom-scale'),$('custom-mult'),$('custom-offset'),$('german-min'),$('profile-select')].forEach(el=>el.addEventListener('input',calculate));
$('profile-select').addEventListener('change',calculate);
$('add-profile').addEventListener('click',()=>{$('profile-form').classList.toggle('hidden');$('profile-name').focus();});
$('save-profile').addEventListener('click',()=>{
  const name=$('profile-name').value.trim(), multiplier=Number($('profile-mult').value), offset=Number($('profile-offset').value);
  if(!name || !Number.isFinite(multiplier)||!Number.isFinite(offset)){alert('Please enter a profile name and valid numeric formula values.');return;}
  if(multiplier<0 || multiplier>1000 || offset< -100 || offset>100){alert('Please check the multiplier and offset values.');return;}
  profiles.push({name,multiplier,offset});persist();refreshProfileSelect();$('profile-select').value=String(profiles.length-1);$('profile-form').classList.add('hidden');$('profile-name').value='';calculate();
});
$('delete-profile').addEventListener('click',()=>{
  const idx=Number($('profile-select').value);
  if(!profiles.length || !Number.isInteger(idx) || !profiles[idx]) return;
  if(confirm(`Delete the profile "${profiles[idx].name}"?`)){profiles.splice(idx,1);persist();refreshProfileSelect();calculate();}
});
$('copy-result').addEventListener('click',async()=>{
  const rev=selectedDirection()==='reverse', german=selectedMethod()==='german';
  const plain=result.textContent.replace('%','').trim();
  if(plain==='—') return;
  const max=getMax();
  const text = rev
    ? `Percentage: ${cgpa.value}%\nEstimated CGPA: ${plain}/${max}\nMethod: ${note.textContent}`
    : `CGPA: ${cgpa.value}/${max}\n${german ? `German grade: ${plain}` : `Percentage: ${plain}%`}\nMethod: ${note.textContent}`;
  try{await navigator.clipboard.writeText(text);$('copy-result').textContent='Copied!';setTimeout(()=>$('copy-result').textContent='Copy result',1400);}
  catch{alert('Copy is not available in this browser. Please copy the result manually.');}
});
$('reset').addEventListener('click',()=>{
  cgpa.value='';scale.value='4';$('custom-scale').value='';
  directionInputs[0].checked=true;methodInputs[0].checked=true;
  $('custom-mult').value='25';$('custom-offset').value='0';$('german-min').value='';
  setMethodUI();cgpa.focus();
});
$('year').textContent=new Date().getFullYear();
refreshProfileSelect();setMethodUI();
