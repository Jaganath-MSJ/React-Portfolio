import data from '@/data/data.json';
import { scrollToId } from '@/shared/lib/scrollToId';
import { useReveal } from '@/shared/hooks/useReveal';
import { IcArrowUR, IcArrowUp } from '@/shared/icons';
import styles from './Footer.module.css';

export function Footer() {
  const ref = useReveal<HTMLDivElement>();
  return (
    <footer className={styles.foot}>
      <div className="shell" ref={ref}>
        <div className={`reveal ${styles.top}`}>
          <div>
            <p className={styles.name}>{data.profile.nameInc}</p>
            <p className={styles.role}>{data.hero.role}</p>
          </div>
          <div className={styles.side}>
            <a href={`mailto:${data.profile.email}`}>
              {data.profile.email} <IcArrowUR width={11} height={11} className={styles.arrow} />
            </a>
            <a href={data.profile.linkedInLink} target="_blank" rel="noreferrer">
              LinkedIn <IcArrowUR width={11} height={11} className={styles.arrow} />
            </a>
            <a href={data.profile.githubLink} target="_blank" rel="noreferrer">
              GitHub <IcArrowUR width={11} height={11} className={styles.arrow} />
            </a>
          </div>
        </div>
        <div className={styles.bottom}>
          <span>
            © {new Date().getFullYear()} {data.profile.nameInc} · {data.footer.colophon}
          </span>
          <button type="button" className={styles.topBtn} onClick={() => scrollToId('top')} aria-label="Back to top">
            Back to top <IcArrowUp width={12} height={12} />
          </button>
        </div>
      </div>
    </footer>
  );
}
