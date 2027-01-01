const form = document.getElementById("inquiry-form");
const status = document.getElementById("form-status");
const submit = form.querySelector(".submit");
const organization = form.elements.organization;
const phone = form.elements.phone;
const fieldsGroup = form.querySelector(".form-fields");
const settings = window.educationInquiry;
const ready = Boolean(settings?.enabled && settings.endpoint && settings.publishableKey &&
  settings.consentVersion && settings.consentVersion === form.dataset.consentVersion);
const params = new URLSearchParams(location.search);
const programs = [...form.querySelectorAll('input[name="program"]')];
const legacy = { gaat: "gaat", career: "career", university: "university" };
const selected = params.get("program") || legacy[params.get("inquiry")];
const initialProgram = programs.find((input) => input.value === selected);
if (initialProgram) initialProgram.checked = true;

function updateOrganization() {
  organization.required = form.elements.kind.value === "organization";
  organization.setCustomValidity("");
  document.getElementById("organization-required").hidden = !organization.required;
}
form.elements.kind.addEventListener("change", updateOrganization);
updateOrganization();
for (const input of [organization, form.elements.name, phone]) {
  input.addEventListener("input", () => input.setCustomValidity(""));
}
phone.addEventListener("blur", () => validatePhone());

function validatePhone() {
  const value = phone.value.trim();
  const digits = value.replace(/\D/g, "");
  const domestic = digits.startsWith("82") ? "0" + digits.slice(2) : digits;
  const valid = /^\+?[0-9][0-9 ()-]*$/.test(value) && /^0[0-9]{8,10}$/.test(domestic);
  phone.setCustomValidity(!value || valid ? "" : "연락 가능한 국내 전화번호를 입력해 주세요.");
}

const undecided = programs.find((input) => input.value === "undecided");
for (const input of programs) {
  input.addEventListener("change", () => {
    if (input.checked && input === undecided) {
      for (const other of programs) if (other !== input) other.checked = false;
    } else if (input.checked) {
      undecided.checked = false;
    }
  });
}

fieldsGroup.disabled = !ready;
submit.disabled = !ready;
if (ready) status.textContent = "";
let pending = false;
let attempt;

function report(message, error = false) {
  status.dataset.state = error ? "error" : "notice";
  status.textContent = message;
  status.focus();
}

const allowed = {
  source: ["naver_blog", "instagram", "direct", "other"],
  medium: ["banner", "profile", "link"],
  campaign: ["school_ai", "career", "senior", "education_inquiry"],
  content: ["sangji_middle_school", "program", "contact"],
};
const attribution = {};
for (const [key, values] of Object.entries(allowed)) {
  const value = params.get(`utm_${key}`);
  if (values.includes(value)) attribution[key] = value;
}
if (!attribution.source) {
  const referrer = document.referrer ? new URL(document.referrer).hostname : "";
  attribution.source = referrer === "blog.naver.com" || referrer === "m.blog.naver.com"
    ? "naver_blog" : ["instagram.com", "www.instagram.com", "l.instagram.com"].includes(referrer) ? "instagram" : "unknown";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!ready || pending) return;
  form.elements.name.setCustomValidity(form.elements.name.value.trim() ? "" : "담당자명을 입력해 주세요.");
  organization.setCustomValidity(!organization.required || organization.value.trim() ? "" : "학교·기관명을 입력해 주세요.");
  validatePhone();
  if (!form.reportValidity()) return;
  const fields = new FormData(form);
  const interests = fields.getAll("program");
  if (!interests.length) {
    report("관심 과정을 선택해 주세요. 정하기 어렵다면 상담 후 결정을 선택할 수 있습니다.", true);
    programs[0].focus();
    return;
  }
  const payload = Object.fromEntries(fields);
  payload.programs = interests;
  delete payload.program;
  payload.consent = fields.get("consent") === "on";
  payload.consent_version = settings.consentVersion;
  payload.attribution = attribution;
  const snapshot = JSON.stringify(payload);
  if (attempt?.snapshot !== snapshot) attempt = { snapshot, id: crypto.randomUUID() };

  pending = true;
  submit.disabled = true;
  status.textContent = "접수 중입니다.";
  try {
    const response = await fetch(settings.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: settings.publishableKey },
      body: JSON.stringify({ ...payload, request_id: attempt.id }),
      signal: AbortSignal.timeout(20000),
    });
    if (response.status === 429) {
      report("잠시 후 다시 시도해 주세요. 급한 상담은 010-9646-0519로 문의해 주세요.", true);
      return;
    }
    if (response.status === 400) {
      report("연락처와 필수 항목을 확인해 주세요. 도움이 필요하시면 010-9646-0519로 문의해 주세요.", true);
      return;
    }
    if (!response.ok) throw new Error("Unconfirmed receipt");
    const { receipt_id: receiptId } = await response.json();
    if (typeof receiptId !== "string" || !receiptId) throw new Error("Missing receipt");
    form.reset();
    updateOrganization();
    attempt = undefined;
    report(`교육 문의가 접수되었습니다. 접수번호 ${receiptId}. 담당자가 확인 후 연락드리겠습니다.`);
  } catch {
    report("접수 여부를 확인할 수 없습니다. 입력 내용은 그대로 있으니 다시 시도하거나 010-9646-0519로 문의해 주세요.", true);
  } finally {
    pending = false;
    submit.disabled = false;
  }
});
