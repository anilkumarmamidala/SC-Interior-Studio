const areaInput=document.querySelector('#carpet-area');
const areaOutput=document.querySelector('#area-output');
const lowOutput=document.querySelector('#estimate-low');
const highOutput=document.querySelector('#estimate-high');
const summaryOutput=document.querySelector('#estimate-summary');
const quoteLink=document.querySelector('#guide-quote');
let packageRate=1199,packageName='Basic';
const rupees=value=>'₹'+Math.round(value).toLocaleString('en-IN');
function updateGuide(){
  const area=Number(areaInput.value),base=area*packageRate;
  lowOutput.textContent=rupees(base*.9);
  highOutput.textContent=rupees(base*1.1);
  areaOutput.textContent=area.toLocaleString('en-IN');
  summaryOutput.textContent=`${packageName} package · ${area.toLocaleString('en-IN')} sq. ft. carpet area`;
  const message=`Hello SC Design Studio, please share a precise interior estimate. Carpet area: ${area} sq. ft.; package: ${packageName}. Indicative range: ${rupees(base*.9)}–${rupees(base*1.1)}.`;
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
updateGuide();
