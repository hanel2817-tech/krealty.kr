
export function setupCustomer({supabase,el,isAdmin}){

const css=document.createElement('style');

css.textContent=`
#krModal{
  position:fixed;
  inset:0;
  z-index:2147483647;
  background:#0008;
  overflow:auto;
  padding:16px
}
#krModal[hidden]{display:none}
#krForm{
  background:white;
  color:#203c32;
  max-width:520px;
  margin:20px auto;
  padding:22px;
  border-radius:14px
}
#krForm label{
  display:block;
  margin:10px 0
}
#krForm input:not([type=checkbox]),
#krForm textarea,
#krForm select{
  width:100%;
  padding:10px;
  border:1px solid #bbb;
  border-radius:6px;
  box-sizing:border-box
}
#krForm button,
#krLinks button,
#krAdmin button{
  background:#203c32;
  color:white;
  padding:10px;
  border:0;
  border-radius:6px;
  cursor:pointer
}
#krLinks{
  display:flex;
  flex-wrap:wrap;
  gap:8px;
  justify-content:center;
  padding:20px
}
#krAdmin article{
  border:1px solid #ccc;
  padding:12px;
  margin:10px 0;
  overflow-wrap:anywhere
}
#krAdmin textarea{width:100%}
`;

document.head.append(css);

const links=document.createElement('div');
links.id='krLinks';
el('contact').before(links);

const modal=document.createElement('div');
modal.id='krModal';
modal.hidden=true;

modal.innerHTML=`
<form id="krForm">

<button type="button" id="krClose"
style="float:right">닫기</button>

<h2 id="krTitle"></h2>

<p>소중한 공간, 케이부동산에 맡겨주세요.</p>

<p style="font-size:12px;color:#777">
개인정보는 상담 및 매물 접수에만 이용하며
담당자만 확인합니다.
상담 완료 후 6개월 보관 후 삭제합니다.
동의를 거부할 수 있으나 온라인 접수는 제한됩니다.
</p>

<label>성함 *
<input name="name" required maxlength="50"
placeholder="성함을 입력해주세요">
</label>

<label>연락처 *
<input name="phone" type="tel"
required maxlength="20"
placeholder="010-0000-0000">
</label>

<div id="krFields"></div>

<input name="website"
tabindex="-1"
autocomplete="off"
style="position:absolute;left:-10000px">

<label>
<input type="checkbox" name="consent" required>
개인정보 수집 및 이용 동의 *
</label>

<button type="submit">접수하기</button>

<button type="button" id="krToday">
오늘 하루 보지 않기
</button>

<p id="krResult" role="status"></p>

</form>
`;

document.body.append(modal);

const titles={
  listing:'간편 매물 접수',
  question:'비공개 자유게시판',
  matching:'찾으시는 상가가 있으신가요?'
};

let category='matching';
let shown=false;

const field=(name,label,required=false,num=false)=>`
<label>
${label}${required?' *':''}
<input name="${name}"
${required?'required':''}
${num?'type="number" min="0" step="any"':'maxlength="200"'}>
</label>
`;

const message=(required=false)=>`
<label>
문의 및 추가사항${required?' *':''}
<textarea name="message"
maxlength="2000"
${required?'required':''}></textarea>
</label>
`;

function open(c){

  if(!modal.hidden)return;

  category=c;

  el('krForm').reset();
  el('krTitle').textContent=titles[c];
  el('krResult').textContent='';

  el('krFields').innerHTML=

  c==='listing'?

    field('address','매물 주소',true)+
    field('deposit','보증금 (만원)',true,true)+
    field('rent','월세 (만원)',true,true)+
    field('premium','권리금 (만원 또는 협의)')+
    field('area','전용면적 (평)',false,true)+
    message()

  :c==='question'?

    message(true)

  :

    field('region','희망 지역')+
    field('industry','희망 업종')+
    field('deposit','희망 보증금 (만원)')+
    field('rent','희망 월세 (만원)')+
    field('area','희망 면적 (평)')+
    field('premium','희망 권리금')+
    message();

  modal.hidden=false;
}

for(const [c,t] of Object.entries(titles)){

  const b=document.createElement('button');

  b.textContent=c==='matching'?
    '맞춤 매물 요청':t;

  b.onclick=()=>open(c);

  links.append(b);
}

const close=()=>{
  modal.hidden=true;
};

el('krClose').onclick=close;

const day=()=>new Date().toLocaleDateString(
  'en-CA',
  {timeZone:'Asia/Seoul'}
);

el('krToday').onclick=()=>{

  try{
    localStorage.setItem('krHideDay',day());
  }catch{}

  close();
};


// 홈페이지 접속 후 10초 팝업

setTimeout(()=>{

  if(isAdmin()||shown)return;

  try{

    if(
      sessionStorage.getItem('krShown')||
      localStorage.getItem('krHideDay')===day()
    )return;

    sessionStorage.setItem('krShown','1');

  }catch{}

  shown=true;

  open('matching');

},Math.max(0,10000-performance.now()));


// 고객 접수 서버 연결

el('krForm').onsubmit=async e=>{

  e.preventDefault();

  const f=e.currentTarget;

  const b=f.querySelector('[type=submit]');

  const d=Object.fromEntries(new FormData(f));

  const {
    name,
    phone,
    consent,
    website,
    ...details
  }=d;

  b.disabled=true;

  try{

    const r=await fetch('/api/request',{

      method:'POST',

      headers:{
        'Content-Type':'application/json'
      },

      body:JSON.stringify({
        category,
        name,
        phone,
        consent:consent==='on',
        website,
        details
      })

    });

    const j=await r.json();

    if(!r.ok)throw Error(j.error);

    el('krResult').textContent=
      '접수 완료! 담당자가 연락드리겠습니다.';

    f.reset();

    setTimeout(close,1800);

  }catch(e){

    el('krResult').textContent=
      e.message||'접수 실패';

  }finally{

    b.disabled=false;

  }
};


// 관리자 고객 접수 관리

const admin=document.createElement('section');

admin.id='krAdmin';

admin.innerHTML=`

<h2>고객 접수 관리</h2>

<input id="krSearch"
placeholder="성함·연락처·내용 검색">

<button id="krReload">
검색 / 새로고침
</button>

<p id="krCount"></p>

<div id="krRows"></div>

<button id="krPrev">이전</button>

<button id="krNext">다음</button>

`;

el('editorBox').prepend(admin);

let page=0;
let busy=false;

const labels={
  new:'신규',
  contacted:'연락 완료',
  progress:'상담 중',
  done:'완료'
};

async function load(){

  if(busy)return;

  if(!isAdmin()){

    el('krRows').replaceChildren();
    el('krSearch').value='';

    return;
  }

  busy=true;

  try{

    let q=supabase
      .from('customer_requests')
      .select('*',{count:'exact'})
      .order('created_at',{ascending:false});

    const s=el('krSearch')
      .value.trim()
      .replace(/[^\p{L}\p{N} -]/gu,'');

    if(s){

      q=q.or(
        `name.ilike.%${s}%,phone.ilike.%${s}%,content.ilike.%${s}%`
      );

    }

    const {data,error,count}=
      await q.range(page*10,page*10+9);

    if(!isAdmin())return;

    if(error)throw error;

    el('krCount').textContent=
      `총 ${count}건 / ${page+1}페이지`;

    el('krNext').disabled=
      (page+1)*10>=count;

    el('krPrev').disabled=
      page===0;

    el('krRows').replaceChildren();

    for(const r of data){

      const a=document.createElement('article');

      const p=document.createElement('p');

      p.style.whiteSpace='pre-wrap';

      p.textContent=
        `${titles[r.category]} | ${new Date(r.created_at).toLocaleString('ko-KR')}\n`+
        `${r.name} / ${r.phone}\n`+
        `${r.content||JSON.stringify(r.details)}\n`+
        `알림톡: ${r.notification_status}`;

      a.append(p);

      const call=document.createElement('a');

      call.href=
        'tel:'+r.phone.replace(/[^0-9+]/g,'');

      call.textContent='전화';

      a.append(
        call,
        document.createTextNode(' | ')
      );

      const sms=document.createElement('a');

      sms.href=
        'sms:'+r.phone.replace(/[^0-9+]/g,'');

      sms.textContent='문자';

      a.append(sms);

      const sel=document.createElement('select');

      for(const [v,t] of Object.entries(labels)){

        sel.add(new Option(t,v));

      }

      sel.value=r.status;

      const memo=document.createElement('textarea');

      memo.value=r.admin_note||'';

      memo.placeholder='관리자 메모';

      const save=document.createElement('button');

      save.textContent='저장';

      save.onclick=async()=>{

        const {error}=await supabase
          .from('customer_requests')
          .update({
            status:sel.value,
            admin_note:memo.value
          })
          .eq('id',r.id);

        alert(error?'저장 실패':'저장 완료');

      };

      a.append(sel,memo,save);

      el('krRows').append(a);

    }

  }catch(e){

    el('krCount').textContent=
      '조회 실패: '+e.message;

  }finally{

    busy=false;

  }

}

el('krReload').onclick=()=>{

  page=0;
  load();

};

el('krPrev').onclick=()=>{

  page=Math.max(0,page-1);
  load();

};

el('krNext').onclick=()=>{

  page++;
  load();

};


// 관리자 화면 1분마다 자동 새로고침

setInterval(()=>{

  if(
    !isAdmin()||
    !admin.contains(document.activeElement)
  ){

    load();

  }

},60000);

supabase.auth.onAuthStateChange(
  ()=>setTimeout(load,0)
);

load();

}

