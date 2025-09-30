const amigos = JSON.parse(localStorage.getItem('amigos')) || [];
const rodadas = JSON.parse(localStorage.getItem('rodadas')) || [[],[],[],[],[],[],[],[]];

function salvarDados(){
  localStorage.setItem('amigos', JSON.stringify(amigos));
  localStorage.setItem('rodadas', JSON.stringify(rodadas));
}

function syncPalpitesWithAmigos(){
  for(const jogos of rodadas){
    jogos.forEach(jogo=>{
      if(!Array.isArray(jogo.palpites)) jogo.palpites = amigos.map(()=>({p1:null,p2:null}));
      while(jogo.palpites.length < amigos.length) jogo.palpites.push({p1:null,p2:null});
      if(jogo.palpites.length > amigos.length) jogo.palpites.length = amigos.length;
      jogo.palpites.forEach(p=>{
        p.p1 = (typeof p.p1 === 'number' && Number.isFinite(p.p1)) ? p.p1 : (p.p1 === '' ? null : p.p1);
        p.p2 = (typeof p.p2 === 'number' && Number.isFinite(p.p2)) ? p.p2 : (p.p2 === '' ? null : p.p2);
      });
      jogo.placar1 = (typeof jogo.placar1 === 'number' && Number.isFinite(jogo.placar1)) ? jogo.placar1 : (jogo.placar1 === '' ? null : jogo.placar1);
      jogo.placar2 = (typeof jogo.placar2 === 'number' && Number.isFinite(jogo.placar2)) ? jogo.placar2 : (jogo.placar2 === '' ? null : jogo.placar2);
    });
  }
  salvarDados();
}

function gerarTabelaClassificacao(){
  const tabela = document.getElementById('tabelaClassificacao').querySelector('tbody');
  tabela.innerHTML = '';
  const ordenados = [...amigos].slice().sort((a,b)=> (b.pontos||0) - (a.pontos||0));
  ordenados.forEach((amigo,index)=>{
    const row = tabela.insertRow();
    row.insertCell(0).textContent = index+1;
    row.insertCell(1).textContent = amigo.nome;
    row.insertCell(2).textContent = amigo.pontos || 0;
  });
}

function gerarTabelaJogos(){
  const container=document.getElementById('tabelaJogosContainer');
  container.innerHTML='';
  rodadas.forEach((jogos,rodadaIndex)=>{
    if(jogos.length>0){
      const rodadaDiv=document.createElement('div');
      rodadaDiv.innerHTML=`<h3>Rodada ${rodadaIndex+1}</h3>`;
      jogos.forEach((jogo,jogoIndex)=>{
        const tabela=document.createElement('table');
        tabela.innerHTML=`
<thead>
<tr><th colspan="${amigos.length+1}">${jogo.time1} vs ${jogo.time2}</th></tr>
<tr><th>Placar Correto</th>${amigos.map(amigo=>`<th>${amigo.nome}</th>`).join('')}</tr>
</thead>
<tbody>
<tr>
<td>
<input type="number" class="placar-input" oninput="salvarPlacarCorreto(${rodadaIndex},${jogoIndex},0,this.value)" value="${jogo.placar1 ?? ''}">
x
<input type="number" class="placar-input" oninput="salvarPlacarCorreto(${rodadaIndex},${jogoIndex},1,this.value)" value="${jogo.placar2 ?? ''}">
</td>
${amigos.map((amigo,amigoIndex)=>`
<td>
<input type="number" class="placar-input" oninput="salvarPalpites(${rodadaIndex},${jogoIndex},${amigoIndex},0,this.value)" value="${jogo.palpites?.[amigoIndex]?.p1 ?? ''}">
x
<input type="number" class="placar-input" oninput="salvarPalpites(${rodadaIndex},${jogoIndex},${amigoIndex},1,this.value)" value="${jogo.palpites?.[amigoIndex]?.p2 ?? ''}">
</td>
`).join('')}
</tr>
</tbody>
`;
        rodadaDiv.appendChild(tabela);
      });
      container.appendChild(rodadaDiv);
    }
  });
}

function parseScoreValue(value){
  if(value === '' || value === null || value === undefined) return null;
  const n = parseInt(String(value).trim(), 10);
  return Number.isFinite(n) ? n : null;
}

