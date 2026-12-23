import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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

gsap.registerPlugin(ScrollTrigger);

const sectionIds = ['about', 'experience', 'cases', 'skills', 'contact'];
const heroTags = ['服装', '家纺', '茶具', '售前方案', '流程落地'];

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
      const marker = window.scrollY + Math.round(window.innerHeight * 0.32);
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

function SectionHead({
  en,
  zh,
  lead,
}: {
  en: string;
  zh: string;
  lead?: string;
}) {
  return (
    <header className="section-head">
      <h2 className="display-title">{en}</h2>
      <p className="display-zh">{zh}</p>
      {lead ? <p className="section-lead">{lead}</p> : null}
    </header>
  );
}

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduced = usePrefersReducedMotion();
  const active = useActiveSection(sectionIds);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || reduced) return;

    const ctx = gsap.context(() => {
      const heroBits = root.querySelectorAll('.hero-anim');
      gsap.fromTo(
        heroBits,
        { y: 72, opacity: 0, clipPath: 'inset(0 0 100% 0)' },
        {
          y: 0,
          opacity: 1,
          clipPath: 'inset(0 0 0% 0)',
          duration: 1.15,
          stagger: 0.12,
          ease: 'power3.out',
        },
      );

      gsap.to('.hero-orb-a', {
        x: 48,
        y: -30,
        duration: 9,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
      gsap.to('.hero-orb-b', {
        x: -42,
        y: 34,
        duration: 11,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
      gsap.to('.hero-orb-c', {
        x: 24,
        y: 18,
        duration: 13,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      root.querySelectorAll<HTMLElement>('.display-title').forEach((title) => {
        gsap.fromTo(
          title,
          { y: 90, opacity: 0, scale: 0.96 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 1.05,
            ease: 'power3.out',
            scrollTrigger: { trigger: title, start: 'top 88%' },
          },
        );
      });

      root.querySelectorAll<HTMLElement>('.stagger-group').forEach((group) => {
        const items = group.querySelectorAll('.stagger-item');
        gsap.fromTo(
          items,
          { y: 56, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: { trigger: group, start: 'top 84%' },
          },
        );
      });
    }, root);

    return () => ctx.revert();
  }, [reduced]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div ref={rootRef} className={reduced ? 'reduce-motion' : ''}>
      <div className="grain" aria-hidden="true" />
      <a className="skip-link" href="#about">
        跳到正文
      </a>

      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="header-inner">
          <a className="brand" href="#top" onClick={closeMenu}>
            <span className="brand-mark">ML</span>
            段明立
          </a>
          <nav className="nav" aria-label="页面导航">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={active === item.id ? 'is-active' : ''}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <a className={`header-cta ${active === 'contact' ? 'is-active' : ''}`} href="#contact">
            联系我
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

      {menuOpen ? (
        <div className="mobile-menu">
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
          <a href="#contact" onClick={closeMenu}>
            联系我
          </a>
        </div>
      ) : null}

      <main>
        <section className="hero" id="top">
          <div className="hero-stage" aria-hidden="true">
            <div className="hero-orb hero-orb-a" />
            <div className="hero-orb hero-orb-b" />
            <div className="hero-orb hero-orb-c" />
            <div className="hero-gridlines" />
          </div>
          <div className="hero-copy">
            <p className="hero-kicker hero-anim">AI SOLUTION CONSULTANT</p>
            <h1 className="hero-anim">
              <span className="hero-en">DUAN MINGLI</span>
              <span className="hero-cn">段明立</span>
            </h1>
            <p className="hero-claim hero-anim">{profile.claim}</p>
            <p className="hero-direction hero-anim">{profile.direction}</p>
            <ul className="hero-tags hero-anim">
              {heroTags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
            <div className="hero-actions hero-anim">
              <a className="btn btn-primary" href="#contact">
                联系我
              </a>
              <a className="btn btn-ghost" href="#cases">
                看案例
              </a>
            </div>
          </div>
          <div className="hero-marquee hero-anim" aria-hidden="true">
            <div className="hero-marquee-track">
              {[...cases, ...cases, ...cases].map((item, index) => (
                <span key={`${item.title}-${index}`}>{item.title}</span>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="about">
          <div className="wrap">
            <SectionHead en="PROFILE" zh="关于我" />
            <div className="about-grid stagger-group">
              <article className="identity-card stagger-item">
                <p className="identity-kicker">NOW BUILDING</p>
                <p className="identity-name">段明立</p>
                <p className="identity-role">{profile.direction}</p>
                <p className="identity-now">{profile.currentRole}</p>
                <ul className="identity-tags">
                  {heroTags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </article>
              <div className="about-panel stagger-item">
                <p className="about-hello">Hi, I am 段明立</p>
                {aboutParagraphs.map((text) => (
                  <p key={text}>{text}</p>
                ))}
                <p className="education">
                  <span>教育</span>
                  {profile.education}
                </p>
                <div className="stat-row">
                  {stats.map((stat) => (
                    <article key={stat.label}>
                      <p className="stat-value">{stat.value}</p>
                      <p className="stat-label">{stat.label}</p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="experience">
          <div className="wrap">
            <SectionHead en="WORK EXPERIENCE" zh="工作经历" />
            <ol className="exp-timeline stagger-group">
              {experiences.map((job) => (
                <li className="stagger-item" key={job.company}>
                  <span className="exp-dot" />
                  <p className="job-period">{job.period}</p>
                  <h3>{job.company}</h3>
                  <p className="job-role">{job.role}</p>
                </li>
              ))}
            </ol>
            <div className="job-list stagger-group">
              {experiences.map((job) => (
                <article className={`job-card stagger-item ${job.current ? 'is-current' : ''}`} key={job.company}>
                  <div className="job-meta">
                    <p className="job-period">
                      {job.period}
                      {job.current ? <span className="pill">至今</span> : null}
                    </p>
                    <h3>{job.company}</h3>
                    <p className="job-role">{job.role}</p>
                  </div>
                  <ul>
                    {job.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="cases">
          <div className="wrap">
            <SectionHead
              en="SELECTED CASES"
              zh="落地案例"
              lead="两个项目都来自真实业务问题：一个解决获客前的筛选与整理，一个解决医药电商客服的分流与兜底。"
            />
            <div className="case-list stagger-group">
              {cases.map((item, index) => (
                <article className="case-card stagger-item" key={item.title}>
                  <div className="case-visual">
                    <p className="case-index">0{index + 1}</p>
                    <h3>{item.title}</h3>
                    <p className="case-meta">{item.meta}</p>
                    <FlowDiagram steps={item.flow} kind={item.flowKind} />
                  </div>
                  <div className="case-body">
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
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="skills">
          <div className="wrap">
            <SectionHead en="CORE STRENGTHS" zh="个人优势" />
            <div className="skill-grid stagger-group">
              {skills.map((skill, index) => (
                <article className="skill-card stagger-item" key={skill.title}>
                  <div className="skill-top">
                    <span>0{index + 1}</span>
                    <span>CORE</span>
                  </div>
                  <h3>{skill.title}</h3>
                  <p>{skill.body}</p>
                  <span className={`skill-blob skill-blob-${index + 1}`} aria-hidden="true" />
                </article>
              ))}
            </div>
            <div className="tag-block">
              <p className="tag-title">工具与方法</p>
              <ul className="tags">
                {skillTags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="contact-stage" aria-hidden="true" />
          <div className="wrap contact-grid">
            <div>
              <p className="display-zh">联系方式</p>
              <h2 className="contact-display display-title">
                LET&apos;S TALK
                <br />
                ABOUT AI
                <br />
                DELIVERY
              </h2>
              <p className="contact-lead">欢迎沟通 AI 解决方案、售前支持与应用实施相关机会。</p>
            </div>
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
          </div>
          <footer className="site-footer">
            <div className="wrap">
              <p>
                {profile.name} · {profile.direction}
              </p>
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}
