// Shared script for every page
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

// Run the code from a chapter inside a safe preview box
$$('.run').forEach(b => b.onclick = () => {
  const frame = b.closest('.play').querySelector('iframe');
  const base = new URL(document.body.dataset.root, location.href); // so assets/ paths work
  
  frame.srcdoc = `<base href="${base}">` + b.previousElementSibling.value;
});

// Progress: saved in this browser only
let done = [];
try { done = JSON.parse(localStorage.getItem('done')) || []; } catch {}
const mark = () => $$('aside a').forEach(a => a.classList.toggle('finished', done.includes(a.dataset.id)));
$$('.done').forEach(box => {
  box.checked = done.includes(box.dataset.id);
  box.onchange = () => {
    done = done.filter(x => x !== box.dataset.id);
    if (box.checked) done.push(box.dataset.id);
    try { localStorage.setItem('done', JSON.stringify(done)); } catch {}
    mark();
  };
});
mark();
$$('.run').forEach(b => b.click()); // show every preview on load
if ($('#progress') && !$('#stepList')) $('#progress').textContent = `${done.length} of 30 chapters finished`;

// AI website tab: turn the inputs into a prompt
if ($('#build')) {
  $('#build').onclick = () => {
    const v = id => $('#f-' + id).value.trim() || '[ask me]';
    $('#result').value = `Build a one-page website for ${v('name')}.
Offer: ${v('offer')}
Audience: ${v('who')}
Main action: ${v('goal')}
Style: ${v('style')}
Colours: ${v('colour')}
Sections in order: header, hero, services, about, contact, footer.
Rules:
- Separate index.html, style.css and script.js with beginner comments.
- Mobile friendly, readable text, good contrast.
- Do not invent reviews, prices or numbers.
- Ask me for missing details before writing code.`;
    $('#result').hidden = $('#copy').hidden = false;
  };
  $('#copy').onclick = () => navigator.clipboard.writeText($('#result').value)
    .then(() => $('#copy').textContent = 'Copied')
    .catch(() => $('#result').select());
}
// Website types and prompts
if ($('#promptList')) {
const prompts = {
  "Landing page": "Create a mobile-friendly landing page for [business] that offers [offer] to [audience]. One main button: WhatsApp us. Give separate index.html, style.css and script.js files. Ask me for missing details before you start.",
  "Business website": "Create a website for [business] with Home, About, Services and Contact pages. Use [colours]. Do not invent testimonials, prices or numbers.",
  "Improve design": "Here is a screenshot of my page. List the 5 biggest design problems, then fix only those.",
  "Fix a bug": "This should [expected result] but it [actual result]. Here is my code: [paste]. Explain the cause simply, then fix it.",
  "Make it mobile-friendly": "Make this page work well on a 360px wide phone without changing the desktop design. Code: [paste].",
  "Recreate a website": `I have an existing website that I want to recreate using HTML, CSS and JavaScript.

I will provide:
1. Reference website URL.
2. Screenshots of the reference website.
3. List of changes I want to make.

Your task:
1. Analyze the reference website's design, layout and structure.
2. Identify its major sections and components.
3. Recreate the original design as closely as reasonably possible.
4. Implement my requested changes without unnecessarily changing the existing design.
5. Generate clean HTML, CSS and JavaScript in separate files.
6. Make the website responsive for desktop and mobile.
7. Ensure buttons, navigation and interactive elements work.
8. Do not add unnecessary sections or features.
9. Explain how to run the website locally.
10. Work step by step. Do not proceed with major assumptions when information is missing.

My priority is to preserve the reference website's appearance while implementing my changes.`
};
Object.assign(prompts, {
  "Plan before building": "I want a website for [business]. Ask me 5 short questions, then suggest pages and sections. Do not write code yet.",
  "Write the content": "Write simple website text for [business] serving [audience]. Use only these facts: [facts].",
  "Colours and fonts": "Suggest 3 colour and font options for a [type] website. Show the hex codes and explain where to use each.",
  "Explain code": "Explain this code line by line for a beginner: [paste].",
  "Add WhatsApp button": "Add a floating WhatsApp button for number [country code and number] without changing the rest of my design. Code: [paste].",
  "Check before launch": "Review this website for broken links, mobile layout, accessibility and spelling. List problems by importance. Code: [paste]."
});
for (const [name, text] of Object.entries(prompts)) {
  const d = document.createElement('details');
  d.innerHTML = '<summary></summary><pre></pre><button>Copy prompt</button>';
  d.querySelector('summary').textContent = name;
  d.querySelector('pre').textContent = text;
  const btn = d.querySelector('button');
  btn.onclick = () => navigator.clipboard.writeText(text)
    .then(() => btn.textContent = 'Copied')
    .catch(() => btn.textContent = 'Select the text and copy it');
  $('#promptList').append(d);
}

}

if ($('#make')) {
// WhatsApp link
$('#make').onclick = () => {
  const n = $('#num').value.replace(/\D/g, '');
  const out = $('#out');
  if (n.length < 10 || n.length > 15) { out.textContent = 'Enter the number with country code, 10 to 15 digits.'; return; }
  const url = `https://wa.me/${n}?text=${encodeURIComponent($('#msg').value)}`;
  out.innerHTML = '<a target="_blank" rel="noopener">Test on WhatsApp</a><pre></pre>';
  out.querySelector('a').href = url;
  out.querySelector('pre').textContent = `<a href="${url}">Chat on WhatsApp</a>`;
};

}

if ($('#stepList')) {
// 10 steps checklist
const steps = [
  ["Open the reference website", "Explore its pages, sections, navigation, buttons and layout."],
  ["Collect screenshots", "Capture the header, homepage, content, footer and other key pages."],
  ["Identify required changes", "List what to keep, remove, add or modify."],
  ["Open Claude AI", "Start a new conversation and say you want to recreate a website with changes."],
  ["Share the reference", "Give the URL and upload screenshots. Screenshots matter, as Claude may not be able to open or see the live page."],
  ["Explain your changes", "Logo, colours, images, text, navigation, sections and buttons."],
  ["Generate the code", "Ask for separate index.html, style.css and script.js files."],
  ["Run it locally", "Open the folder in VS Code, use the Live Server extension and compare."],
  ["Correct with Claude", "Share screenshots of your output and ask for layout and function fixes."],
  ["Test and finalize", "Check desktop and mobile, every button, link and form, then clean up."]
];
steps.forEach(([title, text]) => {
  const li = document.createElement('li');
  li.innerHTML = `<label><input type="checkbox"><b>${title}.</b> ${text}</label>`;
  li.querySelector('input').onchange = e => { li.classList.toggle('done', e.target.checked); count(); };
  $('#stepList').append(li);
});
function count() { $('#progress').textContent = `${$$('#stepList input:checked').length} of ${steps.length} steps done`; }
count();
}

// Copy the master prompts
$$('.copy').forEach(b => b.onclick = () => navigator.clipboard.writeText(b.previousElementSibling.textContent)
  .then(() => b.textContent = 'Copied')
  .catch(() => b.textContent = 'Select the text and copy it'));
