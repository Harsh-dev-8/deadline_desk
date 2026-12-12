import tokenStore from "../scripts/tokenStore";
import "../css/Home.css";
const IGNOU_URL = "https://www.ignou.ac.in/";

const deadlines = [
  {
    title: "TEE Exam Form (Dec 2026)",
    description:
      "Term End Examination form submission window. Don’t miss this like before! Submit with or without late fees depending on the official schedule.",
    icon: "⏰",
    status: "Urgent",
    tone: "danger",
  },
  {
    title: "Assignment Submission",
    description:
      "Tutor Marked Assignments (TMA) submission guidelines, Google forms, and study center drop-off instructions per Regional Centre.",
    icon: "📄",
    status: "Active",
    tone: "success",
  },
  {
    title: "Re-registration",
    description:
      "Next year or semester re-registration portal for undergraduate, postgraduate, and diploma programmes.",
    icon: "🔄",
    status: "Open",
    tone: "info",
  },
  {
    title: "Practical Examination",
    description:
      "Lab schedules, BCA/MCA practical viva dates, and list of eligible students published by Regional Centres.",
    icon: "💻",
    status: "Check RC",
    tone: "warn",
  },
  {
    title: "Project / Synopsis",
    description:
      "Guidelines for IGNOU project proposal approval (BCSP-064, MCA, etc.) and dissertation submission deadlines.",
    icon: "📋",
    status: "Ongoing",
    tone: "info",
  },
  {
    title: "Grade Card & Results",
    description:
      "Latest updates on TEE theory marks, assignment grades, and practical marks status updates.",
    icon: "📊",
    status: "Updated",
    tone: "success",
  },
];

const notices = [
  {
    title: "Official IGNOU Main Circulars",
    description:
      "Real-time scraped notifications directly from ignou.ac.in regarding academic calendar updates and exam guidelines.",
    icon: "🔔",
  },
  {
    title: "Regional Centre Specific Alerts",
    description:
      "RC Delhi 1/2/3, Patna, Mumbai, Kolkata notices for local assignment submission links and viva schedules.",
    icon: "📍",
  },
  {
    title: "Exam Centre & Hall Ticket",
    description:
      "Announcements regarding hall ticket release, exam centre change requests, and seating plans.",
    icon: "🎫",
  },
  {
    title: "Admission & Enrollment",
    description:
      "Fresh admission cycles, re-admission rules, and credit transfer notifications for active students.",
    icon: "📚",
  },
  {
    title: "Student Support Services",
    description:
      "IGNOU Gyandeep, eGyankosh study material updates, IGNOU FM broadcasts, and Gyan Darshan schedules.",
    icon: "🎧",
  },
];

const tools = [
  {
    title: "Grade Card Status",
    description: "Check theory & assignment marks.",
  },
  {
    title: "Hall Ticket Download",
    description: "Get exam centre info and admit card.",
  },
  {
    title: "Assignment Question Papers",
    description: "Download session-wise question sets.",
  },
  {
    title: "Study Material Status",
    description: "Track barcoded printed book dispatches.",
  },
];

const steps = [
  {
    label: "Step 1",
    title: "Automated Scraping",
    description:
      "Scrapers monitor IGNOU official domains and regional centre sites 24/7 for updates.",
  },
  {
    label: "Step 2",
    title: "Curated Data",
    description:
      "Important dates and notices are filtered to remove administrative noise and highlight deadlines.",
  },
  {
    label: "Step 3",
    title: "Timely Alerts",
    description:
      "Students receive clear, color-coded urgency statuses before submission windows close.",
  },
];

const faqs = [
  {
    q: "What happens if I miss the IGNOU TEE exam form deadline?",
    a: "Missing the exam form means you cannot appear for the upcoming Term End Examinations, delaying your degree completion by 6 months (which is why DeadlineDesk was created so you never miss it again!).",
  },
  {
    q: "How do I check my IGNOU Regional Centre specific notices?",
    a: "Every Regional Centre (RC) has its own website. DeadlineDesk aggregates notices across popular RCs so you don’t have to check 10 different tabs.",
  },
  {
    q: "Are assignment submission deadlines the same for all study centres?",
    a: "No! While IGNOU issues general dates, individual Study Centres and Regional Centres often set their own guidelines for online vs offline submission.",
  },
  {
    q: "Where can I download my IGNOU ID Card and Grade Card?",
    a: "You can access them directly via the official IGNOU student zone portal linked in our Quick Tools section.",
  },
];

