import styles from "./Visitors.module.css";

export default function VisitorsLoading() {
    return <main id="main-content" className={styles.dashboard}>
        <div className={styles.landscape} />
        <div className={styles.wrap}>
            <div className={styles.header}>
                <span className={styles.brand}><span aria-hidden />Abi Solutions</span>
            </div>
            <div className={styles.title} role="status">
                <h1>Visitor overview</h1>
                <p>Checking your session…</p>
            </div>
        </div>
    </main>;
}
