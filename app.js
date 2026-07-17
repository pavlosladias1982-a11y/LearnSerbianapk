const chapters = APP_DATA.chapters;
let current = 0;
let currentSlideIndex = 0;
const $ = (id)=>document.getElementById(id);

function savedScore(i){ return localStorage.getItem('score_'+i) || '—'; }
function chapterClass(){ return `chapter-${current+1}`; }

async function enterFullscreen(){
  try{
    if(document.documentElement.requestFullscreen && !document.fullscreenElement){
      await document.documentElement.requestFullscreen();
    }
  }catch(e){}
}

function shuffleOptions(q){
  const arr = q.options.map((text,i)=>({text,correct:i===q.a}));
  for(let i=arr.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]]=[arr[j],arr[i]];
  }
  return arr;
}

function renderChapterList(){
  const list=$('chapterList'); 
  list.innerHTML='';
  chapters.forEach((ch,i)=>{
    const b=document.createElement('button');
    b.className='chapter-btn'+(i===current?' active':'');
    b.innerHTML=`${i+1}. ${ch.title.replace(/^Κεφάλαιο \d+: /,'')}<small>Slides: ${ch.slides.join(', ')} • Score: ${savedScore(i)}</small>`;
    b.onclick=()=>{current=i; currentSlideIndex=0; render();};
    list.appendChild(b);
  });
}

function renderSlides(){
  const ch=chapters[current];
  const n=ch.slides[currentSlideIndex];
  $('chapterHeader').innerHTML=`<h2>${ch.title}</h2><p>Διαφάνεια ${currentSlideIndex+1} από ${ch.slides.length} • Score quiz: <strong>${savedScore(current)}</strong></p>`;
  const box=$('slidesContainer'); 
  box.innerHTML='';
  const card=document.createElement('div');
  card.className='slide-card '+chapterClass();
  const prevDisabled = currentSlideIndex===0 ? 'disabled' : '';
  const isLast = currentSlideIndex===ch.slides.length-1;
  card.innerHTML=`
    <div class="slide-step">${ch.title} • Διαφάνεια ${n}</div>
    <div class="media-wrap"><img src="assets/slides/slide${String(n).padStart(2,'0')}.webp" alt="Διαφάνεια ${n}" class="slide-img"></div>
    <div class="slide-nav-row">
      <button class="ghost mini-btn" id="prevSlideInChapter" ${prevDisabled}>← Πίσω</button>
      <button class="primary mini-btn" id="openQuizMini">Quiz</button>
      <button class="slide-next" id="nextSlideInChapter">${isLast ? 'Επόμενο: quiz' : 'Επόμενο'}</button>
    </div>`;
  box.appendChild(card);

  $('prevSlideInChapter').onclick=()=>{ 
    if(currentSlideIndex>0){
      currentSlideIndex--; 
      renderSlides();
    } 
  };
  $('openQuizMini').onclick=openQuiz;
  $('nextSlideInChapter').onclick=()=>{
    if(currentSlideIndex < ch.slides.length-1){
      currentSlideIndex++;
      renderSlides();
    }else{
      openQuiz();
    }
  };
}

function renderQuiz(){
  const form=$('quizForm'); 
  form.innerHTML='';
  $('scoreNote').innerHTML=`Τρέχον score κεφαλαίου: <span class="score-badge">${savedScore(current)}</span><br>Απάντησε στις 10 ερωτήσεις και πάτησε Υποβολή.`;
  chapters[current].quiz.forEach((qq,qi)=>{
    const qbox=document.createElement('div'); 
    qbox.className='question';
    const opts=shuffleOptions(qq);
    qbox.dataset.correct=opts.findIndex(o=>o.correct);
    qbox.innerHTML=`<h3>${qi+1}. ${qq.q}</h3><div class="options">${opts.map((o,oi)=>`<label class="option"><input type="radio" name="q${qi}" value="${oi}"><span>${o.text}</span></label>`).join('')}</div>`;
    form.appendChild(qbox);
  });
}

function openQuiz(){
  renderQuiz();
  $('quizBox').classList.remove('hidden');
  $('quizBox').setAttribute('aria-hidden','false');
}

function closeQuiz(){
  $('quizBox').classList.add('hidden');
  $('quizBox').setAttribute('aria-hidden','true');
}

function render(){
  document.body.className = chapterClass();
  renderChapterList(); 
  renderSlides();
  $('prevChapter').disabled=current===0; 
  $('nextChapter').disabled=current===chapters.length-1;
  closeQuiz();
}

function submitQuiz(){
  let score=0;
  document.querySelectorAll('.question').forEach((qb)=>{
    const correct=Number(qb.dataset.correct);
    const checked=qb.querySelector('input:checked');
    qb.querySelectorAll('.option').forEach((opt,oi)=>{
      opt.classList.remove('correct','wrong','dim');
      if(oi===correct) opt.classList.add('correct');
      if(checked && Number(checked.value)===oi && oi!==correct) opt.classList.add('wrong');
      if(checked && Number(checked.value)!==oi && oi!==correct) opt.classList.add('dim');
      opt.querySelector('input').disabled=true;
    });
    if(checked && Number(checked.value)===correct) score++;
  });
  const value=`${score}/10`;
  localStorage.setItem('score_'+current, value);
  $('scoreNote').innerHTML=`Score κεφαλαίου: <span class="score-badge">${value}</span><br>Οι σωστές απαντήσεις είναι με πράσινο χρώμα.`;
  renderChapterList();
  $('chapterHeader').innerHTML=`<h2>${chapters[current].title}</h2><p>Διαφάνεια ${currentSlideIndex+1} από ${chapters[current].slides.length} • Score quiz: <strong>${savedScore(current)}</strong></p>`;
}

$('startBtn').onclick=()=>{enterFullscreen(); $('cover').classList.add('hidden'); $('mainView').classList.remove('hidden'); render();};
$('homeBtn').onclick=()=>{ closeQuiz(); $('mainView').classList.add('hidden'); $('cover').classList.remove('hidden'); };
$('quizToggle').onclick=openQuiz;
$('closeQuiz').onclick=closeQuiz;
$('submitQuiz').onclick=submitQuiz;
$('resetQuiz').onclick=renderQuiz;
$('prevChapter').onclick=()=>{ if(current>0){ current--; currentSlideIndex=0; render(); } };
$('nextChapter').onclick=()=>{ if(current<chapters.length-1){ current++; currentSlideIndex=0; render(); } };
$('quizBox').addEventListener('click',(e)=>{ if(e.target.id==='quizBox') closeQuiz(); });
