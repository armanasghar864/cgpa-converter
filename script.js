const $ = (id) => document.getElementById(id);
const cgpa = $('cgpa'), scale = $('scale'), result = $('result'), note = $('result-note');
const methodInputs = [...document.querySelectorAll('input[name="method"]')];
const STORAGE_KEY = 'cgpa-converter-profiles-v1';
let profiles = loadProfiles();

function loadProfiles(){ try { const v=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]'); return Array.isArray(v)?v:[]; } catch { return []; } }
function persist(){ localStorage.setItem(STORAGE_KEY,JSON.stringify(profiles)); }
function selectedMethod(){ return methodInputs.find(x=>x.checked)?.value || 'general'; }
function refreshProfileSelect(){
  const select=$('profile-select'); select.innerHTML='';
  if(!profiles.length){ const opt=document.createElement('option');opt.value='';opt.textContent='No saved profiles — add one below';select.append(opt); }
  profiles.forEach((p,i)=>{const opt=document.createElement('option');opt.value=String(i);opt.textContent=p.name;select.append(opt);});
}
function setMethodUI(){
  const m=selectedMethod();
  document.querySelectorAll('.method').forEach(el=>el.classList.toggle('active',el.dataset.method===m));
  $('university-panel').classList.toggle('hidden',m!=='university');
  $('custom-panel').classList.toggle('hidden',m!=='custom');
  calculate();
}
function calculate(){
  const max=Number(scale.value), value=Number(cgpa.value), method=selectedMethod();
  $('cgpa').max=String(max); $('cgpa-help').textContent=`Enter a value from 0 to ${max}.`;
  const error=$('error'); error.textContent='';
  if(cgpa.value.trim()==='' || !Number.isFinite(value) || value<0 || value>max){
    result.innerHTML='—<span>%</span>';note.textContent='Enter a valid CGPA within the selected scale.';return;
  }
  let multiplier,offset,label;
  if(method==='general'){multiplier=100/max;offset=0;label='General proportional estimate — not an official equivalence.';}
  else if(method==='custom'){multiplier=Number($('custom-mult').value);offset=Number($('custom-offset').value);label='Custom formula entered by you.';}
  else{
    const idx=Number($('profile-select').value), p=profiles[idx];
    if(!p){result.innerHTML='—<span>%</span>';note.textContent='Add or select a university profile to continue.';return;}
    multiplier=p.multiplier;offset=p.offset;label=`Profile: ${p.name} — user-entered rule, not verified.`;
  }
  if(!Number.isFinite(multiplier)||!Number.isFinite(offset)){result.innerHTML='—<span>%</span>';note.textContent='Enter valid numeric formula values.';return;}
  const percentage=value*multiplier+offset;
  if(percentage<0 || percentage>100){result.innerHTML='—<span>%</span>';note.textContent='This formula gives a result outside 0–100%. Check the formula.';return;}
  result.innerHTML=`${percentage.toFixed(2)}<span>%</span>`;note.textContent=label;
}
methodInputs.forEach(x=>x.addEventListener('change',setMethodUI));
[cgpa,scale,$('custom-mult'),$('custom-offset'),$('profile-select')].forEach(el=>el.addEventListener('input',calculate));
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
  const plain=result.textContent.replace('%','')+'%';
  if(plain==='—%') return;
  try{await navigator.clipboard.writeText(`CGPA: ${cgpa.value}/${scale.value}\nPercentage: ${plain}\nMethod: ${note.textContent}`);$('copy-result').textContent='Copied!';setTimeout(()=>$('copy-result').textContent='Copy result',1400);}
  catch{alert('Copy is not available in this browser. Please copy the result manually.');}
});
$('reset').addEventListener('click',()=>{cgpa.value='';scale.value='4';methodInputs[0].checked=true;$('custom-mult').value='25';$('custom-offset').value='0';setMethodUI();cgpa.focus();});
$('year').textContent=new Date().getFullYear();
refreshProfileSelect();setMethodUI();