function adicionarAmigo(){
  const nome=document.getElementById('nomeAmigo').value.trim();
  if(nome && amigos.length<5){
    amigos.push({
      nome,
      pontos:0,
      pontosBase:0,
      apostaArtilheiro:"",
      apostaCampeao:"",
      apostaTop8:[]
    });
    rodadas.forEach(jogos=>{
      jogos.forEach(jogo=>{
        if(!Array.isArray(jogo.palpites)) jogo.palpites = amigos.map(()=>({p1:null,p2:null}));
        else jogo.palpites.push({p1:null,p2:null});
      });
    });
    document.getElementById('nomeAmigo').value='';
    salvarDados();
    gerarTabelaClassificacao();
    gerarTabelaJogos();
    gerarTabelaArtilheiroCampeao();
    gerarTabelaTop8();
  }else if(amigos.length>=5){alert("Máximo 5 amigos.");}
  else{alert("Digite o nome do amigo.");}
}

function adicionarJogo(){
  const rodadaIndex=parseInt(document.getElementById('rodada').value,10);
  const time1=document.getElementById('time1').value.trim();
  const time2=document.getElementById('time2').value.trim();
  if(time1 && time2){
    const palpites=amigos.map(()=>({p1:null,p2:null}));
    rodadas[rodadaIndex].push({time1,time2,placar1:null,placar2:null,palpites});
    document.getElementById('time1').value='';
    document.getElementById('time2').value='';
    salvarDados();
    gerarTabelaJogos();
  }else{alert("Preencha os times do jogo.");}
}

function salvarPalpites(rodadaIndex,jogoIndex,amigoIndex,placarIndex,value){
  const jogo=rodadas[rodadaIndex][jogoIndex];
  const parsed = parseScoreValue(value);
  if(placarIndex===0) jogo.palpites[amigoIndex].p1 = parsed;
  else jogo.palpites[amigoIndex].p2 = parsed;
  salvarDados();
}

function salvarPlacarCorreto(rodadaIndex,jogoIndex,placarIndex,value){
  const jogo=rodadas[rodadaIndex][jogoIndex];
  const parsed = parseScoreValue(value);
  if(placarIndex===0) jogo.placar1 = parsed;
  else jogo.placar2 = parsed;
  salvarDados();
}

function calcularPontos(){
  amigos.forEach(a => a.pontos = (a.pontosBase || 0));
  rodadas.forEach(jogos=>{
    jogos.forEach(jogo=>{
      const {placar1,placar2}=jogo;
      if(placar1===null || placar2===null) return;
      let vencedorReal=placar1>placar2?'time1':placar2>placar1?'time2':'empate';
      amigos.forEach((_, amigoIndex)=>{
        const p = jogo.palpites?.[amigoIndex];
        if(!p || p.p1===null || p.p2===null) return;
        if(p.p1===placar1 && p.p2===placar2) amigos[amigoIndex].pontos += 3;
        else{
          let vencedorPalpite=p.p1>p.p2?'time1':p.p2>p.p1?'time2':'empate';
          if(vencedorPalpite===vencedorReal) amigos[amigoIndex].pontos += 1;
        }
      });
    });
  });
  salvarDados();
  gerarTabelaClassificacao();
}

function backupClassificacao(){
  let csv="Posição;Nome;Pontos\n";
  const ordenados = [...amigos].slice().sort((a,b)=> (b.pontos||0) - (a.pontos||0));
  ordenados.forEach((a,i)=>{ csv += `${i+1};${a.nome};${a.pontos || 0}\n`; });
  const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"});
  const link=document.createElement("a");
  link.href=URL.createObjectURL(blob);
  link.download="classificacao.csv";
  link.click();
}

function importarBackup(){
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.csv,text/csv';
  input.onchange = e => {
    const file = e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = event => {
      let content = event.target.result;
      content = content.replace(/^\uFEFF/, '');
      let lines = content.split(/\r?\n/).map(l => l.trim()).filter(l => l !== '');
      if(lines.length === 0) return;
      const header = lines[0].toLowerCase();
      if(header.includes('nome') || header.includes('posição') || header.includes('pontos')) lines.shift();
      lines.forEach(line=>{
        if(!line.trim()) return;
        let parts = line.split(';');
        if(parts.length < 2) parts = line.split(',');
        parts = parts.map(s => s.trim());
        let nome, pontosStr;
        if(parts.length >= 3){
          nome = parts[1]; pontosStr = parts[2];
        } else if(parts.length === 2){
          nome = parts[0]; pontosStr = parts[1];
        } else { return; }
        if(!nome) return;
        const pontosInt = parseInt(pontosStr, 10);
        const pontosVal = Number.isFinite(pontosInt) ? pontosInt : 0;
        let amigo = amigos.find(a => a.nome.trim().toLowerCase() === nome.trim().toLowerCase());
        if(amigo){
          amigo.pontosBase = (amigo.pontosBase || 0) + pontosVal;
          amigo.pontos = (amigo.pontos || 0) + pontosVal;
        } else {
          const newNome = nome.trim();
          amigos.push({nome: newNome, pontos: pontosVal, pontosBase: pontosVal, apostaArtilheiro:"", apostaCampeao:"", apostaTop8:[]});
          rodadas.forEach(jogos=>{
            jogos.forEach(jogo=>{
              if(!Array.isArray(jogo.palpites)) jogo.palpites = amigos.map(()=>({p1:null,p2:null}));
              else jogo.palpites.push({p1:null,p2:null});
            });
          });
        }
      });
      syncPalpitesWithAmigos();
      salvarDados();
      gerarTabelaClassificacao();
      gerarTabelaJogos();
      gerarTabelaArtilheiroCampeao();
      gerarTabelaTop8();
      alert('Backup importado e pontos somados com sucesso!');
    };
    reader.readAsText(file);
  };
  input.click();
}

