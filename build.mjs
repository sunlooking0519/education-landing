import { courses, lessons } from "./data/courses.mjs";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { site, programs, cases, posts, faq } from "./data/content.mjs";

const out = new URL("./docs/", import.meta.url);
const write = (file, content) => writeFileSync(new URL(file, out), content);
const styles = readFileSync(new URL("styles.css", out));
const styleName = `site-${createHash("sha256").update(styles).digest("hex").slice(0, 12)}.css`;
write(styleName, styles);
const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);
// Footer icon: https://github.com/jiwonrom/KoreanSNSicon/blob/master/blog_colored.png
function linkAttrs(url) {
  const social = url === site.blog || url.startsWith(site.blog + "/") || url === site.instagram;
  return `href="${escape(url)}"${social ? ' target="_blank" rel="noopener noreferrer" title="새 탭에서 열기"' : ""}`;
}

const blog = (id) => `${site.blog}/${id}`;
const brandAssets = "assets/brand/";
const logo = `<img src="${brandAssets}02_Logo.svg" width="1920" height="420" alt="${site.brand}">`;
const share = readFileSync(new URL(`${brandAssets}06_Share.png`, out));
const inquiry = (program) => `index.html?program=${program}#inquiry`;
const photo = ({ image, alt = "", size }, eager = false) => image
  ? `<img src="assets/${image}" width="${size[0]}" height="${size[1]}" alt="${escape(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`
  : "";

const copyrightYear = new Date().getFullYear();
function layout({ title, description, path, body, home = false, privateDraft = false }) {
  const canonical = new URL(path, site.url).href;
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)}</title><meta name="description" content="${escape(description)}"><link rel="canonical" href="${canonical}">
${privateDraft ? '<meta name="robots" content="noindex">' : ""}
<meta property="og:type" content="website"><meta property="og:site_name" content="${site.brand}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${site.url}${brandAssets}06_Share.png"><meta property="og:image:width" content="${share.readUInt32BE(16)}"><meta property="og:image:height" content="${share.readUInt32BE(20)}"><meta property="og:image:alt" content="${site.brand}">
<link rel="icon" href="${brandAssets}03_Mo.png" type="image/png" sizes="512x512"><link rel="stylesheet" href="${styleName}">${home || path.startsWith("process-") ? '<link rel="stylesheet" href="process.css">' : ""}
${home ? '<script type="application/ld+json">'+ JSON.stringify({"@context":"https://schema.org","@type":"WebSite",name:site.brand,url:site.url,sameAs:[site.blog,site.instagram]})+'</script>' : ""}
<script src="navigation.js?v=2" defer></script>${home ? '<script src="config.js" defer></script><script src="inquiry.js" defer></script>' : ""}
</head><body><a class="skip" href="#content">본문으로 이동</a>
<header class="site-header"><div class="shell header-inner"><a class="brand" href="index.html" aria-label="${site.brand} 홈">${logo}</a><button class="menu-toggle" type="button" aria-expanded="false" aria-controls="navigation">메뉴</button><nav id="navigation" aria-label="주 메뉴">${nav}</nav></div></header>
<main id="content">${body}</main>
<footer class="footer"><div class="shell footer-inner"><div><a href="index.html">${logo}</a><p>AI·디지털 교육 기획 및 운영</p></div><nav aria-label="하단 메뉴"><a href="tel:01096460519">${site.phone}</a>
<a class="social-link" ${linkAttrs(site.blog)}><img src="assets/nav/naver-blog.png" alt="" width="26" height="26">네이버 블로그</a>
<a class="social-link" ${linkAttrs(site.instagram)}><svg aria-hidden="true" width="26" height="26" viewBox="0 0 28 28">
  <defs><linearGradient id="instagram-gradient" x1="0" y1="1" x2=".75" y2="0"><stop stop-color="#ffb23e"/><stop offset=".5" stop-color="#ef2461"/><stop offset="1" stop-color="#8434ca"/></linearGradient></defs>
  <rect width="28" height="28" rx="8" fill="url(#instagram-gradient)"/>
  <g fill="none" stroke="white" stroke-width="2"><rect x="5" y="5" width="18" height="18" rx="5.5"/><circle cx="14" cy="14" r="4.3"/></g>
  <circle cx="19.6" cy="8.5" r="1.2" fill="white"/>
