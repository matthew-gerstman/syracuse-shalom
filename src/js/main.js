// Header scroll effect
window.addEventListener('scroll', () => {
  document.querySelector('.header')?.classList.toggle('scrolled', window.scrollY > 20);
});

// ====================================
// LEAD CAPTURE — WIRE UP YOUR CRM
// ====================================
// To make forms actually send leads, replace the submitLeadForm function
// with one of these options:
//
// OPTION 1: Formspree (easiest, free 50/mo)
//   1. Go to formspree.io, sign up, create a form
//   2. Replace YOUR_FORM_ID below with your form ID
//   const FORMSPREE_ID = 'YOUR_FORM_ID';
//
// OPTION 2: EmailJS (free 200/mo, no backend)
//   1. Sign up at emailjs.com
//   2. Create a service + template
//   3. Replace with emailjs.send('SERVICE_ID', 'TEMPLATE_ID', data)
//
// Current behavior: Shows success + logs to console (no emails sent yet)
// ====================================

const FORMSPREE_ID = null; // Replace with your Formspree form ID to enable

function openModal() {
  document.getElementById('lead-modal')?.classList.add('active');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  document.getElementById('lead-modal')?.classList.remove('active');
  document.body.style.overflow = '';
}

async function submitLeadForm(e) {
  e.preventDefault();
  const form = e.target;
  const data = {
    name: form.querySelector('[name="name"]')?.value,
    email: form.querySelector('[name="email"]')?.value,
    timing: form.querySelector('[name="timing"]')?.value,
    page: window.location.pathname,
    timestamp: new Date().toISOString()
  };
  
  if (!data.name || !data.email) return;
  
  if (FORMSPREE_ID) {
    // Submit to Formspree
    try {
      const resp = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {'Content-Type': 'application/json', 'Accept': 'application/json'}
      });
      if (!resp.ok) throw new Error('Formspree error');
    } catch(err) {
      console.error('Form submit error:', err);
    }
  } else {
    // Development mode - just log
    console.log('Lead captured:', data);
  }
  
  // Show success + trigger PDF download
  form.closest('.modal-form-wrap').innerHTML = `
    <div class="success-state">
      <div class="success-icon">📬</div>
      <div class="success-title">Your guide is on its way!</div>
      <p class="success-text">Check your inbox for <strong>${data.email}</strong>. Click below to download immediately.</p>
      <a href="jewish-family-guide-to-syracuse.pdf" download class="btn btn-primary" style="margin-top:20px;display:inline-flex;justify-content:center;text-decoration:none;">
        📄 Download Now
      </a>
    </div>
  `;
  
  // Also directly trigger PDF download
  setTimeout(() => {
    const a = document.createElement('a');
    a.href = 'jewish-family-guide-to-syracuse.pdf';
    a.download = 'Jewish-Family-Guide-to-Syracuse.pdf';
    a.click();
  }, 500);
}

// Cost calculator
function updateCalculator() {
  const city = document.getElementById('calc-city')?.value;
  const income = parseFloat(document.getElementById('calc-income')?.value) || 150000;
  const colMultipliers = {nyc:1.79, brooklyn:1.64, boston:1.48, dc:1.44, la:1.52, chicago:1.09, sf:1.86};
  const cityNames = {nyc:'New York City', brooklyn:'Brooklyn', boston:'Boston', dc:'Washington DC', la:'Los Angeles', chicago:'Chicago', sf:'San Francisco'};
  const syracuseIndex = 1.04;
  const multiplier = colMultipliers[city] || 1.79;
  const equivalentInCity = Math.round(income * multiplier / syracuseIndex);
  const monthlySavings = Math.round(income * (multiplier - syracuseIndex) / syracuseIndex / 12);
  const annualSavings = monthlySavings * 12;
  const resultEl = document.getElementById('calc-result');
  if (resultEl) {
    resultEl.querySelector('.calc-result-number').textContent = '$' + equivalentInCity.toLocaleString();
    resultEl.querySelector('.calc-result-label').textContent = 
      `Your $${income.toLocaleString()} Syracuse salary buys what $${equivalentInCity.toLocaleString()} buys in ${cityNames[city] || 'NYC'}`;
    resultEl.querySelector('.calc-result-detail').textContent = 
      `Est. monthly savings: $${monthlySavings.toLocaleString()} · Annual: $${annualSavings.toLocaleString()}`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Active nav link
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    if (link.getAttribute('href') === path) link.classList.add('active');
  });
  // Close modal on overlay click
  document.getElementById('lead-modal')?.addEventListener('click', e => {
    if (e.target.id === 'lead-modal') closeModal();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  // Initialize calculator
  if (document.getElementById('calc-city')) updateCalculator();
});
