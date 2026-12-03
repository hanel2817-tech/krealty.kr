
export function setupCustomer({supabase,el,isAdmin}){

const css=document.createElement('style');

css.textContent=`
#krModal{
  position:fixed;
  inset:0;
  z-index:2147483647;
  background:#0009;
  overflow:auto;
  padding:16px;
  box-sizing:border-box;
}
#krModal[hidden],
#krModal [hidden],
#krAdmin[hidden]{
  display:none!important;
}
#krForm{
  background:white;
  color:#203c32;
  max-width:520px;
  margin:20px auto;
  padding:24px;
  border-radius:16px;
  box-sizing:border-box;
  position:relative;
}
#krForm label{
  display:block;
  margin:12px 0;
  font-size:14px;
}
#krForm input:not([type=checkbox]),
#krForm textarea,
#krForm select,
#krAdmin input,
#krAdmin select,
#krAdmin textarea{
  width:100%;
  padding:12px;
  border:1px solid #d4d9d5;
  border-radius:8px;
  box-sizing:border-box;
  font:inherit;
  background:white;
  color:#203c32;
}
#krForm textarea{
  min-height:100px;
}
#krForm .krConsent{
  display:flex;
  align-items:center;
  gap:8px;
  margin:18px 0;
}
#krForm .krConsent input{
  width:18px;
  height:18px;
  margin:0;
  flex-shrink:0;
}
#krForm button,
#krLinks button,
#krAdmin button{
  background:#203c32;
  color:white;
  padding:12px 16px;
  border:0;
  border-radius:8px;
  cursor:pointer;
  font:inherit;
}
#krForm button:disabled,
#krAdmin button:disabled{
  opacity:.5;
  cursor:not-allowed;
}
#krLinks{
  display:flex;
  flex-wrap:wrap;
  gap:8px;
  justify-content:center;
  padding:20px;
}
#krClose{
  float:right;
}
#krForm .krSubmit{
  width:100%;
  font-weight:700;
  font-size:16px;
}
#krToday{
  width:100%;
  margin-top:8px;
  background:#eef2ef!important;
  color:#203c32!important;
}
#krResult{
  color:#b13b35;
  font-size:14px;
  line-height:1.6;
}
#krLoading,
#krSuccess{
  text-align:center;
  padding:36px 4px;
}
#krLoading p,
#krSuccess p{
  line-height:1.8;
}
.krSpinner{
  width:48px;
  height:48px;
  border:5px solid #e1e9e3;
  border-top-color:#203c32;
  border-radius:50%;
  margin:0 auto 24px;
  animation:krSpin .8s linear infinite;
}
@keyframes krSpin{
  to{transform:rotate(360deg)}
}
.krSuccessIcon{
  width:72px;
  height:72px;
  line-height:72px;
  border-radius:50%;
  background:#e5f3e9;
  color:#287345;
  font-size:40px;
  margin:0 auto 22px;
}
#krConfirm{
  width:100%;
  margin-top:20px;
}
#krAdmin{
  margin:20px 0;
  color:#203c32;
}
#krAdmin article{
  border:1px solid #dce4de;
  background:white;
  padding:20px;
  border-radius:12px;
  margin:16px 0;
  overflow-wrap:anywhere;
}
.krAdminHead{
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:8px;
  flex-wrap:wrap;
}
.krAdminHead h3{
  margin:0;
  font-size:18px;
}
.krBadge{
  background:#e8f2eb;
  color:#28573c;
  border-radius:20px;
  padding:5px 12px;
  font-size:12px;
  font-weight:700;
}
.krDate{
  font-size:12px;
  color:#777;
  margin:8px 0 16px;
}
.krCustomerInfo{
  background:#f5f7f5;
  padding:14px;
  border-radius:8px;
  margin:12px 0;
  line-height:1.8;
}
.krInfoGrid{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:8px;
  margin:12px 0;
}
.krInfoItem{
  background:#f5f7f5;
  border-radius:8px;
  padding:12px;
  min-width:0;
}
.krInfoItem small{
  display:block;
  color:#748078;
  font-size:12px;
  margin-bottom:5px;
}
.krInfoItem strong{
  display:block;
  color:#203c32;
  font-size:16px;
  white-space:pre-wrap;
}
.krFull{
  grid-column:1/-1;
}
.krContactBtns{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:8px;
  margin:16px 0;
}
.krContactBtns a{
  display:block;
  padding:12px;
  text-align:center;
  text-decoration:none;
  background:#203c32;
  color:white!important;
  border-radius:8px;
  font-weight:600;
}
.krContactBtns a:last-child{
  background:#ad925b;
}
.krNotice{
  font-size:12px;
  color:#777;
  margin:12px 0;
}
.krAdminLabel{
  display:block;
  font-size:13px;
  font-weight:700;
  margin:14px 0 6px;
}
#krAdmin textarea{
  min-height:90px;
}
.krSave{
  width:100%;
  margin-top:10px;
}
.krSearchBar{
  display:flex;
  gap:8px;
  align-items:center;
}
.krSearchBar input{
  flex:1;
  min-width:0;
}
.krSearchBar button{
  flex-shrink:0;
}
.krPaging{
  display:flex;
  justify-content:center;
  gap:10px;
}
@media(max-width:600px){
  #krModal{padding:10px}
  #krForm{
    margin:10px auto;
    padding:18px;
  }
  #krAdmin article{padding:14px}
  .krSearchBar{
    flex-direction:column;
    align-items:stretch;
  }
}
`;

document.head.append(css);

const links=document.createElement('div');
links.id='krLinks';
el('contact').before(links);

const modal=document.createElement('div');
modal.id='krModal';
modal.hidden=true;

modal.innerHTML=`
<form id="krForm"
role="dialog"
aria-modal="true"
aria-labelledby="krTitle">

<div id="krInputView">

<button type="button" id="krClose">
닫기
</button>

<h2 id="krTitle"></h2>

<p>소중한 공간, 케이부동산에 맡겨주세요.</p>

<p style="font-size:12px;color:#777;line-height:1.7">
개인정보는 상담 및 매물 접수에만 이용하며
담당자만 확인합니다.
상담 완료 후 6개월 보관 후 삭제합니다.
동의를 거부할 수 있으나 온라인 접수는 제한됩니다.
</p>

<label>성함 *
<input name="name"
required maxlength="50"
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

<label class="krConsent">
<input type="checkbox" name="consent" required>
<span>개인정보 수집 및 이용 동의 *</span>
</label>

<button type="submit" class="krSubmit">
접수하기
</button>

<button type="button" id="krToday">
오늘 하루 보지 않기
</button>

<p id="krResult" role="alert"></p>

</div>

<div id="krLoading" hidden role="status">

<div class="krSpinner"></div>

<h2>접수 처리 중입니다</h2>

<p>
접수가 완료될 때까지<br>
잠시만 기다려 주세요.
</p>

<p style="font-size:13px;color:#888">
창을 닫거나 새로고침하지 말아 주세요.
</p>

<button type="button" disabled
style="width:100%">
접수 처리 중...
</button>

</div>

<div id="krSuccess" hidden role="status">

<div class="krSuccessIcon">✓</div>

<h2>접수가 완료되었습니다!</h2>

<p id="krSuccessMessage"></p>

<p>
담당 공인중개사가 접수 내용을 확인한 후
빠른 시일 내에 연락드리겠습니다.
</p>

<p style="font-weight:700;margin-top:24px">
케이(K)부동산 공인중개사사무소
</p>

<p style="color:#777">
010-3077-1519
</p>

<button type="button" id="krConfirm">
확인
</button>

</div>

</form>
`;

document.body.append(modal);

const titles={
  listing:'간편 매물 접수',
  question:'비공개 자유게시판',
  matching:'찾으시는 상가가 있으신가요?'
};

const adminTitles={
  listing:'간편 매물 접수',
  question:'비공개 문의',
  matching:'맞춤 매물 요청'
};

let category='matching';
let shown=false;
let submitting=false;
let previousOverflow='';
let previousFocus=null;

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

function setView(view){

  el('krInputView').hidden=view!=='input';
  el('krLoading').hidden=view!=='loading';
  el('krSuccess').hidden=view!=='success';

  el('krForm').setAttribute(
    'aria-busy',
    view==='loading'?'true':'false'
  );

  modal.scrollTop=0;

}

function open(c){

  if(!modal.hidden||submitting)return;

  category=c;

  previousFocus=document.activeElement;

  el('krForm').reset();

  el('krTitle').textContent=titles[c];
  el('krResult').textContent='';

  setView('input');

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
    field('premium','희망 권리금 (만원 또는 협의)')+
    message();

  previousOverflow=document.body.style.overflow;
  document.body.style.overflow='hidden';

  modal.hidden=false;

  el('krClose').focus({preventScroll:true});

}

for(const [c,t] of Object.entries(titles)){

  const b=document.createElement('button');

  b.type='button';

  b.textContent=c==='matching'?
    '맞춤 매물 요청':t;

  b.onclick=()=>open(c);

  links.append(b);

}

const close=()=>{

  if(submitting)return;

  modal.hidden=true;

  document.body.style.overflow=previousOverflow;

  if(previousFocus?.isConnected){
    previousFocus.focus({preventScroll:true});
  }

};

el('krClose').onclick=close;
el('krConfirm').onclick=close;

modal.addEventListener('keydown',e=>{

  if(e.key==='Escape'){
    e.preventDefault();
    e.stopPropagation();
    if(!submitting)close();
  }

  if(e.key==='Tab'){

    const controls=[...modal.querySelectorAll(
      'button,input,textarea,select,a[href]'
    )].filter(x=>
      !x.disabled&&
      x.tabIndex>=0&&
      x.getClientRects().length>0
    );

    if(!controls.length){
      e.preventDefault();
      return;
    }

    const first=controls[0];
    const last=controls[controls.length-1];

    if(e.shiftKey&&document.activeElement===first){
      e.preventDefault();
      last.focus();
    }else if(!e.shiftKey&&document.activeElement===last){
      e.preventDefault();
      first.focus();
    }

  }

});

function beforeLeave(e){

  if(!submitting)return;

  e.preventDefault();
  e.returnValue='';

}

const day=()=>new Date().toLocaleDateString(
  'en-CA',
  {timeZone:'Asia/Seoul'}
);

el('krToday').onclick=()=>{

  if(submitting)return;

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

  if(submitting)return;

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

  const submittedCategory=category;

  submitting=true;

  b.disabled=true;
  el('krClose').disabled=true;
  el('krToday').disabled=true;

  el('krResult').textContent='';

  setView('loading');

  window.addEventListener(
    'beforeunload',
    beforeLeave
  );

  try{

    const r=await fetch('/api/request',{

      method:'POST',

      headers:{
        'Content-Type':'application/json'
      },

      body:JSON.stringify({
        category:submittedCategory,
        name,
        phone,
        consent:consent==='on',
        website,
        details
      })

    });

    let j;

    try{
      j=await r.json();
    }catch{
      throw Error(
        '접수 결과를 확인하지 못했습니다. 중복 접수를 피하기 위해 전화로 확인해주세요.'
      );
    }

    if(!r.ok){

      throw Error(
        j.error||
        '접수 처리 오류입니다. 전화로 문의해주세요.'
      );

    }

    if(j.ok!==true){

      throw Error(
        '접수 결과를 확인하지 못했습니다. 전화로 문의해주세요.'
      );

    }

    const successMessages={
      listing:'소중한 매물을 접수해 주셔서 감사합니다.',
      question:'문의해 주셔서 감사합니다.',
      matching:'맞춤 매물을 요청해 주셔서 감사합니다.'
    };

    el('krSuccessMessage').textContent=
      successMessages[submittedCategory];

    f.reset();

    setView('success');

    el('krConfirm').focus();

    if(isAdmin())load();

  }catch(err){

    setView('input');

    el('krResult').textContent=
      err instanceof TypeError?
      '연결이 끊어졌습니다. 접수 여부를 전화로 확인해주세요.':
      err.message||'접수 실패. 전화로 문의해주세요.';

  }finally{

    submitting=false;

    b.disabled=false;
    el('krClose').disabled=false;
    el('krToday').disabled=false;

    window.removeEventListener(
      'beforeunload',
      beforeLeave
    );

  }

};


// 관리자 고객 접수 관리

const admin=document.createElement('section');

admin.id='krAdmin';
admin.hidden=true;

admin.innerHTML=`

<h2>고객 접수 관리</h2>

<div class="krSearchBar">

<input id="krSearch"
placeholder="성함·연락처·내용 검색">

<button type="button" id="krReload">
검색 / 새로고침
</button>

</div>

<p id="krCount"></p>

<div id="krRows"></div>

<div class="krPaging">

<button type="button" id="krPrev">이전</button>

<button type="button" id="krNext">다음</button>

</div>

`;

el('editorBox').prepend(admin);

let page=0;
let busy=false;
let authVersion=0;

const drafts=new Map();

const labels={
  new:'신규',
  contacted:'연락 완료',
  progress:'상담 중',
  done:'완료'
};

const notificationLabels={
  pending:'발송 대기',
  submitted:'발송 요청 완료',
  sent:'발송 완료',
  delivered:'전송 완료',
  failed:'발송 실패',
  not_configured:'알림톡 미설정'
};

function formatPhone(value){

  const phone=String(value||'')
    .replace(/\D/g,'');

  if(phone.length===11){
    return phone.replace(
      /(\d{3})(\d{4})(\d{4})/,
      '$1-$2-$3'
    );
  }

  if(phone.length===10){
    return phone.replace(
      /(\d{3})(\d{3})(\d{4})/,
      '$1-$2-$3'
    );
  }

  return String(value||'');

}

function formatValue(value,unit=''){

  const v=String(value??'').trim();

  if(!v)return '미입력';

  if(/^\d+(\.\d+)?$/.test(v)){

    const n=Number(v);

    if(Number.isFinite(n)){
      return n.toLocaleString('ko-KR',{
        maximumFractionDigits:10
      })+unit;
    }

  }

  return v;

}

function makeInfo(label,value,full=false){

  const box=document.createElement('div');

  box.className='krInfoItem'+
    (full?' krFull':'');

  const small=document.createElement('small');

  small.textContent=label;

  const strong=document.createElement('strong');

  strong.textContent=value;

  box.append(small,strong);

  return box;

}

function getDetails(r){

  let d=r.details;

  if(typeof d==='string'){
    try{
      d=JSON.parse(d);
    }catch{
      d={};
    }
  }

  if(d&&typeof d==='object'&&
    Object.keys(d).length){
    return d;
  }

  const result={};

  let currentKey='';

  const known=[
    'address','region','industry',
    'deposit','rent','premium',
    'area','message'
  ];

  for(const line of String(r.content||'')
    .split('\n')){

    const m=line.match(/^(\w+):\s*(.*)$/);

    if(m&&known.includes(m[1])){

      currentKey=m[1];
      result[currentKey]=m[2];

    }else if(currentKey){

      result[currentKey]+='\n'+line;

    }else{

      result.message=(result.message||'')+
        line+'\n';

    }

  }

  return result;

}

function clearAdmin(){

  admin.hidden=true;

  el('krRows').replaceChildren();

  el('krSearch').value='';
  el('krCount').textContent='';

  drafts.clear();

  page=0;

}

async function load(){

  if(!isAdmin()){

    clearAdmin();

    return;

  }

  admin.hidden=false;

  if(busy)return;

  busy=true;

  const version=authVersion;

  el('krReload').disabled=true;
  el('krPrev').disabled=true;
  el('krNext').disabled=true;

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

    if(!isAdmin()||version!==authVersion)return;

    if(error)throw error;

    el('krCount').textContent=
      `총 ${count??0}건 / ${page+1}페이지`;

    el('krNext').disabled=
      (page+1)*10>=(count??0);

    el('krPrev').disabled=
      page===0;

    el('krRows').replaceChildren();

    if(!data?.length){

      const empty=document.createElement('p');

      empty.textContent='접수 내역이 없습니다.';

      empty.style.cssText=
        'text-align:center;padding:24px;color:#888';

      el('krRows').append(empty);

    }

    for(const r of data||[]){

      const a=document.createElement('article');

      const head=document.createElement('div');

      head.className='krAdminHead';

      const h=document.createElement('h3');

      h.textContent=
        adminTitles[r.category]||
        r.title||
        '고객 접수';

      const badge=document.createElement('span');

      badge.className='krBadge';

      badge.textContent=
        labels[r.status]||'상태 확인 필요';

      head.append(h,badge);

      a.append(head);

      const date=document.createElement('p');

      date.className='krDate';

      date.textContent=
        '접수일시: '+
        new Date(r.created_at).toLocaleString(
          'ko-KR',
          {timeZone:'Asia/Seoul'}
        );

      a.append(date);

      const customer=document.createElement('div');

      customer.className='krCustomerInfo';

      const customerName=document.createElement('div');

      customerName.textContent=
        '성함: '+r.name;

      const customerPhone=document.createElement('div');

      customerPhone.textContent=
        '연락처: '+formatPhone(r.phone);

      customer.append(
        customerName,
        customerPhone
      );

      a.append(customer);

      const d=getDetails(r);

      const grid=document.createElement('div');

      grid.className='krInfoGrid';

      if(r.category==='listing'){

        grid.append(

          makeInfo(
            '매물 주소',
            formatValue(d.address),
            true
          ),

          makeInfo(
            '보증금',
            formatValue(d.deposit,'만원')
          ),

          makeInfo(
            '월세',
            formatValue(d.rent,'만원')
          ),

          makeInfo(
            '권리금',
            formatValue(d.premium,'만원')
          ),

          makeInfo(
            '전용면적',
            formatValue(d.area,'평')
          )

        );

      }else if(r.category==='matching'){

        grid.append(

          makeInfo(
            '희망 지역',
            formatValue(d.region)
          ),

          makeInfo(
            '희망 업종',
            formatValue(d.industry)
          ),

          makeInfo(
            '희망 보증금',
            formatValue(d.deposit,'만원')
          ),

          makeInfo(
            '희망 월세',
            formatValue(d.rent,'만원')
          ),

          makeInfo(
            '희망 권리금',
            formatValue(d.premium,'만원')
          ),

          makeInfo(
            '희망 면적',
            formatValue(d.area,'평')
          )

        );

      }

      grid.append(

        makeInfo(
          r.category==='question'?
            '문의 내용':'문의 및 추가사항',
          formatValue(d.message),
          true
        )

      );

      a.append(grid);

      const notice=document.createElement('p');

      notice.className='krNotice';

      notice.textContent=
        '알림톡: '+
        (
          notificationLabels[r.notification_status]||
          '상태 확인 필요'
        );

      a.append(notice);

      const contacts=document.createElement('div');

      contacts.className='krContactBtns';

      const call=document.createElement('a');

      call.href=
        'tel:'+String(r.phone||'')
          .replace(/[^0-9+]/g,'');

      call.textContent='☎ 전화하기';

      const sms=document.createElement('a');

      sms.href=
        'sms:'+String(r.phone||'')
          .replace(/[^0-9+]/g,'');

      sms.textContent='✉ 문자 보내기';

      contacts.append(call,sms);

      a.append(contacts);

      const statusLabel=document.createElement('label');

      statusLabel.className='krAdminLabel';

      statusLabel.textContent='상담 진행 상태';

      const sel=document.createElement('select');

      for(const [v,t] of Object.entries(labels)){

        sel.add(new Option(t,v));

      }

      const draft=drafts.get(r.id);

      sel.value=draft?.status??r.status;

      statusLabel.append(sel);

      const memoLabel=document.createElement('label');

      memoLabel.className='krAdminLabel';

      memoLabel.textContent='관리자 상담 메모';

      const memo=document.createElement('textarea');

      memo.value=draft?.note??r.admin_note??'';

      memo.placeholder=
        '통화 내용, 상담 진행 상황 등을 기록해주세요.';

      memoLabel.append(memo);

      const save=document.createElement('button');

      save.type='button';

      save.className='krSave';

      save.textContent=draft?
        '변경 내용 저장':'상담 내용 저장';

      function rememberDraft(){

        drafts.set(r.id,{
          status:sel.value,
          note:memo.value
        });

        save.textContent='변경 내용 저장';

      }

      sel.onchange=rememberDraft;
      memo.oninput=rememberDraft;

      save.onclick=async()=>{

        if(!isAdmin()||save.disabled)return;

        const nextStatus=sel.value;
        const nextNote=memo.value;
        const saveVersion=authVersion;

        save.disabled=true;
        sel.disabled=true;
        memo.disabled=true;

        save.textContent='저장 중...';

        try{

          const update={
            status:nextStatus,
            admin_note:nextNote
          };

          if(nextStatus==='done'&&
            r.status!=='done'){

            update.completed_at=
              new Date().toISOString();

          }else if(nextStatus!=='done'){

            update.completed_at=null;

          }

          const {data:updated,error}=
            await supabase
              .from('customer_requests')
              .update(update)
              .eq('id',r.id)
              .select('id')
              .single();

       if(error){
  throw Error(
    error.code + ' / ' + error.message
  );
}

if(!updated){
  throw Error('수정된 접수 내역이 없습니다.');
}
          }

          if(!isAdmin()||
            saveVersion!==authVersion)return;

          drafts.delete(r.id);

          r.status=nextStatus;
          r.admin_note=nextNote;

          badge.textContent=
            labels[nextStatus];

          save.textContent='저장 완료 ✓';

          setTimeout(()=>{

            if(save.isConnected&&
              !drafts.has(r.id)){

              save.textContent='상담 내용 저장';

            }

          },1800);

        }catch(err){

          save.textContent='저장 실패 · 다시 시도';

          alert(
            '저장 실패: '+err.message
          );

        }finally{

          save.disabled=false;
          sel.disabled=false;
          memo.disabled=false;

        }

      };

      a.append(
        statusLabel,
        memoLabel,
        save
      );

      el('krRows').append(a);

    }

  }catch(e){

    if(isAdmin()&&version===authVersion){

      el('krCount').textContent=
        '조회 실패: '+e.message;

    }

  }finally{

    busy=false;

    el('krReload').disabled=false;

    if(version!==authVersion&&isAdmin()){
      setTimeout(load,0);
    }

  }

}

el('krReload').onclick=()=>{

  if(busy)return;

  page=0;
  load();

};

el('krSearch').addEventListener('keydown',e=>{

  if(e.key==='Enter'){

    e.preventDefault();

    if(busy)return;

    page=0;
    load();

  }

});

el('krPrev').onclick=()=>{

  if(busy)return;

  page=Math.max(0,page-1);
  load();

};

el('krNext').onclick=()=>{

  if(busy)return;

  page++;
  load();

};


// 관리자 화면 1분마다 자동 새로고침

setInterval(()=>{

  if(
    !isAdmin()||
    (
      !admin.contains(document.activeElement)&&
      drafts.size===0
    )
  ){

    load();

  }

},60000);

supabase.auth.onAuthStateChange(event=>{

  if(event==='SIGNED_OUT'){

    authVersion++;

    clearAdmin();

  }else{

    setTimeout(load,0);

  }

});

load();

}