</svg>인스타그램</a>
<a href="privacy.html">개인정보 처리 안내</a></nav></div>
<div class="shell copyright"><small>© ${copyrightYear} ${site.brand}. All rights reserved.</small></div></footer>
<div class="mobile-actions"><a href="tel:01096460519">전화 상담</a><a class="primary" href="index.html#inquiry">교육 문의하기</a></div>
</body></html>`;
}

const fields = `
<section id="inquiry" class="section inquiry-section"><span id="apply" class="anchor" aria-hidden="true"></span><div class="shell contact-layout">
<div><p class="eyebrow">교육 상담 및 출강 문의</p><h2>우리 학교와 기관에는<br>어떤 수업이 어울릴까요?</h2><p>일정이나 예산이 미정이어도 괜찮습니다. 교육 대상과 원하는 활동을 알려주시면 교육 환경에 맞는 과정을 함께 살펴보겠습니다.</p><a class="button outline" href="tel:01096460519">전화 상담하기 ${site.phone}</a><div class="inquiry-photos"><div class="section-photo">${photo({image:"consultation-planning.webp",alt:"열린 노트와 태블릿을 앞에 두고 교육 일정을 의논하는 손",size:[1200,800]})}</div><div class="section-photo">${photo({image:"consultation-gaat-card-v2.webp",alt:"GAAT 교재와 김경희 총국장 명함을 준비하는 모습",size:[1200,800]})}</div></div></div>
<form id="inquiry-form"><p class="form-note" id="form-status" role="status" tabindex="-1">온라인 문의 준비 중입니다. 전화로 상담하실 수 있습니다.</p>
<fieldset class="form-fields"><legend>교육 상담 및 견적 문의</legend>
<div class="field-grid">
<label>문의 유형 <span>필수</span><select name="kind" required><option value="">선택</option><option value="organization">학교·기관</option><option value="individual">개인</option><option value="other">기타</option></select></label>
<label id="organization-row">학교·기관명 <span id="organization-required" hidden>필수</span><input name="organization" maxlength="120" autocomplete="organization"></label>
<label>담당자명 <span>필수</span><input name="name" maxlength="60" autocomplete="name" required></label>
<label>연락처 <span>필수</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="24" required></label>
<label>이메일<input name="email" type="email" autocomplete="email" maxlength="254"></label>
<label>교육 대상 <span>필수</span><select name="audience" required><option value="">선택</option>${["유아·초등","중·고등","대학생","교원·기관","성인·시니어","기타"].map(x=>`<option>${x}</option>`).join("")}</select></label>
<label>지역<input name="region" placeholder="시·군·구" maxlength="80"></label>
<label>예상 인원<input name="count" type="number" min="1" max="100000" placeholder="미정이면 비워두세요"></label>
<label>희망 일정·차시<input name="schedule" maxlength="120" placeholder="미정이면 비워두세요"></label>
<label>예산<input name="budget" maxlength="80" placeholder="미정이면 비워두세요"></label>
</div>
<fieldset class="interests"><legend>관심 과정 <span>필수 · 복수 선택</span></legend><div class="choices">${[...programs,{id:"undecided",title:"상담 후 결정"}].map(p=>`<label><input type="checkbox" name="program" value="${p.id}">${p.title}</label>`).join("")}</div></fieldset>
<label>문의 내용<textarea name="message" rows="4" maxlength="2000" placeholder="교육 목적과 희망 활동을 적어주세요"></textarea></label>
<div class="trap" aria-hidden="true"><label>웹사이트<input name="website" tabindex="-1" autocomplete="off"></label></div>
<label class="consent"><input name="consent" type="checkbox" required> 개인정보 수집·이용에 동의합니다<span>필수</span></label>
<a class="text-link privacy-link" href="privacy.html" target="_blank" rel="noopener">개인정보 수집·이용 안내 보기 <span class="sr-only">(새 탭)</span></a>
<button class="button primary submit" type="submit" disabled>교육 상담 신청</button>
</fieldset></form></div></section>`;

const firstCase = cases[0];

const courseDeck = `<section id="curriculum" class="section deck" aria-label="프로그램별 교육과정"><div class="shell">
<h2>프로그램별 교육과정</h2>
<div class="deck-controls" hidden>
<div class="picks">${courses.map((c,i)=>`<button data-index="${i}">${c.label}</button>`).join("")}</div>
<div class="arrows"><button type="button" class="autoplay" aria-label="교육과정 자동 재생 일시정지">Ⅱ</button><button class="prev" aria-label="이전 교육과정">←</button><output></output><button class="next" aria-label="다음 교육과정">→</button></div></div>
<div aria-live="polite">${courses.map(({label,id,title,photo:[image,w,h,alt],items})=>`
<article class="slide">
<div class="visual">${photo({image,alt,size:[w,h]})}${label==="메이커"?photo({image:"curriculum-maker-1.webp",alt:"교구 배선을 연결하는 학생",size:[563,1000]}):""}</div>
<div><p class="eyebrow">${label}</p><h3>${title}</h3>
<dl>${items.map(([key,value])=>`<div><dt>${key}</dt><dd>${value}</dd></div>`).join("")}</dl>
<a class="text-link" href="${inquiry(id)}">${label} 교육 문의 →</a></div>
</article>`).join("")}</div></div></section><script src="courses.js?v=2" defer></script>`;

const steps = [
  {
    title: "교육 문의",
    intro: "어떤 수업을 원하는지 간단히 알려 주세요. 아직 정해지지 않은 항목은 상담하면서 정할 수 있습니다.",
    items: ["학교나 기관 이름과 연락받을 방법을 알려 주세요.", "참여할 학년이나 연령대, 예상 인원을 적어 주세요.", "수업에서 해 보고 싶은 활동이나 필요한 결과물을 한 가지 골라 보세요."],
    link: "index.html#inquiry", action: "교육 문의하기"
  },
  {
    title: "대상·일정 상담",
    intro: "참여자의 경험과 수업 환경을 살펴보고 실습에 필요한 시간과 난이도를 정합니다.",
    items: ["참여자가 이미 사용해 본 앱이나 도구를 확인해 주세요.", "가능한 날짜와 시간대, 한 번에 진행할 수 있는 수업 시간을 알려 주세요.", "교실의 인터넷 환경과 사용 가능한 기기 수를 확인해 주세요."],
    link: "index.html#programs", action: "대상별 프로그램 보기"
  },
  {
    title: "과정과 견적 제안",
    intro: "교육 목표에 맞춰 제안받은 활동과 비용을 함께 검토합니다.",
    items: ["회차별 활동과 수업 후 남는 결과물이 목표에 맞는지 살펴보세요.", "강의료 외에 교구나 재료, 기기 대여 비용이 포함되는지 확인하세요.", "예산 범위와 기관에서 필요한 견적서 양식을 알려 주세요."],
    link: "index.html#inquiry", action: "견적 문의하기"
  },
  {
    title: "일정 확정과 준비",
    intro: "수업 당일 바로 실습을 시작할 수 있도록 담당자와 강사가 준비 사항을 나눠 확인합니다.",
    items: ["최종 인원과 수업 장소, 시작·종료 시각을 확인하세요.", "화면 연결과 와이파이, 실습 사이트 접속을 미리 점검하세요.", "계정이 필요한 활동은 기관의 사용 기준과 사전 동의 절차를 확인하세요."],
    link: "index.html#inquiry", action: "준비 사항 문의하기"
  },
  {
    title: "수업 진행 및 결과 공유",
    intro: "참여자가 직접 만든 결과물을 살펴보고 수업 후에도 활용할 방법을 정리합니다.",
    items: ["작품이나 문서를 참여자가 다시 열 수 있는 곳에 저장하세요.", "어떤 점을 새롭게 알게 됐는지, 다음에는 어디에 써 볼지 이야기해 보세요.", "사진과 결과물은 참여자의 동의 범위와 기관의 공유 기준을 확인한 뒤 전달하세요."],
    link: "cases.html", action: "교육 현장 사례 보기"
  }
].map((step, i) => ({ ...step, path: `process-${i + 1}.html` }));

function navGroup(id, title, href, variant, items, feature) {
  const contact = id === "contact";
  return `<div class="nav-group${contact ? " nav-contact" : ""}">
    <a ${linkAttrs(href)}${contact ? ' class="button primary nav-inquiry"' : ""}>${title}</a>
    <button type="button" class="nav-toggle" aria-label="${title} 하위 메뉴" aria-expanded="false" aria-controls="sub-${id}"></button>
    <ul class="nav-panel nav-${variant}" id="sub-${id}" hidden>
