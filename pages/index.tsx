import Head from "next/head";
import Image from "next/image";
import Board from "@/components/board";
import Score from "@/components/score";
import styles from "@/styles/index.module.css";

export default function Home() {
  return (
    <div className={styles.twenty48}>
      <Head>
        <title>Play 2048</title>
        <meta
          name="description"
          content="Fully-functional 2048 game built in NextJS and TypeScript. Including animations."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="favicon.ico" />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="apple-touch-icon.png"
        />
        <link rel="icon" type="image/png" sizes="32x32" href="favicon32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="favicon16.png" />
      </Head>
      <header>
        <h1>2048</h1>
        <Score />
      </header>
      <main>
        <Board />
      </main>
      <div>
        <h2>👋 About me</h2>
        <p>
          I’m{" "}
          <a href="https://mateu.sh/" target="_blank" rel="noopener">
            Mateusz Sokola
          </a>
          , a developer living in Dubai. I’ve been building AI since 2017, when
          I joined the core team behind a system that protects small companies
          from hackers. Later, I became employee number six at an AI startup
          that is now worth over $1.4 billion.
        </p>
      </div>
      <footer>
        <div className={styles.socials}>
          <a
            href="https://github.com/mateuszsokola/2048-in-react"
            target="_blank"
            rel="noopener"
          >
            <Image
              src="social-github.svg"
              alt="2048-in-react on GitHub"
              width={32}
              height={32}
            />
          </a>
        </div>
        <div>Made with ❤️ by Mateusz Sokola</div>
      </footer>
    </div>
  );
}
