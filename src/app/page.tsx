const capabilities = [
  {
    number: "01",
    title: "Knows your store",
    description:
      "Ground every answer in your products, shipping details, returns policy, and approved FAQs.",
  },
  {
    number: "02",
    title: "Speaks your customers’ language",
    description:
      "Support multilingual conversations while keeping your store’s facts and policies consistent.",
  },
  {
    number: "03",
    title: "Knows when to hand off",
    description:
      "When information is missing or a case needs judgment, route it to a person instead of guessing.",
  },
];

const workflow = [
  ["Connect", "Bring your store knowledge into one organized workspace."],
  ["Configure", "Set the agent’s voice, languages, and escalation boundaries."],
  ["Improve", "Review conversations and find gaps in your knowledge."],
];

function Brand() {
  return (
    <a className="brand" href="#" aria-label="TaskPilot AI home">
      <span className="brand-mark">T</span>
      <span>taskpilot<span className="brand-muted">.ai</span></span>
    </a>
  );
}

function ArrowIcon() {
  return <span aria-hidden="true">↗</span>;
}

export default function Home() {
  return (
    <main>
      <nav className="nav container">
        <Brand />
        <div className="nav-links">
          <a href="#product">Product</a>
          <a href="#how-it-works">How it works</a>
          <a href="#principles">Why TaskPilot</a>
        </div>
        <a className="nav-cta" href="mailto:hello@taskpilot.ai">
          Get in touch <ArrowIcon />
        </a>
      </nav>

      <section className="hero container">
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse" /> THE AI WORKFORCE FOR COMMERCE</div>
          <h1>Customer support,<br /><span>on autopilot.</span></h1>
          <p className="hero-text">
            Meet your store’s new AI teammate. It knows your products, understands
            your policies, and knows when a human should take over.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="mailto:hello@taskpilot.ai">
              Explore early access <ArrowIcon />
            </a>
            <a className="button button-quiet" href="#product">See how it works <span>↓</span></a>
          </div>
          <div className="hero-note"><span className="note-check">✓</span> Built for store teams. Designed around human control.</div>
        </div>

        <div className="product-preview" aria-label="Illustrative TaskPilot support inbox preview">
          <div className="preview-top">
            <div className="window-dots"><i /><i /><i /></div>
            <span className="preview-label">TASKPILOT WORKSPACE</span>
            <span className="preview-status"><b /> CONCEPT PREVIEW</span>
          </div>
          <div className="preview-body">
            <aside className="preview-sidebar">
              <div className="mini-brand"><span className="brand-mark small">T</span><span>taskpilot</span></div>
              <div className="side-item active"><span>▦</span> Overview</div>
              <div className="side-item"><span>✳</span> AI Employees</div>
              <div className="side-item"><span>▤</span> Knowledge</div>
              <div className="side-item"><span>☷</span> Conversations</div>
              <div className="side-bottom">WORKSPACE<br /><strong>Northstar Goods</strong></div>
            </aside>
            <div className="preview-main">
              <div className="preview-heading">
                <div><small>MONDAY, YOUR SUPPORT OVERVIEW</small><h3>Good morning.</h3></div>
                <span className="avatar">N</span>
              </div>
              <div className="stat-grid">
                <div className="stat-card"><small>CONVERSATIONS</small><strong>128</strong><span className="stat-up">↗ 12% this week</span></div>
                <div className="stat-card"><small>AI RESOLVED</small><strong>84<span className="stat-unit">%</span></strong><span className="stat-caption">Illustrative metric</span></div>
              </div>
              <div className="inbox-card">
                <div className="inbox-head"><strong>Recent conversations</strong><span>VIEW ALL ↗</span></div>
                <div className="message-row">
                  <span className="customer-avatar avatar-one">JM</span>
                  <div className="message-info"><strong>Jamie Morgan</strong><small>Where is my order?</small></div>
                  <span className="tag tag-green">AI replied</span>
                </div>
                <div className="message-row">
                  <span className="customer-avatar avatar-two">AL</span>
                  <div className="message-info"><strong>Alex Lee</strong><small>Can I return a sale item?</small></div>
                  <span className="tag tag-amber">Needs review</span>
                </div>
                <div className="message-row">
                  <span className="customer-avatar avatar-three">SK</span>
                  <div className="message-info"><strong>Sam Kim</strong><small>Do you ship internationally?</small></div>
                  <span className="tag tag-green">AI replied</span>
                </div>
              </div>
              <div className="preview-foot"><span className="foot-spark">✳</span> Your AI teammate is ready when you are.</div>
            </div>
          </div>
          <div className="preview-glow" />
        </div>
      </section>

      <section className="trust-strip container">
        <span>ONE WORKSPACE</span><i /> <span>STORE-SPECIFIC KNOWLEDGE</span><i /> <span>HUMAN-IN-THE-LOOP</span><i /> <span>BUILT TO SCALE</span>
      </section>

      <section className="section container" id="product">
        <div className="section-heading">
          <div className="eyebrow">INTRODUCING TASKPILOT STORE AGENT</div>
          <h2>More than a chatbot.<br /><span>A teammate with a job to do.</span></h2>
          <p>Give your support team room to focus on the conversations that need a human touch.</p>
        </div>
        <div className="capability-grid" id="principles">
          {capabilities.map((item) => (
            <article className="capability-card" key={item.number}>
              <span className="card-number">{item.number}</span>
              <div className="capability-icon">{item.number === "01" ? "⌘" : item.number === "02" ? "◎" : "↗"}</div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="workflow-section" id="how-it-works">
        <div className="container workflow-inner">
          <div className="workflow-intro">
            <div className="eyebrow">A CLEAR PATH TO BETTER SUPPORT</div>
            <h2>Simple to start.<br /><span>Thoughtful by design.</span></h2>
            <p>Start with the knowledge you already have. Keep people in control as automation grows.</p>
          </div>
          <div className="workflow-list">
            {workflow.map(([title, description], index) => (
              <div className="workflow-item" key={title}>
                <span className="workflow-index">0{index + 1}</span>
                <div><h3>{title}</h3><p>{description}</p></div>
                <span className="workflow-arrow">↗</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="closing container">
        <div className="closing-panel">
          <div className="eyebrow">THE NEXT ERA OF STORE SUPPORT</div>
          <h2>Let your team do<br />their best work.</h2>
          <p>Build a support experience that is fast, grounded, and always ready for a human.</p>
          <a className="button button-primary" href="mailto:hello@taskpilot.ai">Talk about early access <ArrowIcon /></a>
          <div className="closing-orb" />
        </div>
      </section>

      <footer className="footer container">
        <Brand />
        <span>© {new Date().getFullYear()} TaskPilot AI. Product foundation preview.</span>
        <span>Built for better conversations.</span>
      </footer>
    </main>
  );
}
