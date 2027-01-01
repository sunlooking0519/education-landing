const inquiry = document.querySelector(".inquiry");
const feedback = document.querySelector(".feedback");
const copyPreview = document.querySelector(".copy-preview");
const inquiryTopic = document.querySelector(".inquiry-topic");
const caseTopics = new Map([
  ["gaat", { title: "GAAT", program: "중·고등" }],
  ["career", { title: "미래진로체험" }],
  ["university", { title: "대학교 AICE Generative", program: "대학" }],
]);

function prepareInquiry(program = "", topic = "") {
  inquiry.elements.program.value = program;
  inquiryTopic.querySelector("strong").textContent = topic;
  inquiryTopic.hidden = !topic;
  feedback.textContent = "";
  copyPreview.hidden = true;
}

document.querySelectorAll("[data-contact]").forEach((button) => {
  button.addEventListener("click", () => {
    prepareInquiry(button.dataset.program, button.dataset.topic);
    location.hash = "apply";
    inquiry.elements.organization.focus({ preventScroll: true });
    document.getElementById("apply").scrollIntoView();
  });
});

const initialTopic = caseTopics.get(new URLSearchParams(location.search).get("inquiry"));
if (initialTopic) prepareInquiry(initialTopic.program, initialTopic.title);

inquiry.addEventListener("submit", async (event) => {
  event.preventDefault();
  const fields = new FormData(inquiry);
  const contact = fields.get("contact").trim();
  const schedule = fields.get("schedule").trim();
  const draft = [
    `기관명: ${fields.get("organization").trim()}`,
    `교육 대상: ${fields.get("program")}`,
    ...(inquiryTopic.hidden ? [] : [`관심 과정: ${inquiryTopic.querySelector("strong").textContent}`]),
    ...(contact ? [`회신 연락처: ${contact}`] : []),
    ...(schedule ? [`희망 시기: ${schedule}`] : []),
    `신청 내용: ${fields.get("message").trim()}`,
  ].join("\n");

  try {
    await navigator.clipboard.writeText(draft);
    feedback.textContent = "신청 내용을 복사했습니다.";
  } catch {
    copyPreview.value = draft;
    copyPreview.hidden = false;
    copyPreview.select();
    feedback.textContent = "아래 신청 내용을 선택해 복사해 주세요.";
  }
});
