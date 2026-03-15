// CSS rules to hide ads and increase font size
const css = `    
.single-content{
  font-size:115% !important;
  line-height:1.7 !important;
  font-weight:500 !important;
}

@media (min-width:1024px){
  .single-content{
    font-size:130% !important;
  }
}

@media (min-width:1920px){
  .single-content{
    font-size:145% !important;
  }
}
`;

// Create a <style> element and apply the CSS rules
const style = document.createElement('style');
style.textContent = css;
document.documentElement.appendChild(style);
