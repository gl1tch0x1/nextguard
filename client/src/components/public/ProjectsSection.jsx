import React, { useState, useMemo } from 'react';
import {
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  Crosshair,
  Cpu,
  BrainCircuit,
  KeyRound,
  Layers,
  Search,
  Sparkles,
  Clock,
  X,
  ArrowRight,
  Check
} from 'lucide-react';
import { PROJECTS_DATA } from '../../data/projectsData.js';

const categoryIconMap = {
  'KERNEL & CLOUD': Cpu,
  'RED TEAM & EMULATION': Crosshair,
  'CRYPTOGRAPHY': KeyRound,
  'AI SECURITY': BrainCircuit
};

export default function ProjectsSection({ onScopeProject }) {
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState(null);

  const categories = ['ALL', 'KERNEL & CLOUD', 'RED TEAM & EMULATION', 'AI SECURITY', 'CRYPTOGRAPHY'];

  const filteredProjects = useMemo(() => {
    return PROJECTS_DATA.filter((p) => {
      const matchesCategory = activeCategory === 'ALL' || p.category === activeCategory;
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        p.title.toLowerCase().includes(query) ||
        p.summary.toLowerCase().includes(query) ||
        p.clientSector.toLowerCase().includes(query) ||
        p.stack.some((t) => t.toLowerCase().includes(query));

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const handleScope = (projectTitle) => {
    if (selectedProject) setSelectedProject(null);
    if (onScopeProject) {
      onScopeProject(`Project Inquiry: ${projectTitle}`);
    } else {
      window.location.hash = '#contact';
    }
  };

  return (
    <section className="projects-section section-pad" id="projects">
      <div className="container">
        {/* Section Heading matching Services & Research sections */}
        <div className="services-section-header">
          <div className="services-header-left">
            <div className="eyebrow">
              <span className="eyebrow-line" /> SELECTED ENGAGEMENTS / CASE STUDIES
            </div>
            <h2 className="services-section-title">
              Proven Security Architectures.<br />
              <span>Real-World Adversary Impact.</span>
            </h2>
          </div>
          <div className="services-header-right">
            <p className="services-header-desc">
              From autonomous hypervisor kernel isolation to post-quantum cryptographic migrations,
              explore representative engineering engagements delivered for global defense, financial, and enterprise infrastructures.
            </p>
          </div>
        </div>

        {/* Interactive Filter & Search Bar */}
        <div className="services-control-bar">
          <div className="projects-tabs-list">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`projects-tab-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="services-search-box">
            <Search size={15} className="services-search-icon" />
            <input
              type="text"
              placeholder="Search by architecture, stack, or sector..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search security projects"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Empty Search Results */}
        {filteredProjects.length === 0 && (
          <div className="content-empty-panel">
            <ShieldCheck size={32} />
            <h4>No engagements found matching "{searchQuery}"</h4>
            <p>Try searching for terms like "eBPF", "Quantum", "MITRE", or select "ALL".</p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('ALL');
              }}
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Projects Cards Grid */}
        <div className="projects-grid-modern">
          {filteredProjects.map((project) => {
            const IconComponent = categoryIconMap[project.category] || ShieldCheck;

            return (
              <article
                key={project.id}
                className="project-card-modern"
                onClick={() => setSelectedProject(project)}
              >
                {/* Card Top Row */}
                <div className="project-card-top-bar">
                  <span className="project-category-tag mono">{project.category}</span>
                  <IconComponent size={18} className="project-icon-clean" />
                </div>

                {/* Card Title & Client Sector */}
                <h3 className="project-card-title">{project.title}</h3>
                <div className="project-client-sector mono">{project.clientSector}</div>

                {/* Summary */}
                <p className="project-card-summary">{project.summary}</p>

                {/* Technical Deliverables */}
                <ul className="project-bullets-list">
                  {project.bullets.map((b, idx) => (
                    <li key={idx}>
                      <CheckCircle2 size={13} className="bullet-check-icon" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                {/* Impact Highlight */}
                <div className="project-impact-line">
                  <span className="impact-dot" />
                  <span className="impact-text">{project.impact}</span>
                </div>

                {/* Tech Stack Chips */}
                <div className="project-stack-tags">
                  {project.stack.map((tech) => (
                    <span key={tech} className="tech-chip mono">
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Footer Action */}
                <div className="project-card-footer">
                  <span className="footer-action-text">Explore Architecture & Findings</span>
                  <ArrowUpRight size={14} className="footer-arrow-icon" />
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Case Study Detail Modal */}
      {selectedProject && (
        <div className="project-modal-backdrop" onClick={() => setSelectedProject(null)}>
          <div
            className="project-modal-dialog"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-project-title"
          >
            <button
              type="button"
              className="project-modal-close"
              onClick={() => setSelectedProject(null)}
              aria-label="Close modal"
            >
              <X size={18} />
            </button>

            <div className="project-modal-header">
              <div className="eyebrow">
                <span className="eyebrow-line" /> {selectedProject.code} // {selectedProject.category}
              </div>
              <h2 id="modal-project-title" className="project-modal-title">
                {selectedProject.title}
              </h2>
              <div className="project-client-sector mono">{selectedProject.clientSector}</div>
            </div>

            <div className="project-modal-body">
              <div className="modal-section-block">
                <h4 className="modal-section-title">The Challenge</h4>
                <p>{selectedProject.fullDetails.challenge}</p>
              </div>

              <div className="modal-section-block">
                <h4 className="modal-section-title">Engineered Solution</h4>
                <p>{selectedProject.fullDetails.solution}</p>
              </div>

              <div className="modal-section-block">
                <h4 className="modal-section-title">Validated Outcomes & Results</h4>
                <p>{selectedProject.fullDetails.results}</p>
              </div>

              <div className="modal-section-block">
                <h4 className="modal-section-title">Verified Key Deliverables</h4>
                <ul className="project-bullets-list">
                  {selectedProject.bullets.map((b, idx) => (
                    <li key={idx}>
                      <Check size={14} className="bullet-check-icon" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="modal-section-block">
                <h4 className="modal-section-title">Architecture Stack</h4>
                <div className="project-stack-tags">
                  {selectedProject.stack.map((tech) => (
                    <span key={tech} className="tech-chip mono">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="project-modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSelectedProject(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleScope(selectedProject.title)}
              >
                <span>Scope Similar Engagement</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

