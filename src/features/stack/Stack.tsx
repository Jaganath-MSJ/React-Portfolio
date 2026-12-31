import type { CSSProperties } from 'react';
import data from '@/data/data.json';
import { SectionHead } from '@/shared/ui/SectionHead';
import { useReveal } from '@/shared/hooks/useReveal';
import styles from './Stack.module.css';

interface StackGroup {
  label: string;
  items: { label: string; img: string; invertOn?: string }[];
}

const GROUPS: StackGroup[] = data.stack.groups;

export function Stack() {
  const ref = useReveal();
  return (
    <section id="Stack" aria-label="Tooling stack">
      <div className="shell" ref={ref}>
        <SectionHead
          label={data.stack.label}
          title={data.stack.title}
          accent={data.stack.accent}
          caption={data.stack.caption}
        />
        <div className={styles.groups}>
          {GROUPS.map((g, i) => (
            <div className={`reveal ${styles.group}`} style={{ '--i': i + 1 } as CSSProperties} key={g.label}>
              <h3>{g.label}</h3>
              <ul className={styles.grid}>
                {g.items.map((s) => (
                  <li className={`card ${styles.skillCard}`} key={s.label}>
                    <span className={styles.icon}>
                      <img
                        src={s.img}
                        alt=""
                        className={s.invertOn && (s.invertOn === 'dark' ? styles.invertDark : styles.invertLight)}
                        draggable="false"
                        loading="lazy"
                        decoding="async"
                      />
                    </span>
                    <span className={styles.name}>{s.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
