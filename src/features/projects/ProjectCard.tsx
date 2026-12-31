import type { CSSProperties } from 'react';
import { IcArrowUR } from '@/shared/icons';
import styles from './Projects.module.css';

export interface Project {
  label: string;
  month?: string;
  year?: number;
  cat: string;
  desc: string;
  tags: string[];
  status?: string;
  img?: string;
  view?: string;
  code?: string;
  npm?: string;
}

export function ProjectCard({
  project,
  index = 0,
  animate = true,
}: {
  project: Project;
  index?: number;
  animate?: boolean;
}) {
  const media = project.img ? (
    <img src={project.img} alt={project.label} draggable="false" loading="lazy" decoding="async" />
  ) : (
    <span className={styles.placeholder} aria-hidden="true">
      {project.label}
    </span>
  );
  const mediaHref = project.view ?? project.code;

  return (
    <li
      className={`card ${mediaHref ? 'card-interactive' : ''} ${animate ? 'reveal' : ''} ${styles.projectCard}`}
      style={{ '--i': index } as CSSProperties}
    >
      {mediaHref ? (
        <a
          className={styles.img}
          href={mediaHref}
          target="_blank"
          rel="noreferrer"
          aria-label={`${project.label} — ${project.view ? 'live preview' : 'source code'}`}
        >
          {media}
        </a>
      ) : (
        <div className={styles.img}>{media}</div>
      )}
      <div className={styles.meta}>
        {project.year && (
          <>
            <span className={styles.yr}>{project.month ? `${project.month} ${project.year}` : project.year}</span>
            <span className={styles.metaDot} aria-hidden="true" />
          </>
        )}
        <span>{project.cat}</span>
        {project.status && (
          <>
            <span className={styles.metaDot} aria-hidden="true" />
            <span className={styles.status}>{project.status}</span>
          </>
        )}
      </div>
      <h3>{project.label}</h3>
      <p className={styles.desc}>{project.desc}</p>
      <ul className={styles.tags}>
        {project.tags.map((t) => (
          <li className={styles.tag} key={t}>
            {t}
          </li>
        ))}
      </ul>
      {mediaHref && (
        <div className={styles.actions}>
          {project.view && (
            <a className={styles.link} href={project.view} target="_blank" rel="noreferrer">
              Live <IcArrowUR width={12} height={12} className={styles.arrow} />
            </a>
          )}
          {project.code && (
            <a className={styles.link} href={project.code} target="_blank" rel="noreferrer">
              Code <IcArrowUR width={12} height={12} className={styles.arrow} />
            </a>
          )}
          {project.npm && (
            <a className={styles.link} href={project.npm} target="_blank" rel="noreferrer">
              npm <IcArrowUR width={12} height={12} className={styles.arrow} />
            </a>
          )}
        </div>
      )}
    </li>
  );
}
