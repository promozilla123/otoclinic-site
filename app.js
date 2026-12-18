const menu=document.querySelector('.menu'),nav=document.querySelector('#nav');
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu&&nav){menu.setAttribute('aria-expanded','false');nav.classList.remove('open');}});
const search=document.querySelector('#search');if(search)search.addEventListener('input',()=>{const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');let count=0;document.querySelectorAll('.bloglist .card').forEach(card=>{card.hidden=!normalize(card.textContent).includes(normalize(search.value));if(!card.hidden)count++;});document.querySelector('#search-status').textContent=count?`${count} artigo${count===1?'':'s'} encontrado${count===1?'':'s'}`:'Nenhum artigo encontrado. Experimente outro termo.';});
document.querySelector('#contact')?.addEventListener('submit',e=>{e.preventDefault();if(!e.target.reportValidity())return;const data=new FormData(e.target);const message=`Olá, equipe Otoclinic!\nNome: ${data.get('nome')}\nE-mail: ${data.get('email')}\nTelefone: ${data.get('telefone')}\nAssunto: ${data.get('assunto')}\n${data.get('mensagem')}`;location.href='https://api.whatsapp.com/send?phone=551129794912&text='+encodeURIComponent(message);});

// A non-modal invitation: never steals focus, and is shown once per session.
(()=>{
  const key='otoclinic-whatsapp-shown-v1';let shown=false;
  try{shown=sessionStorage.getItem(key)==='yes';}catch{}
  const messages={
    '/aparelhosauditivos/':['Qual aparelho combina com você?','Nossa equipe ajuda a entender os modelos e a agendar uma avaliação.'],
    '/servicos/':['Como podemos ajudar sua audição?','Converse sobre avaliação, adaptação ou manutenção do seu aparelho.'],
    '/contato/':['Prefere conversar agora?','Abra o WhatsApp e fale diretamente com a equipe Otoclinic.']
  };
  const show=()=>{
    if(shown||document.activeElement?.matches('input,textarea,select'))return;
    const distance=document.documentElement.scrollHeight-innerHeight;
    if(scrollY<Math.max(300,distance*.35))return;
    shown=true;try{sessionStorage.setItem(key,'yes');}catch{}
    const [title,description]=messages[location.pathname]||['Vamos cuidar da sua audição?','Tire suas dúvidas e agende uma avaliação com a equipe Otoclinic.'];
    const box=document.createElement('aside');box.className='whatsapp-prompt';box.setAttribute('aria-labelledby','whatsapp-title');
    box.innerHTML=`<button class="prompt-close" aria-label="Fechar convite para WhatsApp">×</button><span class="eyebrow">ESTAMOS AQUI PARA VOCÊ</span><h2 id="whatsapp-title">${title}</h2><p>${description}</p><a class="button" href="https://api.whatsapp.com/send?phone=551129794912">Conversar no WhatsApp ↗</a>`;
    document.body.append(box);
    const close=()=>{box.remove();document.removeEventListener('keydown',escape);};
    const escape=e=>{if(e.key==='Escape')close();};
    box.querySelector('button').addEventListener('click',close);document.addEventListener('keydown',escape);
    document.removeEventListener('scroll',show);
  };
  if(!shown)document.addEventListener('scroll',show,{passive:true});
})();

(()=>{const input=document.querySelector("#search");if(!input)return;const q=new URLSearchParams(location.search).get("q");if(q){input.value=q;input.dispatchEvent(new Event("input"));}})();
