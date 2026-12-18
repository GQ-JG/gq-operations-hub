import PageHeader from '../../components/shell/PageHeader';
import styles from './workspace.module.css';

export default function Page() {
  return <>
    <PageHeader eyebrow="Workspace" title="Overview"/>
    <section className={styles.hero}>
      <span className={styles.heroLabel}>Development · Test data only</span>
      <h2>Welcome to GQ Operations Hub.</h2>
      <p>Use navigation or search to open pages available to your account. Security administration is not configured.</p>
    </section>
  </>;
}
