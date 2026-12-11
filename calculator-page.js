const areaInput=document.querySelector('#carpet-area');
const areaOutput=document.querySelector('#area-output');
const lowOutput=document.querySelector('#estimate-low');
const highOutput=document.querySelector('#estimate-high');
const summaryOutput=document.querySelector('#estimate-summary');
const quoteLink=document.querySelector('#guide-quote');
let packageRate=1199,packageName='Basic',propertyName='3BHK',scopeName='Full home',scopeFactor=1;
const rupees=value=>'₹'+Math.round(value).toLocaleString('en-IN');
function updateGuide(){
  const area=Number(areaInput.value),base=area*packageRate*scopeFactor;
  lowOutput.textContent=rupees(base*.9);
  highOutput.textContent=rupees(base*1.1);
  areaOutput.textContent=area.toLocaleString('en-IN');
  summaryOutput.textContent=`${packageName} package · ${propertyName} · ${scopeName} · ${area.toLocaleString('en-IN')} sq. ft.`;
  const message=`Hello SC Design Studio, please share a precise interior estimate. Carpet area: ${area} sq. ft.; package: ${packageName}; property: ${propertyName}; scope: ${scopeName}. Indicative range: ${rupees(base*.9)}–${rupees(base*1.1)}.`;
  quoteLink.href=`https://wa.me/917095768331?text=${encodeURIComponent(message)}`;
  const progress=(area-Number(areaInput.min))/(Number(areaInput.max)-Number(areaInput.min))*100;
  areaInput.style.setProperty('--range-progress',`${progress}%`);
}
areaInput.addEventListener('input',updateGuide);
document.querySelectorAll('.package-option').forEach(button=>button.addEventListener('click',()=>{
  document.querySelectorAll('.package-option').forEach(option=>{option.classList.remove('selected');option.setAttribute('aria-pressed','false')});
  button.classList.add('selected');button.setAttribute('aria-pressed','true');
  packageRate=Number(button.dataset.rate);packageName=button.dataset.name;updateGuide();
}));
document.querySelectorAll('#property-options .guide-chip').forEach(button=>button.addEventListener('click',()=>{
  document.querySelectorAll('#property-options .guide-chip').forEach(option=>{option.classList.remove('selected');option.setAttribute('aria-pressed','false')});
  button.classList.add('selected');button.setAttribute('aria-pressed','true');propertyName=button.dataset.property;updateGuide();
}));
document.querySelectorAll('#scope-options .guide-chip').forEach(button=>button.addEventListener('click',()=>{
  document.querySelectorAll('#scope-options .guide-chip').forEach(option=>{option.classList.remove('selected');option.setAttribute('aria-pressed','false')});
  button.classList.add('selected');button.setAttribute('aria-pressed','true');scopeName=button.dataset.scope;scopeFactor=Number(button.dataset.factor);updateGuide();
}));
updateGuide();
