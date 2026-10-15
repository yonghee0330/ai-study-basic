const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
addEventListener('scroll',()=>{const d=document.documentElement,max=d.scrollHeight-d.clientHeight;$('.read-progress').style.width=(max?d.scrollTop/max*100:0)+'%'},{passive:true});

function setOutput(text,html=false){const out=$('[data-output]');out.classList.remove('placeholder');if(html){out.innerHTML=text;out.classList.add('live-preview')}else{out.textContent=text;out.classList.remove('live-preview')}}
function copyOutput(){const out=$('[data-output]');const text=out.innerText.trim();if(!text||out.classList.contains('placeholder'))return;navigator.clipboard?.writeText(text);const note=$('[data-copy-note]');if(note){note.textContent='복사했습니다.';setTimeout(()=>note.textContent='결과를 복사해 실제 AI 대화에서 사용해 보세요.',1400)}}
$$('[data-copy]').forEach(b=>b.addEventListener('click',copyOutput));

const type=document.body.dataset.lab;
if(type==='4d'){
  $('[data-build]').addEventListener('click',()=>{const task=$('#task').value.trim()||'고객 미팅 후속 메일 작성';const boundary=$('#boundary').value.trim()||'가격과 일정 확정은 사람이 직접 한다';const source=$('#source').value.trim()||'미팅 메모';const risk=$('#risk').value;setOutput(`업무: ${task}\n\nD1 · 위임\nAI에게 맡길 일: 자료 정리, 패턴 추출, 초안 작성\n사람이 맡을 일: ${boundary}\n\nD2 · 설명\n“${source}만 근거로 ${task}의 초안을 작성해 줘. 사실과 추정을 구분하고, 확인이 필요한 항목은 표시해 줘.”\n\nD3 · 분별\n${source}를 원본으로 삼아 이름·수치·일정·약속을 대조하고, 빠진 내용과 과장을 확인한다.\n\nD4 · 책임\n위험도: ${risk}. 개인정보·기밀·저작권을 점검하고 최종 결과는 담당자가 승인한다.`)});
  $('[data-sample]').addEventListener('click',()=>{$('#task').value='고객 미팅 후 후속 메일 작성';$('#source').value='고객 미팅 메모와 다음 일정';$('#boundary').value='가격·납기·기능 약속과 최종 발송';$('#risk').value='중간 — 외부 고객에게 전달';$('[data-build]').click()});
}
if(type==='prompt'){
  $('[data-build]').addEventListener('click',()=>{const vals=['role','context','task','constraints','example'].map(id=>$('#'+id).value.trim());const parts=[];if(vals[0])parts.push(`역할\n${vals[0]}`);if(vals[1])parts.push(`맥락\n${vals[1]}`);parts.push(`작업\n${vals[2]||'회의 내용을 핵심 항목으로 정리해 주세요.'}`);if(vals[3])parts.push(`제약\n${vals[3]}`);if(vals[4])parts.push(`예시\n${vals[4]}`);setOutput(parts.map(x=>'## '+x).join('\n\n'))});
  $('[data-sample]').addEventListener('click',()=>{$('#role').value='B2B 영업 지원 전문가';$('#context').value='첫 미팅을 마친 고객에게 보내는 후속 메일입니다.';$('#task').value='논의 내용, 확인할 일, 다음 행동으로 정리해 주세요.';$('#constraints').value='정중한 존댓말, 400자 이내, 없는 약속은 만들지 마세요.';$('#example').value='제목: 오늘 미팅 후속 사항을 공유드립니다';$('[data-build]').click()});
}
if(type==='markdown'){
  const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const render=()=>{const lines=$('#markdown').value.split('\n');let list=false,html='';for(const raw of lines){let line=esc(raw);line=line.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/`(.+?)`/g,'<code>$1</code>');if(/^### /.test(line)){if(list){html+='</ul>';list=false}html+='<h3>'+line.slice(4)+'</h3>'}else if(/^## /.test(line)){if(list){html+='</ul>';list=false}html+='<h2>'+line.slice(3)+'</h2>'}else if(/^# /.test(line)){if(list){html+='</ul>';list=false}html+='<h1>'+line.slice(2)+'</h1>'}else if(/^- /.test(line)){if(!list){html+='<ul>';list=true}html+='<li>'+line.slice(2)+'</li>'}else{if(list){html+='</ul>';list=false}if(line.trim())html+='<p>'+line+'</p>'}}if(list)html+='</ul>';setOutput(html,true)};
  $('#markdown').addEventListener('input',render);$('[data-sample]').addEventListener('click',()=>{$('#markdown').value='## 고객 미팅 후속\n\n**결정 사항**\n- 다음 주 화요일 데모 진행\n- 고객이 샘플 데이터를 전달\n\n**확인할 일**\n- `영업팀`이 가격 범위 검토';render()});render();
}
if(type==='diligence'){
  $('[data-build]').addEventListener('click',()=>{const checked=$$('input[name="risk"]:checked').map(x=>x.value);const impact=$('#impact').value;const hasSensitive=checked.some(x=>/개인정보|기밀|의료|채용/.test(x));const level=hasSensitive||impact==='높음'?'멈추고 승인받기':checked.length||impact==='중간'?'주의해서 진행':'기본 검토 후 진행';const icon=level.startsWith('멈추고')?'🔴':level.startsWith('주의')?'🟡':'🟢';setOutput(`${icon} 판단: ${level}\n\n입력 정보\n${checked.length?checked.map(x=>'• '+x).join('\n'):'• 민감 정보 선택 없음'}\n\n필수 조치\n• 승인된 AI 도구인지 확인\n• 이름·연락처·계약정보는 최소화 또는 비식별화\n• 사실·수치·출처를 원문과 대조\n• 편향과 불리한 영향을 검토\n• 최종 의사결정과 외부 발송은 사람이 승인\n\n오류 영향도: ${impact}`)});
  $('[data-sample]').addEventListener('click',()=>{$$('input[name="risk"]').forEach(x=>x.checked=/고객 개인정보|계약·가격 기밀/.test(x.value));$('#impact').value='높음';$('[data-build]').click()});
}
$$('[data-scenario]').forEach(b=>b.addEventListener('click',()=>{$$('[data-scenario]').forEach(x=>x.classList.remove('active'));b.classList.add('active');const p=$('[data-scenario-panel]');p.innerHTML=b.dataset.content}));