${feature ? `<li class="nav-feature"><a href="${feature.url}"><span>${title}</span><strong>${feature.heading}</strong><b>${feature.label}　→</b></a></li>` : ""}
      ${items.map(({url, label, note, icon, number, image}) => `<li><a ${linkAttrs(url)}>
        ${image ? `<img src="assets/${image}" alt="" loading="lazy">` :
          `<span class="nav-symbol">${icon ? `<img src="assets/nav/${icon}.svg" alt="">` : number}</span>`}
        <span>${note ? `<small>${escape(note)}</small>` : ""}${escape(label)}</span>
      </a></li>`).join("")}
    </ul>
  </div>`;
}

const programIcons = { kids: "blocks", gaat: "flask-conical", career: "bot", university: "graduation-cap", teachers: "presentation", senior: "smartphone" };
const nav = [
  navGroup("programs", "교육 프로그램", "index.html#programs", "mega",
    programs.map(p => ({ url: `program-${p.id}.html`, label: p.title, note: p.audience, icon: programIcons[p.id] })),
    { url: "index.html#curriculum", heading: "누구를 위한 <br>수업인가요?", label: "교육과정 살펴보기" }),
  navGroup("cases", "교육 현장 사례", "index.html#cases", "gallery",
    cases.map(c => ({ url: `cases.html#${c.id}`, label: c.title, note: c.label, image: c.image || "program-university.webp" })),
    { url: "cases.html", heading: "수업 현장 둘러보기", label: "전체 사례 보기" }),
  navGroup("about", "교육 소개", "index.html#about", "mega",
    steps.map((step, i) => ({ url: step.path, label: step.title, number: i + 1 })),
    { url: "index.html#process", heading: "수업이 끝난 뒤에도 <br>스스로 활용하도록", label: "교육 진행 절차" }),
  navGroup("blog", "블로그", site.blog, "gallery",
    posts.map(p => ({ url: blog(p.id), label: p.title, note: p.category, image: p.image })),
    { url: "index.html#blog", heading: "함께 읽는 AI 교육노트", label: "추천 글 모아보기" }),
  navGroup("contact", "교육 문의", "index.html#inquiry", "quick", [
    { url: "index.html#inquiry", label: "교육 문의하기", icon: "mail" },
    { url: "index.html#faq", label: "자주 묻는 질문", icon: "circle-help" },
    { url: "privacy.html", label: "개인정보 처리 안내", icon: "shield-check" }
  ])
].join("");