const testimonials = [
  {
    quote:
      "I missed my TEE exam form last semester and panicked. DeadlineDesk puts all notices in one clear place without the messy official website UI. Absolute lifesaver for IGNOU students.",
    name: "Aakash Sharma",
    role: "MCA Student",
  },
  {
    quote:
      "Checking my Regional Centre notice board used to take forever. Now I just open DeadlineDesk and see assignment submission links instantly.",
    name: "Priya Verma",
    role: "BCA Student",
  },
  {
    quote:
      "No fluff, straight data. Exactly what IGNOU students need when deadlines are approaching fast.",
    name: "Rahul Kumar",
    role: "BAG Student",
  },
];

function Arrow() {
  return (
    <span aria-hidden="true" className="vq-arrow">
      ↗
    </span>
  );
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="vq-section-heading">
      {eyebrow && <span className="vq-eyebrow">{eyebrow}</span>}
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

export default function Home() {
  return (
    <main className="vq-home">
      {/* Hero */}
      <section className="vq-hero">
        <div className="vq-container vq-hero-grid">
          <div>
            <span className="vq-eyebrow">IGNOU Student Deadline & Notice Desk</span>
            <h1>
              Never miss another <span>IGNOU deadline</span> or any notice
            </h1>
            <p className="vq-hero-copy">
              Missed your TEE exam form or assignment submission date? DeadlineDesk
              scrapes official IGNOU circulars, regional centre updates, and
              examination schedules into one single live feed so you never miss a
              deadline again.
            </p>
            <div className="vq-actions">
              <a className="vq-btn" href="#deadlines">
                Active Deadlines <Arrow />
              </a>
              <a className="vq-btn vq-btn-outline" href="#notices">
                Latest Notices <Arrow />
              </a>
            </div>
          </div>

          <div className="vq-hero-art" aria-hidden="true">
            <div className="vq-art-orbit" />
            <div className="vq-art-core">
              <div className="vq-art-mark">
                IGNOU<small>DEADLINE DESK</small>
              </div>
            </div>
            <div className="vq-float vq-float-one">
              <b>⏰</b> TEE Exam Form
            </div>
            <div className="vq-float vq-float-two">
              <b>📌</b> Live RC Notices
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="vq-stats">
        <div className="vq-container vq-stats-grid">
          <div className="vq-stat">
            <strong>Live</strong>
            <span>Scraper status</span>
          </div>
          <div className="vq-stat">
            <strong>{deadlines.length}+</strong>
            <span>Active deadlines</span>
          </div>
          <div className="vq-stat">
            <strong>50+</strong>
            <span>RCs monitored</span>
          </div>
          <div className="vq-stat">
            <strong>24/7</strong>
            <span>Notice updates</span>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="vq-section">
        <div className="vq-container vq-about-grid">
          <div className="vq-about-visual">
            <div className="vq-experience">
              <strong>2026</strong>
              <span>TEE Dec Edition</span>
            </div>
          </div>
          <div className="vq-about-copy">
            <span className="vq-eyebrow">Why DeadlineDesk</span>
            <h2>Built by an IGNOU Student Who Missed the TEE Exam Form</h2>
            <p>
              Navigating IGNOU’s fragmented web portals across main websites and
              dozens of Regional Centres is exhausting. Important circulars get
              buried in old PDFs, leading to missed exam forms and assignment
              deadlines.
            </p>
            <p>
              DeadlineDesk aggregates every critical IGNOU milestone—from exam
              registrations and assignment guidelines to practical schedules and
              grade card updates—into one clean, reliable dashboard.
            </p>
            <div className="vq-checks">
              <span>Exam form alerts</span>
              <span>Regional centre feeds</span>
              <span>Assignment guides</span>
              <span>Zero clutter</span>
            </div>
            <a className="vq-btn" href="#deadlines">
              View All Deadlines <Arrow />
            </a>
          </div>
        </div>
      </section>

      {/* Active deadlines */}
      <section id="deadlines" className="vq-section vq-services">
        <div className="vq-container">
          <SectionHeading
            eyebrow="Academic milestones"
            title="Active Deadlines & Portals"
            description="Track exam form windows, assignment due dates, and re-registration timelines in real time."
          />
          <div className="vq-service-grid">
            {deadlines.map((item) => (
              <article className="vq-service-card" key={item.title}>
                <div className="vq-card-top">
                  <div className="vq-icon">{item.icon}</div>
                  <span className={`vq-badge is-${item.tone}`}>{item.status}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <a
                  className="vq-read"
                  href={IGNOU_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Check Status <Arrow />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Notice feed */}
      <section id="notices" className="vq-section vq-automation">
        <div className="vq-container">
          <SectionHeading
            eyebrow="Official Circulars"
            title="Live Notice Feed & Regional Centre Alerts"
            description="Automated scrapers pull circulars instantly so you see new notifications the moment IGNOU publishes them."
          />
          <div className="vq-automation-grid">
            {notices.map((item) => (
              <article className="vq-auto-card" key={item.title}>
                <div className="vq-icon">{item.icon}</div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Quick student tools */}
      <section id="tools" className="vq-section vq-startup">
        <div className="vq-container vq-startup-grid">
          <div className="vq-startup-copy">
            <span className="vq-eyebrow">Student Utilities</span>
            <h2>Essential IGNOU Links & Portals</h2>
            <p>
              Stop searching through bookmarks. Access the most frequently used
              IGNOU portals instantly from one central desk.
            </p>
            <p>
              Whether you need to check your grade card, download your hall ticket,
              or submit an online grievance, we keep the direct links right here.
            </p>
            <a
              className="vq-btn"
              href={IGNOU_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Explore Portals <Arrow />
            </a>
          </div>
          <div className="vq-startup-panel">
            {tools.map((tool, index) => (
              <div className="vq-tool" key={tool.title}>
                <b>{String(index + 1).padStart(2, "0")}</b>
                <div>
                  <strong>{tool.title}</strong>
                  <p>{tool.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="vq-cta">
        <div className="vq-container vq-cta-inner">
          <div>
            <h2>Never Miss A Deadline Again!</h2>
            <p>
              Stay informed on TEE exam forms, assignments, and regional centre
              notices without the hassle of checking multiple government portals.
            </p>
          </div>
          <a className="vq-btn" href="#deadlines">
            Get Started Now <Arrow />
          </a>
        </div>
      </section>

      {/* How it works */}
      <section className="vq-section vq-case">
        <div className="vq-container">
          <SectionHeading
            eyebrow="Student workflow"
            title="How DeadlineDesk Keeps You Ahead"
            description="A streamlined process designed to eliminate missing exam forms and assignment panic."
          />
          <div className="vq-case-grid">
            {steps.map((step) => (
              <article className="vq-case-card" key={step.label}>
                <span>{step.label}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="vq-section vq-faq">
        <div className="vq-container">
          <SectionHeading eyebrow="Got questions?" title="IGNOU Student FAQs" />
          <div className="vq-faq-list">
            {faqs.map((faq, index) => (
              <details key={faq.q} open={index === 0}>
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="help" className="vq-section vq-testimonials">
        <div className="vq-container">
          <SectionHeading
            eyebrow="Student feedback"
            title="What IGNOU Students Say"
            description="Hear from students who stay ahead with DeadlineDesk."
          />
          <div className="vq-help-grid">
            {testimonials.map((item) => (
              <article className="vq-help-card" key={item.name}>
                <div className="vq-stars" role="img" aria-label="5 out of 5 stars">
                  ★★★★★
                </div>
                <blockquote>“{item.quote}”</blockquote>
                <div className="vq-person">
                  <div className="vq-avatar">{item.name.charAt(0)}</div>
                  <div>
                    <strong>{item.name}</strong>
                    <small>{item.role}</small>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}