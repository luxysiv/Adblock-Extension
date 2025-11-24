const style = document.createElement("style");
style.textContent = `
  div[class="ads-top"]
  {
    display: none;
  }
`;
(document.head || document.documentElement).appendChild(style);