for (const [i, step] of steps.entries()) {
  const next = steps[i + 1];
  const body = `<section class="section detail-heading"><div class="shell">
    <a class="text-link" href="index.html#process">← 교육 진행 절차</a>
    <p class="eyebrow">교육 진행 절차 · ${i + 1} / ${steps.length}</p>
    <h1>${step.title}</h1><p>${step.intro}</p>
  </div></section>
  <section class="section"><div class="shell">
    <h2>함께 확인할 사항</h2>
    <ul class="step-checks">${step.items.map(item => `<li>${item}</li>`).join("")}</ul>
    <div class="step-actions"><a class="button primary" href="${step.link}">${step.action}</a>
    ${next ? `<a class="text-link" href="${next.path}">다음 단계 · ${next.title} →</a>` : '<a class="text-link" href="index.html#programs">교육 프로그램 보기 →</a>'}</div>
  </div></section>`;
  write(step.path, layout({ title: `${step.title}｜교육 진행 절차｜${site.brand}`, description: step.intro, path: step.path, body }));
}

const home = `
<section class="hero section"><div class="shell hero-inner"><div class="hero-copy"><p class="eyebrow">학교 방문 교육 · 기관 출강</p><h1>학교와 기관을 위한<br><em>맞춤형 AI·디지털 교육</em></h1><p>첫 코딩부터 교과 탐구, 대학 AI 실무와 시니어 생활교육까지. 배울 사람과 수업 목표에 맞춰 강사가 직접 찾아갑니다.</p><div class="actions"><a class="button primary" href="#programs">대상별 프로그램</a><a class="button outline" href="#curriculum">교육과정 살펴보기 ↓</a><a class="text-link" href="#inquiry">출강 문의 ↗</a></div></div>
<figure class="field"><a href="cases.html#gaat">
${photo({image:"lesson-6.webp",size:[1220,687],alt:"교실 앞에서 발표하는 상지여중 학생과 모둠 친구들"},true)}
${photo({image:"lesson-1.webp",size:[1220,687],alt:"교과 탐구 질문을 설명하는 강사"},true)}
${photo({image:"hero-sangji-presentation.webp",size:[1200,676],alt:"상지여중 2학년 GAAT 수업에서 학생이 과학 탐구 결과를 발표하는 모습"},true)}
<span>원주 상지여자중학교 · 교과 탐구 수업 <b>사례 보기 ↗</b></span></a></figure></div></section>
<section id="programs" class="section"><span id="results" class="anchor" aria-hidden="true"></span><div class="shell"><p class="eyebrow">교육 프로그램</p><h2>어떤 교육을 찾고 계신가요?</h2><p class="section-intro">배우는 사람과 수업 목표에 맞춰 과정을 살펴보세요.</p><div class="program-grid">${programs.map(p=>`<a class="program-card" href="program-${p.id}.html"><div class="course-photo">${photo({...p.cover,image:p.cardImage ?? p.cover.image,alt:""})}<span>${p.audience}</span></div><h3>${p.title}</h3><p>${p.summary}</p><span class="card-link">과정 자세히 보기 <span aria-hidden="true">→</span></span></a>`).join("")}</div></div></section>
${courseDeck}
<section id="cases" class="section blue-section"><div class="shell"><h2>교육 현장에서 만나는 AI 수업</h2><article class="feature">${photo(firstCase)}<div><p class="eyebrow">${firstCase.label}</p><h3>${firstCase.title}</h3><p>${firstCase.summary}</p><div class="actions"><a class="button primary" ${linkAttrs(blog(firstCase.blog))}>수업 현장 자세히 보기</a><a class="button outline" href="${inquiry("gaat")}">우리 학교 교육 문의</a><a class="text-link" href="cases.html#gaat">운영 사례 모아보기 →</a></div></div></article></div></section>
<section id="about" class="section"><div class="shell"><p class="eyebrow">교육 소개</p><h2>수업이 끝난 뒤에도 스스로 활용할 수 있도록</h2><div class="teaching"><div>${photo({image:"hero-main-soft-blur.webp",size:[1448,1086],alt:"강사가 보여 주는 노트북 화면을 함께 살펴보는 어린이들"})}</div><div class="feature-list"><article><h3>수준에 맞춘 시작</h3><p>코딩이 처음인 어린이는 화살표 카드부터, 스마트폰에 익숙하지 않은 어르신은 화면을 직접 확인하는 활동부터 시작합니다.</p></article><article><h3>직접 만드는 실습</h3><p>코딩 작품, 탐구 발표자료, 업무 문서처럼 수업 뒤에도 열어볼 수 있는 결과물을 완성합니다.</p></article><article><h3>근거를 확인하는 습관</h3><p>AI가 알려준 수치나 출처를 교과서와 공개 자료에서 확인하고, 이해한 내용을 자기 말로 정리합니다.</p></article></div></div><h3 class="process-title" id="process">교육 진행 절차</h3>
<p class="section-intro">단계를 선택하면 준비할 내용을 확인할 수 있습니다.</p>
<ol class="process">${steps.map((step, i) => `<li><a href="${step.path}"><span class="step-number">${i + 1}</span><span>${step.title} <span aria-hidden="true">›</span></span></a></li>`).join("")}</ol></div></section>
<script src="about.js?v=2" defer></script>
<section id="blog" class="section blue-section"><div class="shell"><div class="section-heading"><h2>함께 읽는 AI 교육노트</h2><a class="text-link" ${linkAttrs(site.blog)}>교육노트 더 읽어보기 →</a></div><div class="post-grid">${posts.map(p=>`<article class="post-card"><a ${linkAttrs(blog(p.id))}><img src="assets/${p.image}" width="768" height="432" alt="" loading="lazy"><div><p class="eyebrow">${p.category}</p><h3>${p.title}</h3><p>${p.summary}</p></div></a></article>`).join("")}</div></div></section>
<section class="section" id="faq"><div class="shell faq"><div><h2>자주 묻는 질문</h2><div class="section-photo">${photo({image:"faq-learning-brand.webp",alt:"모두의 AI 교육노트 로고가 표시된 태블릿을 손으로 가리키는 모습",size:[1200,800]})}</div></div><div>${faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></div></section>
${fields}`;