function limparJogosEPalpites(){
  if(!confirm("Deseja limpar todos os placares e palpites?")) return;
  rodadas.forEach(jogos=>{
    jogos.forEach(jogo=>{
      jogo.placar1=null;
      jogo.placar2=null;
      jogo.palpites = amigos.map(()=>({p1:null,p2:null}));
    });
  });
  amigos.forEach(a=> a.pontos = a.pontosBase || 0);
  salvarDados();
  gerarTabelaClassificacao();
  gerarTabelaJogos();
}

function removerJogosMantendoClassificacao(){
  if(!confirm("Deseja remover todos os jogos e palpites? A classificação será mantida.")) return;
  for(let i=0;i<rodadas.length;i++) rodadas[i]=[];
  salvarDados();
  gerarTabelaJogos();
}

// === NOVAS FUNÇÕES ===
function gerarTabelaArtilheiroCampeao(){
  const tbody = document.getElementById("tabelaArtilheiroCampeao").querySelector("tbody");
  tbody.innerHTML = "";
  amigos.forEach((amigo, index)=>{
    const row = tbody.insertRow();
    row.insertCell(0).textContent = amigo.nome;
    const tdArt = row.insertCell(1);
    tdArt.innerHTML = `<input type="text" value="${amigo.apostaArtilheiro||""}" 
      oninput="amigos[${index}].apostaArtilheiro=this.value; salvarDados()">`;
    const tdCamp = row.insertCell(2);
    tdCamp.innerHTML = `<input type="text" value="${amigo.apostaCampeao||""}" 
      oninput="amigos[${index}].apostaCampeao=this.value; salvarDados()">`;
  });
}

function gerarTabelaTop8(){
  const tbody = document.getElementById("tabelaTop8").querySelector("tbody");
  tbody.innerHTML = "";
  amigos.forEach((amigo, index)=>{
    const row = tbody.insertRow();
    row.insertCell(0).textContent = amigo.nome;
    const td = row.insertCell(1);
    td.innerHTML = `<input type="text" style="width:90%" value="${amigo.apostaTop8?.join(", ")||""}" 
      oninput="amigos[${index}].apostaTop8=this.value.split(',').map(t=>t.trim()).filter(Boolean); salvarDados()">`;
  });
}

function validarArtilheiroCampeao(){
  const artilheiroReal = document.getElementById("artilheiroReal").value.trim().toLowerCase();
  const campeaoReal = document.getElementById("campeaoReal").value.trim().toLowerCase();
  amigos.forEach(amigo=>{
    let extra = 0;
    if(amigo.apostaArtilheiro?.trim().toLowerCase() === artilheiroReal) extra += 5;
    if(amigo.apostaCampeao?.trim().toLowerCase() === campeaoReal) extra += 5;
    amigo.pontosBase = (amigo.pontosBase||0) + extra;
  });
  calcularPontos();
  alert("Validação de Artilheiro e Campeão concluída! Pontos extras somados.");
}

function validarTop8(){
  const top8Real = document.getElementById("top8Real").value.split(",").map(t=>t.trim().toLowerCase()).filter(Boolean);
  amigos.forEach(amigo=>{
    let acertos = 0;
    (amigo.apostaTop8||[]).forEach(time=>{
      if(top8Real.includes(time.toLowerCase())) acertos++;
    });
    const extra = acertos;
    amigo.pontosBase = (amigo.pontosBase||0) + extra;
  });
  calcularPontos();
  alert("Validação do Top 8 concluída! Pontos extras somados.");
}

// Inicialização
syncPalpitesWithAmigos();
gerarTabelaClassificacao();
gerarTabelaJogos();
gerarTabelaArtilheiroCampeao();
gerarTabelaTop8();
