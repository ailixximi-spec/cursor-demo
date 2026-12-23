import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  aboutParagraphs,
  cases,
  experiences,
  navItems,
  profile,
  skillTags,
  skills,
  stats,
} from './data';

const sectionIds = ['about', 'experience', 'cases', 'skills', 'contact'];

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return reduced;
}

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState('');

  useEffect(() => {
    const update = () => {
      const marker = window.scrollY + Math.round(window.innerHeight * 0.28);
      let current = '';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top + window.scrollY <= marker) {
          current = id;
        }
      }
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
      if (atBottom) {
        current = ids[ids.length - 1] ?? current;
      }
      setActive(current);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('hashchange', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('hashchange', update);
    };
  }, [ids]);

  return active;
}

function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(reduced);

  useEffect(() => {
    if (reduced) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <div
      ref={ref}
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`.trim()}
      style={{ transitionDelay: reduced ? '0ms' : `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function FlowDiagram({
  steps,
  kind,
}: {
  steps: string[];
  kind: 'linear' | 'branch';
}) {
  if (kind === 'branch') {
    const [start, mid, branches] = steps;
    const branchItems = (branches ?? '').split(' / ');
    return (
      <div className="flow" aria-label="分流示意">
        <p className="flow-label">分流示意</p>
        <ol className="flow-track">
          <li>{start}</li>
          <li className="flow-arrow" aria-hidden="true">
            →
          </li>
          <li>{mid}</li>
        </ol>
        <div className="flow-branches">
          {branchItems.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flow" aria-label="流程示意">
      <p className="flow-label">流程示意</p>
      <ol className="flow-track flow-linear">
        {steps.map((step, index) => (
          <li key={step}>
            <span className="flow-index">{String(index + 1).padStart(2, '0')}</span>
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection(sectionIds);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <a className="skip-link" href="#about">
        跳到正文
      </a>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${menuOpen ? 'is-menu-open' : ''}`}>
        <div className="wrap header-inner">
          <a className="brand" href="#top" onClick={closeMenu}>
            {profile.name}
          </a>
          <nav className={`nav ${menuOpen ? 'is-open' : ''}`} aria-label="页面导航">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={active === item.id ? 'is-active' : ''}
                onClick={closeMenu}
              >
                {item.label}
              </a>
            ))}
            <a className="nav-contact" href="#contact" onClick={closeMenu}>
              联系
            </a>
          </nav>
          <a className={`header-cta ${active === 'contact' ? 'is-active' : ''}`} href="#contact">
            联系
          </a>
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? '关闭导航' : '打开导航'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <main>
        <section className="hero" id="top">
          <div className="hero-glow" aria-hidden="true" />
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">求职方向</p>
              <h1>{profile.name}</h1>
              <p className="direction">{profile.direction}</p>
              <p className="claim">{profile.claim}</p>
              <div className="hero-actions">
                <a className="btn btn-primary" href="#contact">
                  联系我
                </a>
                <a className="btn btn-ghost" href="#cases">
                  看案例
                </a>
              </div>
            </div>
            <aside className="hero-card">
              <p className="card-kicker">当前任职</p>
              <h2>
                杭州超节点信息科技有限公司
                <span className="company-alias">（无界 AI）</span>
              </h2>
              <p className="hero-role">AI 解决方案顾问</p>
              <p className="muted">2026.10 – 至今</p>
              <ul className="hero-industries">
                <li>服装</li>
                <li>家纺</li>
                <li>茶具</li>
              </ul>
              <p className="hero-card-note">面向上述客户做需求调研与售前沟通。</p>
            </aside>
          </div>
        </section>

        <section className="section" id="about">
          <div className="wrap">
            <Reveal>
              <header className="section-head">
                <p className="eyebrow">PROFILE</p>
                <h2>关于</h2>
              </header>
            </Reveal>
            <div className="about-grid">
              <Reveal delay={60}>
                <div className="about-copy">
                  <div className="identity-block">
                    <p className="identity-name">{profile.name}</p>
                    <p className="identity-dir">{profile.direction}</p>
                    <div className="geo-frame" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                  {aboutParagraphs.map((text) => (
                    <p key={text}>{text}</p>
                  ))}
                  <p className="education">
                    <span>教育</span>
                    {profile.education}
                  </p>
                </div>
              </Reveal>
              <div className="stat-grid">
                {stats.map((stat, index) => (
                  <Reveal key={stat.label} delay={80 + index * 70}>
                    <article className="stat-card">
                      <p className="stat-value">{stat.value}</p>
                      <p className="stat-label">{stat.label}</p>
                    </article>
                  </Reveal>
                ))}
                <p className="stat-note">数字均来自简历，未做额外包装。</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="experience">
          <div className="wrap">
            <Reveal>
              <header className="section-head">
                <p className="eyebrow">EXPERIENCE</p>
                <h2>经历</h2>
              </header>
            </Reveal>
            <ol className="timeline">
              {experiences.map((job, index) => (
                <li key={job.company}>
                  <Reveal delay={index * 80}>
                    <article className={`job-card ${job.current ? 'is-current' : ''}`}>
                      <div className="job-meta">
                        <p className="job-period">{job.period}</p>
                        {job.current ? <span className="pill">至今</span> : null}
                      </div>
                      <h3>{job.company}</h3>
                      <p className="job-role">{job.role}</p>
                      <ul>
                        {job.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </article>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section" id="cases">
          <div className="wrap">
            <Reveal>
              <header className="section-head">
                <p className="eyebrow">CASES</p>
                <h2>案例</h2>
                <p className="section-lead">
                  两个项目都来自真实业务问题：一个解决获客前的筛选与整理，一个解决医药电商客服的分流与兜底。
                </p>
              </header>
            </Reveal>
            <div className="case-list">
              {cases.map((item, index) => (
                <Reveal key={item.title} delay={index * 90}>
                  <article className="case-card">
                    <p className="case-meta">{item.meta}</p>
                    <h3>{item.title}</h3>
                    <dl className="case-fields">
                      <div>
                        <dt>问题</dt>
                        <dd>{item.problem}</dd>
                      </div>
                      <div>
                        <dt>做法</dt>
                        <dd>{item.approach}</dd>
                      </div>
                      <div>
                        <dt>结果</dt>
                        <dd>{item.result}</dd>
                      </div>
                    </dl>
                    <FlowDiagram steps={item.flow} kind={item.flowKind} />
                    <p className="case-note">{item.note}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="skills">
          <div className="wrap">
            <Reveal>
              <header className="section-head">
                <p className="eyebrow">SKILLS</p>
                <h2>能力</h2>
              </header>
            </Reveal>
            <div className="skill-grid">
              {skills.map((skill, index) => (
                <Reveal key={skill.title} delay={index * 80}>
                  <article className="skill-card">
                    <h3>{skill.title}</h3>
                    <p>{skill.body}</p>
                  </article>
                </Reveal>
              ))}
            </div>
            <Reveal delay={120}>
              <div className="tag-block">
                <p className="tag-title">工具与方法</p>
                <ul className="tags">
                  {skillTags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="section contact-section" id="contact">
          <div className="wrap contact-grid">
            <Reveal>
              <div>
                <header className="section-head">
                  <p className="eyebrow">CONTACT</p>
                  <h2>联系</h2>
                </header>
                <p className="contact-lead">欢迎沟通 AI 解决方案、售前支持与应用实施相关机会。</p>
                <p className="muted">{profile.claim}</p>
              </div>
            </Reveal>
            <Reveal delay={80}>
              <aside className="contact-card">
                <p className="card-kicker">CONTACT</p>
                <a className="contact-row" href={`mailto:${profile.email}`}>
                  <span>邮箱</span>
                  <strong>{profile.email}</strong>
                </a>
                <a className="contact-row" href={`tel:${profile.phone}`}>
                  <span>电话</span>
                  <strong>{profile.phone}</strong>
                </a>
                <div className="contact-actions">
                  <a className="btn btn-primary" href={`mailto:${profile.email}`}>
                    发邮件
                  </a>
                  <a className="btn btn-ghost" href={`tel:${profile.phone}`}>
                    打电话
                  </a>
                </div>
              </aside>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap">
          <p>
            {profile.name} · {profile.direction}
          </p>
        </div>
      </footer>
    </>
  );
}