write("index.html", layout({title: `${site.brand}｜학교·기관 맞춤형 AI·디지털 교육`, description:site.description, path:"", body:home, home:true}));
for (const p of programs) {
  const body = `<section class="section detail-heading"><div class="shell hero-inner"><div><a class="text-link" href="index.html#programs">← 교육 프로그램</a><p class="eyebrow">${p.audience}</p><h1>${p.title}</h1><p>${p.summary}</p><a class="button primary" href="${inquiry(p.id)}">이 과정 교육 문의</a></div><div class="detail-cover">${photo(p.cover,true)}</div></div></section>
<section class="section shell steps"><p class="eyebrow">수업 진행 예시</p><h2>${p.goal}</h2><ol>${lessons[p.id].map(([name,desc],i)=>`<li><span>0${i+1}</span><h3>${name}</h3><p>${desc}</p></li>`).join("")}</ol></section>
  <section class="section blue-section"><div class="shell detail-layout"><div><h2>수업 구성</h2>${p.image ? photo(p) : '<p class="practice">스마트폰 실습 체크리스트</p><ul class="checklist"><li>앨범에서 원하는 사진 찾기</li><li>받는 사람과 사진을 확인하기</li><li>전송한 사진을 대화방에서 열기</li></ul>'}</div><div><dl class="facts">${[["대상",p.audience],["교육 목표",p.goal],["주요 활동",p.activities],["차시·운영 형태",p.format],["결과물",p.output],["준비물과 환경",p.equipment]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>${p.related ? `<a class="text-link" href="cases.html#${p.related}">관련 수업 사례 보기 →</a>` : ""}<div class="actions"><a class="button primary" href="${inquiry(p.id)}">이 과정 교육 문의</a><a class="text-link" href="index.html#curriculum">다른 교육과정 보기 →</a></div></div></div></section>`;
  const path = `program-${p.id}.html`;
  write(path,layout({title:`${p.title}｜${site.brand}`,description:p.summary,path,body}));
}
write("cases.html",layout({title:`교육 현장 사례｜${site.brand}`,description:"상지여자중학교 교과 탐구, 초등 진로체험, 우석대학교 생성형 AI 수업 사례를 소개합니다.",path:"cases.html",body:`<section class="section detail-heading"><div class="shell"><a class="text-link" href="index.html#cases">← 첫 화면</a><h1>교육 현장 사례</h1><div class="actions">${cases.map(c=>`<a class="button outline" href="#${c.id}">${c.title}</a>`).join("")}</div></div></section><div class="shell case-list">${cases.map(c=>`<article id="${c.id}" class="case-detail"><div>${photo(c)}</div><div><p class="eyebrow">${c.label}</p><h2>${c.title}</h2><p>${c.summary}</p><p>${c.detail}</p><p><strong>결과물</strong> ${c.output}</p><div class="actions"><a class="button primary" href="${inquiry(c.program)}">우리 학교 교육 문의</a>${c.blog ? `<a class="button outline" ${linkAttrs(blog(c.blog))}>수업 현장 자세히 보기</a>` : ""}</div></div></article>`).join("")}</div>`}));
write("privacy.html",layout({title:`개인정보 처리 안내｜${site.brand}`,description:"교육 문의 폼의 개인정보 수집 예정 항목을 안내합니다.",path:"privacy.html",privateDraft:true,body:`<section class="section detail-heading"><div class="shell"><h1>개인정보 처리 안내</h1><p>온라인 문의 접수 전 검토 중인 안내입니다.</p></div></section><section class="section"><div class="shell policy"><h2>예정된 수집 목적과 항목</h2><p>교육 상담, 출강 일정 협의와 견적 안내를 위해 담당자명, 연락처, 교육 정보와 동의 기록을 처리할 예정입니다. 이메일, 지역, 예상 인원, 희망 일정, 예산과 상세 문의 내용은 선택 항목입니다.</p><p>실제 개인정보 처리 주체, 보유·파기 기간 및 권리 행사 방법을 확정한 뒤 온라인 접수를 시작합니다. 현재 교육 상담은 <a class="text-link" href="tel:01096460519">${site.phone}</a>로 문의해 주세요.</p></div></section>`}));
write("sitemap.xml",`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["","cases.html",...steps.map(step => step.path),...programs.map(p=>`program-${p.id}.html`)].map(path=>`<url><loc>${new URL(path,site.url).href}</loc></url>`).join("")}</urlset>\n`);
write("robots.txt",`User-agent: *\nAllow: /\nSitemap: ${site.url}sitemap.xml\n`);
